/**
 * Smart alerts - generate alerts for sales drop, negative profit, region underperform
 */
const Alert = require('../models/Alert');
const { getTotals, getSalesByRegion, getSalesOverTime, getGrowthPercent } = require('./analytics');

const SALES_DROP_THRESHOLD = 15; // %

/**
 * Check conditions and create alerts for a user's dataset
 */
async function runAlerts(userId, datasetId, rows) {
  const newAlerts = [];
  if (!rows || rows.length === 0) return newAlerts;

  const totals = getTotals(rows);
  const byRegion = getSalesByRegion(rows);
  const overTime = getSalesOverTime(rows);

  // 1. Sales drop > 15%
  if (overTime.length >= 2) {
    const last = overTime[overTime.length - 1];
    const prev = overTime[overTime.length - 2];
    const growth = getGrowthPercent([last], [prev]);
    if (growth < -SALES_DROP_THRESHOLD) {
      newAlerts.push({
        userId,
        datasetId,
        type: 'sales_drop',
        title: 'Sales drop alert',
        message: `Sales dropped by ${Math.abs(growth).toFixed(1)}% compared to previous period.`,
        severity: 'critical',
        metadata: { growth, period: last.month },
      });
    }
  }

  // 2. Negative profit
  if (totals.totalProfit < 0) {
    newAlerts.push({
      userId,
      datasetId,
      type: 'negative_profit',
      title: 'Negative profit',
      message: `Total profit is negative (${totals.totalProfit.toFixed(2)}). Review pricing and costs.`,
      severity: 'critical',
      metadata: { totalProfit: totals.totalProfit },
    });
  }

  // 3. Region underperform - region with very low share (e.g. < 5% of total)
  const totalSales = totals.totalSales || 1;
  for (const r of byRegion) {
    const share = (r.sales / totalSales) * 100;
    if (share < 5 && byRegion.length > 1) {
      newAlerts.push({
        userId,
        datasetId,
        type: 'region_underperform',
        title: 'Region underperforming',
        message: `${r.region} contributes only ${share.toFixed(1)}% of total sales.`,
        severity: 'warning',
        metadata: { region: r.region, share, sales: r.sales },
      });
    }
  }

  for (const a of newAlerts) {
    await Alert.create(a);
  }
  return newAlerts;
}

module.exports = { runAlerts, SALES_DROP_THRESHOLD };
