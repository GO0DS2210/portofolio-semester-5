import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Layers,
  Terminal,
} from 'lucide-react';

const CATEGORIES = ['Semua', 'Analisis Sistem', 'QA & Testing', 'Applied AI', 'Keamanan Siber'];

export function PortfolioView({ portfolio, health, products, onNavigate, onJumpDemoTab }) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [expandedId, setExpandedId] = useState('kafe-senja-ads');

  const profile = portfolio?.profile;
  const proofs = portfolio?.courseworkProofs || [];
  const filteredProofs =
    selectedCategory === 'Semua'
      ? proofs
      : proofs.filter((item) => item.category === selectedCategory);

  const urgentItems = products.filter((p) => p.fuzzy?.priorityTone === 'critical');

  return (
    <div>
      {/* First Viewport: Asymmetric Engineering Monograph */}
      <section className="hero-monograph" aria-labelledby="hero-heading">
        <div>
          <h1 id="hero-heading">
            Rekayasa Perangkat Lunak dan Applied AI siap pakai untuk tim IT lokal.
          </h1>
          <p className="hero-lead">
            Mahasiswa Teknik Informatika FTS Universitas Muhammadiyah Purwokerto
            (Semester 5 menuju Semester 6) dengan bekal terverifikasi pada pengembangan
            backend Node.js, perancangan basis data relasional 3NF, pengujian otomatis
            (node:test &amp; k6), serta implementasi prediksi dan logika fuzzy yang dapat
            diuji langsung.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('demo')}
            >
              <Cpu size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>Buka Demo Live StokCerdas</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('cv')}
            >
              <FileText size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>Lihat &amp; Cetak CV 1 Halaman</span>
            </button>
          </div>
        </div>

        {/* Right Side: Live Backend & Proof Telemetry */}
        <aside className="sheet hero-telemetry" aria-label="Status sistem langsung">
          <div className="telemetry-header">
            <h2 className="panel-h2">Verifikasi Sistem Langsung</h2>
            <span className={`status-pill ${health?.dbReady ? 'status-safe' : 'status-neutral'}`}>
              {health?.dbReady ? 'API & SQLite Aktif' : 'Memeriksa API'}
            </span>
          </div>

          <div className="telemetry-list">
            <div className="telemetry-row">
              <span>Runtime &amp; Storage</span>
              <span className="telemetry-val">
                {health?.nodeVersion || 'Node.js'} · node:sqlite
              </span>
            </div>
            <div className="telemetry-row">
              <span>SKU Simulasi di SQLite</span>
              <span className="telemetry-val">{products.length} produk · 3NF</span>
            </div>
            <div className="telemetry-row">
              <span>Deteksi Fuzzy Segera Restock</span>
              <span className="telemetry-val">
                {urgentItems.length} SKU prioritas tinggi
              </span>
            </div>
            <div className="telemetry-row">
              <span>Target KP Semester 6</span>
              <span className="telemetry-val">Purwokerto / Banyumas</span>
            </div>
            <div className="telemetry-row">
              <span>Syarat SKS KP</span>
              <span className="telemetry-val">
                {profile?.sksStatus?.includes('100') ? '> 100 SKS · Memenuhi' : (profile?.sksStatus || '> 100 SKS')}
              </span>
            </div>
          </div>

          <div style={{ marginTop: 18, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onJumpDemoTab('ai')}
            >
              Inspeksi Fuzzy Rule Trace
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onJumpDemoTab('qa')}
            >
              Jalankan node:test
            </button>
          </div>
        </aside>
      </section>

      {/* Flagship Project Spotlight */}
      <section className="section-block" aria-labelledby="spotlight-heading">
        <div className="section-header-row">
          <div>
            <h2 id="spotlight-heading">Studi Kasus Utama: StokCerdas Banyumas</h2>
            <p className="section-desc">
              Satu aplikasi full-stack yang menyatukan empat bidang minat teknis untuk
              kebutuhan software house dan divisi aplikasi instansi.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('demo')}
          >
            Eksplor Aplikasi Lengkap
          </button>
        </div>

        <div className="sheet spotlight-grid">
          <div>
            <h3>Mengapa dibangun untuk lamaran KP?</h3>
            <p style={{ marginTop: 8 }}>
              Alih-alih mengirim CV berisi daftar bahasa pemrograman saja, StokCerdas
              memperagakan bagaimana saya merancang skema 3NF, menulis REST API dengan
              transaksi SQLite, menanamkan algoritma peramalan permintaan dan Fuzzy Logic
              transparan, lalu memverifikasinya dengan unit test otomatis dan skrip k6.
            </p>
            <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onJumpDemoTab('ops')}
              >
                <Layers size={15} aria-hidden="true" />
                <span>CRUD &amp; Order</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onJumpDemoTab('ai')}
              >
                <Cpu size={15} aria-hidden="true" />
                <span>Forecast &amp; Fuzzy</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onJumpDemoTab('system')}
              >
                <Database size={15} aria-hidden="true" />
                <span>ERD 3NF &amp; SQL</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onJumpDemoTab('qa')}
              >
                <FlaskConical size={15} aria-hidden="true" />
                <span>node:test &amp; k6</span>
              </button>
            </div>
          </div>

          <div className="pillar-list">
            <div className="pillar-item">
              <span className="pillar-key">Coding</span>
              <span>Express REST API + React 19 + SQLite transaksi atomik</span>
            </div>
            <div className="pillar-item">
              <span className="pillar-key">Rancang Sistem</span>
              <span>Normalisasi 3NF (4 tabel), Flowchart dataflow AI, DDL SQL</span>
            </div>
            <div className="pillar-item">
              <span className="pillar-key">Olah Data &amp; AI</span>
              <span>Holt Double Exponential Smoothing + 12-rule Sugeno FIS</span>
            </div>
            <div className="pillar-item">
              <span className="pillar-key">Uji App &amp; QA</span>
              <span>10 automated tests (node:test), latency probe &amp; skrip k6</span>
            </div>
          </div>
        </div>
      </section>

      {/* Coursework Proof Ledger (Interactive Index Table) */}
      <section className="section-block" aria-labelledby="proofs-heading">
        <div className="section-header-row">
          <div>
            <h2 id="proofs-heading">Rekam Bukti Proyek &amp; Praktikum TI UMP</h2>
            <p className="section-desc">
              Daftar pekerjaan nyata dari semester 5 yang mendasari kesiapan teknis KP.
              Klik baris untuk melihat artefak dan relevansi industri.
            </p>
          </div>
          <div className="filter-bar" role="group" aria-label="Filter kategori bukti teknis">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${selectedCategory === cat ? 'is-selected' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="sheet">
          <div className="ledger-list">
            {filteredProofs.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <div key={item.id} className="ledger-item">
                  <button
                    type="button"
                    className="ledger-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                  >
                    <span className="ledger-cat">{item.category}</span>
                    <span className="ledger-title">{item.title}</span>
                    <span className="ledger-course">{item.course}</span>
                    <span className="ledger-toggle">
                      <span>{isOpen ? 'Tutup' : 'Detail'}</span>
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="ledger-drawer">
                      <p>{item.summary}</p>
                      <ul className="ledger-bullets">
                        {item.deliverables.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          flexWrap: 'wrap',
                          paddingTop: 6,
                          fontSize: '0.84rem',
                        }}
                      >
                        <span style={{ color: 'var(--ink-secondary)' }}>
                          <strong>Relevansi KP:</strong> {item.relevanceToKp}
                        </span>
                        <span className="mono" style={{ color: 'var(--ink-muted)', fontSize: '0.78rem' }}>
                          <Terminal size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                          {item.folderRef}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
