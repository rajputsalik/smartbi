import { useState, useEffect, useMemo } from 'react';

export default function Filters({ dataset, onFilter }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState('');

  const [regions, setRegions] = useState([]);
  const [categories, setCategories] = useState([]);

  // Load unique regions and categories
  useEffect(() => {
    if (!dataset?.rows?.length) {
      setRegions([]);
      setCategories([]);
      return;
    }

    const uniqueRegions = [
      ...new Set(
        dataset.rows
          .map((row) => row.region)
          .filter(Boolean)
      ),
    ].sort();

    const uniqueCategories = [
      ...new Set(
        dataset.rows
          .map((row) => row.productCategory)
          .filter(Boolean)
      ),
    ].sort();

    setRegions(uniqueRegions);
    setCategories(uniqueCategories);

  }, [dataset]);

  // Memoized filters object
  const filters = useMemo(() => {
    return {
      startDate,
      endDate,
      region,
      category,
    };
  }, [startDate, endDate, region, category]);

  // Send filters only when values actually change
  useEffect(() => {
    if (onFilter) {
      onFilter(filters);
    }
  }, [filters, onFilter]);

  // Clear all filters
  const clear = () => {
    setStartDate('');
    setEndDate('');
    setRegion('');
    setCategory('');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">
        Filters
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">

        {/* Start Date */}
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Start Date
          </label>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            End Date
          </label>

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        {/* Region */}
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Region
          </label>

          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          >
            <option value="">All</option>

            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          >
            <option value="">All</option>

            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Button */}
        <div className="flex items-end">
          <button
            type="button"
            onClick={clear}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear
          </button>
        </div>

      </div>
    </div>
  );
}