import React, { useEffect, useState } from 'react';
import { Printer, Save } from 'lucide-react';
import { api } from '../api.js';

export function CvView({ portfolio, onRefreshAll }) {
  const baseProfile = portfolio?.profile || {};
  const [form, setForm] = useState({
    email: baseProfile.email || '',
    phone: baseProfile.phone || '',
    github: baseProfile.github || '',
    linkedin: baseProfile.linkedin || '',
    sksStatus: baseProfile.sksStatus || '> 100 SKS (memenuhi syarat KP)',
    ipkStatus: baseProfile.ipkStatus || '>= 2.76 (isi angka eksak KHS)',
  });
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState('');

  useEffect(() => {
    if (!portfolio?.profile) return;
    setForm({
      email: portfolio.profile.email || '',
      phone: portfolio.profile.phone || '',
      github: portfolio.profile.github || '',
      linkedin: portfolio.profile.linkedin || '',
      sksStatus: portfolio.profile.sksStatus || '',
      ipkStatus: portfolio.profile.ipkStatus || '',
    });
  }, [portfolio?.profile]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setSaveNote('');
    try {
      await api.updateProfile(form);
      await onRefreshAll();
      setSaveNote('Profil CV tersimpan ke SQLite.');
    } catch (err) {
      setSaveNote(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {/* Toolbar (hidden when printing A4) */}
      <section className="sheet panel-pad cv-editor-toolbar no-print" style={{ marginBottom: 24 }}>
        <div className="panel-title-row">
          <div>
            <h1>CV 1 Halaman Siap Lamar KP</h1>
            <p className="section-desc">
              Lengkapi kontak aktif, GitHub, dan IPK eksak Anda sebelum menekan{' '}
              <strong>Cetak / Simpan PDF (A4)</strong>. Tata letak otomatis bersih saat
              dicetak ke PDF 1 halaman.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />
            <span>Cetak / Simpan PDF (A4)</span>
          </button>
        </div>

        <form onSubmit={handleSaveProfile} style={{ marginTop: 16 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 12,
            }}
          >
            <label className="field-group">
              <span className="field-label">Email Aktif</span>
              <input
                type="text"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Nomor WhatsApp</span>
              <input
                type="text"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">URL GitHub</span>
              <input
                type="text"
                className="input"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">URL LinkedIn</span>
              <input
                type="text"
                className="input"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">Total SKS Lulus</span>
              <input
                type="text"
                className="input"
                value={form.sksStatus}
                onChange={(e) => setForm({ ...form, sksStatus: e.target.value })}
              />
            </label>
            <label className="field-group">
              <span className="field-label">IPK Terakhir</span>
              <input
                type="text"
                className="input"
                value={form.ipkStatus}
                onChange={(e) => setForm({ ...form, ipkStatus: e.target.value })}
              />
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
            <button type="submit" className="btn btn-secondary btn-sm" disabled={saving}>
              <Save size={14} aria-hidden="true" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan CV'}</span>
            </button>
            {saveNote ? (
              <span style={{ fontSize: '0.84rem', color: 'var(--status-safe-ink)' }}>
                {saveNote}
              </span>
            ) : null}
          </div>
        </form>
      </section>

      {/* Printable A4 CV Sheet */}
      <article className="cv-paper" aria-label="Pratinjau CV 1 Halaman">
        <header className="cv-header">
          <h2 style={{ fontSize: '1.5rem', marginBottom: 4 }}>
            BAGUS ADRI NUR FAIZIN
          </h2>
          <div style={{ fontSize: '0.86rem', color: '#3E4C59', fontWeight: 600 }}>
            Mahasiswa S1 Teknik Informatika (Semester 6) · Fokus: Software Engineering (RPL),
            Applied AI &amp; QA Testing
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: '0.8rem',
              color: '#3E4C59',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px 14px',
            }}
          >
            <span>Purwokerto, Banyumas</span>
            <span>{form.phone}</span>
            <span>{form.email}</span>
            <span>{form.github}</span>
            <span>{form.linkedin}</span>
          </div>
        </header>

        <div className="cv-grid">
          {/* Main Left Column (~65ch line measure) */}
          <div>
            <section>
              <h3 className="cv-section-title">Ringkasan Profil</h3>
              <p style={{ fontSize: '0.83rem', color: '#101820', lineHeight: 1.5 }}>
                Mahasiswa Teknik Informatika FTS UMP (NIM 2403040158) yang mendalami siklus
                rekayasa perangkat lunak secara utuh: perancangan sistem &amp; basis data 3NF,
                pengembangan Node.js &amp; React, Applied AI (forecasting &amp; fuzzy logic),
                serta pengujian otomatis (unit &amp; load test). Siap menuntaskan satu proyek
                terukur non-NDA pada Kerja Praktik periode Februari–Mei 2027.
              </p>
            </section>

            <section>
              <h3 className="cv-section-title">Proyek &amp; Praktikum Terverifikasi</h3>

              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.84rem', gap: 8 }}>
                  <span>StokCerdas Banyumas — Inventaris, Forecasting &amp; Fuzzy AI</span>
                  <span className="tabular">2026</span>
                </div>
                <div style={{ fontSize: '0.77rem', color: '#3E4C59', marginBottom: 3 }}>
                  Node.js 24, Express, node:sqlite (3NF), React, Holt Smoothing, Sugeno FIS, k6
                </div>
                <ul style={{ margin: '2px 0 0', paddingLeft: 16, fontSize: '0.81rem', lineHeight: 1.45 }}>
                  <li>
                    Membangun REST API dengan transaksi SQLite atomik untuk pencatatan penjualan
                    harian, SKU stok, dan pengelolaan order restock.
                  </li>
                  <li>
                    Menanamkan peramalan permintaan Holt Double Smoothing (7 hari + MAE/MAPE) serta
                    12-rule Sugeno Fuzzy Logic dengan jejak inferensi transparan.
                  </li>
                  <li>
                    Menyusun 10 automated tests (<code className="mono">node:test</code>) serta skrip
                    load test <code className="mono">k6</code> (p95 &lt; 200ms).
                  </li>
                </ul>
              </div>

              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.84rem', gap: 8 }}>
                  <span>Perancangan Basis Data 3NF — Studi Kasus Kafe Senja Kita</span>
                  <span className="tabular">2026</span>
                </div>
                <div style={{ fontSize: '0.77rem', color: '#3E4C59', marginBottom: 3 }}>
                  Analisis &amp; Desain Sistem · Normalisasi 1NF–3NF, ERD, SQL DDL, Kanban
                </div>
                <ul style={{ margin: '2px 0 0', paddingLeft: 16, fontSize: '0.81rem', lineHeight: 1.45 }}>
                  <li>
                    Menormalisasi sistem kasir menjadi 6 tabel relasional 3NF bebas anomali beserta
                    kamus data, skrip DDL SQL, dan rencana kerja Kanban 6 minggu.
                  </li>
                </ul>
              </div>

              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.84rem', gap: 8 }}>
                  <span>QA Automation, Performance Testing (k6) &amp; Regresi</span>
                  <span className="tabular">2026</span>
                </div>
                <ul style={{ margin: '2px 0 0', paddingLeft: 16, fontSize: '0.81rem', lineHeight: 1.45 }}>
                  <li>
                    Membangun boundary value test suite (<code className="mono">grade.test.js</code>{' '}
                    14/14 lulus), uji beban k6 server HTTP Node.js, serta matriks regression testing
                    untuk 6 modul checkout e-commerce.
                  </li>
                </ul>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.84rem', gap: 8 }}>
                  <span>Komputasi Lunak: Backpropagation 2-2-1 &amp; Naive Bayes</span>
                  <span className="tabular">2026</span>
                </div>
                <ul style={{ margin: '2px 0 0', paddingLeft: 16, fontSize: '0.81rem', lineHeight: 1.45 }}>
                  <li>
                    Memverifikasi perhitungan forward-backward pass ANN Sigmoid (MSE) serta
                    klasifikasi probabilistik Naive Bayes untuk prediksi data akademik.
                  </li>
                </ul>
              </div>
            </section>
          </div>

          {/* Right Sidebar Column: Education, KP Status & Tech Skills */}
          <div>
            <section>
              <h3 className="cv-section-title">Pendidikan</h3>
              <div style={{ fontWeight: 700, fontSize: '0.83rem' }}>
                S1 Teknik Informatika
              </div>
              <div style={{ fontSize: '0.8rem', color: '#3E4C59' }}>
                Universitas Muhammadiyah Purwokerto (FTS)
              </div>
              <div className="tabular" style={{ fontSize: '0.78rem', color: '#52606D', marginTop: 2 }}>
                2024 – Sekarang · NIM 2403040158
              </div>
              <div style={{ fontSize: '0.8rem', marginTop: 6, lineHeight: 1.45 }}>
                <div>
                  <strong>SKS:</strong> {form.sksStatus}
                </div>
                <div>
                  <strong>IPK:</strong> {form.ipkStatus}
                </div>
                <div>
                  <strong>Target KP:</strong> Feb–Mei 2027 (Sem 6)
                </div>
              </div>
            </section>

            <section>
              <h3 className="cv-section-title">Keahlian Teknis</h3>
              <div style={{ fontSize: '0.8rem', lineHeight: 1.48, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <strong>Web &amp; Backend</strong>
                  <div>JavaScript ESM, Node.js, Express REST API, React, HTML/CSS, SQL (SQLite 3NF).</div>
                </div>
                <div>
                  <strong>Applied AI &amp; Data</strong>
                  <div>Demand Forecasting (Holt Smoothing, WMA), Fuzzy Logic (Sugeno), Naive Bayes, Backpropagation ANN.</div>
                </div>
                <div>
                  <strong>QA &amp; Sistem</strong>
                  <div>
                    Automated Testing (<code className="mono">node:test</code>), Load Testing (<code className="mono">k6</code>),
                    Regression Analysis, ERD/Flowchart, Phishing &amp; MFA Hygiene.
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="cv-section-title">Ketersediaan KP</h3>
              <p style={{ fontSize: '0.79rem', color: '#3E4C59', lineHeight: 1.45 }}>
                Siap mulai Februari 2027 (1 semester tuntas sebelum Juni 2027), fleksibel
                berbasis proyek atau hybrid menyesuaikan 4 MK wajib kampus.
              </p>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
