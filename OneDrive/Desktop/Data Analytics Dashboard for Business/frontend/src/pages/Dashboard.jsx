import { useState, useEffect, useCallback } from 'react';
import { datasetsAPI, analyticsAPI } from '../api/api';
import FileUpload from '../components/FileUpload';
import Filters from '../components/Filters';
import KPICards from '../components/KPICards';
import InsightCards from '../components/InsightCards';
import NLSearch from '../components/NLSearch';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import PieChart from '../components/charts/PieChart';
import ForecastChart from '../components/charts/ForecastChart';
import { downloadReportPDF } from '../utils/pdfExport';

export default function Dashboard() {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [dataset, setDataset] = useState(null);
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [insights, setInsights] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [filters, setFilters] = useState({});
  const [nlQuery, setNlQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadDatasets = useCallback(async () => {
    try {
      const list = await datasetsAPI.list();
      setDatasets(list);
      if (list.length > 0 && !selectedId) setSelectedId(list[0]._id);
      if (list.length > 0 && selectedId && !list.find((d) => d._id === selectedId)) {
        setSelectedId(list[0]._id);
      }
    } catch (e) {
      setDatasets([]);
    }
  }, [selectedId]);

  useEffect(() => {
    loadDatasets();
  }, [loadDatasets]);

  useEffect(() => {
    if (!selectedId) {
      setDataset(null);
      setSummary(null);
      setCharts(null);
      setInsights([]);
      setForecast(null);
      return;
    }
    const params = { ...filters };
    if (nlQuery) params.nl = nlQuery;

    setLoading(true);
    setError('');
    Promise.all([
      datasetsAPI.get(selectedId),
      analyticsAPI.summary(selectedId, params),
      analyticsAPI.charts(selectedId, params),
      analyticsAPI.insights(selectedId, params),
      // analyticsAPI.forecast(selectedId, { method: 'linear_regression' }),
    ])
      .then(([ds, sum, ch, ins]) => {
  setDataset(ds);
  setSummary(sum);
  setCharts(ch);
  setInsights(ins);
})
      .catch((e) => {
        setError(e.message || 'Failed to load data');
        setDataset(null);
        setSummary(null);
        setCharts(null);
        setInsights([]);
        setForecast(null);
      })
      .finally(() => setLoading(false));
  }, [selectedId, filters, nlQuery]);

  useEffect(() => {

  if (!selectedId) {
    setForecast(null);
    return;
  }

  analyticsAPI
    .forecast(selectedId, {
      method: 'linear_regression',
    })
    .then(setForecast)
    .catch(() => setForecast(null));

}, [selectedId]);

  const handleUploadSuccess = (newDataset) => {
    setDatasets((prev) => [newDataset, ...prev]);
    setSelectedId(newDataset._id);
  };

  const handleFilter = useCallback((f) => {

  setFilters((prev) => {

    if (
      prev.startDate === f.startDate &&
      prev.endDate === f.endDate &&
      prev.region === f.region &&
      prev.category === f.category
    ) {
      return prev;
    }

    return f;
  });

}, []);

  const handleNLSearch = (query) => {
    setNlQuery(query);
  };

  const handleDownloadPDF = () => {
    downloadReportPDF({
      summary,
      insights,
      forecast: forecast ? { nextMonthValue: forecast.nextMonthValue } : null,
      topProducts: charts?.salesByCategory?.slice(0, 5) || [],
      topRegion: summary?.topRegion ? { region: summary.topRegion } : null,
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedId || ''}
            onChange={(e) => setSelectedId(e.target.value || null)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">Select dataset</option>
            {datasets.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name || d.originalFileName || d._id}
              </option>
            ))}
          </select>
          <button
            onClick={handleDownloadPDF}
            disabled={!summary}
            className="px-4 py-2 rounded-lg bg-slate-700 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            Download PDF Report
          </button>
        </div>
      </div>

      <FileUpload onUploadSuccess={handleUploadSuccess} />

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
        </div>
      )}

      {!loading && selectedId && dataset && (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Natural Language Filter</h3>
            <NLSearch onSearch={handleNLSearch} />
          </div>

          <Filters dataset={dataset} onFilter={handleFilter} />

          <KPICards summary={summary} />

          <InsightCards insights={insights} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LineChart data={charts?.salesOverTime} title="Sales Over Time" />
            <BarChart data={charts?.salesByRegion} title="Sales by Region" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PieChart data={charts?.salesByCategory} title="Category Distribution" />
            <ForecastChart
              historical={forecast?.historical}
              predicted={forecast?.predicted}
              nextMonthLabel={forecast?.nextMonthLabel}
            />
          </div>

          {forecast?.nextMonthValue != null && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-emerald-800">Next Month Forecast</h3>
              <p className="text-lg font-bold text-emerald-900 mt-1">
                Predicted Sales: ${Number(forecast.nextMonthValue).toLocaleString()}
                {forecast.nextMonthLabel && ` (${forecast.nextMonthLabel})`}
              </p>
            </div>
          )}
        </>
      )}

      {!loading && !selectedId && datasets.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          Upload a CSV or Excel file above to get started.
        </div>
      )}
    </div>
  );
}
