/**
 * Demand Forecasting Engine (Holt's Double Exponential Smoothing + Weighted Moving Average).
 * Deterministic, pure functions designed for transparent inspection and automated unit testing.
 */

/**
 * Computes Weighted Moving Average (WMA) over the trailing window of observations.
 * More recent days carry linearly higher integer weights (1..n).
 *
 * @param {number[]} series - Historical daily demand quantities (oldest -> newest).
 * @param {number} [windowSize=5] - Number of trailing observations to weight.
 * @returns {number} Non-negative WMA estimate rounded to 2 decimals.
 */
export function computeWeightedMovingAverage(series, windowSize = 5) {
  if (!Array.isArray(series) || series.length === 0) {
    return 0;
  }
  const clean = series.map((v) => Math.max(0, Number(v) || 0));
  const slice = clean.slice(-Math.max(1, Math.min(windowSize, clean.length)));
  let weightedSum = 0;
  let weightTotal = 0;
  for (let i = 0; i < slice.length; i += 1) {
    const w = i + 1;
    weightedSum += slice[i] * w;
    weightTotal += w;
  }
  return Number((weightedSum / weightTotal).toFixed(2));
}

/**
 * Runs Holt's Linear Trend (Double Exponential Smoothing) and projects `horizonDays` ahead.
 *
 * @param {Array<{sale_date: string, qty_sold: number}>} history - Ordered oldest to newest.
 * @param {object} [options]
 * @param {number} [options.alpha=0.45] - Level smoothing factor in (0, 1].
 * @param {number} [options.beta=0.25] - Trend smoothing factor in (0, 1].
 * @param {number} [options.horizonDays=7] - Days to project forward.
 * @param {number} [options.currentStock=0] - Available inventory units.
 * @param {number} [options.leadTimeDays=3] - Supplier replenishment lead time.
 * @returns {object} Forecast metrics, 7-day projection, and restock recommendation.
 */
export function runDemandForecast(history, options = {}) {
  const alpha = clamp(options.alpha ?? 0.45, 0.05, 0.95);
  const beta = clamp(options.beta ?? 0.25, 0.05, 0.95);
  const horizonDays = clamp(Math.round(options.horizonDays ?? 7), 1, 30);
  const currentStock = Math.max(0, Number(options.currentStock) || 0);
  const leadTimeDays = Math.max(1, Number(options.leadTimeDays) || 3);

  const ordered = [...(history || [])].sort((a, b) =>
    String(a.sale_date).localeCompare(String(b.sale_date))
  );

  if (ordered.length === 0) {
    return {
      alpha,
      beta,
      historyCount: 0,
      avgDailyDemand: 0,
      recent3DayAvg: 0,
      priorAvg: 0,
      demandGrowthPct: 0,
      wmaNextDay: 0,
      trendSlope: 0,
      trendDirection: 'Stabil',
      mae: 0,
      mape: 0,
      fitted: [],
      forecastDays: [],
      projectedHorizonDemand: 0,
      recommendedOrderQty: 0,
    };
  }

  const values = ordered.map((row) => Math.max(0, Number(row.qty_sold) || 0));
  const dates = ordered.map((row) => String(row.sale_date));

  // Initialize level & trend for Holt's method
  let level = values[0];
  let trend = values.length > 1 ? values[1] - values[0] : 0;

  const fitted = [];
  const absErrors = [];
  const pctErrors = [];

  for (let t = 0; t < values.length; t += 1) {
    const predicted = t === 0 ? values[0] : Math.max(0, level + trend);
    const actual = values[t];
    const absErr = Math.abs(actual - predicted);

    if (t > 0) {
      absErrors.push(absErr);
      if (actual > 0) {
        pctErrors.push((absErr / actual) * 100);
      }
    }

    fitted.push({
      date: dates[t],
      actual,
      predicted: Number(predicted.toFixed(2)),
    });

    if (t > 0) {
      const prevLevel = level;
      level = alpha * actual + (1 - alpha) * (level + trend);
      trend = beta * (level - prevLevel) + (1 - beta) * trend;
    }
  }

  const mae = absErrors.length
    ? Number((absErrors.reduce((s, x) => s + x, 0) / absErrors.length).toFixed(2))
    : 0;
  const mape = pctErrors.length
    ? Number((pctErrors.reduce((s, x) => s + x, 0) / pctErrors.length).toFixed(1))
    : 0;

  const wmaNextDay = computeWeightedMovingAverage(values, 5);
  const lastDate = dates[dates.length - 1];
  const forecastDays = [];
  let projectedHorizonDemand = 0;

  for (let h = 1; h <= horizonDays; h += 1) {
    const rawHolt = Math.max(0, level + h * trend);
    // Dampen extreme trends softly past day 4 for SME stability
    const dampening = h > 4 ? 0.85 : 1;
    const holtForecast = Number((Math.max(0, level + h * trend * dampening)).toFixed(2));
    // Blend confidence interval from empirical MAE
    const margin = Math.max(1, Number((mae * Math.sqrt(h) * 0.9).toFixed(1)));
    projectedHorizonDemand += holtForecast;

    forecastDays.push({
      dayOffset: h,
      date: addDaysIso(lastDate, h),
      holtForecast,
      wmaBaseline: wmaNextDay,
      lowerBound: Number(Math.max(0, rawHolt - margin).toFixed(1)),
      upperBound: Number((rawHolt + margin).toFixed(1)),
    });
  }

  const avgDailyDemand = Number(
    (values.reduce((s, x) => s + x, 0) / values.length).toFixed(2)
  );
  const recentWindow = values.slice(-Math.min(3, values.length));
  const priorWindow = values.slice(0, Math.max(1, values.length - recentWindow.length));
  const recent3DayAvg = Number(
    (recentWindow.reduce((s, x) => s + x, 0) / recentWindow.length).toFixed(2)
  );
  const priorAvg = Number(
    (priorWindow.reduce((s, x) => s + x, 0) / priorWindow.length).toFixed(2)
  );

  const demandGrowthPct =
    priorAvg > 0
      ? Number((((recent3DayAvg - priorAvg) / priorAvg) * 100).toFixed(1))
      : recent3DayAvg > 0
        ? 100
        : 0;

  const trendSlope = Number(trend.toFixed(2));
  let trendDirection = 'Stabil';
  if (trendSlope >= 0.4 || demandGrowthPct >= 12) {
    trendDirection = 'Naik';
  } else if (trendSlope <= -0.4 || demandGrowthPct <= -12) {
    trendDirection = 'Turun';
  }

  // Target stock = demand over (leadTime + 7d review cycle) + 1.2 * empirical MAE safety buffer
  const targetWindowDays = leadTimeDays + horizonDays;
  const projectedDailyRate = projectedHorizonDemand / horizonDays;
  const safetyBuffer = Math.ceil(mae * 1.2 + projectedDailyRate);
  const targetStock = Math.ceil(projectedDailyRate * targetWindowDays + safetyBuffer);
  const recommendedOrderQty = Math.max(0, targetStock - currentStock);

  return {
    alpha,
    beta,
    historyCount: values.length,
    avgDailyDemand,
    recent3DayAvg,
    priorAvg,
    demandGrowthPct,
    wmaNextDay,
    trendSlope,
    trendDirection,
    mae,
    mape,
    fitted,
    forecastDays,
    projectedHorizonDemand: Number(projectedHorizonDemand.toFixed(1)),
    recommendedOrderQty,
  };
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function addDaysIso(isoDate, days) {
  const base = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) {
    return `+${days}h`;
  }
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}
