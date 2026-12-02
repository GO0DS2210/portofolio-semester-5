# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

JavaScript/TypeScript fullstack: Node.js v24 backend (Express + built-in `node:sqlite` persistent storage + `node:test` automated test suite + `k6` load test script) paired with React + Vite frontend.

## Users

1. **Primary Evaluator (External — HR, Engineering Lead, & Kepala Bidang Aplikasi IT):** Technical reviewers at Purwokerto/Banyumas KP partner targets — specifically PT Puskomedia Indonesia Kreatif, Oemah Website, Dinkominfo Kab. Banyumas, Arrazy Inovasi, PT Ethos Kreatif Indonesia, and BPS Kab. Banyumas — evaluating Bagus Adri Nur Faizin within 30–90 seconds for a Semester 6 Kerja Praktik (KP) slot.
2. **Primary Operator (Internal — Bagus Adri Nur Faizin, NIM 2403040158):** 5th-semester Informatics Engineering student at Universitas Muhammadiyah Purwokerto (FTS UMP) entering Semester 6 (Genap 2026/2027) with >100 SKS, managing his 7-week readiness sprint before KRS (20 Jan – 2 Feb 2027), generating partner-specific WA/Email/1-page project pitches, tracking outreach status, and printing his tailored 1-page ATS/Tech CV.

## Product Purpose

Maximize Bagus Adri Nur Faizin's probability of securing a high-learning technical Kerja Praktik (KP) placement in Purwokerto/Banyumas for Semester 6 by pairing:
1. A live, fullstack **"RPL + Applied AI"** Flagship Case Study (**StokCerdas Banyumas**: Smart Business & Inventory Analytics with real Holt/WMA Demand Forecasting, Mamdani/Sugeno Fuzzy Logic restock prioritization with full rule trace, 3NF SQLite relational database, System Architecture/ERD blueprints, `node:test` unit+API tests, and `k6` load testing).
2. A recruiter-ready **Engineering Dossier & Portfolio** backed by verified UMP coursework proofs plus a **1-page printable ATS Tech CV**.
3. A **KP Command Center (`/kp-kit`)** tailored to TI UMP rules (`Panduan_KP_TI_UMP.pptx` Rev 01/2022) with partner-specific outreach drafts, 1-semester KP project pitches, application CRM tracker, and Stopmap Folio Biru / Seminar KP readiness checklists.

## Positioning

Unlike generic student CVs or static template portfolios, this product delivers **executable proof-of-work** across all four pillars Bagus targets (coding, app testing/QA, system design, and data/Applied AI) inside one verifiable Node.js + React + SQLite application tailored directly to local Purwokerto software house and government IT needs.

## Operating Context

- **Academic Timeline (SK Kalender Akademik UMP 2026/2027):** Current date Dec 2, 2026 -> Pembimbing KP assigned end of Sem 5 / early Sem 6 -> KRS Sem 6: 20 Jan – 2 Feb 2027 (target 16–19 SKS: 4 MK wajib 11 SKS + KP 2 SKS + 1–2 MK pilihan 3–6 SKS) -> Classes: 15 Feb – 17 Jun 2027 -> Target Seminar KP: late May – early Jun 2027 -> UAS: 21 Jun – 2 Jul 2027 -> Final grades deadline: 9 Jul 2027 -> KKN Reguler window (~Jul–Sep 2027; must avoid Semester Antara 14 Jul – 13 Aug 2027).
- **KP Rule Constraints (TI FTS UMP):** KP (`2103043121`, 2 SKS, >100 SKS & IPK >= 2.76) requires solving one specific project at a legal partner institution within 1 semester, non-NDA-blocked for Seminar KP live demo, minimum 5x supervision card, 5x attending peers' KP seminars, 1 scientific seminar/workshop certificate, Stopmap Folio Biru submission, and Hard Cover Kuning Muda binding within 1 month post-seminar.

## Capabilities and Constraints

- **Real persistence:** All inventory items, daily demand logs, restock orders, outreach CRM statuses, and KP readiness checklist items persist via Node.js REST API + `node:sqlite` database.
- **Deterministic Applied AI:** Demand Forecasting (Weighted Moving Average + Double Exponential Smoothing / Holt's linear trend with MAE/MAPE metrics) and Fuzzy Inference System (triangular/trapezoidal membership functions, explicit rule firing trace, centroid/weighted-average defuzzification) run deterministically in clean backend + testable modules — zero fake random AI outputs.
- **Honest labeling:** Seeded/demonstration business records in StokCerdas Banyumas are explicitly labeled synthetic demonstration data (`Data Simulasi UMKM Banyumas`); Bagus's personal contact placeholders (email/WhatsApp/GitHub handle not yet supplied) are clearly editable and marked as `[Isi Kontak Aktif]` rather than fabricated.
- **Performance & Quality:** Automated tests via `node:test`, `k6` load test script + local live probe runner, printable A4 `@media print` CV.

## Evidence on Hand

Verified Semester 5 coursework artifacts:
- `UTS_ADS_Kafe_Senja_Kita`: 6-table 3NF relational database, ERD, data dictionary, SQL DDL, 6-week Kanban plan.
- `praktikum-tdd` & `praktikum-grade`: Automated unit testing with Node.js `node:test` (`diskon.test.js`, `kelulusan.test.js`, `grade.test.js` — 14 boundary/range/error test cases).
- `ppljm-performance-p11`: Load & stress testing of local Node.js HTTP server using `k6`.
- `tugas-regression-testing`: Regression impact & test strategy analysis (6 impacted modules on e-commerce promo checkout change).
- `tugas1_komputasi_lunak` & `tugas_backpropagation`: ML paradigms, Naive Bayes calculation, 2-2-1 Sigmoid Backpropagation ANN (MSE).
- `tugas_pekan6`, `7`, `9`, `10` & `proposal_kks_pekan11`: Phishing header forensics, MFA/password hygiene, local drive encryption/device audit, PjBL digital security proposal.
- Missing facts (do not fabricate): Exact current IPK, exact current total SKS (>100 confirmed in chat), personal phone/WhatsApp number, personal email, GitHub URL, LinkedIn URL.

## Product Principles

1. **Proof before claims:** Open with the live interactive engineering work and real verifiable coursework artifacts, never empty buzzwords.
2. **Dual-speed clarity:** A busy Purwokerto tech lead can inspect the live StokCerdas AI+RPL+QA app in 60 seconds; Bagus can run his entire KP application workflow in one organized workspace.
3. **Full transparency:** Every AI score (forecast & fuzzy urgency) displays its exact inputs, fired rules, and mathematical trace; synthetic demo data and editable contact placeholders are unmistakably labeled.
4. **Print & mobile resilience:** The 1-page CV prints cleanly onto A4; the web interface adapts cleanly down to 360px mobile without horizontal overflow.
