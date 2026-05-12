export default function InsightCards({ insights }) {
  if (!insights || insights.length === 0) return null;
  const typeStyles = {
    positive: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    negative: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info: 'bg-primary-50 border-primary-200 text-primary-800',
  };
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-700">Auto Insights</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {insights.map((insight, i) => (
          <div
            key={i}
            className={`rounded-xl border p-3 text-sm ${typeStyles[insight.type] || typeStyles.info}`}
          >
            <div className="font-medium">{insight.title}</div>
            <div className="mt-1 opacity-90">{insight.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
