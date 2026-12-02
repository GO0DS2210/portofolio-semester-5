import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { api } from '../api.js';

function daysUntil(targetIso) {
  const now = new Date('2026-12-02T00:00:00Z');
  const tgt = new Date(`${targetIso}T00:00:00Z`);
  return Math.round((tgt - now) / (1000 * 60 * 60 * 24));
}

function buildMessages(partner, profile) {
  const name = profile?.fullName || 'Bagus Adri Nur Faizin';
  const nim = profile?.nim || '2403040158';
  const pitch = partner?.pitch;
  const focus = pitch?.pitchTitle || 'pengembangan sistem web dan modul analitik data';

  const whatsapp = `Assalamu'alaikum / Selamat pagi Bapak/Ibu tim ${partner.name}.

Perkenalkan, saya ${name} (NIM ${nim}), mahasiswa S1 Teknik Informatika Universitas Muhammadiyah Purwokerto yang akan masuk Semester 6 pada Februari 2027.

Saya bermaksud menanyakan ketersediaan slot Kerja Praktik (KP) untuk periode Februari–Mei 2027 di ${partner.name}. Minat dan bekal teknis saya berfokus pada pengembangan aplikasi web/backend (Node.js/React/SQL), pengujian otomatis (node:test & k6), serta integrasi Applied AI (forecasting & fuzzy logic).

Sebagai gambaran kesiapan teknis, saya sudah membangun prototipe aplikasi full-stack "StokCerdas Banyumas" (REST API, basis data 3NF, modul prediksi stok & sistem keputusan fuzzy, lengkap dengan unit test).

Jika berkesempatan diterima, ada 3 hal yang ingin saya konfirmasikan sesuai aturan KP prodi kami:
1. Apakah ada mentor IT/developer yang dapat membimbing pengerjaan proyek?
2. Apakah memungkinkan menangani 1 proyek/modul spesifik yang boleh didokumentasikan & didemokan pada Seminar KP (tidak terbentur NDA penuh)?
3. Apakah jam kerja KP dapat menyesuaikan jadwal 4 mata kuliah wajib Semester 6 (hybrid atau penyesuaian jam kelas)?

Jika diperkenankan, saya siap mengirimkan CV 1 halaman, tautan portofolio, dan surat pengantar resmi dari Fakultas Teknik dan Sains UMP. Terima kasih banyak atas waktunya.`;

  const emailSubject = `Permohonan Informasi Slot Kerja Praktik (KP) Feb–Mei 2027 — ${name} (Teknik Informatika UMP)`;
  const emailBody = `Yth. Bapak/Ibu Pimpinan / Tim HRD & Engineering
${partner.name}
di ${partner.location}

Dengan hormat,
Saya ${name} (NIM ${nim}), mahasiswa Program Studi Teknik Informatika Fakultas Teknik dan Sains Universitas Muhammadiyah Purwokerto (UMP) yang telah memenuhi prasyarat akademik KP (>100 SKS, masuk Semester 6 pada Februari 2027).

Melalui email ini, saya bermaksud mengajukan permohonan kesempatan Kerja Praktik (KP) untuk periode Februari–Mei 2027 di ${partner.name}. Fokus kompetensi yang sedang saya dalami adalah Rekayasa Perangkat Lunak (Node.js, React, basis data relasional 3NF), Quality Assurance (automated testing & performance testing k6), serta Applied AI (demand forecasting & fuzzy decision support).

Sebagai bukti kesiapan, saya menyertakan CV 1 halaman dan studi kasus aplikasi full-stack "StokCerdas Banyumas" yang mencakup rancangan 3NF, modul prediksi, serta suite pengujian otomatis. Untuk kebutuhan akademik KP TI UMP (durasi tuntas 1 semester sebelum batas nilai awal Juli 2027), saya sangat mengharapkan bimbingan mentor teknis serta penugasan satu fitur/proyek terukur yang dapat didemokan saat Seminar KP kampus (non-NDA penuh).

Apabila tersedia kuota untuk periode awal 2027, saya siap segera memproses Surat Pengantar resmi dari TU Fakultas Teknik dan Sains UMP dan mengikuti tahap seleksi atau wawancara singkat.

Hormat saya,
${name}
NIM ${nim} · S1 Teknik Informatika UMP
Kontak: ${profile?.phone || '[Isi No. WhatsApp]'} | ${profile?.email || '[Isi Email]'}
Portofolio / GitHub: ${profile?.github || '[Isi URL GitHub]'}`;

  const proposalPitch = `IDE PROYEK KP 1 SEMESTER (NON-NDA) — UNTUK ${partner.name.toUpperCase()}
Judul Tawaran: ${focus}

1. Kesesuaian Kebutuhan Mitra
${pitch?.problemFit || partner.tech_focus}

2. Ruang Lingkup Terukur (Target Tuntas 1 Semester: Feb–Mei 2027)
${pitch?.scope1Semester || 'Merancang, membangun, dan menguji satu modul aplikasi terukur.'}

3. Target Luaran Akademik & Teknis
- Proposal KP disahkan pembimbing & mitra (Feb–Mar 2027)
- Implementasi kode bersih + skema basis data 3NF + modul analitik/AI
- Bukti uji fungsional otomatis (node:test) & uji performa (k6)
- Demo aplikasi pada Seminar KP TI UMP (Mei 2027) & serah terima ke mitra

4. Catatan Verifikasi Sebelum Mulai
${pitch?.nonNdaNote || 'Pastikan persetujuan Lampiran 2, Lampiran 3, dan Lampiran 4 amplop tertutup.'}`;

  return { whatsapp, emailSubject, emailBody, proposalPitch };
}

export function KpCommandView({ kpKit, portfolio, onRefreshAll }) {
  const partners = kpKit?.partners || [];
  const checklist = kpKit?.checklist || [];
  const milestones = kpKit?.milestones || [];
  const courses = kpKit?.courses;
  const krsPlan = kpKit?.krsPlan;
  const validStatuses = kpKit?.validPartnerStatuses || [];
  const profile = portfolio?.profile;

  const [selectedPartnerId, setSelectedPartnerId] = useState(
    partners[0]?.id || 'puskomedia'
  );
  const [messageTab, setMessageTab] = useState('wa');
  const [copiedType, setCopiedType] = useState('');
  const [statusFeedback, setStatusFeedback] = useState('');

  const selectedPartner =
    partners.find((p) => p.id === selectedPartnerId) || partners[0] || null;

  const [partnerEdit, setPartnerEdit] = useState({
    status: selectedPartner?.status || 'Belum Dihubungi',
    lastContactDate: selectedPartner?.last_contact_date || '',
    notes: selectedPartner?.notes || '',
  });

  function selectPartner(p) {
    setSelectedPartnerId(p.id);
    setPartnerEdit({
      status: p.status,
      lastContactDate: p.last_contact_date,
      notes: p.notes,
    });
    setStatusFeedback('');
  }

  const messages = useMemo(
    () => (selectedPartner ? buildMessages(selectedPartner, profile) : null),
    [selectedPartner, profile]
  );

  // KRS SKS Calculation
  const selectedElectives = krsPlan?.selectedElectives || [];
  const includeKp = krsPlan?.includeKp !== false;
  const mandatorySks = 11; // 4 MK wajib Sem 6
  const kpSks = includeKp ? 2 : 0;
  const electiveSks = selectedElectives.length * 3;
  const totalSem6Sks = mandatorySks + kpSks + electiveSks;

  async function toggleElective(code) {
    const exists = selectedElectives.includes(code);
    const next = exists
      ? selectedElectives.filter((c) => c !== code)
      : [...selectedElectives, code];
    await api.saveKrsPlan({ ...krsPlan, selectedElectives: next, includeKp });
    await onRefreshAll();
  }

  async function handleSavePartnerCrm(e) {
    e.preventDefault();
    if (!selectedPartner) return;
    setStatusFeedback('');
    try {
      await api.updatePartner(selectedPartner.id, partnerEdit);
      await onRefreshAll();
      setStatusFeedback(`Status lamaran ${selectedPartner.name} tersimpan.`);
    } catch (err) {
      setStatusFeedback(err.message);
    }
  }

  async function handleToggleCheck(item) {
    await api.toggleChecklistItem(item.id, !item.completed);
    await onRefreshAll();
  }

  async function copyContent(text, label) {
    await navigator.clipboard.writeText(text);
    setCopiedType(label);
    setTimeout(() => setCopiedType(''), 1800);
  }

  const completedCount = checklist.filter((c) => c.completed).length;

  return (
    <div>
      <div className="section-header-row" style={{ marginBottom: 16 }}>
        <div>
          <h1>KP Command Center — Teknik Informatika UMP</h1>
          <p className="section-desc">
            Pusat eksekusi 7 minggu menuju KRS Semester 6 (20 Januari 2027): lacak kuota &amp;
            lamaran mitra Purwokerto, salin draf outreach, hitung beban SKS, dan tuntaskan
            syarat Stopmap Folio Biru.
          </p>
        </div>
        <span className="status-pill status-neutral tabular">
          <Calendar size={14} aria-hidden="true" />
          <span>{daysUntil('2027-01-20')} hari menuju KRS Sem 6</span>
        </span>
      </div>

      {/* Key UMP Timeline Strip */}
      <div className="kpi-bar">
        <div className="kpi-cell">
          <div className="kpi-label">KRS Semester 6</div>
          <div className="kpi-value">20 Jan 2027</div>
          <div className="kpi-sub">Ditutup 2 Feb 2027</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Kuliah Semester 6</div>
          <div className="kpi-value">15 Feb 2027</div>
          <div className="kpi-sub">UAS 21 Jun – 2 Jul 2027</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Batas Nilai KP Masuk</div>
          <div className="kpi-value">9 Jul 2027</div>
          <div className="kpi-sub">Lewat 1 sem = KRS ulang</div>
        </div>
        <div className="kpi-cell">
          <div className="kpi-label">Checklist Stopmap Biru</div>
          <div className="kpi-value">
            {completedCount} / {checklist.length}
          </div>
          <div className="kpi-sub">Syahadah LPPI sudah aman</div>
        </div>
      </div>

      {/* Partner CRM & Outreach Generator */}
      <section className="section-block" style={{ marginTop: 0 }} aria-labelledby="crm-heading">
        <div className="section-header-row">
          <div>
            <h2 id="crm-heading">Radar Mitra Lokal &amp; Generator Outreach KP</h2>
            <p className="section-desc">
              Pilih mitra dari daftar di kiri untuk mencatat progres lamaran sekaligus
              menyiapkan pesan WhatsApp, Email, dan Proposal Pitch 1-Halaman khusus mitra
              tersebut.
            </p>
          </div>
        </div>

        <div className="ops-grid-2">
          {/* Partner List */}
          <div className="sheet">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Prioritas &amp; Instansi</th>
                    <th>Fokus Teknis</th>
                    <th>Status Lamaran</th>
                  </tr>
                </thead>
                <tbody>
                  {partners.map((p) => {
                    const isSel = selectedPartner?.id === p.id;
                    let badgeTone = 'status-neutral';
                    if (p.status.includes('Diterima')) badgeTone = 'status-safe';
                    else if (p.status === 'Wawancara' || p.status === 'Kirim Surat Pengantar')
                      badgeTone = 'status-warning';
                    else if (p.status === 'Ditolak / Penuh') badgeTone = 'status-critical';

                    return (
                      <tr
                        key={p.id}
                        className={isSel ? 'is-selected-row' : ''}
                        style={{ cursor: 'pointer' }}
                        onClick={() => selectPartner(p)}
                      >
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                            #{p.priority_rank} {p.name}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                            {p.category} · {p.location}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.82rem', maxWidth: 260 }}>{p.tech_focus}</td>
                        <td>
                          <span className={`status-pill ${badgeTone}`}>{p.status}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Panel: Selected Partner CRM + Pitch Scripts */}
          {selectedPartner ? (
            <div className="sheet panel-pad">
              <div className="panel-title-row">
                <div>
                  <h3>{selectedPartner.name}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                    {selectedPartner.contact_info}
                  </div>
                </div>
                <a
                  href={selectedPartner.portal_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  <span>Buka Portal</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>

              <form
                onSubmit={handleSavePartnerCrm}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  paddingBottom: 16,
                  borderBottom: '1px solid var(--border-hairline)',
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 10 }}>
                  <label className="field-group">
                    <span className="field-label">Status Progres</span>
                    <select
                      className="select"
                      value={partnerEdit.status}
                      onChange={(e) =>
                        setPartnerEdit({ ...partnerEdit, status: e.target.value })
                      }
                    >
                      {validStatuses.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field-group">
                    <span className="field-label">Tanggal Kontak Terakhir</span>
                    <input
                      type="date"
                      className="input"
                      value={partnerEdit.lastContactDate}
                      onChange={(e) =>
                        setPartnerEdit({ ...partnerEdit, lastContactDate: e.target.value })
                      }
                    />
                  </label>
                </div>

                <label className="field-group">
                  <span className="field-label">Catatan Follow-Up / Kontak PIC</span>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 86 }}
                    value={partnerEdit.notes}
                    onChange={(e) =>
                      setPartnerEdit({ ...partnerEdit, notes: e.target.value })
                    }
                  />
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Simpan Status Mitra
                  </button>
                  {statusFeedback ? (
                    <span style={{ fontSize: '0.82rem', color: 'var(--status-safe-ink)' }}>
                      {statusFeedback}
                    </span>
                  ) : null}
                </div>
              </form>

              {/* Outreach Tabs */}
              <div className="subtabs" style={{ marginBottom: 12 }}>
                <button
                  type="button"
                  className={`subtab-btn ${messageTab === 'wa' ? 'is-active' : ''}`}
                  onClick={() => setMessageTab('wa')}
                >
                  <MessageSquare size={14} aria-hidden="true" />
                  <span>Draf WhatsApp</span>
                </button>
                <button
                  type="button"
                  className={`subtab-btn ${messageTab === 'email' ? 'is-active' : ''}`}
                  onClick={() => setMessageTab('email')}
                >
                  <Mail size={14} aria-hidden="true" />
                  <span>Email Formal</span>
                </button>
                <button
                  type="button"
                  className={`subtab-btn ${messageTab === 'pitch' ? 'is-active' : ''}`}
                  onClick={() => setMessageTab('pitch')}
                >
                  <span>Proposal Pitch 1 Hal</span>
                </button>
              </div>

              {messages && messageTab === 'wa' ? (
                <div>
                  <pre className="code-block" style={{ whiteSpace: 'pre-wrap', maxHeight: 280 }}>
                    {messages.whatsapp}
                  </pre>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10 }}
                    onClick={() => copyContent(messages.whatsapp, 'wa')}
                  >
                    {copiedType === 'wa' ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedType === 'wa' ? 'Pesan WA Tersalin' : 'Salin Pesan WhatsApp'}</span>
                  </button>
                </div>
              ) : null}

              {messages && messageTab === 'email' ? (
                <div>
                  <div
                    className="sheet-subtle"
                    style={{ padding: 10, fontSize: '0.82rem', marginBottom: 8 }}
                  >
                    <strong>Subjek:</strong> {messages.emailSubject}
                  </div>
                  <pre className="code-block" style={{ whiteSpace: 'pre-wrap', maxHeight: 250 }}>
                    {messages.emailBody}
                  </pre>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10 }}
                    onClick={() =>
                      copyContent(
                        `Subjek: ${messages.emailSubject}\n\n${messages.emailBody}`,
                        'email'
                      )
                    }
                  >
                    {copiedType === 'email' ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedType === 'email' ? 'Email Tersalin' : 'Salin Subjek & Isi Email'}</span>
                  </button>
                </div>
              ) : null}

              {messages && messageTab === 'pitch' ? (
                <div>
                  <pre className="code-block" style={{ whiteSpace: 'pre-wrap', maxHeight: 280 }}>
                    {messages.proposalPitch}
                  </pre>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10 }}
                    onClick={() => copyContent(messages.proposalPitch, 'pitch')}
                  >
                    {copiedType === 'pitch' ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedType === 'pitch' ? 'Pitch Tersalin' : 'Salin Proposal Pitch'}</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* Bottom Split: KRS Planner + Stopmap Biru Checklist */}
      <div className="ops-grid-equal section-block">
        {/* KRS Sem 6 SKS Balancer */}
        <section className="sheet panel-pad" aria-labelledby="krs-heading">
          <div className="panel-title-row">
            <div>
              <h2 id="krs-heading" style={{ fontSize: '1.15rem' }}>
                Simulator Beban KRS Semester 6
              </h2>
              <p style={{ fontSize: '0.86rem', marginTop: 4 }}>
                Target aman agar KP tidak bentrok 4 MK wajib: <strong>16–19 SKS</strong>.
                Tanyakan ke DPA izin lintas peminatan RPL &amp; AI sebelum input KRS.
              </p>
            </div>
            <span
              className={`status-pill ${
                totalSem6Sks <= 19 ? 'status-safe' : 'status-warning'
              }`}
            >
              Total: {totalSem6Sks} SKS
            </span>
          </div>

          {totalSem6Sks > 19 ? (
            <div
              className="status-warning"
              style={{
                padding: '10px 12px',
                borderRadius: 4,
                fontSize: '0.84rem',
                marginBottom: 14,
                display: 'flex',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <AlertTriangle size={16} aria-hidden="true" />
              <span>
                Total &ge; 20 SKS berisiko padat saat magang KP di hari kerja. Pertimbangkan
                menggeser 1 MK pilihan ke Semester 7/8.
              </span>
            </div>
          ) : null}

          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
            MK Wajib Semester 6 (11 SKS) + KP (2 SKS)
          </div>
          <ul className="ledger-bullets" style={{ marginBottom: 16 }}>
            {courses?.mandatory?.map((m) => (
              <li key={m.code}>
                <span className="mono">{m.code}</span> {m.name} ({m.sks} SKS)
              </li>
            ))}
            <li>
              <span className="mono">{courses?.kp?.code}</span>{' '}
              <strong>{courses?.kp?.name} ({courses?.kp?.sks} SKS)</strong>
            </li>
          </ul>

          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: 8 }}>
            Pilih 1–2 MK Pilihan (RPL &amp; AI Semester Genap):
          </div>
          <div className="hairline-list">
            {[...(courses?.electivesRpl || []), ...(courses?.electivesAi || [])].map((mk) => {
              const checked = selectedElectives.includes(mk.code);
              return (
                <label
                  key={mk.code}
                  className="hairline-row"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 10px',
                    cursor: 'pointer',
                    background: checked ? 'var(--accent-tint)' : 'transparent',
                    fontSize: '0.85rem',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleElective(mk.code)}
                    />
                    <span>
                      <span className="mono" style={{ fontSize: '0.78rem' }}>
                        {mk.code}
                      </span>{' '}
                      {mk.name}
                    </span>
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    {mk.sks} SKS · {mk.tag}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Stopmap Biru & Timeline Checklist */}
        <section className="sheet panel-pad" aria-labelledby="chk-heading">
          <div className="panel-title-row">
            <div>
              <h2 id="chk-heading" style={{ fontSize: '1.15rem' }}>
                Checklist Administrasi KP &amp; Stopmap Biru
              </h2>
              <p style={{ fontSize: '0.86rem', marginTop: 4 }}>
                Disarikan dari <code className="mono">Panduan_KP_TI_UMP.pptx</code> (Revisi 01)
                dan SK Kalender Akademik UMP 2026/2027.
              </p>
            </div>
          </div>

          <div className="hairline-list">
            {checklist.map((item) => (
              <label
                key={item.id}
                className="hairline-row"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '10px 6px',
                  cursor: 'pointer',
                  background: item.completed ? '#f8fafc' : 'transparent',
                }}
              >
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => handleToggleCheck(item)}
                  style={{ marginTop: 4 }}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      textDecoration: item.completed ? 'line-through' : 'none',
                      color: item.completed ? 'var(--ink-muted)' : 'var(--ink-primary)',
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                    {item.detail}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginTop: 3 }}>
                    {item.phase} · Ref: {item.required_ref}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <div style={{ marginTop: 18 }}>
            <h3 style={{ fontSize: '0.94rem', marginBottom: 8 }}>
              Tonggak Jadwal Resmi UMP 2026/2027
            </h3>
            <div className="hairline-list">
              {milestones.map((m) => (
                <div
                  key={m.id}
                  className="hairline-row"
                  style={{
                    fontSize: '0.82rem',
                    padding: '8px 0',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                    {m.label} — <span className="mono">{m.dateWindow}</span>
                  </div>
                  <div style={{ color: 'var(--ink-secondary)', marginTop: 2 }}>{m.note}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
