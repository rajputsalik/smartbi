/**
 * Auto insight generator - text-based insights from data
 */
const {
  getTotals,
  getSalesOverTime,
  getSalesByRegion,
  getSalesByCategory,
  getGrowthPercent,
  getTopProducts,
  getBottomProducts,
  getTopRegion,
} = require('./analytics');

/**
 * Get current vs previous month rows
 */
function getCurrentAndPreviousMonthRows(rows) {
  const byMonth = {};
  rows.forEach((r) => {
    const d = new Date(r.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!byMonth[key]) byMonth[key] = [];
    byMonth[key].push(r);
  });
  const months = Object.keys(byMonth).sort();
  const currentKey = months[months.length - 1];
  const previousKey = months[months.length - 2];
  return {
    current: byMonth[currentKey] || [],
    previous: byMonth[previousKey] || [],
    currentMonth: currentKey,
    previousMonth: previousKey,
  };
}

/**
 * Generate array of insight objects { title, description, type }
 */
function generateInsights(rows) {
  const insights = [];
  if (!rows || rows.length === 0) {
    insights.push({ title: 'No data', description: 'Upload data to see insights.', type: 'info' });
    return insights;
  }

  const totals = getTotals(rows);
  const { current, previous, currentMonth, previousMonth } = getCurrentAndPreviousMonthRows(rows);
  const growth = getGrowthPercent(current, previous);
  const topRegion = getTopRegion(rows);
  const topProducts = getTopProducts(rows, 5);
  const bottomProducts = getBottomProducts(rows, 5);

  // Sales change vs last month
  if (previous.length > 0) {
    insights.push({
      title: 'Sales trend',
      description:
        growth >= 0
          ? `Sales increased by ${growth}% compared to ${previousMonth || 'last month'}.`
          : `Sales decreased by ${Math.abs(growth)}% compared to ${previousMonth || 'last month'}.`,
      type: growth >= 0 ? 'positive' : 'negative',
    });
  }

  // Best region
  if (topRegion) {
    insights.push({
      title: 'Top region',
      description: `${topRegion.region} generated the highest revenue (${formatCurrency(topRegion.sales)}).`,
      type: 'positive',
    });
  }

  // Top product
  if (topProducts.length > 0) {
    const top = topProducts[0];
    insights.push({
      title: 'Best performing product',
      description: `${top.category} is the top category with ${formatCurrency(top.sales)} in sales.`,
      type: 'positive',
    });
  }

  // Worst performing product
  if (bottomProducts.length > 0) {
    const worst = bottomProducts[0];
    insights.push({
      title: 'Worst performing product',
      description: `${worst.category} has the lowest sales (${formatCurrency(worst.sales)}). Consider promotions or review.`,
      type: 'warning',
    });
  }

  // Top 5 products summary
  if (topProducts.length > 0) {
    const list = topProducts.map((p) => p.category).join(', ');
    insights.push({
      title: 'Top 5 products',
      description: `Top 5 categories by sales: ${list}.`,
      type: 'info',
    });
  }

  // Profit check
  if (totals.totalProfit < 0) {
    insights.push({
      title: 'Profit alert',
      description: 'Overall profit is negative. Review costs and pricing.',
      type: 'negative',
    });
  }

  return insights;
}

function formatCurrency(num) {
  if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
  return `$${Number(num).toFixed(0)}`;
}

module.exports = { generateInsights, getCurrentAndPreviousMonthRows, formatCurrency };
