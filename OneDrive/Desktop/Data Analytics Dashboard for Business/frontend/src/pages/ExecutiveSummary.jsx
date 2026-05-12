import { useState, useEffect, useCallback } from 'react';
import { datasetsAPI, analyticsAPI } from '../api/api';
import { downloadReportPDF } from '../utils/pdfExport';

export default function ExecutiveSummary() {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadDatasets = useCallback(async () => {
    try {
      const list = await datasetsAPI.list();
      setDatasets(list);
      if (list.length > 0 && !selectedId) setSelectedId(list[0]._id);
    } catch (_) {
      setDatasets([]);
    }
  }, [selectedId]);

  useEffect(() => {
    loadDatasets();
  }, [loadDatasets]);

  useEffect(() => {
    if (!selectedId) {
      setData(null);
      return;
    }
    setLoading(true);
    setError('');
    analyticsAPI
      .executive(selectedId)
      .then(setData)
      .catch((e) => {
        setError(e.message || 'Failed to load');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [selectedId]);

  const handleDownloadPDF = () => {
    if (!data) return;
    downloadReportPDF({
      summary: {
        totalSales: data.kpis?.totalSales,
        totalProfit: data.kpis?.totalProfit,
        growthPercent: null,
        topRegion: data.topRegion?.region,
        topProduct: data.topProducts?.[0]?.category,
      },
      insights: data.insights,
      forecast: data.forecast ? { nextMonthValue: data.forecast.nextMonthValue } : null,
      topProducts: data.topProducts,
      topRegion: data.topRegion,
    });
  };

  const formatCurrency = (n) => {
    if (n == null) return '—';
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
    return `$${Number(n).toLocaleString()}`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800">Executive Summary</h1>
        <div className="flex items-center gap-3">
          <select
            value={selectedId || ''}
            onChange={(e) => setSelectedId(e.target.value || null)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">Select dataset</option>
            {datasets.map((d) => (
              <option key={d._id} value={d._id}>{d.name || d._id}</option>
            ))}
          </select>
          <button
            onClick={handleDownloadPDF}
            disabled={!data}
            className="px-4 py-2 rounded-lg bg-slate-700 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            Download PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
        </div>
      )}

      {!loading && data && (
        <div className="space-y-6">
          {/* KPI Summary */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">KPI Summary</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-primary-50 border border-primary-200">
                <div className="text-xs text-primary-600 font-medium">Total Sales</div>
                <div className="text-xl font-bold text-primary-800">
                  {formatCurrency(data.kpis?.totalSales)}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-600 font-medium">Total Profit</div>
                <div className="text-xl font-bold text-slate-800">
                  {formatCurrency(data.kpis?.totalProfit)}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-600 font-medium">Records</div>
                <div className="text-xl font-bold text-slate-800">{data.kpis?.rowCount ?? '—'}</div>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div className="text-xs text-emerald-600 font-medium">Next Month Forecast</div>
                <div className="text-xl font-bold text-emerald-800">
                  {formatCurrency(data.forecast?.nextMonthValue)}
                </div>
              </div>
            </div>
          </section>

          {/* Key Insights */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Key Insights</h2>
            <ul className="space-y-2">
              {data.insights?.map((insight, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <span className="text-primary-500">•</span>
                  <span><strong>{insight.title}:</strong> {insight.description}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Forecast */}
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">Forecast</h2>
            <p className="text-slate-700">
              Predicted sales for next period ({data.forecast?.nextMonthLabel || 'Next month'}):{' '}
              <strong className="text-emerald-700">
                {formatCurrency(data.forecast?.nextMonthValue)}
              </strong>
            </p>
          </section>

          {/* Top & Bottom Performers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Top 5 Products</h2>
              <ul className="space-y-2">
                {data.topProducts?.map((p, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span className="text-slate-700">{p.category}</span>
                    <span className="font-medium text-slate-800">{formatCurrency(p.sales)}</span>
                  </li>
                ))}
                {(!data.topProducts || data.topProducts.length === 0) && (
                  <li className="text-slate-500 text-sm">No data</li>
                )}
              </ul>
            </section>
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Bottom 5 Products</h2>
              <ul className="space-y-2">
                {data.bottomProducts?.map((p, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span className="text-slate-700">{p.category}</span>
                    <span className="font-medium text-slate-800">{formatCurrency(p.sales)}</span>
                  </li>
                ))}
                {(!data.bottomProducts || data.bottomProducts.length === 0) && (
                  <li className="text-slate-500 text-sm">No data</li>
                )}
              </ul>
            </section>
          </div>

          {data.topRegion && (
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-2">Best Performing Region</h2>
              <p className="text-slate-700">
                <strong>{data.topRegion.region}</strong> — {formatCurrency(data.topRegion.sales)} sales
              </p>
            </section>
          )}
        </div>
      )}

      {!loading && !selectedId && datasets.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          Upload a dataset from the Dashboard to see the executive summary.
        </div>
      )}
    </div>
  );
}
