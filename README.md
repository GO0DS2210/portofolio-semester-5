# Bagus Adri Nur Faizin — Portofolio RPL + Applied AI & KP Launchpad (TI UMP)

Repositori full-stack yang menyatukan **bukti kerja teknikal nyata** untuk lamaran Kerja Praktik (KP) Semester 6 Teknik Informatika Universitas Muhammadiyah Purwokerto bersama **StokCerdas Banyumas** (aplikasi manajemen inventaris, peramalan permintaan, dan sistem pendukung keputusan berbasis Fuzzy Logic).

## Fitur Utama

1. **Portofolio & Rekam Bukti Terverifikasi (`#portofolio`)**
   - Status kesehatan sistem live dari Node.js REST API + `node:sqlite`.
   - Daftar bukti praktikum & tugas nyata Semester 5 (Normalisasi 3NF & ERD *Kafe Senja Kita*, *Node.js TDD & Boundary Suite*, *k6 Performance Testing*, *Regression Testing*, *Backpropagation 2-2-1 & Naive Bayes*, *Audit Keamanan Siber*).
2. **Studi Kasus Utama: StokCerdas Banyumas (`#demo`)**
   - **Coding (Full-Stack REST API + SQLite 3NF):** CRUD SKU produk, transaksi penjualan harian dengan pengurangan stok atomik, serta antrean order restock.
   - **Olah Data & Applied AI:**
     - **Holt's Double Exponential Smoothing & Weighted Moving Average (WMA)** untuk proyeksi permintaan 7 hari ke depan lengkap dengan metrik akurasi MAE/MAPE.
     - **Sugeno Zero-Order Fuzzy Inference System (12 aturan IF-THEN)** dengan derajat keanggotaan, jejak aturan aktif transparan, skor urgensi `0–100`, dan simulator *what-if* real-time (`POST /api/analytics/simulate`).
   - **Rancang Sistem:** Diagram arsitektur, ERD 3NF 4 tabel, dan skrip DDL SQL.
   - **Uji App & Performa QA:** Tombol eksekusi live `node --test`, probe latensi API dari browser, serta skrip load testing Grafana `k6` (`tests/k6-load.js`).
3. **CV ATS 1 Halaman Siap Cetak A4 (`#cv`)**
   - Formulir edit cepat untuk kontak aktif, URL GitHub/LinkedIn, SKS, dan IPK yang tersimpan di SQLite, lengkap dengan `@media print` bersih satu halaman A4.
4. **KP Command Center TI UMP (`#kp-kit`)**
   - CRM pelacak status lamaran untuk 6 target instansi lokal Purwokerto/Banyumas (*PT Puskomedia Indonesia Kreatif*, *Oemah Website*, *Dinkominfo Kab. Banyumas*, *Arrazy Inovasi*, *PT Ethos Kreatif Indonesia*, *BPS Kab. Banyumas*).
   - Generator otomatis draf pesan WhatsApp, Email formal, dan Proposal Pitch 1 Halaman (non-NDA).
   - Simulator beban SKS KRS Semester 6 (target aman 16–19 SKS) dan checklist syarat Stopmap Folio Biru & Seminar KP (`Panduan_KP_TI_UMP.pptx`).

## Menjalankan Secara Lokal

```bash
npm install
npm test        # Menjalankan 10 unit & API integration tests via node:test
npm run dev     # Menjalankan API (:3001) dan Vite Frontend (:5173) bersamaan
```

Untuk mode produksi (build frontend ke `dist/` dan dilayani langsung oleh Express di port `3001`):

```bash
npm run build
npm start
```

Untuk menjalankan skrip load testing Grafana `k6` (pastikan `k6` terpasang dan server berjalan di `:3001`):

```bash
k6 run tests/k6-load.js
```

## Deploy ke Hosting Gratis (Vercel / Render)

Repositori ini sudah dilengkapi konfigurasi siap deploy untuk **Vercel** (`vercel.json` + `api/index.js`) dan **Render** (`render.yaml`):

1. **Vercel (Gratis, Node 24 Serverless + Static CDN):**
   - Buka [vercel.com/new](https://vercel.com/new), login dengan akun GitHub Anda, lalu pilih repositori `GO0DS2210/portofolio-semester-5`.
   - Klik **Deploy** (tidak perlu mengubah Build Command maupun Output Directory — sudah diatur di `vercel.json`).
   - *Catatan serverless:* Pada lingkungan Vercel, basis data `node:sqlite` otomatis disimpan di `/tmp` yang bersifat sementara antar-*cold start*.

2. **Render (Gratis, Full Node.js Web Service):**
   - Buka [dashboard.render.com](https://dashboard.render.com) -> **New +** -> **Blueprint** (atau **Web Service**) dan sambungkan repositori `GO0DS2210/portofolio-semester-5`.
   - Render otomatis membaca `render.yaml` (`npm install && npm run build`, start `npm start`, Node `24.19.0`).

