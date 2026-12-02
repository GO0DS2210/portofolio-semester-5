import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { initDatabase } from './db.js';
import { evaluateFuzzyRestockPriority } from './ai/fuzzyRestock.js';
import {
  buildEnrichedProducts,
  getStoredJsonSetting,
  setStoredJsonSetting,
} from './services/analyticsService.js';
import {
  KP_PITCH_BLUEPRINTS,
  SEM6_COURSES,
  STUDENT_PROFILE_DEFAULTS,
  UMP_TIMELINE_MILESTONES,
  VERIFIED_COURSEWORK_PROOFS,
} from './data/verifiedEvidence.js';

const execFileAsync = promisify(execFile);

const VALID_PARTNER_STATUSES = new Set([
  'Belum Dihubungi',
  'Sudah Chat/Email',
  'Kirim Surat Pengantar',
  'Wawancara',
  'Diterima - Lampiran 2 OK',
  'Ditolak / Penuh',
]);

const VALID_ORDER_STATUSES = new Set([
  'Diajukan',
  'Menunggu Persetujuan',
  'Diproses Supplier',
  'Diterima',
  'Dibatalkan',
]);

/**
 * Builds the Express application bound to the supplied SQLite path (or default file).
 */
export function createApp(options = {}) {
  const db = initDatabase(options.dbPath);
  const app = express();
  let lastTestRun = null;

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (req, res) => {
    const prodCount = db.prepare('SELECT COUNT(*) AS cnt FROM products').get().cnt;
    res.json({
      status: 'ok',
      service: 'kp-launchpad-bagus',
      nodeVersion: process.version,
      dbReady: true,
      productCount: prodCount,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/portfolio', (req, res) => {
    const profile = getStoredJsonSetting(db, 'profile_json', STUDENT_PROFILE_DEFAULTS);
    const products = buildEnrichedProducts(db);
    const partnerCount = db.prepare('SELECT COUNT(*) AS cnt FROM kp_partners').get().cnt;
    const salesCount = db.prepare('SELECT COUNT(*) AS cnt FROM daily_sales').get().cnt;

    res.json({
      profile,
      courseworkProofs: VERIFIED_COURSEWORK_PROOFS,
      liveSystemStats: {
        skuCount: products.length,
        salesRecords: salesCount,
        urgentRestockCount: products.filter((p) => p.fuzzy.priorityTone === 'critical').length,
        partnerTargets: partnerCount,
      },
    });
  });

  app.put('/api/profile', (req, res) => {
    const current = getStoredJsonSetting(db, 'profile_json', STUDENT_PROFILE_DEFAULTS);
    const allowedKeys = [
      'email',
      'phone',
      'github',
      'linkedin',
      'sksStatus',
      'ipkStatus',
      'targetFocus',
    ];
    const updated = { ...current };
    for (const k of allowedKeys) {
      if (typeof req.body?.[k] === 'string') {
        updated[k] = req.body[k].trim().slice(0, 180);
      }
    }
    setStoredJsonSetting(db, 'profile_json', updated);
    res.json({ profile: updated });
  });

  app.get('/api/categories', (req, res) => {
    const categories = db
      .prepare('SELECT id, name, target_margin_pct FROM categories ORDER BY id ASC')
      .all();
    res.json({ categories });
  });

  app.get('/api/products', (req, res) => {
    const products = buildEnrichedProducts(db);
    res.json({ products });
  });

  app.post('/api/products', (req, res) => {
    const {
      sku,
      name,
      categoryId,
      unit,
      currentStock,
      reorderPoint,
      leadTimeDays,
      unitCost,
      unitPrice,
      criticalityScore,
      initialDailyAvg,
    } = req.body || {};

    const cleanSku = String(sku || '').trim().toUpperCase();
    const cleanName = String(name || '').trim();
    const cleanUnit = String(unit || 'pcs').trim();
    const catIdNum = Number(categoryId);

    if (!cleanSku || cleanSku.length < 3) {
      return res.status(400).json({ error: 'Kode SKU wajib diisi (minimal 3 karakter).' });
    }
    if (!cleanName || cleanName.length < 3) {
      return res.status(400).json({ error: 'Nama produk wajib diisi (minimal 3 karakter).' });
    }
    if (!Number.isInteger(catIdNum) || catIdNum <= 0) {
      return res.status(400).json({ error: 'Kategori produk tidak valid.' });
    }

    const catExists = db
      .prepare('SELECT id FROM categories WHERE id = ?')
      .get(catIdNum);
    if (!catExists) {
      return res.status(400).json({ error: 'Kategori produk tidak ditemukan di basis data.' });
    }

    const stockNum = Math.max(0, Math.round(Number(currentStock ?? 0)));
    const reorderNum = Math.max(1, Math.round(Number(reorderPoint ?? 15)));
    const leadNum = Math.min(30, Math.max(1, Math.round(Number(leadTimeDays ?? 3))));
    const costNum = Math.max(0, Math.round(Number(unitCost ?? 10000)));
    const priceNum = Math.max(0, Math.round(Number(unitPrice ?? 15000)));
    const critNum = Math.min(10, Math.max(1, Math.round(Number(criticalityScore ?? 6))));
    const baselineQty = Math.max(1, Math.round(Number(initialDailyAvg ?? 8)));

    try {
      const insertResult = db
        .prepare(`
          INSERT INTO products (
            sku, name, category_id, unit, current_stock, reorder_point,
            lead_time_days, unit_cost, unit_price, criticality_score, is_synthetic
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
        `)
        .run(
          cleanSku,
          cleanName,
          catIdNum,
          cleanUnit,
          stockNum,
          reorderNum,
          leadNum,
          costNum,
          priceNum,
          critNum
        );

      const productId = Number(insertResult.lastInsertRowid);
      const insertSale = db.prepare(
        'INSERT INTO daily_sales (product_id, sale_date, qty_sold, note) VALUES (?, ?, ?, ?)'
      );
      const baseDate = new Date('2026-11-25T00:00:00Z');
      for (let i = 0; i < 7; i += 1) {
        const d = new Date(baseDate);
        d.setUTCDate(baseDate.getUTCDate() + i);
        const qty = Math.max(1, baselineQty + ((i % 3) - 1));
        insertSale.run(productId, d.toISOString().slice(0, 10), qty, 'Baseline awal SKU');
      }

      const created = buildEnrichedProducts(db).find((p) => p.id === productId);
      return res.status(201).json({ product: created });
    } catch (err) {
      if (String(err.message).includes('UNIQUE')) {
        return res.status(409).json({ error: `SKU "${cleanSku}" sudah terdaftar.` });
      }
      return res.status(500).json({ error: 'Gagal menyimpan produk baru.' });
    }
  });

  app.patch('/api/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    const nextStock =
      req.body?.currentStock !== undefined
        ? Math.max(0, Math.round(Number(req.body.currentStock)))
        : existing.current_stock;
    const nextReorder =
      req.body?.reorderPoint !== undefined
        ? Math.max(1, Math.round(Number(req.body.reorderPoint)))
        : existing.reorder_point;
    const nextLead =
      req.body?.leadTimeDays !== undefined
        ? Math.min(30, Math.max(1, Math.round(Number(req.body.leadTimeDays))))
        : existing.lead_time_days;
    const nextCrit =
      req.body?.criticalityScore !== undefined
        ? Math.min(10, Math.max(1, Math.round(Number(req.body.criticalityScore))))
        : existing.criticality_score;

    if ([nextStock, nextReorder, nextLead, nextCrit].some(Number.isNaN)) {
      return res.status(400).json({ error: 'Nilai parameter numerik produk tidak valid.' });
    }

    db.prepare(`
      UPDATE products
      SET current_stock = ?, reorder_point = ?, lead_time_days = ?, criticality_score = ?
      WHERE id = ?
    `).run(nextStock, nextReorder, nextLead, nextCrit, id);

    const updated = buildEnrichedProducts(db).find((p) => p.id === id);
    return res.json({ product: updated });
  });

  app.delete('/api/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }
    return res.json({ deletedId: id });
  });

  app.post('/api/sales', (req, res) => {
    const productId = Number(req.body?.productId);
    const saleDate = String(req.body?.saleDate || '').trim();
    const qtySold = Math.round(Number(req.body?.qtySold));
    const deductStock = req.body?.deductStock !== false;
    const note = String(req.body?.note || 'Input transaksi harian').trim().slice(0, 120);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'productId tidak valid.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(saleDate)) {
      return res.status(400).json({ error: 'Format tanggal wajib YYYY-MM-DD.' });
    }
    if (!Number.isFinite(qtySold) || qtySold < 0 || qtySold > 100000) {
      return res.status(400).json({ error: 'Jumlah terjual harus angka >= 0.' });
    }

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    const existingSale = db
      .prepare('SELECT qty_sold FROM daily_sales WHERE product_id = ? AND sale_date = ?')
      .get(productId, saleDate);

    db.exec('BEGIN IMMEDIATE');
    try {
      if (existingSale) {
        db.prepare(
          'UPDATE daily_sales SET qty_sold = qty_sold + ?, note = ? WHERE product_id = ? AND sale_date = ?'
        ).run(qtySold, note, productId, saleDate);
      } else {
        db.prepare(
          'INSERT INTO daily_sales (product_id, sale_date, qty_sold, note) VALUES (?, ?, ?, ?)'
        ).run(productId, saleDate, qtySold, note);
      }

      if (deductStock && qtySold > 0) {
        const nextStock = Math.max(0, product.current_stock - qtySold);
        db.prepare('UPDATE products SET current_stock = ? WHERE id = ?').run(
          nextStock,
          productId
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      return res.status(500).json({ error: 'Gagal mencatat transaksi harian.' });
    }

    const updated = buildEnrichedProducts(db).find((p) => p.id === productId);
    return res.status(201).json({ product: updated });
  });

  app.post('/api/analytics/simulate', (req, res) => {
    const {
      currentStock,
      avgDailyDemand,
      leadTimeDays,
      demandGrowthPct,
      criticalityScore,
    } = req.body || {};

    if (
      currentStock === undefined ||
      avgDailyDemand === undefined ||
      leadTimeDays === undefined
    ) {
      return res.status(400).json({
        error: 'Parameter simulasi wajib memuat currentStock, avgDailyDemand, dan leadTimeDays.',
      });
    }

    const evaluation = evaluateFuzzyRestockPriority({
      currentStock: Number(currentStock),
      avgDailyDemand: Number(avgDailyDemand),
      leadTimeDays: Number(leadTimeDays),
      demandGrowthPct: Number(demandGrowthPct ?? 0),
      criticalityScore: Number(criticalityScore ?? 5),
    });

    return res.json({ evaluation });
  });

  app.get('/api/restock-orders', (req, res) => {
    const orders = db
      .prepare(`
        SELECT o.id, o.product_id, p.sku, p.name AS product_name, p.unit,
               o.ordered_qty, o.status, o.ai_urgency_score, o.notes, o.created_at
        FROM restock_orders o
        JOIN products p ON p.id = o.product_id
        ORDER BY o.id DESC
      `)
      .all();
    res.json({ orders });
  });

  app.post('/api/restock-orders', (req, res) => {
    const productId = Number(req.body?.productId);
    const orderedQty = Math.round(Number(req.body?.orderedQty));
    const aiUrgencyScore = Number(req.body?.aiUrgencyScore ?? 0);
    const notes = String(req.body?.notes || 'Order restock berbasis rekomendasi AI').trim();

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'productId tidak valid.' });
    }
    if (!Number.isFinite(orderedQty) || orderedQty <= 0) {
      return res.status(400).json({ error: 'Kuantitas order harus lebih dari 0.' });
    }

    const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
    if (!prod) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    const result = db
      .prepare(`
        INSERT INTO restock_orders (product_id, ordered_qty, status, ai_urgency_score, notes)
        VALUES (?, ?, 'Diajukan', ?, ?)
      `)
      .run(productId, orderedQty, Number(aiUrgencyScore.toFixed(1)), notes.slice(0, 200));

    const created = db
      .prepare(`
        SELECT o.id, o.product_id, p.sku, p.name AS product_name, p.unit,
               o.ordered_qty, o.status, o.ai_urgency_score, o.notes, o.created_at
        FROM restock_orders o
        JOIN products p ON p.id = o.product_id
        WHERE o.id = ?
      `)
      .get(Number(result.lastInsertRowid));

    return res.status(201).json({ order: created });
  });

  app.patch('/api/restock-orders/:id', (req, res) => {
    const id = Number(req.params.id);
    const nextStatus = String(req.body?.status || '').trim();
    if (!VALID_ORDER_STATUSES.has(nextStatus)) {
      return res.status(400).json({ error: 'Status restock order tidak dikenali.' });
    }

    const order = db.prepare('SELECT * FROM restock_orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ error: 'Order restock tidak ditemukan.' });
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE restock_orders SET status = ? WHERE id = ?').run(nextStatus, id);
      if (order.status !== 'Diterima' && nextStatus === 'Diterima') {
        db.prepare('UPDATE products SET current_stock = current_stock + ? WHERE id = ?').run(
          order.ordered_qty,
          order.product_id
        );
      }
      db.exec('COMMIT');
    } catch {
      db.exec('ROLLBACK');
      return res.status(500).json({ error: 'Gagal memperbarui status order.' });
    }

    const updated = db
      .prepare(`
        SELECT o.id, o.product_id, p.sku, p.name AS product_name, p.unit,
               o.ordered_qty, o.status, o.ai_urgency_score, o.notes, o.created_at
        FROM restock_orders o
        JOIN products p ON p.id = o.product_id
        WHERE o.id = ?
      `)
      .get(id);

    return res.json({ order: updated });
  });

  app.get('/api/kp-kit', (req, res) => {
    const partners = db
      .prepare('SELECT * FROM kp_partners ORDER BY priority_rank ASC')
      .all()
      .map((p) => ({
        ...p,
        pitch: KP_PITCH_BLUEPRINTS[p.id] || null,
      }));
    const checklist = db
      .prepare('SELECT * FROM kp_checklist ORDER BY phase ASC, rowid ASC')
      .all()
      .map((item) => ({ ...item, completed: Boolean(item.completed) }));

    const krsPlan = getStoredJsonSetting(db, 'krs_plan_json', {
      selectedElectives: ['2103043243', '2103043244'],
      includeKp: true,
      targetMaxSks: 19,
    });

    res.json({
      partners,
      checklist,
      milestones: UMP_TIMELINE_MILESTONES,
      courses: SEM6_COURSES,
      krsPlan,
      validPartnerStatuses: Array.from(VALID_PARTNER_STATUSES),
    });
  });

  app.patch('/api/kp-kit/partners/:id', (req, res) => {
    const id = req.params.id;
    const existing = db.prepare('SELECT * FROM kp_partners WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Mitra KP tidak ditemukan.' });
    }

    const nextStatus =
      req.body?.status !== undefined ? String(req.body.status).trim() : existing.status;
    if (!VALID_PARTNER_STATUSES.has(nextStatus)) {
      return res.status(400).json({ error: 'Status lamaran mitra tidak valid.' });
    }

    const nextDate =
      req.body?.lastContactDate !== undefined
        ? String(req.body.lastContactDate).trim().slice(0, 30)
        : existing.last_contact_date;
    const nextNotes =
      req.body?.notes !== undefined
        ? String(req.body.notes).trim().slice(0, 500)
        : existing.notes;

    db.prepare(
      'UPDATE kp_partners SET status = ?, last_contact_date = ?, notes = ? WHERE id = ?'
    ).run(nextStatus, nextDate, nextNotes, id);

    const updated = db.prepare('SELECT * FROM kp_partners WHERE id = ?').get(id);
    return res.json({
      partner: {
        ...updated,
        pitch: KP_PITCH_BLUEPRINTS[updated.id] || null,
      },
    });
  });

  app.patch('/api/kp-kit/checklist/:id', (req, res) => {
    const id = req.params.id;
    const existing = db.prepare('SELECT * FROM kp_checklist WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Item checklist tidak ditemukan.' });
    }

    const nextCompleted = req.body?.completed ? 1 : 0;
    db.prepare(
      `UPDATE kp_checklist SET completed = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(nextCompleted, id);

    const updated = db.prepare('SELECT * FROM kp_checklist WHERE id = ?').get(id);
    return res.json({ item: { ...updated, completed: Boolean(updated.completed) } });
  });

  app.put('/api/kp-kit/krs-plan', (req, res) => {
    const selectedElectives = Array.isArray(req.body?.selectedElectives)
      ? req.body.selectedElectives.map((c) => String(c))
      : [];
    const includeKp = req.body?.includeKp !== false;
    const nextPlan = {
      selectedElectives: selectedElectives.slice(0, 6),
      includeKp,
      targetMaxSks: 19,
    };
    setStoredJsonSetting(db, 'krs_plan_json', nextPlan);
    return res.json({ krsPlan: nextPlan });
  });

  app.get('/api/qa/status', (req, res) => {
    const k6Path = path.resolve(process.cwd(), 'tests', 'k6-load.js');
    const k6Script = fs.existsSync(k6Path)
      ? fs.readFileSync(k6Path, 'utf-8')
      : '// k6 script not found';
    res.json({
      testRunner: 'Node.js Native Test Runner (node:test)',
      lastTestRun,
      k6Script,
    });
  });

  app.post('/api/qa/run-tests', async (req, res) => {
    const started = performance.now();
    const testFile = path.resolve(process.cwd(), 'tests', 'ai-and-api.test.js');
    try {
      const { stdout, stderr } = await execFileAsync(
        process.execPath,
        ['--test', testFile],
        { timeout: 15000 }
      );
      const durationMs = Math.round(performance.now() - started);
      lastTestRun = {
        passed: true,
        exitCode: 0,
        durationMs,
        ranAt: new Date().toISOString(),
        output: stdout || stderr,
      };
      return res.json(lastTestRun);
    } catch (err) {
      const durationMs = Math.round(performance.now() - started);
      lastTestRun = {
        passed: false,
        exitCode: err.code ?? 1,
        durationMs,
        ranAt: new Date().toISOString(),
        output: `${err.stdout || ''}\n${err.stderr || err.message}`.trim(),
      };
      return res.status(500).json(lastTestRun);
    }
  });

  // Serve built frontend in production if dist/ exists
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.locals.db = db;
  return app;
}
