/**
 * Verified Academic Evidence, UMP Informatics KP Rules, and Local Partner Profiles.
 * Grounded strictly in verified student coursework artifacts and UMP official schedules.
 */

export const STUDENT_PROFILE_DEFAULTS = {
  fullName: 'Bagus Adri Nur Faizin',
  nim: '2403040158',
  program: 'Teknik Informatika — Fakultas Teknik dan Sains',
  university: 'Universitas Muhammadiyah Purwokerto (UMP)',
  semesterLabel: 'Semester 5 menuju Semester 6 (Genap 2026/2027)',
  location: 'Purwokerto, Banyumas, Jawa Tengah',
  targetFocus: 'Rekayasa Perangkat Lunak (RPL) · Applied AI · QA Engineering',
  sksStatus: '> 100 SKS (memenuhi syarat KP > 100 SKS)',
  ipkStatus: '>= 2.76 (isi angka eksak KHS terakhir)',
  email: '[Isi email aktif kamu]',
  phone: '[Isi nomor WhatsApp aktif]',
  github: 'https://github.com/GO0DS2210/portofolio-semester-5',
  linkedin: '[https://linkedin.com/in/username-kamu]',
};

export const VERIFIED_COURSEWORK_PROOFS = [
  {
    id: 'kafe-senja-ads',
    title: 'Perancangan Basis Data Relasional 3NF & Sistem Operasional — Kafe Senja Kita',
    category: 'Analisis Sistem',
    course: 'Analisis dan Desain Sistem (UTS Gasal 2026/2027)',
    year: '2026',
    folderRef: 'UTS_ADS_Kafe_Senja_Kita',
    summary:
      'Merancang struktur basis data dari unnormalized form hingga 3NF (6 tabel relasional: Pelanggan, Kasir, Kategori_Menu, Menu, Pesanan, Detail_Pesanan), menyusun ERD, kamus data, skrip SQL DDL, dan papan Kanban eksekusi 6 minggu.',
    deliverables: [
      'Normalisasi bertahap 1NF, 2NF, hingga 3NF tanpa anomali update/insert',
      'Skrip SQL DDL lengkap dengan Primary Key & Foreign Key constraints',
      'ERD visual per tahap normalisasi + kamus data & rencana kerja Kanban',
    ],
    relevanceToKp:
      'Menunjukkan kesiapan merancang arsitektur database bisnis (order, stok, layanan) sebelum masuk tahap coding produksi.',
  },
  {
    id: 'tdd-node-suite',
    title: 'Automated Unit & Boundary Testing Suite (Node.js Native Test Runner)',
    category: 'QA & Testing',
    course: 'Pengujian Perangkat Lunak & Jaminan Mutu',
    year: '2026',
    folderRef: 'praktikum-tdd & praktikum-grade',
    summary:
      'Membangun skenario uji otomatis menggunakan node:test dan node:assert/strict untuk fungsi bisnis (hitungDiskon, kelulusan, tentukanGrade) mencakup uji nilai batas (boundary value analysis), nilai tengah, dan validasi RangeError.',
    deliverables: [
      '14 test case terstruktur pada grade.test.js memverifikasi batas A/B/C/D serta input invalid (-1, 101)',
      'Uji sensitivitas test script terhadap mutasi operator (>= vs >) hingga kembali lulus 14/14',
      'Laporan penjelasan pengujian otomatis terverifikasi',
    ],
    relevanceToKp:
      'Mengurangi bug logika sebelum kode masuk review tim developer di software house.',
  },
  {
    id: 'k6-perf-p11',
    title: 'Performance Testing (Load & Stress Testing) HTTP Server Node.js dengan k6',
    category: 'QA & Testing',
    course: 'Pengujian Perangkat Lunak & Jaminan Mutu (Pertemuan 11)',
    year: '2026',
    folderRef: 'ppljm-performance-p11',
    summary:
      'Membangun server HTTP Node.js lokal dan menguji ketahanan endpoint API terhadap beban virtual users menggunakan Grafana k6 (skenario load testing & stress testing).',
    deliverables: [
      'Target server HTTP Node.js dengan routing status 200 OK dan 404 Not Found JSON',
      'Skrip pengujian performa k6 untuk memantau latensi p95 dan error rate',
      'Dokumentasi analisis hasil beban serta bottleneck server',
    ],
    relevanceToKp:
      'Modal penting untuk memastikan aplikasi web atau API instansi mitra tetap responsif saat diakses ramai.',
  },
  {
    id: 'regression-strategy',
    title: 'Analisis Kebutuhan & Strategi Regression Testing Fitur Checkout E-Commerce',
    category: 'QA & Testing',
    course: 'Pengujian Perangkat Lunak & Jaminan Mutu',
    year: '2026',
    folderRef: 'tugas-regression-testing',
    summary:
      'Memetakan dampak perubahan aturan voucher/diskon kombinasi pada aplikasi e-commerce terhadap 6 modul kritis (checkout, perhitungan harga, promo, stok, pembayaran, riwayat) dan menyusun strategi regresi terprioritas.',
    deliverables: [
      'Matriks analisis keterkaitan 6 modul terdampak perubahan kode',
      'Prioritas test suite regresi untuk mencegah kerusakan fitur eksisting saat rilis baru',
    ],
    relevanceToKp:
      'Membuktikan pemahaman siklus rilis aplikasi produksi di tim software engineering.',
  },
  {
    id: 'soft-computing-ai',
    title: 'Implementasi Jaringan Syaraf Backpropagation (2-2-1), Naive Bayes & Komputasi Lunak',
    category: 'Applied AI',
    course: 'Komputasi Lunak (Semester 5)',
    year: '2026',
    folderRef: 'tugas1_komputasi_lunak & tugas_backpropagation',
    summary:
      'Menyusun pemodelan klasifikasi probabilistik Naive Bayes untuk prediksi kelulusan serta perhitungan forward-backward pass Artificial Neural Network Backpropagation arsitektur 2-2-1 dengan aktivasi Sigmoid dan error MSE.',
    deliverables: [
      'Perhitungan lengkap probabilitas posterior Naive Bayes dan analisis 3 paradigma ML',
      'Formulasi matematis feed-forward, gradien error MSE, dan pembaruan bobot Backpropagation (eta = 0.5)',
      'Dasar fuzzy logic & forecasting yang kini diterapkan langsung pada aplikasi StokCerdas Banyumas',
    ],
    relevanceToKp:
      'Tidak hanya memakai API AI jadi, tetapi memahami dasar matematis di balik fitur prediksi dan sistem pendukung keputusan.',
  },
  {
    id: 'cyber-hygiene',
    title: 'Forensik Header Phishing, Penerapan MFA & Audit Keamanan Perangkat',
    category: 'Keamanan Siber',
    course: 'Kesadaran Keamanan Siber (Pekan 6–11)',
    year: '2026',
    folderRef: 'tugas_pekan6..10 & proposal_kks_pekan11',
    summary:
      'Menganalisis spoofing header email (From vs Reply-To & IP asal), mengimplementasikan MFA & Password Manager, enkripsi drive lokal, audit perangkat, serta menyusun proposal PjBL kampanye keamanan siber.',
    deliverables: [
      'Laporan simulasi deteksi phishing dan inspeksi header SMTP',
      'Praktik pengerasan akun (MFA), enkripsi penyimpanan lokal, dan proposal PjBL edukasi keamanan digital',
    ],
    relevanceToKp:
      'Menjaga higienitas keamanan kode, kredensial API, dan data mitra selama pengerjaan proyek KP.',
  },
];

export const UMP_TIMELINE_MILESTONES = [
  {
    id: 'ms-pembimbing',
    label: 'Penetapan Dosen Pembimbing KP',
    dateWindow: 'Akhir Sem 5 (pasca-UAS) / Awal Sem 6',
    isoTarget: '2027-01-10',
    note: 'Konsultasikan kelayakan 3 target mitra & ide proyek StokCerdas/RPL+AI segera setelah nama pembimbing rilis.',
  },
  {
    id: 'ms-krs',
    label: 'Pengisian KRS Semester 6 (Genap 2026/2027)',
    dateWindow: '20 Januari – 2 Februari 2027',
    isoTarget: '2027-01-20',
    note: 'Target aman 16–19 SKS: 4 MK Wajib (11 SKS) + KP (2 SKS) + 1–2 MK Pilihan (3–6 SKS). Pastikan izin prodi/DPA untuk KP di Semester Genap.',
  },
  {
    id: 'ms-kuliah',
    label: 'Perkuliahan Semester 6 Dimulai',
    dateWindow: '15 Februari – 17 Juni 2027',
    isoTarget: '2027-02-15',
    note: 'Segera tuntaskan proposal KP & kumpulkan kartu bimbingan minimal 5x selama masa eksekusi proyek.',
  },
  {
    id: 'ms-seminar',
    label: 'Target Pelaksanaan Seminar KP',
    dateWindow: 'Akhir Mei – Awal Juni 2027',
    isoTarget: '2027-05-28',
    note: 'Wajib sebelum UAS agar revisi & jilid Hard Cover Kuning Muda (maks 1 bulan) tuntas sebelum batas nilai & KKN.',
  },
  {
    id: 'ms-uas',
    label: 'UAS Semester 6 & Batas Pemasukan Nilai',
    dateWindow: 'UAS 21 Jun – 2 Jul 2027 | Nilai 9 Jul 2027',
    isoTarget: '2027-07-09',
    note: 'KP wajib selesai dalam 1 semester sebelum batas input nilai, jika lewat wajib KRS ulang.',
  },
  {
    id: 'ms-kkn',
    label: 'Persiapan Jeda KKN Reguler (Hindari Semester Antara)',
    dateWindow: 'Perkiraan Juli – Awal Sept 2027 (Sem. Antara: 14 Jul – 13 Agu)',
    isoTarget: '2027-07-20',
    note: 'Syarat KKN tidak mengambil Semester Antara dan sudah punya sertifikat Syahadah LPPI (sudah ditemukan).',
  },
];

export const SEM6_COURSES = {
  mandatory: [
    { code: '2103043229', name: 'Keamanan Sistem', sks: 3, prereq: 'Jaringan Komputer & Kesadaran Keamanan Siber' },
    { code: '2103043230', name: 'Sistem Terdistribusi', sks: 3, prereq: '—' },
    { code: '2103043231', name: 'Seminar Informatika', sks: 2, prereq: '—' },
    { code: '2103043232', name: 'Manajemen Proyek', sks: 3, prereq: '—' },
  ],
  kp: { code: '2103043121', name: 'Kerja Praktik (KP)', sks: 2, prereq: 'SKS > 100 & IPK >= 2.76' },
  electivesRpl: [
    { code: '2103043243', name: 'Pemrograman Berbasis Framework', sks: 3, tag: '*) Wajib Bidang RPL' },
    { code: '2103043244', name: 'Kecerdasan Bisnis', sks: 3, tag: '*) Wajib Bidang RPL' },
    { code: '2103043245', name: 'Manajemen Produk Teknologi Informasi', sks: 3, tag: '*) Wajib Bidang RPL' },
    { code: '2103043246', name: 'Sistem Informasi Akuntansi', sks: 3, tag: '**) MK Pilihan' },
  ],
  electivesAi: [
    { code: '2103043247', name: 'Pembelajaran Mesin', sks: 3, tag: '*) Wajib Bidang AI' },
    { code: '2103043248', name: 'Penalaran Berbasis Kasus', sks: 3, tag: '*) Wajib Bidang AI' },
    { code: '2103043249', name: 'Bio Informatika', sks: 3, tag: '*) Wajib Bidang AI' },
    { code: '2103043250', name: 'Jaringan Syaraf Fuzzy', sks: 3, tag: '**) MK Pilihan' },
  ],
};

export const KP_PITCH_BLUEPRINTS = {
  puskomedia: {
    pitchTitle: 'Modul Analitik Klien & Pengujian Otomatis Aplikasi Web/UMKM',
    problemFit:
      'Cocok dengan fokus PT Puskomedia Indonesia Kreatif dalam pengembangan aplikasi web, mobile, dan ekosistem digital.',
    scope1Semester:
      'Membangun modul dashboard analitik/prediksi kebutuhan atau fitur otomasi layanan pada aplikasi klien/internal (Node.js/Web), dilengkapi skema basis data 3NF, unit test otomatis, dan load testing k6.',
    nonNdaNote:
      'Pastikan sejak awal bersama mentor ada 1 modul/fitur atau dataset simulasi yang diizinkan untuk laporan dan demo Seminar KP.',
  },
  oemah_website: {
    pitchTitle: 'Sistem Informasi Operasional dengan Modul Prediksi & QA Terstruktur',
    problemFit:
      'Selaras dengan layanan Oemah Website membangun website, sistem informasi bisnis, dan aplikasi Android.',
    scope1Semester:
      'Pengembangan modul fitur cerdas (peramalan stok/permintaan atau scoring prioritas berbasis Fuzzy Logic) serta skenario pengujian fungsional & performa untuk proyek sistem informasi yang dapat selesai dalam 1 semester.',
    nonNdaNote:
      'Konfirmasikan kesiapan tim Oemah Website menandatangani Lampiran 2/3/4 KP UMP dan kuota periode Feb–Mei 2027.',
  },
  dinkominfo: {
    pitchTitle: 'Dashboard Analitik Layanan & Klasifikasi/Prediksi Data Publik Banyumas',
    problemFit:
      'Tepat untuk Bidang Aplikasi Informatika atau Bidang Statistik, Persandian & TIK melalui portal SimpelMagang.',
    scope1Semester:
      'Merancang dan membangun modul aplikasi layanan publik atau dashboard monitoring data operasional lengkap dengan indikator prediksi tren/prioritas penanganan serta dokumentasi alur & pengujian.',
    nonNdaNote:
      'Cek sisa kursi aktual bulan Feb–Mei 2027 di simpelmagang.dinkominfo.banyumaskab.go.id/kuota dan ajukan surat pengantar TU FTS lebih awal.',
  },
  arrazy: {
    pitchTitle: 'Modul Order, Inventory Forecasting & Prioritas Restock pada Sistem CRM',
    problemFit:
      'Sangat relevan dengan produk bisnis Arrazy Inovasi di Sokaraja yang menangani sistem order, stok, dan CRM.',
    scope1Semester:
      'Implementasi fitur peramalan permintaan (Holt Smoothing) dan sistem pendukung keputusan restock berbasis Fuzzy Logic ke dalam modul stok/order yang sudah ada atau prototipe modul baru.',
    nonNdaNote:
      'Konfirmasi kesediaan menerima mahasiswa KP UMP, status badan hukum untuk syarat prodi, serta ketersediaan mentor IT.',
  },
  ethos: {
    pitchTitle: 'Data Pipeline Quality Monitor & Dashboard Prediksi Permintaan Produk',
    problemFit:
      'Menyasar Department IT & Data Engineering PT Ethos Kreatif Indonesia di Purwokerto.',
    scope1Semester:
      'Membangun layanan utilitas analitik data / dashboard monitoring kualitas data atau peramalan tren permintaan produk berbasis pipeline yang terukur dalam 1 semester.',
    nonNdaNote:
      'Karena laman resmi biasanya menampilkan lowongan staf, tanyakan langsung ke HRD terkait peluang slot KP mahasiswa TI UMP.',
  },
  bps_banyumas: {
    pitchTitle: 'Aplikasi Pengolahan, Validasi & Visualisasi Tren Data Statistik Daerah',
    problemFit:
      'Sesuai rekam jejak BPS Kab. Banyumas menerima mahasiswa KP Informatika untuk pengolahan data dan sistem informasi.',
    scope1Semester:
      'Pengembangan aplikasi web bantu rekap/validasi data statistik atau dashboard prediksi/klasterisasi indikator daerah dengan pengujian fungsional lengkap.',
    nonNdaNote:
      'Konfirmasi jadwal penerimaan KP mandiri Feb–Jun 2027 dan durasi minimal pelaksanaan dari prodi vs BPS.',
  },
};
