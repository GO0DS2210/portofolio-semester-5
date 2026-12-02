import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { STUDENT_PROFILE_DEFAULTS } from './data/verifiedEvidence.js';

/**
 * Opens and initializes the 3NF SQLite database using Node 24's built-in node:sqlite.
 * Seeds realistic synthetic Banyumas UMKM inventory data, verified KP targets,
 * and TI UMP Stopmap Biru prerequisites idempotently on first run.
 *
 * @param {string} [dbFilePath] - File path or ':memory:' for automated tests.
 * @returns {DatabaseSync}
 */
export function initDatabase(dbFilePath) {
  const defaultDir = process.env.VERCEL
    ? os.tmpdir()
    : path.resolve(process.cwd(), 'data');
  const targetPath = dbFilePath || path.join(defaultDir, 'kp_launchpad.sqlite');

  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      target_margin_pct REAL NOT NULL DEFAULT 20.0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category_id INTEGER NOT NULL,
      unit TEXT NOT NULL,
      current_stock INTEGER NOT NULL DEFAULT 0,
      reorder_point INTEGER NOT NULL DEFAULT 10,
      lead_time_days INTEGER NOT NULL DEFAULT 3,
      unit_cost INTEGER NOT NULL DEFAULT 0,
      unit_price INTEGER NOT NULL DEFAULT 0,
      criticality_score INTEGER NOT NULL DEFAULT 5,
      is_synthetic INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS daily_sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      sale_date TEXT NOT NULL,
      qty_sold INTEGER NOT NULL DEFAULT 0,
      note TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(product_id, sale_date)
    );

    CREATE TABLE IF NOT EXISTS restock_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      ordered_qty INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Diajukan',
      ai_urgency_score REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS kp_partners (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      portal_url TEXT NOT NULL,
      contact_info TEXT NOT NULL,
      tech_focus TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Belum Dihubungi',
      last_contact_date TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      priority_rank INTEGER NOT NULL DEFAULT 99
    );

    CREATE TABLE IF NOT EXISTS kp_checklist (
      id TEXT PRIMARY KEY,
      phase TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      required_ref TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS profile_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  seedInitialData(db);
  return db;
}

function seedInitialData(db) {
  const existingCat = db.prepare('SELECT COUNT(*) AS cnt FROM categories').get();
  if (existingCat.cnt === 0) {
    seedInventoryDemo(db);
  }

  const existingPartners = db.prepare('SELECT COUNT(*) AS cnt FROM kp_partners').get();
  if (existingPartners.cnt === 0) {
    seedKpPartners(db);
  }

  const existingChecklist = db.prepare('SELECT COUNT(*) AS cnt FROM kp_checklist').get();
  if (existingChecklist.cnt === 0) {
    seedKpChecklist(db);
  }

  const existingProfile = db.prepare('SELECT COUNT(*) AS cnt FROM profile_settings').get();
  if (existingProfile.cnt === 0) {
    const insertPref = db.prepare(
      'INSERT OR IGNORE INTO profile_settings (key, value) VALUES (?, ?)'
    );
    insertPref.run('profile_json', JSON.stringify(STUDENT_PROFILE_DEFAULTS));
    insertPref.run(
      'krs_plan_json',
      JSON.stringify({
        selectedElectives: ['2103043243', '2103043244'],
        includeKp: true,
        targetMaxSks: 19,
      })
    );
  }
}

function seedInventoryDemo(db) {
  const insertCat = db.prepare(
    'INSERT INTO categories (name, target_margin_pct) VALUES (?, ?)'
  );
  const catIds = {
    'Bahan Pokok': insertCat.run('Bahan Pokok', 14).lastInsertRowid,
    'Kopi & Olahan Lokal': insertCat.run('Kopi & Olahan Lokal', 32).lastInsertRowid,
    'Kemasan & Supplies': insertCat.run('Kemasan & Supplies', 24).lastInsertRowid,
  };

  // Synthetic SME Banyumas items covering critical surge, watch, steady, and surplus scenarios
  const seedProducts = [
    {
      sku: 'BMS-GMK-01',
      name: 'Gula Merah Kelapa Banyumas (1 kg)',
      category_id: catIds['Bahan Pokok'],
      unit: 'pak',
      current_stock: 18,
      reorder_point: 30,
      lead_time_days: 3,
      unit_cost: 19500,
      unit_price: 25000,
      criticality_score: 9,
      series: [9, 10, 11, 10, 12, 13, 12, 14, 15, 16, 17, 18, 20, 22],
    },
    {
      sku: 'BMS-TMN-02',
      name: 'Tepung Mendoan Racik Purwokerto (500 g)',
      category_id: catIds['Bahan Pokok'],
      unit: 'bungkus',
      current_stock: 34,
      reorder_point: 35,
      lead_time_days: 2,
      unit_cost: 8500,
      unit_price: 12000,
      criticality_score: 8,
      series: [12, 13, 12, 14, 13, 15, 16, 15, 17, 18, 19, 20, 21, 23],
    },
    {
      sku: 'BMS-KPK-03',
      name: 'Kopi Robusta Kalibagor Sangrai (250 g)',
      category_id: catIds['Kopi & Olahan Lokal'],
      unit: 'pouch',
      current_stock: 46,
      reorder_point: 20,
      lead_time_days: 4,
      unit_cost: 28000,
      unit_price: 42000,
      criticality_score: 7,
      series: [7, 8, 7, 9, 8, 8, 9, 8, 9, 10, 9, 10, 10, 11],
    },
    {
      sku: 'BMS-BPW-04',
      name: 'Beras Pandan Wangi Premium (5 kg)',
      category_id: catIds['Bahan Pokok'],
      unit: 'sak',
      current_stock: 14,
      reorder_point: 22,
      lead_time_days: 4,
      unit_cost: 68000,
      unit_price: 78500,
      criticality_score: 10,
      series: [6, 7, 6, 7, 8, 7, 8, 8, 9, 9, 8, 10, 10, 11],
    },
    {
      sku: 'BMS-CUP-05',
      name: 'Kemasan Cup & Lid 16oz (Isi 50)',
      category_id: catIds['Kemasan & Supplies'],
      unit: 'slop',
      current_stock: 85,
      reorder_point: 25,
      lead_time_days: 3,
      unit_cost: 18000,
      unit_price: 24000,
      criticality_score: 4,
      series: [11, 10, 11, 9, 10, 9, 8, 9, 8, 8, 7, 8, 7, 7],
    },
    {
      sku: 'BMS-MNY-06',
      name: 'Minyak Goreng Kemasan Pouch (2 L)',
      category_id: catIds['Bahan Pokok'],
      unit: 'pouch',
      current_stock: 62,
      reorder_point: 28,
      lead_time_days: 2,
      unit_cost: 31000,
      unit_price: 36500,
      criticality_score: 8,
      series: [12, 11, 12, 12, 13, 12, 11, 12, 12, 13, 12, 12, 13, 12],
    },
  ];

  const insertProd = db.prepare(`
    INSERT INTO products (
      sku, name, category_id, unit, current_stock, reorder_point,
      lead_time_days, unit_cost, unit_price, criticality_score, is_synthetic
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  const insertSale = db.prepare(
    'INSERT INTO daily_sales (product_id, sale_date, qty_sold, note) VALUES (?, ?, ?, ?)'
  );

  // Anchor 14-day synthetic window ending 2026-12-01
  const baseDate = new Date('2026-11-18T00:00:00Z');
  for (const item of seedProducts) {
    const productId = insertProd.run(
      item.sku,
      item.name,
      item.category_id,
      item.unit,
      item.current_stock,
      item.reorder_point,
      item.lead_time_days,
      item.unit_cost,
      item.unit_price,
      item.criticality_score
    ).lastInsertRowid;

    for (let i = 0; i < item.series.length; i += 1) {
      const d = new Date(baseDate);
      d.setUTCDate(baseDate.getUTCDate() + i);
      const iso = d.toISOString().slice(0, 10);
      insertSale.run(productId, iso, item.series[i], 'Data simulasi UMKM');
    }
  }

  db.prepare(`
    INSERT INTO restock_orders (product_id, ordered_qty, status, ai_urgency_score, notes)
    VALUES (1, 95, 'Menunggu Persetujuan', 92.4, 'Rekomendasi otomatis AI — tren permintaan naik menjelang akhir tahun')
  `).run();
}

function seedKpPartners(db) {
  const partners = [
    {
      id: 'puskomedia',
      name: 'PT Puskomedia Indonesia Kreatif',
      category: 'Software House & ISP Lokal',
      location: 'Purwokerto, Banyumas',
      portal_url: 'https://www.puskomedia.co.id/karier',
      contact_info: 'Laman Karier Resmi / Program Talenta Muda Digital',
      tech_focus: 'Pengembangan Web & Mobile, Infrastruktur Jaringan (Jartaplok), Tim Developer Aktif',
      status: 'Belum Dihubungi',
      last_contact_date: '',
      notes: 'Prioritas #1: Terbukti menerima mahasiswa KP Teknik Informatika (Web Developer). Cek kuota Feb–Mei 2027 & fleksibilitas jam terhadap 4 MK wajib.',
      priority_rank: 1,
    },
    {
      id: 'oemah_website',
      name: 'Oemah Website',
      category: 'Software House Lokal',
      location: 'Purwokerto, Banyumas',
      portal_url: 'https://oemahwebsite.com/magang/',
      contact_info: 'Formulir Magang Resmi oemahwebsite.com/magang/',
      tech_focus: 'Website, Sistem Informasi Berbasis Web (PHP Framework), Aplikasi Android',
      status: 'Belum Dihubungi',
      last_contact_date: '',
      notes: 'Prioritas #2: Rutin menerima peserta KP IT kampus sekitar (kapasitas ~3–6 orang). Tanyakan kuota awal 2027 & tanda tangan berkas KP UMP.',
      priority_rank: 2,
    },
    {
      id: 'dinkominfo',
      name: 'Dinkominfo Kab. Banyumas (SimpelMagang)',
      category: 'Instansi Pemerintah Daerah',
      location: 'Purwokerto, Banyumas',
      portal_url: 'https://simpelmagang.dinkominfo.banyumaskab.go.id/kuota',
      contact_info: '(0281) 632338 · dinkominfo@banyumaskab.go.id',
      tech_focus: 'Bidang Aplikasi Informatika (kapasitas 10/bln) & Bidang Statistik/Persandian/TIK (7/bln)',
      status: 'Belum Dihubungi',
      last_contact_date: '',
      notes: 'Prioritas #3: Status Des 2026–Jun 2027 terisi sebagian; wajib cek tombol Cek Sisa Kuota untuk Feb–Mei 2027.',
      priority_rank: 3,
    },
    {
      id: 'arrazy',
      name: 'Arrazy Inovasi',
      category: 'Software House Lokal',
      location: 'Sokaraja, Banyumas',
      portal_url: 'https://arrazyinovasi.com',
      contact_info: 'Kontak resmi situs arrazyinovasi.com',
      tech_focus: 'Sistem Bisnis Custom (Order, Stok, CRM) & Aplikasi Android/iOS',
      status: 'Belum Dihubungi',
      last_contact_date: '',
      notes: 'Cadangan RPL: Bidang order/stok/CRM cocok dengan proyek StokCerdas. Perlu konfirmasi ketersediaan slot KP & badan hukum.',
      priority_rank: 4,
    },
    {
      id: 'ethos',
      name: 'PT Ethos Kreatif Indonesia',
      category: 'Perusahaan Swasta / IT & Data',
      location: 'Purwokerto, Banyumas',
      portal_url: 'https://karir.ethos.co.id',
      contact_info: 'HRD Department IT / Data Support',
      tech_focus: 'Data Engineering (Airflow/DBT), Data Pipeline, Visualisasi & Keamanan Data',
      status: 'Belum Dihubungi',
      last_contact_date: '',
      notes: 'Cadangan Data/AI: Fokus pipeline & analitik kuat, perlu konfirmasi ke HRD apakah membuka slot KP mahasiswa awal 2027.',
      priority_rank: 5,
    },
    {
      id: 'bps_banyumas',
      name: 'BPS Kabupaten Banyumas',
      category: 'Instansi Layanan Data Publik',
      location: 'Purwokerto, Banyumas',
      portal_url: 'https://banyumaskab.bps.go.id',
      contact_info: 'Kantor BPS Kabupaten Banyumas',
      tech_focus: 'Pengolahan Data Statistik & Sistem Informasi',
      status: 'Belum Dihubungi',
      last_contact_date: '',
      notes: 'Cadangan Data: Terbukti menerima KP Informatika. Pastikan durasi & jalur pengajuan mandiri sebelum minta surat pengantar.',
      priority_rank: 6,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO kp_partners (
      id, name, category, location, portal_url, contact_info, tech_focus, status, last_contact_date, notes, priority_rank
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of partners) {
    stmt.run(
      p.id,
      p.name,
      p.category,
      p.location,
      p.portal_url,
      p.contact_info,
      p.tech_focus,
      p.status,
      p.last_contact_date,
      p.notes,
      p.priority_rank
    );
  }
}

function seedKpChecklist(db) {
  const items = [
    {
      id: 'chk-sks-ipk',
      phase: '1. Syarat Akademik & Persiapan Awal',
      title: 'Pastikan KHS Akhir Sem 5: SKS Lulus > 100 & IPK >= 2.76',
      detail: 'Cetak/unduh KRS & KHS semester terakhir dari sia.ump.ac.id setelah nilai keluar.',
      required_ref: 'Panduan Akademik FTS hal. 120 PDF / PPT KP Rev.01',
      completed: 1,
    },
    {
      id: 'chk-izin-dpa',
      phase: '1. Syarat Akademik & Persiapan Awal',
      title: 'Konfirmasi Izin KRS KP di Semester Genap ke DPA / TU FTS',
      detail: 'Karena KP di buku panduan tercantum di Sem VII (Gasal), pastikan prodi mengizinkan pengambilan KP di KRS Sem 6.',
      required_ref: 'Konfirmasi Prodi / DPA',
      completed: 0,
    },
    {
      id: 'chk-pembimbing',
      phase: '1. Syarat Akademik & Persiapan Awal',
      title: 'Konsultasi Kelayakan Lokasi & Ide Proyek ke Pembimbing KP',
      detail: 'Daftar pembimbing KP ditetapkan setelah UAS Sem 5 / awal Sem 6. Bawa daftar 3 target utama & demo StokCerdas.',
      required_ref: 'Panduan KP TI UMP PPT',
      completed: 0,
    },
    {
      id: 'chk-seminar-5x',
      phase: '2. Syarat Wajib Stopmap Folio BIRU',
      title: 'Kartu Kehadiran Mengikuti Seminar KP Mahasiswa Lain (Min. 5x)',
      detail: 'Ambil kartu hadir di TU FTS. Untuk sesi online, simpan screenshot wajah penyaji dan wajah sendiri.',
      required_ref: 'Kartu Hadir TU FTS (Min. 5x)',
      completed: 0,
    },
    {
      id: 'chk-sertif-ilmiah',
      phase: '2. Syarat Wajib Stopmap Folio BIRU',
      title: 'Fotokopi Sertifikat Kegiatan Ilmiah di Luar KP (Min. 1x)',
      detail: 'Ikuti minimal 1 seminar, pelatihan, atau workshop resmi bertema IT/akademik dan simpan sertifikatnya.',
      required_ref: 'Sertifikat Seminar / Workshop',
      completed: 0,
    },
    {
      id: 'chk-surat-pengantar',
      phase: '2. Syarat Wajib Stopmap Folio BIRU',
      title: 'Ajukan Surat Pengantar Pencarian Lokasi ke TU FTS',
      detail: 'Kirim bersama CV 1 halaman, link portofolio GitHub/demo, dan gambaran proyek non-NDA.',
      required_ref: 'TU FTS UMP',
      completed: 0,
    },
    {
      id: 'chk-berkas-biru',
      phase: '2. Syarat Wajib Stopmap Folio BIRU',
      title: 'Lengkapi Berkas Pendaftaran Stopmap Folio Warna BIRU',
      detail: 'Isi: Formulir Lampiran 1, Fotokopi KTM, Kwitansi Registrasi SKS KP, KRS & KHS sia.ump.ac.id, Surat Izin Mitra (Lampiran 2), Kartu Hadir 5x, Sertifikat Ilmiah -> tanda tangan Kaprodi.',
      required_ref: 'Stopmap Folio BIRU',
      completed: 0,
    },
    {
      id: 'chk-bimbingan-5x',
      phase: '3. Eksekusi Proyek & Seminar KP (Maks. 1 Semester)',
      title: 'Penuhi Kartu Bimbingan Dosen Pembimbing (Min. 5x)',
      detail: 'Bawa kartu bimbingan setiap konsultasi selama Feb–Apr 2027 agar target 5x tuntas sebelum Mei 2027.',
      required_ref: 'Kartu Bimbingan Min. 5x',
      completed: 0,
    },
    {
      id: 'chk-daftar-seminar',
      phase: '3. Eksekusi Proyek & Seminar KP (Maks. 1 Semester)',
      title: 'Berkas Pendaftaran Seminar KP (Target Mei 2027)',
      detail: 'Lampiran 11, bukti bayar, KTM, kartu bimbingan >=5x, persetujuan pembimbing, Surat Selesai KP (Lampiran 3), Penilaian Mitra amplop tertutup (Lampiran 4), serahkan laporan H-2 ke penguji + ajak >=5 peserta seprodi.',
      required_ref: 'Stopmap Folio BIRU Seminar',
      completed: 0,
    },
    {
      id: 'chk-revisi-kuning',
      phase: '3. Eksekusi Proyek & Seminar KP (Maks. 1 Semester)',
      title: 'Revisi, Hard Cover KUNING MUDA & Distribusi 4 Eksemplar',
      detail: 'Maksimal 1 bulan setelah seminar (lewat = seminar ulang!) & sebelum batas input nilai 9 Juli 2027. Syahadah LPPI sudah aman untuk KKN, hindari Semester Antara.',
      required_ref: 'Hard Cover Kuning Muda (4 Eksemplar)',
      completed: 0,
    },
  ];

  const stmt = db.prepare(`
    INSERT INTO kp_checklist (id, phase, title, detail, required_ref, completed)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const item of items) {
    stmt.run(item.id, item.phase, item.title, item.detail, item.required_ref, item.completed);
  }
}
