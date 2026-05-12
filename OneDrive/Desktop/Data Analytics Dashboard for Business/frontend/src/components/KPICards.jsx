export default function KPICards({ summary }) {
  if (!summary) return null;
  const { totalSales, totalProfit, growthPercent, topRegion, topProduct } = summary;
  const formatCurrency = (n) => {
    if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
    return `$${Number(n).toFixed(0)}`;
  };
  const cards = [
    { label: 'Total Sales', value: formatCurrency(totalSales || 0), color: 'primary' },
    { label: 'Total Profit', value: formatCurrency(totalProfit ?? 0), color: totalProfit >= 0 ? 'accent' : 'red' },
    { label: 'Growth %', value: `${growthPercent ?? 0}%`, color: (growthPercent ?? 0) >= 0 ? 'accent' : 'red' },
    { label: 'Top Region', value: topRegion || '—', color: 'slate' },
    { label: 'Top Product', value: topProduct || '—', color: 'slate' },
  ];
  const colorClasses = {
    primary: 'bg-primary-50 border-primary-200 text-primary-800',
    accent: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    red: 'bg-red-50 border-red-200 text-red-800',
    slate: 'bg-slate-50 border-slate-200 text-slate-800',
  };
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-xl border p-4 ${colorClasses[c.color]}`}
        >
          <div className="text-xs font-medium opacity-80">{c.label}</div>
          <div className="text-lg font-bold mt-1 truncate">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
