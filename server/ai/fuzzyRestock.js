/**
 * Sugeno Zero-Order Fuzzy Inference System (FIS) for Restock Priority Decision Support.
 * All membership functions, rule weights, and defuzzification calculations are deterministic
 * and fully returned as trace evidence so reviewers can verify every score.
 */

/** Left-shoulder trapezoidal membership function (1 at <= a, 0 at >= b). */
export function mfTrapLeft(x, a, b) {
  if (x <= a) return 1;
  if (x >= b) return 0;
  return Number(((b - x) / (b - a)).toFixed(4));
}

/** Right-shoulder trapezoidal membership function (0 at <= a, 1 at >= b). */
export function mfTrapRight(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  return Number(((x - a) / (b - a)).toFixed(4));
}

/** Triangular membership function peaking at b in [a, c]. */
export function mfTriangle(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return Number(((x - a) / (b - a)).toFixed(4));
  return Number(((c - x) / (c - b)).toFixed(4));
}

const CONSEQUENT_SCORES = {
  Segera: 95,
  Tinggi: 76,
  Sedang: 50,
  Rendah: 18,
};

/**
 * Complete 12-rule domain knowledge base covering Stock Ratio, Demand Growth, and Criticality.
 * Uses min (AND) t-norm and weighted-average Sugeno defuzzification.
 */
const FUZZY_RULES = [
  {
    id: 'R1',
    stock: 'kritis',
    growth: 'melonjak',
    crit: null,
    consequent: 'Segera',
    text: 'IF Stok Kritis AND Permintaan Melonjak THEN Urgensi Segera (95)',
  },
  {
    id: 'R2',
    stock: 'kritis',
    growth: 'stabil',
    crit: 'tinggi',
    consequent: 'Segera',
    text: 'IF Stok Kritis AND Permintaan Stabil AND Kritikalitas Tinggi THEN Urgensi Segera (95)',
  },
  {
    id: 'R3',
    stock: 'kritis',
    growth: 'stabil',
    crit: 'sedang',
    consequent: 'Segera',
    text: 'IF Stok Kritis AND Permintaan Stabil AND Kritikalitas Sedang THEN Urgensi Segera (95)',
  },
  {
    id: 'R4',
    stock: 'kritis',
    growth: 'stabil',
    crit: 'rendah',
    consequent: 'Tinggi',
    text: 'IF Stok Kritis AND Permintaan Stabil AND Kritikalitas Rendah THEN Urgensi Tinggi (76)',
  },
  {
    id: 'R5',
    stock: 'kritis',
    growth: 'turun',
    crit: null,
    consequent: 'Tinggi',
    text: 'IF Stok Kritis AND Permintaan Turun THEN Urgensi Tinggi (76)',
  },
  {
    id: 'R6',
    stock: 'waspada',
    growth: 'melonjak',
    crit: 'tinggi',
    consequent: 'Segera',
    text: 'IF Stok Waspada AND Permintaan Melonjak AND Kritikalitas Tinggi THEN Urgensi Segera (95)',
  },
  {
    id: 'R7',
    stock: 'waspada',
    growth: 'melonjak',
    crit: 'sedang',
    consequent: 'Tinggi',
    text: 'IF Stok Waspada AND Permintaan Melonjak AND Kritikalitas Sedang THEN Urgensi Tinggi (76)',
  },
  {
    id: 'R8',
    stock: 'waspada',
    growth: 'melonjak',
    crit: 'rendah',
    consequent: 'Sedang',
    text: 'IF Stok Waspada AND Permintaan Melonjak AND Kritikalitas Rendah THEN Urgensi Sedang (50)',
  },
  {
    id: 'R9',
    stock: 'waspada',
    growth: 'stabil',
    crit: null,
    consequent: 'Sedang',
    text: 'IF Stok Waspada AND Permintaan Stabil THEN Urgensi Sedang (50)',
  },
  {
    id: 'R10',
    stock: 'waspada',
    growth: 'turun',
    crit: null,
    consequent: 'Rendah',
    text: 'IF Stok Waspada AND Permintaan Turun THEN Urgensi Rendah (18)',
  },
  {
    id: 'R11',
    stock: 'cukup',
    growth: 'melonjak',
    crit: 'tinggi',
    consequent: 'Sedang',
    text: 'IF Stok Cukup AND Permintaan Melonjak AND Kritikalitas Tinggi THEN Urgensi Sedang (50)',
  },
  {
    id: 'R12',
    stock: 'cukup',
    growth: null,
    crit: null,
    consequent: 'Rendah',
    text: 'IF Stok Cukup THEN Urgensi Rendah (18)',
  },
];

/**
 * Evaluates restock urgency using Fuzzy Inference System.
 *
 * @param {object} params
 * @param {number} params.currentStock - Units currently on hand.
 * @param {number} params.avgDailyDemand - Estimated daily consumption rate (from forecast/history).
 * @param {number} params.leadTimeDays - Supplier lead time in days.
 * @param {number} params.demandGrowthPct - Recent demand shift percentage (-100 to +200).
 * @param {number} params.criticalityScore - Business importance score (1 to 10).
 * @returns {object} Defuzzified score, priority label, memberships, and full rule firing trace.
 */
export function evaluateFuzzyRestockPriority({
  currentStock,
  avgDailyDemand,
  leadTimeDays,
  demandGrowthPct,
  criticalityScore,
}) {
  const safeStock = Math.max(0, Number(currentStock) || 0);
  const safeDailyDemand = Math.max(0.25, Number(avgDailyDemand) || 0);
  const safeLeadTime = Math.max(1, Number(leadTimeDays) || 1);
  const safeGrowth = Number.isFinite(Number(demandGrowthPct)) ? Number(demandGrowthPct) : 0;
  const safeCrit = Math.min(10, Math.max(1, Number(criticalityScore) || 5));

  const coverageDays = Number((safeStock / safeDailyDemand).toFixed(2));
  const stockLeadRatio = Number((coverageDays / safeLeadTime).toFixed(2));

  // Step 1: Fuzzification
  const memberships = {
    stock: {
      kritis: mfTrapLeft(stockLeadRatio, 0.85, 1.55),
      waspada: mfTriangle(stockLeadRatio, 0.9, 1.65, 2.5),
      cukup: mfTrapRight(stockLeadRatio, 1.85, 2.8),
    },
    growth: {
      turun: mfTrapLeft(safeGrowth, -15, 4),
      stabil: mfTriangle(safeGrowth, -12, 4, 24),
      melonjak: mfTrapRight(safeGrowth, 14, 38),
    },
    criticality: {
      rendah: mfTrapLeft(safeCrit, 3, 5.5),
      sedang: mfTriangle(safeCrit, 3.5, 6, 8.5),
      tinggi: mfTrapRight(safeCrit, 6.5, 8.8),
    },
  };

  // Step 2: Rule Evaluation (Mamdani/Sugeno AND = min)
  const firedRules = [];
  let numerator = 0;
  let denominator = 0;

  for (const rule of FUZZY_RULES) {
    const terms = [memberships.stock[rule.stock]];
    if (rule.growth) terms.push(memberships.growth[rule.growth]);
    if (rule.crit) terms.push(memberships.criticality[rule.crit]);

    const strength = Number(Math.min(...terms).toFixed(4));
    if (strength > 0) {
      const z = CONSEQUENT_SCORES[rule.consequent];
      numerator += strength * z;
      denominator += strength;
      firedRules.push({
        id: rule.id,
        text: rule.text,
        consequent: rule.consequent,
        consequentScore: z,
        strength,
        weightedContribution: Number((strength * z).toFixed(2)),
      });
    }
  }

  // Step 3: Defuzzification (Weighted Average)
  const urgencyScore =
    denominator > 0 ? Number((numerator / denominator).toFixed(1)) : 50;

  let priorityLabel = 'Aman';
  let priorityTone = 'safe';
  if (urgencyScore >= 70) {
    priorityLabel = 'Segera Restock';
    priorityTone = 'critical';
  } else if (urgencyScore >= 42) {
    priorityLabel = 'Pantau Ketat';
    priorityTone = 'warning';
  }

  const dominantRule = firedRules.reduce(
    (best, curr) => (!best || curr.strength > best.strength ? curr : best),
    null
  );

  const explanation =
    `Cakupan stok ${coverageDays} hari (${stockLeadRatio}x lead time ${safeLeadTime} hari), ` +
    `perubahan permintaan ${safeGrowth >= 0 ? '+' : ''}${safeGrowth}%, dan kritikalitas ${safeCrit}/10. ` +
    (dominantRule
      ? `Aturan paling dominan ${dominantRule.id} (alpha=${dominantRule.strength}) mendorong status ${priorityLabel}.`
      : `Evaluasi netral menghasilkan status ${priorityLabel}.`);

  return {
    inputs: {
      currentStock: safeStock,
      avgDailyDemand: Number(safeDailyDemand.toFixed(2)),
      leadTimeDays: safeLeadTime,
      coverageDays,
      stockLeadRatio,
      demandGrowthPct: Number(safeGrowth.toFixed(1)),
      criticalityScore: safeCrit,
    },
    memberships,
    firedRules,
    urgencyScore,
    priorityLabel,
    priorityTone,
    explanation,
  };
}
