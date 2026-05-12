/**
 * Simple forecasting - Moving Average and Linear Regression
 */

/**
 * Simple moving average over last N periods
 */
function movingAverage(values, period = 3) {
  if (!values || values.length < period) return values;
  const result = [...values];
  for (let i = period - 1; i < values.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) sum += values[i - j];
    result[i] = sum / period;
  }
  return result;
}

/**
 * Linear regression: y = mx + b, returns { m, b, predict(x) }
 */
function linearRegression(xValues, yValues) {
  const n = xValues.length;
  if (n === 0) return { m: 0, b: 0, predict: () => 0 };
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += xValues[i];
    sumY += yValues[i];
    sumXY += xValues[i] * yValues[i];
    sumX2 += xValues[i] * xValues[i];
  }
  const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX) || 0;
  const b = (sumY - m * sumX) / n;
  return {
    m,
    b,
    predict: (x) => m * x + b,
  };
}

/**
 * Forecast next month(s) sales from time series data
 * series: [{ month: '2024-01', sales: 100 }, ...]
 * method: 'moving_average' | 'linear_regression'
 * nextPeriods: number of future periods to predict
 */
function forecastSales(series, method = 'linear_regression', nextPeriods = 1) {
  if (!series || series.length === 0) return { historical: [], predicted: [], nextMonthValue: 0 };
  const sales = series.map((s) => Number(s.sales) || 0);
  const labels = series.map((s) => s.month);
  const lastIndex = sales.length - 1;

  let predicted = [];
  let nextMonthValue = 0;

  if (method === 'moving_average') {
    const period = Math.min(3, sales.length);
    const ma = movingAverage(sales, period);
    const avgRecent = ma.slice(-period).reduce((a, b) => a + b, 0) / period;
    nextMonthValue = Math.max(0, Math.round(avgRecent));
    for (let i = 0; i < nextPeriods; i++) {
      predicted.push(nextMonthValue);
    }
  } else {
    // linear_regression: x = 0,1,2,...
    const xValues = sales.map((_, i) => i);
    const { predict } = linearRegression(xValues, sales);
    nextMonthValue = Math.max(0, Math.round(predict(lastIndex + 1)));
    for (let i = 1; i <= nextPeriods; i++) {
      predicted.push(Math.max(0, Math.round(predict(lastIndex + i))));
    }
  }

  return {
    historical: series,
    predicted,
    nextMonthValue,
    labels,
  };
}

/**
 * Generate next month label (e.g. 2024-01 -> 2024-02)
 */
function getNextMonthLabel(lastMonthStr) {
  const [y, m] = lastMonthStr.split('-').map(Number);
  const next = new Date(y, m, 1); // month is 0-indexed in Date, so m is next
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
}

module.exports = {
  movingAverage,
  linearRegression,
  forecastSales,
  getNextMonthLabel,
};
