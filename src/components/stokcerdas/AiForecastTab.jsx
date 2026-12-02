import React, { useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { api } from '../../api.js';
import { ForecastChartSvg } from './ForecastChartSvg.jsx';

function MembershipGroup({ title, items }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
        {title}
      </div>
      {items.map(([label, val]) => (
        <div key={label} className="mf-row">
          <span style={{ color: 'var(--ink-secondary)' }}>{label}</span>
          <div className="mf-track" aria-hidden="true">
            <div className="mf-fill" style={{ width: `${Math.round(val * 100)}%` }} />
          </div>
          <span className="mono tabular" style={{ textAlign: 'right', fontSize: '0.8rem' }}>
            {val.toFixed(2)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AiForecastTab({ products, selectedProductId, onSelectProduct, onCreateOrder }) {
  const selected =
    products.find((p) => p.id === selectedProductId) || products[0] || null;

  const [simInput, setSimInput] = useState({
    currentStock: 18,
    avgDailyDemand: 14,
    leadTimeDays: 3,
    demandGrowthPct: 35,
    criticalityScore: 9,
  });
  const [simResult, setSimResult] = useState(null);
  const [simError, setSimError] = useState('');

  useEffect(() => {
    if (!selected) return;
    setSimInput({
      currentStock: selected.current_stock,
      avgDailyDemand: Number(selected.forecast.avgDailyDemand.toFixed(1)),
      leadTimeDays: selected.lead_time_days,
      demandGrowthPct: selected.forecast.demandGrowthPct,
      criticalityScore: selected.criticality_score,
    });
    setSimResult(selected.fuzzy);
  }, [selected?.id]);

  async function runLiveSimulation(nextParams) {
    setSimInput(nextParams);
    setSimError('');
    try {
      const res = await api.simulateFuzzy(nextParams);
      setSimResult(res.evaluation);
    } catch (err) {
      setSimError(err.message);
    }
  }

  if (!selected) {
    return (
      <div className="sheet panel-pad">
        Tambahkan minimal satu produk untuk menjalankan analisis Forecasting &amp; Fuzzy AI.
      </div>
    );
  }

  const activeFuzzy = simResult || selected.fuzzy;
  const fc = selected.forecast;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* SKU Selector & Key Forecast Metrics */}
      <section className="sheet panel-pad" aria-labelledby="forecast-heading">
        <div className="panel-title-row">
          <div>
            <h2 id="forecast-heading" className="panel-h2">
              Peramalan Permintaan 7 Hari (Holt Smoothing &amp; WMA)
            </h2>
            <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
              Menghitung level tren harian (<code className="mono">alpha=0.45, beta=0.25</code>)
              dan membandingkan akurasi historis lewat MAE &amp; MAPE.
            </p>
          </div>
          <div style={{ minWidth: 260 }}>
            <label htmlFor="sku-select-ai" className="field-label" style={{ display: 'block', marginBottom: 4 }}>
              Pilih SKU untuk dianalisis
            </label>
            <select
              id="sku-select-ai"
              className="select"
              value={selected.id}
              onChange={(e) => onSelectProduct(Number(e.target.value))}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="kpi-bar" style={{ marginTop: 16 }}>
          <div className="kpi-cell">
            <div className="kpi-label">Proyeksi 7 Hari</div>
            <div className="kpi-value">
              {fc.projectedHorizonDemand} {selected.unit}
            </div>
            <div className="kpi-sub">
              Arah tren: {fc.trendDirection} (slope {fc.trendSlope >= 0 ? '+' : ''}
              {fc.trendSlope}/hari)
            </div>
          </div>
          <div className="kpi-cell">
            <div className="kpi-label">WMA (5 Hari Terakhir)</div>
            <div className="kpi-value">
              {fc.wmaNextDay} {selected.unit}/hari
            </div>
            <div className="kpi-sub">
              Pertumbuhan terbaru: {fc.demandGrowthPct >= 0 ? '+' : ''}
              {fc.demandGrowthPct}%
            </div>
          </div>
          <div className="kpi-cell">
            <div className="kpi-label">Error Model (MAE / MAPE)</div>
            <div className="kpi-value">
              {fc.mae} · {fc.mape}%
            </div>
            <div className="kpi-sub">Dihitung dari {fc.historyCount} titik historis</div>
          </div>
          <div className="kpi-cell">
            <div className="kpi-label">Saran Kuantitas Order</div>
            <div className="kpi-value">
              {fc.recommendedOrderQty} {selected.unit}
            </div>
            <div className="kpi-sub">
              {fc.recommendedOrderQty > 0 ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 6 }}
                  onClick={() => onCreateOrder(selected)}
                >
                  Ajukan Order AI ({fc.recommendedOrderQty})
                </button>
              ) : (
                'Stok masih mencukupi siklus 7 hari'
              )}
            </div>
          </div>
        </div>

        <ForecastChartSvg forecast={fc} />
      </section>

      {/* Fuzzy Inference System + Interactive What-If Simulator */}
      <div className="ops-grid-equal">
        <section className="sheet panel-pad" aria-labelledby="fuzzy-sim-heading">
          <div className="panel-title-row">
            <div>
              <h2 id="fuzzy-sim-heading" className="panel-h2">
                <SlidersHorizontal
                  size={16}
                  style={{ verticalAlign: '-2px', marginRight: 7 }}
                  aria-hidden="true"
                />
                Simulator What-If Fuzzy Prioritas Restock
              </h2>
              <p style={{ fontSize: '0.86rem', marginTop: 4 }}>
                Ubah variabel di bawah untuk menguji bagaimana mesin Sugeno FIS di server
                menghitung ulang derajat keanggotaan dan skor urgensi secara langsung.
              </p>
            </div>
            <span className={`status-pill status-${activeFuzzy.priorityTone}`}>
              {activeFuzzy.priorityLabel} · {activeFuzzy.urgencyScore}/100
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span className="field-label">Stok Saat Ini ({selected.unit})</span>
                <span className="mono tabular">{simInput.currentStock}</span>
              </div>
              <input
                type="range"
                min="0"
                max="150"
                value={simInput.currentStock}
                onChange={(e) =>
                  runLiveSimulation({ ...simInput, currentStock: Number(e.target.value) })
                }
              />
            </label>

            <label className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span className="field-label">Rata-rata Permintaan Harian</span>
                <span className="mono tabular">{simInput.avgDailyDemand} / hari</span>
              </div>
              <input
                type="range"
                min="1"
                max="40"
                step="0.5"
                value={simInput.avgDailyDemand}
                onChange={(e) =>
                  runLiveSimulation({ ...simInput, avgDailyDemand: Number(e.target.value) })
                }
              />
            </label>

            <label className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span className="field-label">Lead Time Supplier (Hari)</span>
                <span className="mono tabular">{simInput.leadTimeDays} hari</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={simInput.leadTimeDays}
                onChange={(e) =>
                  runLiveSimulation({ ...simInput, leadTimeDays: Number(e.target.value) })
                }
              />
            </label>

            <label className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span className="field-label">Lonjakan / Penurunan Permintaan (%)</span>
                <span className="mono tabular">
                  {simInput.demandGrowthPct >= 0 ? '+' : ''}
                  {simInput.demandGrowthPct}%
                </span>
              </div>
              <input
                type="range"
                min="-40"
                max="80"
                step="1"
                value={simInput.demandGrowthPct}
                onChange={(e) =>
                  runLiveSimulation({
                    ...simInput,
                    demandGrowthPct: Number(e.target.value),
                  })
                }
              />
            </label>

            <label className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span className="field-label">Skor Kritikalitas Bisnis (1–10)</span>
                <span className="mono tabular">{simInput.criticalityScore}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={simInput.criticalityScore}
                onChange={(e) =>
                  runLiveSimulation({
                    ...simInput,
                    criticalityScore: Number(e.target.value),
                  })
                }
              />
            </label>
          </div>

          {simError ? (
            <p style={{ color: 'var(--status-critical-ink)', marginTop: 10, fontSize: '0.85rem' }}>
              {simError}
            </p>
          ) : null}

          <div
            style={{
              marginTop: 18,
              paddingTop: 12,
              borderTop: '1px solid var(--border-hairline)',
              fontSize: '0.86rem',
              color: 'var(--ink-primary)',
            }}
          >
            <strong>Rasional Sistem:</strong> {activeFuzzy.explanation}
          </div>
        </section>

        {/* Membership Fuzzification & Fired Rule Trace */}
        <section className="sheet panel-pad" aria-labelledby="fuzzy-trace-heading">
          <div className="panel-title-row">
            <h2 id="fuzzy-trace-heading" className="panel-h2">
              Jejak Fuzzifikasi &amp; Inferensi Rule Base
            </h2>
            <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Cakupan: {activeFuzzy.inputs.coverageDays}h ({activeFuzzy.inputs.stockLeadRatio}x LT)
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <MembershipGroup
              title="1. Rasio Cakupan Stok terhadap Lead Time"
              items={[
                ['Kritis', activeFuzzy.memberships.stock.kritis],
                ['Waspada', activeFuzzy.memberships.stock.waspada],
                ['Cukup', activeFuzzy.memberships.stock.cukup],
              ]}
            />
            <MembershipGroup
              title="2. Pertumbuhan Permintaan Terbaru"
              items={[
                ['Turun', activeFuzzy.memberships.growth.turun],
                ['Stabil', activeFuzzy.memberships.growth.stabil],
                ['Melonjak', activeFuzzy.memberships.growth.melonjak],
              ]}
            />
            <MembershipGroup
              title="3. Kritikalitas SKU"
              items={[
                ['Rendah', activeFuzzy.memberships.criticality.rendah],
                ['Sedang', activeFuzzy.memberships.criticality.sedang],
                ['Tinggi', activeFuzzy.memberships.criticality.tinggi],
              ]}
            />
          </div>

          <h3 style={{ marginTop: 20, marginBottom: 8, fontSize: '0.9rem' }}>
            Aturan IF-THEN yang Aktif (Defuzzifikasi Sugeno)
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rule</th>
                  <th>Kondisi &amp; Konsekuen</th>
                  <th>Alpha (min)</th>
                  <th>Bobot z</th>
                </tr>
              </thead>
              <tbody>
                {activeFuzzy.firedRules.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.id}</td>
                    <td style={{ fontSize: '0.8rem' }}>{r.text}</td>
                    <td className="mono tabular">{r.strength.toFixed(2)}</td>
                    <td className="mono tabular">{r.consequentScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
