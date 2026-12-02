import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  FlaskConical,
  Layers,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api.js';
import { AiForecastTab } from '../components/stokcerdas/AiForecastTab.jsx';
import { SystemBlueprintTab } from '../components/stokcerdas/SystemBlueprintTab.jsx';
import { QaBenchmarkTab } from '../components/stokcerdas/QaBenchmarkTab.jsx';

const DEMO_SUBTABS = [
  { id: 'ops', label: 'Operasional & Inventaris', icon: Layers },
  { id: 'ai', label: 'Forecasting & Fuzzy AI', icon: Cpu },
  { id: 'system', label: 'Rancang Sistem & 3NF', icon: Database },
  { id: 'qa', label: 'Uji App & Performa QA', icon: FlaskConical },
];

export function StokCerdasView({
  products,
  categories,
  orders,
  activeSubTab,
  onChangeSubTab,
  onRefreshAll,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 1);

  const [saleForm, setSaleForm] = useState({
    productId: products[0]?.id || 1,
    saleDate: '2026-12-02',
    qtySold: 8,
    note: 'Penjualan harian kasir',
  });
  const [saleMessage, setSaleMessage] = useState('');
  const [saleError, setSaleError] = useState('');
  const [savingSale, setSavingSale] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSkuForm, setNewSkuForm] = useState({
    sku: '',
    name: '',
    categoryId: categories[0]?.id || 1,
    unit: 'pak',
    currentStock: 25,
    reorderPoint: 15,
    leadTimeDays: 3,
    unitCost: 15000,
    unitPrice: 22000,
    criticalityScore: 7,
    initialDailyAvg: 8,
  });
  const [createError, setCreateError] = useState('');
  const [creatingSku, setCreatingSku] = useState(false);

  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    if (products.length > 0 && !products.some((p) => p.id === selectedProductId)) {
      setSelectedProductId(products[0].id);
    }
    if (products.length > 0 && !products.some((p) => p.id === Number(saleForm.productId))) {
      setSaleForm((prev) => ({ ...prev, productId: products[0].id }));
    }
  }, [products]);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === Number(newSkuForm.categoryId))) {
      setNewSkuForm((prev) => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories]);

  useEffect(() => {
    if (!showCreateModal) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setShowCreateModal(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showCreateModal]);

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTone =
      priorityFilter === 'all' || p.fuzzy?.priorityTone === priorityFilter;
    return matchesSearch && matchesTone;
  });

  const criticalCount = products.filter((p) => p.fuzzy?.priorityTone === 'critical').length;
  const watchCount = products.filter((p) => p.fuzzy?.priorityTone === 'warning').length;
  const totalStockUnits = products.reduce((s, p) => s + p.current_stock, 0);
  const openOrdersCount = orders.filter(
    (o) => o.status !== 'Diterima' && o.status !== 'Dibatalkan'
  ).length;

  async function handleRecordSale(e) {
    e.preventDefault();
    setSavingSale(true);
    setSaleError('');
    setSaleMessage('');
    try {
      await api.recordSale({
        productId: Number(saleForm.productId),
        saleDate: saleForm.saleDate,
        qtySold: Number(saleForm.qtySold),
        note: saleForm.note,
      });
      await onRefreshAll();
      setSaleMessage('Penjualan dicatat, stok dikurangi, dan skor AI diperbarui.');
    } catch (err) {
      setSaleError(err.message);
    } finally {
      setSavingSale(false);
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    setCreatingSku(true);
    setCreateError('');
    try {
      const res = await api.createProduct({
        ...newSkuForm,
        categoryId: Number(newSkuForm.categoryId),
      });
      await onRefreshAll();
      setSelectedProductId(res.product.id);
      setShowCreateModal(false);
      setNewSkuForm((prev) => ({ ...prev, sku: '', name: '' }));
      setActionNotice(`SKU ${res.product.sku} berhasil ditambahkan ke SQLite.`);
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreatingSku(false);
    }
  }

  async function handleQuickRestock(prod) {
    const qty = Math.max(10, prod.forecast.recommendedOrderQty || prod.reorder_point);
    try {
      await api.createRestockOrder({
        productId: prod.id,
        orderedQty: qty,
        aiUrgencyScore: prod.fuzzy.urgencyScore,
        notes: `Order AI untuk ${prod.sku} (${prod.fuzzy.priorityLabel})`,
      });
      await onRefreshAll();
      setActionNotice(`Order restock ${qty} ${prod.unit} untuk ${prod.sku} dibuat.`);
    } catch (err) {
      setActionNotice(err.message);
    }
  }

  async function handleUpdateOrderStatus(orderId, status) {
    try {
      await api.updateRestockOrderStatus(orderId, status);
      await onRefreshAll();
      setActionNotice(
        status === 'Diterima'
          ? 'Order ditandai Diterima — stok produk bertambah otomatis.'
          : `Status order #${orderId} diperbarui ke ${status}.`
      );
    } catch (err) {
      setActionNotice(err.message);
    }
  }

  async function handleDeleteProduct(prod) {
    try {
      await api.deleteProduct(prod.id);
      await onRefreshAll();
      setActionNotice(`SKU ${prod.sku} dihapus dari basis data.`);
    } catch (err) {
      setActionNotice(err.message);
    }
  }

  return (
    <div>
      <div className="section-header-row" style={{ marginBottom: 16 }}>
        <div>
          <h1>StokCerdas Banyumas</h1>
          <p className="section-desc">
            Aplikasi manajemen inventaris, peramalan permintaan Holt Smoothing, dan
            prioritas restock berbasis Sugeno Fuzzy Logic.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Tambah SKU Baru</span>
        </button>
      </div>

      {/* Explicit Synthetic Demo Label */}
      <div className="notice-strip">
        <span>
          <strong>Label Data Demonstrasi:</strong> 6 produk awal menggunakan{' '}
          <em>Data Simulasi Operasional UMKM Banyumas (Synthetic Demo)</em> yang tersimpan
          persisten di <code className="mono">node:sqlite</code>. Setiap transaksi atau
          SKU baru yang Anda tambahkan langsung tersimpan nyata.
        </span>
        {actionNotice ? (
          <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
            {actionNotice}
          </span>
        ) : null}
      </div>

      {/* Sub-navigation */}
      <div className="subtabs" role="tablist" aria-label="Modul StokCerdas">
        {DEMO_SUBTABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`subtab-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => onChangeSubTab(tab.id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeSubTab === 'ops' ? (
        <div>
          <div className="kpi-bar">
            <div className="kpi-cell">
              <div className="kpi-label">Total SKU Aktif</div>
              <div className="kpi-value">{products.length}</div>
              <div className="kpi-sub">Total stok {totalStockUnits} unit</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-label">Segera Restock (Fuzzy &ge; 70)</div>
              <div className="kpi-value" style={{ color: 'var(--status-critical-ink)' }}>
                {criticalCount}
              </div>
              <div className="kpi-sub">Prioritas pengadaan utama</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-label">Pantau Ketat (42–69.9)</div>
              <div className="kpi-value" style={{ color: 'var(--status-warning-ink)' }}>
                {watchCount}
              </div>
              <div className="kpi-sub">Mendekati titik reorder</div>
            </div>
            <div className="kpi-cell">
              <div className="kpi-label">Order Restock Berjalan</div>
              <div className="kpi-value">{openOrdersCount}</div>
              <div className="kpi-sub">{orders.length} total riwayat order</div>
            </div>
          </div>

          <div className="ops-grid-2">
            {/* Inventory Table */}
            <section className="sheet" aria-labelledby="inv-table-heading">
              <div
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--border-hairline)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <h2 id="inv-table-heading" style={{ fontSize: '1.08rem' }}>
                  Daftar Inventaris &amp; Evaluasi AI
                </h2>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ position: 'relative', minWidth: 190 }}>
                    <Search
                      size={14}
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 10,
                        top: 13,
                        color: 'var(--ink-muted)',
                      }}
                    />
                    <input
                      type="search"
                      className="input"
                      style={{ paddingLeft: 30, minHeight: 36 }}
                      placeholder="Cari SKU / produk..."
                      aria-label="Cari SKU atau produk"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select
                    className="select"
                    style={{ width: 'auto', minHeight: 36 }}
                    aria-label="Filter status prioritas"
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                  >
                    <option value="all">Semua Status</option>
                    <option value="critical">Segera Restock</option>
                    <option value="warning">Pantau Ketat</option>
                    <option value="safe">Aman</option>
                  </select>
                </div>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>SKU &amp; Produk</th>
                      <th>Stok</th>
                      <th>Proyeksi 7h</th>
                      <th>Skor Fuzzy</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: 28 }}>
                          Tidak ada SKU yang cocok dengan filter pencarian.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => (
                        <tr
                          key={p.id}
                          className={p.id === selectedProductId ? 'is-selected-row' : ''}
                        >
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                              {p.name}
                            </div>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--ink-muted)',
                                display: 'flex',
                                gap: 8,
                                flexWrap: 'wrap',
                              }}
                            >
                              <span className="mono">{p.sku}</span>
                              <span>{p.category_name}</span>
                              <span>LT {p.lead_time_days}h</span>
                            </div>
                          </td>
                          <td className="tabular">
                            <strong>{p.current_stock}</strong> {p.unit}
                          </td>
                          <td className="tabular">
                            {p.forecast.projectedHorizonDemand} {p.unit}
                            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                              Tren: {p.forecast.trendDirection}
                            </div>
                          </td>
                          <td>
                            <span className={`status-pill status-${p.fuzzy.priorityTone}`}>
                              {p.fuzzy.priorityLabel} ({p.fuzzy.urgencyScore})
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  setSelectedProductId(p.id);
                                  onChangeSubTab('ai');
                                }}
                              >
                                Inspeksi AI
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                title="Buat order restock otomatis"
                                onClick={() => handleQuickRestock(p)}
                              >
                                <ShoppingCart size={13} aria-hidden="true" />
                                <span>Order</span>
                              </button>
                              {!p.is_synthetic ? (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  aria-label={`Hapus ${p.sku}`}
                                  onClick={() => handleDeleteProduct(p)}
                                >
                                  <Trash2 size={13} aria-hidden="true" />
                                </button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Right Rail: Daily Sale Form + Restock Orders */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <section className="sheet panel-pad" aria-labelledby="record-sale-heading">
                <h2 id="record-sale-heading" className="panel-h2">
                  Catat Penjualan Harian
                </h2>
                <p style={{ fontSize: '0.86rem', marginTop: 4, marginBottom: 14 }}>
                  Mengurangi stok secara atomik dan menghitung ulang proyeksi Holt serta
                  urgensi Fuzzy.
                </p>

                <form
                  onSubmit={handleRecordSale}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <label className="field-group">
                    <span className="field-label">Produk SKU</span>
                    <select
                      className="select"
                      value={saleForm.productId}
                      onChange={(e) =>
                        setSaleForm({ ...saleForm, productId: Number(e.target.value) })
                      }
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.sku} — {p.name} (Stok: {p.current_stock})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <label className="field-group">
                      <span className="field-label">Tanggal</span>
                      <input
                        type="date"
                        className="input"
                        value={saleForm.saleDate}
                        onChange={(e) =>
                          setSaleForm({ ...saleForm, saleDate: e.target.value })
                        }
                        required
                      />
                    </label>
                    <label className="field-group">
                      <span className="field-label">Qty Terjual</span>
                      <input
                        type="number"
                        min="1"
                        max="5000"
                        className="input"
                        value={saleForm.qtySold}
                        onChange={(e) =>
                          setSaleForm({ ...saleForm, qtySold: Number(e.target.value) })
                        }
                        required
                      />
                    </label>
                  </div>

                  <label className="field-group">
                    <span className="field-label">Catatan Singkat</span>
                    <input
                      type="text"
                      className="input"
                      value={saleForm.note}
                      onChange={(e) => setSaleForm({ ...saleForm, note: e.target.value })}
                    />
                  </label>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={savingSale || products.length === 0}
                  >
                    {savingSale ? 'Menyimpan...' : 'Simpan Transaksi & Hitung Ulang AI'}
                  </button>

                  {saleMessage ? (
                    <p style={{ fontSize: '0.84rem', color: 'var(--status-safe-ink)' }}>
                      {saleMessage}
                    </p>
                  ) : null}
                  {saleError ? (
                    <p style={{ fontSize: '0.84rem', color: 'var(--status-critical-ink)' }}>
                      {saleError}
                    </p>
                  ) : null}
                </form>
              </section>

              <section className="sheet panel-pad" aria-labelledby="orders-heading">
                <h2 id="orders-heading" className="panel-h2">
                  Antrean Order Restock
                </h2>
                <p style={{ fontSize: '0.86rem', marginTop: 4, marginBottom: 12 }}>
                  Menandai order <strong>Diterima</strong> otomatis menambah stok produk di
                  SQLite.
                </p>

                {orders.length === 0 ? (
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                    Belum ada order restock.
                  </p>
                ) : (
                  <div className="hairline-list">
                    {orders.slice(0, 6).map((ord) => (
                      <div
                        key={ord.id}
                        className="hairline-row"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                            {ord.sku} · +{ord.ordered_qty} {ord.unit}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                            Skor AI: {ord.ai_urgency_score} · Status: {ord.status}
                          </div>
                        </div>

                        {ord.status !== 'Diterima' && ord.status !== 'Dibatalkan' ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleUpdateOrderStatus(ord.id, 'Diterima')}
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            <span>Tandai Diterima</span>
                          </button>
                        ) : (
                          <span className="status-pill status-safe">{ord.status}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      ) : null}

      {activeSubTab === 'ai' ? (
        <AiForecastTab
          products={products}
          selectedProductId={selectedProductId}
          onSelectProduct={setSelectedProductId}
          onCreateOrder={handleQuickRestock}
        />
      ) : null}

      {activeSubTab === 'system' ? <SystemBlueprintTab /> : null}

      {activeSubTab === 'qa' ? <QaBenchmarkTab /> : null}

      {/* Modal: Create SKU */}
      {showCreateModal ? (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-create-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
        >
          <div className="modal-card">
            <div className="panel-title-row">
              <h3 id="modal-create-title">Tambah Produk SKU Baru</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label="Tutup modal tambah produk"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleCreateProduct}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10 }}>
                <label className="field-group">
                  <span className="field-label">Kode SKU</span>
                  <input
                    type="text"
                    className="input mono"
                    placeholder="BMS-KRK-07"
                    value={newSkuForm.sku}
                    onChange={(e) =>
                      setNewSkuForm({ ...newSkuForm, sku: e.target.value })
                    }
                    required
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">Nama Produk</span>
                  <input
                    type="text"
                    className="input"
                    placeholder="Keripik Tempe Purwokerto"
                    value={newSkuForm.name}
                    onChange={(e) =>
                      setNewSkuForm({ ...newSkuForm, name: e.target.value })
                    }
                    required
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label className="field-group">
                  <span className="field-label">Kategori</span>
                  <select
                    className="select"
                    value={newSkuForm.categoryId}
                    onChange={(e) =>
                      setNewSkuForm({ ...newSkuForm, categoryId: Number(e.target.value) })
                    }
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-group">
                  <span className="field-label">Satuan</span>
                  <input
                    type="text"
                    className="input"
                    value={newSkuForm.unit}
                    onChange={(e) =>
                      setNewSkuForm({ ...newSkuForm, unit: e.target.value })
                    }
                    required
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <label className="field-group">
                  <span className="field-label">Stok Awal</span>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={newSkuForm.currentStock}
                    onChange={(e) =>
                      setNewSkuForm({ ...newSkuForm, currentStock: Number(e.target.value) })
                    }
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">Lead Time (hari)</span>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="input"
                    value={newSkuForm.leadTimeDays}
                    onChange={(e) =>
                      setNewSkuForm({ ...newSkuForm, leadTimeDays: Number(e.target.value) })
                    }
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">Kritikalitas (1–10)</span>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="input"
                    value={newSkuForm.criticalityScore}
                    onChange={(e) =>
                      setNewSkuForm({
                        ...newSkuForm,
                        criticalityScore: Number(e.target.value),
                      })
                    }
                  />
                </label>
              </div>

              <label className="field-group">
                <span className="field-label">Estimasi Permintaan Harian Awal (untuk 7 hari baseline)</span>
                <input
                  type="number"
                  min="1"
                  className="input"
                  value={newSkuForm.initialDailyAvg}
                  onChange={(e) =>
                    setNewSkuForm({
                      ...newSkuForm,
                      initialDailyAvg: Number(e.target.value),
                    })
                  }
                />
              </label>

              {createError ? (
                <p style={{ color: 'var(--status-critical-ink)', fontSize: '0.86rem' }}>
                  {createError}
                </p>
              ) : null}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={creatingSku}>
                  {creatingSku ? 'Menyimpan...' : 'Simpan SKU ke SQLite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
