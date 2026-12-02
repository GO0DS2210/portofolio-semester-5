import { runDemandForecast } from '../ai/forecasting.js';
import { evaluateFuzzyRestockPriority } from '../ai/fuzzyRestock.js';

/**
 * Loads a product with its category, 14-day daily sales history,
 * Holt/WMA demand forecast, and Fuzzy restock evaluation.
 */
export function buildEnrichedProducts(db) {
  const products = db
    .prepare(`
      SELECT
        p.id, p.sku, p.name, p.category_id, c.name AS category_name, c.target_margin_pct,
        p.unit, p.current_stock, p.reorder_point, p.lead_time_days,
        p.unit_cost, p.unit_price, p.criticality_score, p.is_synthetic, p.created_at
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ORDER BY p.id ASC
    `)
    .all();

  const salesStmt = db.prepare(`
    SELECT sale_date, qty_sold, note
    FROM daily_sales
    WHERE product_id = ?
    ORDER BY sale_date ASC
    LIMIT 30
  `);

  return products.map((prod) => {
    const history = salesStmt.all(prod.id);
    const forecast = runDemandForecast(history, {
      currentStock: prod.current_stock,
      leadTimeDays: prod.lead_time_days,
      horizonDays: 7,
    });

    const effectiveDailyDemand =
      forecast.forecastDays.length > 0
        ? forecast.projectedHorizonDemand / forecast.forecastDays.length
        : forecast.avgDailyDemand;

    const fuzzy = evaluateFuzzyRestockPriority({
      currentStock: prod.current_stock,
      avgDailyDemand: Math.max(0.5, effectiveDailyDemand || forecast.avgDailyDemand),
      leadTimeDays: prod.lead_time_days,
      demandGrowthPct: forecast.demandGrowthPct,
      criticalityScore: prod.criticality_score,
    });

    return {
      ...prod,
      is_synthetic: Boolean(prod.is_synthetic),
      history,
      forecast,
      fuzzy,
    };
  });
}

export function getStoredJsonSetting(db, key, fallback) {
  const row = db
    .prepare('SELECT value FROM profile_settings WHERE key = ?')
    .get(key);
  if (!row) return fallback;
  try {
    return { ...fallback, ...JSON.parse(row.value) };
  } catch {
    return fallback;
  }
}

export function setStoredJsonSetting(db, key, value) {
  db.prepare(
    `INSERT INTO profile_settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(key, JSON.stringify(value));
}
