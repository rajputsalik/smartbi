/**
 * Analytics routes - KPIs, charts, insights, forecast, alerts, NL filter
 */
const express = require('express');
const Dataset = require('../models/Dataset');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');
const {
  getTotals,
  getSalesOverTime,
  getSalesByRegion,
  getSalesByCategory,
  getGrowthPercent,
  getTopProducts,
  getBottomProducts,
  getTopRegion,
  filterRows,
} = require('../utils/analytics');
const { forecastSales, getNextMonthLabel } = require('../utils/forecasting');
const { generateInsights } = require('../utils/insights');
const { parseNLQuery } = require('../utils/nlFilter');

const router = express.Router();

// Alerts routes MUST be before /:datasetId to avoid "alerts" being treated as id
// GET /api/analytics/alerts/list
router.get('/alerts/list', protect, async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// PATCH /api/analytics/alerts/:id/read
router.patch('/alerts/:id/read', protect, async (req, res) => {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true },
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// Helper: get dataset and rows for user
async function getDatasetRows(req, datasetId) {
  const dataset = await Dataset.findOne({
    _id: datasetId,
    userId: req.user._id,
  });
  if (!dataset) return null;
  return { dataset, rows: dataset.rows || [] };
}

// GET /api/analytics/:datasetId/summary - KPIs and filters
// Query: startDate, endDate, region, category, nl (natural language)
router.get('/:datasetId/summary', protect, async (req, res) => {
  try {
    const { datasetId } = req.params;
    const { startDate, endDate, region, category, nl } = req.query;
    const out = await getDatasetRows(req, datasetId);
    if (!out) return res.status(404).json({ message: 'Dataset not found' });
    let { rows } = out;

    // Apply NL filter if provided
    let filters = { startDate, endDate, region, category };
    if (nl) {
      const nlFilters = parseNLQuery(nl);
      if (nlFilters.region) filters.region = nlFilters.region;
      if (nlFilters.category) filters.category = nlFilters.category;
      if (nlFilters.startDate) filters.startDate = nlFilters.startDate;
      if (nlFilters.endDate) filters.endDate = nlFilters.endDate;
    }
    rows = filterRows(rows, filters);

    const totals = getTotals(rows);
    const { current, previous } = (() => {
      const byMonth = {};
      rows.forEach((r) => {
        const d = new Date(r.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (!byMonth[key]) byMonth[key] = [];
        byMonth[key].push(r);
      });
      const months = Object.keys(byMonth).sort();
      return {
        current: byMonth[months[months.length - 1]] || [],
        previous: byMonth[months[months.length - 2]] || [],
      };
    })();
    const growth = getGrowthPercent(current, previous);
    const topRegion = getTopRegion(rows);
    const topProduct = getTopProducts(rows, 1)[0] || null;

    res.json({
      totalSales: totals.totalSales,
      totalProfit: totals.totalProfit,
      growthPercent: growth,
      topRegion: topRegion ? topRegion.region : null,
      topProduct: topProduct ? topProduct.category : null,
      rowCount: rows.length,
      filters: { startDate, endDate, region, category },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/analytics/:datasetId/charts - data for line, bar, pie
router.get('/:datasetId/charts', protect, async (req, res) => {
  try {
    const { datasetId } = req.params;
    const { startDate, endDate, region, category, nl } = req.query;
    const out = await getDatasetRows(req, datasetId);
    if (!out) return res.status(404).json({ message: 'Dataset not found' });
    let rows = filterRows(out.rows, { startDate, endDate, region, category });
    if (nl) {
      const nlFilters = parseNLQuery(nl);
      rows = filterRows(rows, nlFilters);
    }
    const salesOverTime = getSalesOverTime(rows);
    const salesByRegion = getSalesByRegion(rows);
    const salesByCategory = getSalesByCategory(rows);
    res.json({
      salesOverTime,
      salesByRegion,
      salesByCategory,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/analytics/:datasetId/insights
router.get('/:datasetId/insights', protect, async (req, res) => {
  try {
    const { datasetId } = req.params;
    const { startDate, endDate, region, category, nl } = req.query;
    const out = await getDatasetRows(req, datasetId);
    if (!out) return res.status(404).json({ message: 'Dataset not found' });
    let rows = filterRows(out.rows, { startDate, endDate, region, category });
    if (nl) rows = filterRows(rows, parseNLQuery(nl));
    const insights = generateInsights(rows);
    res.json(insights);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/analytics/:datasetId/forecast?method=moving_average|linear_regression
router.get('/:datasetId/forecast', protect, async (req, res) => {
  try {
    const { datasetId } = req.params;
    const method = req.query.method || 'linear_regression';
    const out = await getDatasetRows(req, datasetId);
    if (!out) return res.status(404).json({ message: 'Dataset not found' });
    const salesOverTime = getSalesOverTime(out.rows);
    const result = forecastSales(salesOverTime, method, 3);
    const nextMonthLabel = salesOverTime.length
      ? getNextMonthLabel(salesOverTime[salesOverTime.length - 1].month)
      : null;
    res.json({
      ...result,
      nextMonthLabel,
      method,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// GET /api/analytics/:datasetId/executive - executive summary
router.get('/:datasetId/executive', protect, async (req, res) => {
  try {
    const { datasetId } = req.params;
    const { startDate, endDate, region, category } = req.query;
    const out = await getDatasetRows(req, datasetId);
    if (!out) return res.status(404).json({ message: 'Dataset not found' });
    const rows = filterRows(out.rows, { startDate, endDate, region, category });
    const totals = getTotals(rows);
    const salesOverTime = getSalesOverTime(rows);
    const forecast = forecastSales(salesOverTime, 'linear_regression', 1);
    const insights = generateInsights(rows);
    const topProducts = getTopProducts(rows, 5);
    const bottomProducts = getBottomProducts(rows, 5);
    const topRegion = getTopRegion(rows);
    res.json({
      kpis: {
        totalSales: totals.totalSales,
        totalProfit: totals.totalProfit,
        rowCount: rows.length,
      },
      forecast: {
        nextMonthValue: forecast.nextMonthValue,
        nextMonthLabel: salesOverTime.length
          ? getNextMonthLabel(salesOverTime[salesOverTime.length - 1].month)
          : null,
      },
      insights,
      topProducts,
      bottomProducts,
      topRegion: topRegion ? { region: topRegion.region, sales: topRegion.sales } : null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// POST /api/analytics/:datasetId/nl - parse NL query only (for UI)
router.post('/:datasetId/nl', protect, async (req, res) => {
  try {
    const { query } = req.body || {};
    const filters = parseNLQuery(query);
    res.json(filters);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

module.exports = router;
