import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Skrip Performance Testing (Load & Stress Test) untuk StokCerdas Banyumas API.
 * Disusun mengikuti pola praktikum Performance Testing k6 (PPLJM Pertemuan 11).
 *
 * Cara menjalankan secara lokal (setelah server aktif di port 3001):
 *   k6 run tests/k6-load.js
 */
export const options = {
  stages: [
    { duration: '10s', target: 15 }, // Ramp-up beban pengguna normal
    { duration: '20s', target: 40 }, // Peak load testing
    { duration: '10s', target: 0 },  // Ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'], // 95% request wajib di bawah 200ms
    http_req_failed: ['rate<0.01'],   // Error rate maksimal < 1%
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3001';

export default function () {
  const health = http.get(`${BASE_URL}/api/health`);
  check(health, {
    'health status 200': (r) => r.status === 200,
    'db ready true': (r) => r.json('dbReady') === true,
  });

  const products = http.get(`${BASE_URL}/api/products`);
  check(products, {
    'products status 200': (r) => r.status === 200,
    'has forecast payload': (r) => r.json('products.0.forecast.forecastDays.length') === 7,
  });

  const simPayload = JSON.stringify({
    currentStock: 16,
    avgDailyDemand: 14,
    leadTimeDays: 3,
    demandGrowthPct: 32,
    criticalityScore: 9,
  });
  const sim = http.post(`${BASE_URL}/api/analytics/simulate`, simPayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  check(sim, {
    'simulate status 200': (r) => r.status === 200,
    'fuzzy score valid': (r) => r.json('evaluation.urgencyScore') >= 0,
  });

  sleep(0.5);
}
