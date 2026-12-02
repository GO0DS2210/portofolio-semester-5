import React from 'react';

const SQL_DDL_PREVIEW = `-- Skema Relasional 3NF — StokCerdas Banyumas (node:sqlite)
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  target_margin_pct REAL NOT NULL DEFAULT 20.0
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  unit TEXT NOT NULL,
  current_stock INTEGER NOT NULL DEFAULT 0,
  reorder_point INTEGER NOT NULL DEFAULT 10,
  lead_time_days INTEGER NOT NULL DEFAULT 3,
  unit_cost INTEGER NOT NULL DEFAULT 0,
  unit_price INTEGER NOT NULL DEFAULT 0,
  criticality_score INTEGER NOT NULL DEFAULT 5
);

CREATE TABLE daily_sales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sale_date TEXT NOT NULL,
  qty_sold INTEGER NOT NULL DEFAULT 0,
  UNIQUE(product_id, sale_date)
);

CREATE TABLE restock_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  ordered_qty INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Diajukan',
  ai_urgency_score REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);`;

export function SystemBlueprintTab() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Flowchart & Dataflow Architecture */}
      <section className="sheet panel-pad" aria-labelledby="arch-heading">
        <div className="panel-title-row">
          <div>
            <h2 id="arch-heading" className="panel-h2">
              Arsitektur Sistem &amp; Alur Data AI (Flowchart)
            </h2>
            <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
              Menghubungkan antarmuka operasional React dengan Express REST API, transaksi
              SQLite 3NF, serta dua mesin AI deterministik.
            </p>
          </div>
          <span className="status-pill status-neutral">3NF · Node.js 24 · REST</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <svg
            viewBox="0 0 860 220"
            width="100%"
            role="img"
            aria-label="Diagram arsitektur sistem StokCerdas Banyumas"
            style={{ minWidth: 640, display: 'block', height: 'auto' }}
          >
            <defs>
              <marker
                id="arrowHead"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#3E4C59" />
              </marker>
            </defs>

            {/* Layer 1: Client */}
            <rect x="16" y="45" width="165" height="126" rx="6" fill="#FFFFFF" stroke="#0D47A1" strokeWidth="1.5" />
            <text x="30" y="72" fontSize="13" fontWeight="700" fill="#0D47A1" fontFamily="Archivo, sans-serif">
              1. React Client UI
            </text>
            <text x="30" y="96" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Input penjualan harian
            </text>
            <text x="30" y="116" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Kelola SKU &amp; order
            </text>
            <text x="30" y="136" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Simulasi parameter fuzzy
            </text>
            <text x="30" y="156" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Browser latency probe
            </text>

            <line x1="181" y1="108" x2="225" y2="108" stroke="#3E4C59" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

            {/* Layer 2: Express REST API */}
            <rect x="230" y="45" width="175" height="126" rx="6" fill="#FFFFFF" stroke="#101820" strokeWidth="1.5" />
            <text x="244" y="72" fontSize="13" fontWeight="700" fill="#101820" fontFamily="Archivo, sans-serif">
              2. Express REST API
            </text>
            <text x="244" y="96" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              GET/POST /api/products
            </text>
            <text x="244" y="116" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              POST /api/sales
            </text>
            <text x="244" y="136" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              POST /api/analytics/sim
            </text>
            <text x="244" y="156" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              POST /api/qa/run-tests
            </text>

            <line x1="405" y1="80" x2="455" y2="55" stroke="#3E4C59" strokeWidth="1.5" markerEnd="url(#arrowHead)" />
            <line x1="405" y1="138" x2="455" y2="158" stroke="#3E4C59" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

            {/* Layer 3A: SQLite */}
            <rect x="460" y="18" width="175" height="82" rx="6" fill="#F3F5F7" stroke="#9FB0C0" strokeWidth="1.5" />
            <text x="474" y="44" fontSize="13" fontWeight="700" fill="#101820" fontFamily="Archivo, sans-serif">
              3A. SQLite 3NF DB
            </text>
            <text x="474" y="65" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              Transaksi ACID untuk
            </text>
            <text x="474" y="83" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              stok, penjualan &amp; restock
            </text>

            {/* Layer 3B: AI Engines */}
            <rect x="460" y="116" width="175" height="88" rx="6" fill="#EEF4FC" stroke="#0D47A1" strokeWidth="1.5" />
            <text x="474" y="141" fontSize="13" fontWeight="700" fill="#0D47A1" fontFamily="Archivo, sans-serif">
              3B. Applied AI Engine
            </text>
            <text x="474" y="162" fontSize="11.5" fill="#101820" fontFamily="Hanken Grotesk, sans-serif">
              • Holt Smoothing + WMA
            </text>
            <text x="474" y="181" fontSize="11.5" fill="#101820" fontFamily="Hanken Grotesk, sans-serif">
              • 12-Rule Sugeno Fuzzy
            </text>

            <line x1="635" y1="160" x2="675" y2="128" stroke="#3E4C59" strokeWidth="1.5" markerEnd="url(#arrowHead)" />
            <line x1="635" y1="60" x2="675" y2="92" stroke="#3E4C59" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

            {/* Layer 4: Output & QA */}
            <rect x="680" y="45" width="164" height="126" rx="6" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.5" />
            <text x="694" y="72" fontSize="13" fontWeight="700" fill="#065F46" fontFamily="Archivo, sans-serif">
              4. Keputusan &amp; QA
            </text>
            <text x="694" y="96" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Skor Urgensi (0–100)
            </text>
            <text x="694" y="116" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Rekomendasi Qty Order
            </text>
            <text x="694" y="136" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Jejak rule transparan
            </text>
            <text x="694" y="156" fontSize="11.5" fill="#3E4C59" fontFamily="Hanken Grotesk, sans-serif">
              • Teruji node:test &amp; k6
            </text>
          </svg>
        </div>
      </section>

      {/* ERD 3NF + DDL SQL */}
      <div className="ops-grid-equal">
        <section className="sheet panel-pad" aria-labelledby="erd-heading">
          <h2 id="erd-heading" className="panel-h2">
            Diagram Relasi Entitas (ERD 3NF)
          </h2>
          <p style={{ fontSize: '0.88rem', marginTop: 4, marginBottom: 16 }}>
            Memisahkan kategori, master SKU, log penjualan harian, dan transaksi order
            restock untuk menghindari anomali pembaruan data.
          </p>

          <svg
            viewBox="0 0 460 320"
            width="100%"
            role="img"
            aria-label="Entity Relationship Diagram 4 tabel 3NF"
            style={{ display: 'block', height: 'auto' }}
          >
            {/* categories */}
            <rect x="14" y="18" width="180" height="84" rx="4" fill="#FFFFFF" stroke="#101820" strokeWidth="1.3" />
            <rect x="14" y="18" width="180" height="26" rx="4" fill="#E9EEF3" />
            <text x="24" y="36" fontSize="12" fontWeight="700" fill="#101820" fontFamily="JetBrains Mono, monospace">
              categories
            </text>
            <text x="24" y="59" fontSize="11" fill="#0D47A1" fontFamily="JetBrains Mono, monospace">
              PK id
            </text>
            <text x="24" y="76" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              name, target_margin_pct
            </text>

            {/* products */}
            <rect x="245" y="18" width="200" height="140" rx="4" fill="#FFFFFF" stroke="#0D47A1" strokeWidth="1.5" />
            <rect x="245" y="18" width="200" height="26" rx="4" fill="#EEF4FC" />
            <text x="255" y="36" fontSize="12" fontWeight="700" fill="#0D47A1" fontFamily="JetBrains Mono, monospace">
              products
            </text>
            <text x="255" y="59" fontSize="11" fill="#0D47A1" fontFamily="JetBrains Mono, monospace">
              PK id · UQ sku
            </text>
            <text x="255" y="77" fontSize="11" fill="#B42318" fontFamily="JetBrains Mono, monospace">
              FK category_id -&gt; categories
            </text>
            <text x="255" y="95" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              name, unit, current_stock
            </text>
            <text x="255" y="113" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              reorder_point, lead_time
            </text>
            <text x="255" y="131" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              unit_cost, criticality_score
            </text>

            {/* Relationship categories 1 -> N products */}
            <line x1="194" y1="60" x2="245" y2="60" stroke="#3E4C59" strokeWidth="1.4" />
            <text x="200" y="53" fontSize="10" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              1 : N
            </text>

            {/* daily_sales */}
            <rect x="14" y="198" width="200" height="104" rx="4" fill="#FFFFFF" stroke="#101820" strokeWidth="1.3" />
            <rect x="14" y="198" width="200" height="26" rx="4" fill="#E9EEF3" />
            <text x="24" y="216" fontSize="12" fontWeight="700" fill="#101820" fontFamily="JetBrains Mono, monospace">
              daily_sales
            </text>
            <text x="24" y="239" fontSize="11" fill="#0D47A1" fontFamily="JetBrains Mono, monospace">
              PK id
            </text>
            <text x="24" y="257" fontSize="11" fill="#B42318" fontFamily="JetBrains Mono, monospace">
              FK product_id -&gt; products
            </text>
            <text x="24" y="275" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              sale_date, qty_sold, note
            </text>

            {/* restock_orders */}
            <rect x="245" y="198" width="200" height="104" rx="4" fill="#FFFFFF" stroke="#101820" strokeWidth="1.3" />
            <rect x="245" y="198" width="200" height="26" rx="4" fill="#E9EEF3" />
            <text x="255" y="216" fontSize="12" fontWeight="700" fill="#101820" fontFamily="JetBrains Mono, monospace">
              restock_orders
            </text>
            <text x="255" y="239" fontSize="11" fill="#0D47A1" fontFamily="JetBrains Mono, monospace">
              PK id
            </text>
            <text x="255" y="257" fontSize="11" fill="#B42318" fontFamily="JetBrains Mono, monospace">
              FK product_id -&gt; products
            </text>
            <text x="255" y="275" fontSize="11" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              ordered_qty, status, ai_score
            </text>

            {/* Connectors from products */}
            <polyline
              points="280,158 280,178 114,178 114,198"
              fill="none"
              stroke="#3E4C59"
              strokeWidth="1.4"
            />
            <line x1="355" y1="158" x2="355" y2="198" stroke="#3E4C59" strokeWidth="1.4" />
            <text x="362" y="182" fontSize="10" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              1 : N
            </text>
            <text x="122" y="173" fontSize="10" fill="#3E4C59" fontFamily="JetBrains Mono, monospace">
              1 : N
            </text>
          </svg>
        </section>

        <section className="sheet panel-pad" aria-labelledby="sql-heading">
          <h2 id="sql-heading" className="panel-h2">
            Skrip DDL SQLite (3NF)
          </h2>
          <p style={{ fontSize: '0.88rem', marginTop: 4, marginBottom: 12 }}>
            Implementasi aktual pada modul <code className="mono">server/db.js</code>{' '}
            dengan Foreign Key enforcement aktif.
          </p>
          <pre className="code-block">{SQL_DDL_PREVIEW}</pre>
        </section>
      </div>
    </div>
  );
}
