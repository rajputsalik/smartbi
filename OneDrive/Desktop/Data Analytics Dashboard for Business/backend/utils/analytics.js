/**
 * Analytics helpers - aggregations, growth %, top/bottom performers
 */
function sumBy(arr, key) {
  return arr.reduce((s, o) => s + (Number(o[key]) || 0), 0);
}

function groupBy(arr, key) {
  const g = {};
  arr.forEach((o) => {
    const k = String(o[key] || 'Unknown');
    if (!g[k]) g[k] = [];
    g[k].push(o);
  });
  return g;
}

/**
 * Get total sales and profit from rows
 */
function getTotals(rows) {
  return {
    totalSales: sumBy(rows, 'sales'),
    totalProfit: sumBy(rows, 'profit'),
    count: rows.length,
  };
}

/**
 * Sales by month for line chart
 */
function getSalesOverTime(rows) {
  const byMonth = {};
  rows.forEach((r) => {
    const d = r.date ? new Date(r.date) : new Date();
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!byMonth[key]) byMonth[key] = { month: key, sales: 0, profit: 0 };
    byMonth[key].sales += Number(r.sales) || 0;
    byMonth[key].profit += Number(r.profit) || 0;
  });
  return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));
}

/**
 * Sales by region for bar chart
 */
function getSalesByRegion(rows) {
  const byRegion = groupBy(rows, 'region');
  return Object.entries(byRegion).map(([region, arr]) => ({
    region,
    sales: sumBy(arr, 'sales'),
    profit: sumBy(arr, 'profit'),
    count: arr.length,
  })).sort((a, b) => b.sales - a.sales);
}

/**
 * Sales by category for pie chart
 */
function getSalesByCategory(rows) {
  const byCat = groupBy(rows, 'productCategory');
  return Object.entries(byCat).map(([category, arr]) => ({
    category,
    sales: sumBy(arr, 'sales'),
    count: arr.length,
  })).sort((a, b) => b.sales - a.sales);
}

/**
 * Growth % compared to previous period (e.g. previous month)
 */
function getGrowthPercent(currentRows, previousRows) {
  const currentSales = sumBy(currentRows, 'sales');
  const previousSales = sumBy(previousRows, 'sales');
  if (previousSales === 0) return currentSales > 0 ? 100 : 0;
  return Number((((currentSales - previousSales) / previousSales) * 100).toFixed(2));
}

/**
 * Top N products by sales
 */
function getTopProducts(rows, n = 5) {
  const byCat = getSalesByCategory(rows);
  return byCat.slice(0, n);
}

/**
 * Bottom N products (worst performers)
 */
function getBottomProducts(rows, n = 5) {
  const byCat = getSalesByCategory(rows);
  return byCat.slice(-n).reverse();
}

/**
 * Top region by sales
 */
function getTopRegion(rows) {
  const byRegion = getSalesByRegion(rows);
  return byRegion[0] || null;
}

/**
 * Filter rows by date range, region, category
 */
function filterRows(rows, filters = {}) {
  let result = [...rows];
  if (filters.startDate) {
    const start = new Date(filters.startDate);
    result = result.filter((r) => new Date(r.date) >= start);
  }
  if (filters.endDate) {
    const end = new Date(filters.endDate);
    end.setHours(23, 59, 59, 999);
    result = result.filter((r) => new Date(r.date) <= end);
  }
  if (filters.region) {
    result = result.filter((r) => String(r.region).toLowerCase() === String(filters.region).toLowerCase());
  }
  if (filters.category) {
    result = result.filter((r) => String(r.productCategory).toLowerCase() === String(filters.category).toLowerCase());
  }
  return result;
}

module.exports = {
  getTotals,
  getSalesOverTime,
  getSalesByRegion,
  getSalesByCategory,
  getGrowthPercent,
  getTopProducts,
  getBottomProducts,
  getTopRegion,
  filterRows,
  groupBy,
  sumBy,
};
