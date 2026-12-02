import React, { useEffect, useState } from 'react';
import { Activity, Check, Copy, Play } from 'lucide-react';
import { api } from '../../api.js';

export function QaBenchmarkTab() {
  const [qaInfo, setQaInfo] = useState(null);
  const [runningTests, setRunningTests] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testError, setTestError] = useState('');

  const [probing, setProbing] = useState(false);
  const [probeStats, setProbeStats] = useState(null);
  const [copiedK6, setCopiedK6] = useState(false);

  useEffect(() => {
    api
      .getQaStatus()
      .then((res) => {
        setQaInfo(res);
        if (res.lastTestRun) setTestResult(res.lastTestRun);
      })
      .catch(() => {});
  }, []);

  async function handleRunTests() {
    setRunningTests(true);
    setTestError('');
    try {
      const res = await api.runTests();
      setTestResult(res);
    } catch (err) {
      setTestError(err.message);
    } finally {
      setRunningTests(false);
    }
  }

  async function handleRunLatencyProbe() {
    setProbing(true);
    const durations = [];
    let failures = 0;
    const totalRequests = 12;

    for (let i = 0; i < totalRequests; i += 1) {
      const t0 = performance.now();
      try {
        if (i % 3 === 0) {
          await api.getHealth();
        } else if (i % 3 === 1) {
          await api.getProducts();
        } else {
          await api.simulateFuzzy({
            currentStock: 14,
            avgDailyDemand: 12,
            leadTimeDays: 3,
            demandGrowthPct: 28,
            criticalityScore: 8,
          });
        }
      } catch {
        failures += 1;
      }
      durations.push(performance.now() - t0);
    }

    const sorted = [...durations].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
    const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] || 0;
    const avg = sorted.reduce((s, x) => s + x, 0) / sorted.length;

    setProbeStats({
      totalRequests,
      failures,
      minMs: sorted[0]?.toFixed(1) || '0',
      p50Ms: p50.toFixed(1),
      p95Ms: p95.toFixed(1),
      avgMs: avg.toFixed(1),
      ranAt: new Date().toLocaleTimeString('id-ID'),
    });
    setProbing(false);
  }

  async function handleCopyK6() {
    if (!qaInfo?.k6Script) return;
    await navigator.clipboard.writeText(qaInfo.k6Script);
    setCopiedK6(true);
    setTimeout(() => setCopiedK6(false), 1800);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="ops-grid-equal">
        {/* Live node:test Execution Panel */}
        <section className="sheet panel-pad" aria-labelledby="qa-unit-heading">
          <div className="panel-title-row">
            <div>
              <h2 id="qa-unit-heading" className="panel-h2">
                Automated Test Suite (node:test)
              </h2>
              <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
                Menjalankan <code className="mono">node --test tests/ai-and-api.test.js</code>{' '}
                langsung di server untuk memverifikasi rumus Forecasting, Fuzzy FIS, dan
                transaksi API SQLite.
              </p>
            </div>
            {testResult ? (
              <span
                className={`status-pill ${
                  testResult.passed ? 'status-safe' : 'status-critical'
                }`}
              >
                {testResult.passed ? 'Semua Test Lulus' : 'Ada Test Gagal'}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={runningTests}
            onClick={handleRunTests}
          >
            <Play size={15} aria-hidden="true" />
            <span>{runningTests ? 'Menjalankan Suite Tes...' : 'Jalankan Suite Tes Sekarang'}</span>
          </button>

          {testError ? (
            <p style={{ color: 'var(--status-critical-ink)', marginTop: 12, fontSize: '0.88rem' }}>
              {testError}
            </p>
          ) : null}

          {testResult ? (
            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.82rem',
                  color: 'var(--ink-muted)',
                  marginBottom: 8,
                }}
              >
                <span>Durasi eksekusi: {testResult.durationMs} ms</span>
                <span className="tabular">
                  {new Date(testResult.ranAt).toLocaleString('id-ID')}
                </span>
              </div>
              <pre className="code-block" style={{ maxHeight: 280 }}>
                {testResult.output}
              </pre>
            </div>
          ) : (
            <p style={{ marginTop: 14, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              Klik tombol di atas saat wawancara/demo untuk membuktikan seluruh unit &amp;
              integration tests lulus secara real-time.
            </p>
          )}
        </section>

        {/* Live Browser Latency Probe */}
        <section className="sheet panel-pad" aria-labelledby="qa-probe-heading">
          <div className="panel-title-row">
            <div>
              <h2 id="qa-probe-heading" className="panel-h2">
                Uji Latensi API Langsung (Live Probe)
              </h2>
              <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
                Mengirim 12 permintaan nyata bergantian ke <code className="mono">/api/health</code>,{' '}
                <code className="mono">/api/products</code>, dan{' '}
                <code className="mono">/api/analytics/simulate</code> untuk mengukur waktu
                respons aktual.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={probing}
            onClick={handleRunLatencyProbe}
          >
            <Activity size={15} aria-hidden="true" />
            <span>{probing ? 'Mengukur Latensi...' : 'Jalankan Probe 12 Request'}</span>
          </button>

          {probeStats ? (
            <div className="kpi-bar" style={{ marginTop: 16, marginBottom: 0 }}>
              <div className="kpi-cell">
                <div className="kpi-label">Median (p50)</div>
                <div className="kpi-value">{probeStats.p50Ms} ms</div>
              </div>
              <div className="kpi-cell">
                <div className="kpi-label">Persentil 95</div>
                <div className="kpi-value">{probeStats.p95Ms} ms</div>
              </div>
              <div className="kpi-cell">
                <div className="kpi-label">Rata-rata</div>
                <div className="kpi-value">{probeStats.avgMs} ms</div>
              </div>
              <div className="kpi-cell">
                <div className="kpi-label">Gagal</div>
                <div className="kpi-value">
                  {probeStats.failures}/{probeStats.totalRequests}
                </div>
              </div>
            </div>
          ) : (
            <p style={{ marginTop: 14, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              Pengukuran dijalankan langsung dari browser Anda ke server Node.js lokal tanpa
              angka statis rekayasa.
            </p>
          )}
        </section>
      </div>

      {/* k6 Performance Testing Script */}
      <section className="sheet panel-pad" aria-labelledby="k6-heading">
        <div className="panel-title-row">
          <div>
            <h2 id="k6-heading" className="panel-h2">
              Skrip Load &amp; Stress Testing Grafana k6
            </h2>
            <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
              Disusun sesuai standar praktikum PPLJM Pertemuan 11 dengan threshold{' '}
              <code className="mono">p(95) &lt; 200ms</code> dan{' '}
              <code className="mono">error rate &lt; 1%</code>. Jalankan via{' '}
              <code className="mono">k6 run tests/k6-load.js</code>.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyK6}>
            {copiedK6 ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedK6 ? 'Tersalin' : 'Salin Skrip k6'}</span>
          </button>
        </div>

        <pre className="code-block">{qaInfo?.k6Script || 'Memuat skrip k6...'}</pre>
      </section>
    </div>
  );
}
