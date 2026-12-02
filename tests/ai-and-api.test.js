import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWeightedMovingAverage,
  runDemandForecast,
} from '../server/ai/forecasting.js';
import {
  evaluateFuzzyRestockPriority,
  mfTrapLeft,
  mfTriangle,
  mfTrapRight,
} from '../server/ai/fuzzyRestock.js';
import { createApp } from '../server/app.js';

// =========================================================================
// 1. Unit Tests — Demand Forecasting Engine (WMA + Holt's Double Smoothing)
// =========================================================================

test('computeWeightedMovingAverage mengembalikan 0 untuk input kosong', () => {
  assert.equal(computeWeightedMovingAverage([]), 0);
});

test('computeWeightedMovingAverage memberi bobot lebih besar ke hari terbaru', () => {
  // Series [10, 20, 30] with weights [1, 2, 3] => (10 + 40 + 90)/6 = 23.33
  assert.equal(computeWeightedMovingAverage([10, 20, 30], 3), 23.33);
});

test('runDemandForecast mendeteksi tren naik dan menghitung rekomendasi restock', () => {
  const history = [
    { sale_date: '2026-11-20', qty_sold: 8 },
    { sale_date: '2026-11-21', qty_sold: 10 },
    { sale_date: '2026-11-22', qty_sold: 12 },
    { sale_date: '2026-11-23', qty_sold: 14 },
    { sale_date: '2026-11-24', qty_sold: 16 },
    { sale_date: '2026-11-25', qty_sold: 18 },
    { sale_date: '2026-11-26', qty_sold: 20 },
  ];
  const res = runDemandForecast(history, {
    currentStock: 15,
    leadTimeDays: 3,
    horizonDays: 7,
  });

  assert.equal(res.trendDirection, 'Naik');
  assert.ok(res.trendSlope > 0, 'Trend slope harus positif');
  assert.equal(res.forecastDays.length, 7);
  assert.ok(res.projectedHorizonDemand > 100, 'Proyeksi 7 hari harus mengikuti tren naik');
  assert.ok(res.recommendedOrderQty > 0, 'Stok kritis harus memicu rekomendasi order > 0');
  assert.ok(res.mae >= 0 && res.mape >= 0);
});

test('runDemandForecast menangani riwayat kosong dengan aman', () => {
  const res = runDemandForecast([], { currentStock: 20, leadTimeDays: 2 });
  assert.equal(res.historyCount, 0);
  assert.equal(res.trendDirection, 'Stabil');
  assert.equal(res.recommendedOrderQty, 0);
});

// =========================================================================
// 2. Unit Tests — Fuzzy Inference System (Membership & Rule Trace)
// =========================================================================

test('Fungsi keanggotaan fuzzy mematuhi nilai batas [0, 1]', () => {
  assert.equal(mfTrapLeft(0.5, 0.85, 1.55), 1);
  assert.equal(mfTrapLeft(1.6, 0.85, 1.55), 0);
  assert.equal(mfTriangle(1.65, 0.9, 1.65, 2.5), 1);
  assert.equal(mfTriangle(0.9, 0.9, 1.65, 2.5), 0);
  assert.equal(mfTrapRight(3.0, 1.85, 2.8), 1);
});

test('evaluateFuzzyRestockPriority mengklasifikasikan stok kritis + lonjakan sebagai Segera Restock', () => {
  const res = evaluateFuzzyRestockPriority({
    currentStock: 10,
    avgDailyDemand: 15,
    leadTimeDays: 3,
    demandGrowthPct: 45,
    criticalityScore: 9,
  });

  assert.equal(res.priorityLabel, 'Segera Restock');
  assert.equal(res.priorityTone, 'critical');
  assert.ok(res.urgencyScore >= 70);
  assert.ok(res.firedRules.some((r) => r.id === 'R1'));
});

test('evaluateFuzzyRestockPriority mengklasifikasikan stok melimpah + permintaan turun sebagai Aman', () => {
  const res = evaluateFuzzyRestockPriority({
    currentStock: 180,
    avgDailyDemand: 5,
    leadTimeDays: 3,
    demandGrowthPct: -20,
    criticalityScore: 3,
  });

  assert.equal(res.priorityLabel, 'Aman');
  assert.equal(res.priorityTone, 'safe');
  assert.ok(res.urgencyScore < 42);
});

test('evaluateFuzzyRestockPriority aman terhadap stok 0 (tidak NaN/Infinity)', () => {
  const res = evaluateFuzzyRestockPriority({
    currentStock: 0,
    avgDailyDemand: 0,
    leadTimeDays: 2,
    demandGrowthPct: 0,
    criticalityScore: 5,
  });
  assert.ok(Number.isFinite(res.urgencyScore));
  assert.equal(res.inputs.coverageDays, 0);
});

// =========================================================================
// 3. Integration Tests — Express REST API + In-Memory SQLite Transaction
// =========================================================================

async function startTestServer() {
  const app = createApp({ dbPath: ':memory:' });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, baseUrl };
}

test('API Integration: health, seeded products, create SKU, record sale, restock fulfillment', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => server.close());

  // 1. Health check
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.status, 'ok');
  assert.equal(healthData.productCount, 6);

  // 2. Fetch enriched products
  const prodRes = await fetch(`${baseUrl}/api/products`);
  assert.equal(prodRes.status, 200);
  const { products } = await prodRes.json();
  assert.equal(products.length, 6);
  assert.ok(products[0].forecast.forecastDays.length === 7);
  assert.ok(products[0].fuzzy.firedRules.length > 0);

  // 3. Validation guard on duplicate SKU
  const dupRes = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sku: 'BMS-GMK-01',
      name: 'Duplikat Tes',
      categoryId: 1,
    }),
  });
  assert.equal(dupRes.status, 409);

  // 4. Create new SKU
  const createRes = await fetch(`${baseUrl}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sku: 'BMS-TEST-99',
      name: 'Keripik Tempe Purwokerto',
      categoryId: 2,
      unit: 'pak',
      currentStock: 25,
      reorderPoint: 15,
      leadTimeDays: 2,
      unitCost: 12000,
      unitPrice: 18000,
      criticalityScore: 7,
      initialDailyAvg: 10,
    }),
  });
  assert.equal(createRes.status, 201);
  const createdBody = await createRes.json();
  const newId = createdBody.product.id;
  assert.equal(createdBody.product.sku, 'BMS-TEST-99');
  assert.equal(createdBody.product.is_synthetic, false);

  // 5. Record daily sale and confirm atomic stock deduction
  const saleRes = await fetch(`${baseUrl}/api/sales`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: newId,
      saleDate: '2026-12-02',
      qtySold: 10,
      note: 'Order testing',
    }),
  });
  assert.equal(saleRes.status, 201);
  const saleData = await saleRes.json();
  assert.equal(saleData.product.current_stock, 15);

  // 6. Create & fulfill restock order
  const orderRes = await fetch(`${baseUrl}/api/restock-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: newId,
      orderedQty: 30,
      aiUrgencyScore: saleData.product.fuzzy.urgencyScore,
    }),
  });
  assert.equal(orderRes.status, 201);
  const { order } = await orderRes.json();

  const patchOrderRes = await fetch(`${baseUrl}/api/restock-orders/${order.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Diterima' }),
  });
  assert.equal(patchOrderRes.status, 200);

  const afterRestock = await fetch(`${baseUrl}/api/products`).then((r) => r.json());
  const refreshed = afterRestock.products.find((p) => p.id === newId);
  assert.equal(refreshed.current_stock, 45);
});

test('API Integration: KP Kit partner CRM & Stopmap Biru checklist persistence', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => server.close());

  const kitRes = await fetch(`${baseUrl}/api/kp-kit`);
  assert.equal(kitRes.status, 200);
  const kit = await kitRes.json();
  assert.equal(kit.partners.length, 6);
  assert.equal(kit.checklist.length, 10);

  const patchPartner = await fetch(`${baseUrl}/api/kp-kit/partners/puskomedia`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status: 'Sudah Chat/Email',
      lastContactDate: '2026-12-02',
      notes: 'Mengirim portofolio StokCerdas & tanya kuota Feb 2027',
    }),
  });
  assert.equal(patchPartner.status, 200);
  const partnerData = await patchPartner.json();
  assert.equal(partnerData.partner.status, 'Sudah Chat/Email');

  const patchCheck = await fetch(`${baseUrl}/api/kp-kit/checklist/chk-izin-dpa`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: true }),
  });
  assert.equal(patchCheck.status, 200);
  const checkData = await patchCheck.json();
  assert.equal(checkData.item.completed, true);
});
