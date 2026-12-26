'use strict';
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');

const ISSUE_MEDIA_NAME = /^[a-f0-9]{32}\.(jpg|png|webp)$/;
const MIME_BY_EXT = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const REQ_TYPES = ['material', 'tool', 'equipment', 'other'];
const REQ_STATUSES = ['requested', 'ordered', 'delivered', 'canceled'];
const ISSUE_SEVERITIES = ['attention', 'down'];
const DAY_MS = 24 * 60 * 60 * 1000;

function normSiteKey(raw) {
  return String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
}
function cleanSiteLabel(raw) {
  const s = String(raw || '').trim().replace(/\s+/g, ' ');
  return s.toLowerCase() === 'shop' ? 'Shop' : s;
}
function clampInt(v, min, max, fallback) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}
function todayLocalIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function parseIsoDate(s) {
  if (!s || typeof s !== 'string') return null;
  const trimmed = s.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return trimmed;
}
function daysBetweenIso(fromIso, toIso) {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / DAY_MS);
}

module.exports = function registerOps(ctx) {
  const { app, db, auth, adminOnly, str, bad, HttpError, now, DATA_DIR, decodeImage, getItem, itemOut, webpush, fmtNum } = ctx;
  const ISSUES_DIR = path.join(DATA_DIR, 'issues');
  fs.mkdirSync(ISSUES_DIR, { recursive: true });

  // ---------- Alert & Overdue Settings ----------
  function getSetting(key, fallback) {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : fallback;
  }
  function setSetting(key, value) {
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, String(value));
  }
  function getAlertSettings() {
    return {
      shopToolOverdueDays: clampInt(getSetting('shop_tool_overdue_days', '7'), 1, 365, 7),
      shopEquipmentOverdueDays: clampInt(getSetting('shop_equipment_overdue_days', '14'), 1, 365, 14),
      serviceDueSoonDays: clampInt(getSetting('service_due_soon_days', '7'), 1, 90, 7),
      serviceDueSoonHours: clampInt(getSetting('service_due_soon_hours', '25'), 1, 500, 25)
    };
  }

  app.get('/api/settings/alerts', auth, (req, res) => {
    res.json({ settings: getAlertSettings() });
  });

  app.put('/api/settings/alerts', adminOnly, (req, res) => {
    const cur = getAlertSettings();
    const b = req.body || {};
    const toolDays = b.shopToolOverdueDays !== undefined ? Number(b.shopToolOverdueDays) : cur.shopToolOverdueDays;
    const eqDays = b.shopEquipmentOverdueDays !== undefined ? Number(b.shopEquipmentOverdueDays) : cur.shopEquipmentOverdueDays;
    if (!Number.isFinite(toolDays) || toolDays < 1 || toolDays > 365) throw bad('Shop tool overdue days must be between 1 and 365.');
    if (!Number.isFinite(eqDays) || eqDays < 1 || eqDays > 365) throw bad('Shop equipment overdue days must be between 1 and 365.');
    setSetting('shop_tool_overdue_days', Math.round(toolDays));
    setSetting('shop_equipment_overdue_days', Math.round(eqDays));
    if (b.serviceDueSoonDays !== undefined) {
      const sd = Number(b.serviceDueSoonDays);
      if (!Number.isFinite(sd) || sd < 1 || sd > 90) throw bad('Service due soon days must be between 1 and 90.');
      setSetting('service_due_soon_days', Math.round(sd));
    }
    if (b.serviceDueSoonHours !== undefined) {
      const sh = Number(b.serviceDueSoonHours);
      if (!Number.isFinite(sh) || sh < 1 || sh > 500) throw bad('Service due soon hours must be between 1 and 500.');
      setSetting('service_due_soon_hours', Math.round(sh));
    }
    res.json({ settings: getAlertSettings() });
  });

  // ---------- Non-blocking Web Push helper ----------
  async function pushToUsers({ title, body, url, tag, excludeUserId, onlyUserIds }) {
    if (!webpush) return;
    let subs;
    if (Array.isArray(onlyUserIds) && onlyUserIds.length) {
      const ph = onlyUserIds.map(() => '?').join(',');
      subs = db.prepare(`SELECT s.*, u.id AS uid FROM push_subscriptions s JOIN users u ON u.id = s.user_id WHERE u.disabled = 0 AND u.id IN (${ph})`).all(...onlyUserIds);
    } else {
      subs = db.prepare('SELECT s.*, u.id AS uid FROM push_subscriptions s JOIN users u ON u.id = s.user_id WHERE u.disabled = 0 AND u.id != ?').all(excludeUserId ?? -1);
    }
    await Promise.all(subs.map(async s => {
      const payload = JSON.stringify({ title, body, url: url || '#/notifications', tag });
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600, urgency: 'normal' });
      } catch (err) {
        if (err.statusCode === 404 || err.statusCode === 410) db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').run(s.endpoint);
      }
    }));
  }

  // ---------- Overdue Check-Out & Service Helpers ----------
  function checkoutOverdueInfo(r, settings) {
    const s = settings || getAlertSettings();
    const threshold = r.type === 'equipment' ? s.shopEquipmentOverdueDays : s.shopToolOverdueDays;
    if (!r.checked_out_at) return { daysOut: 0, isOverdue: false, overdueThreshold: threshold };
    const daysOut = Math.max(0, Math.floor((now() - Number(r.checked_out_at)) / DAY_MS));
    return { daysOut, isOverdue: daysOut >= threshold, overdueThreshold: threshold };
  }

  function readServiceFields(b) {
    const out = {};
    if (b.nextServiceDate !== undefined) {
      if (b.nextServiceDate === null || b.nextServiceDate === '') out.next_service_date = null;
      else {
        const d = parseIsoDate(b.nextServiceDate);
        if (!d) throw bad('Next service date must be a valid date (YYYY-MM-DD).');
        out.next_service_date = d;
      }
    }
    if (b.nextServiceMeter !== undefined) {
      if (b.nextServiceMeter === null || b.nextServiceMeter === '') out.next_service_meter = null;
      else {
        const n = Number(b.nextServiceMeter);
        if (!Number.isFinite(n) || n < 0 || n > 1e8) throw bad('Next service reading must be 0 or more.');
        out.next_service_meter = Math.round(n * 10) / 10;
      }
    }
    if (b.serviceIntervalDays !== undefined) {
      if (b.serviceIntervalDays === null || b.serviceIntervalDays === '') out.service_interval_days = null;
      else {
        const n = Math.round(Number(b.serviceIntervalDays));
        if (!Number.isFinite(n) || n < 1 || n > 3650) throw bad('Service interval days must be between 1 and 3650.');
        out.service_interval_days = n;
      }
    }
    if (b.serviceIntervalMeter !== undefined) {
      if (b.serviceIntervalMeter === null || b.serviceIntervalMeter === '') out.service_interval_meter = null;
      else {
        const n = Number(b.serviceIntervalMeter);
        if (!Number.isFinite(n) || n <= 0 || n > 1e7) throw bad('Service interval reading must be greater than 0.');
        out.service_interval_meter = Math.round(n * 10) / 10;
      }
    }
    return out;
  }

  function applyServiceFields(itemId, fields) {
    const keys = Object.keys(fields);
    if (!keys.length) return;
    const setSql = keys.map(k => `${k} = ?`).join(', ');
    db.prepare(`UPDATE items SET ${setSql} WHERE id = ?`).run(...keys.map(k => fields[k]), itemId);
  }

  function serviceStatusOf(r, settings) {
    if (r.type !== 'equipment') return null;
    const s = settings || getAlertSettings();
    const unit = r.meter_unit === 'miles' ? 'miles' : 'hours';
    const unitShort = unit === 'miles' ? 'mi' : 'hrs';
    let worst = null; // { state: 'overdue'|'due_soon', summary, kind }
    const consider = cand => {
      if (!cand) return;
      if (!worst || (worst.state !== 'overdue' && cand.state === 'overdue')) worst = cand;
    };

    if (r.next_service_date && parseIsoDate(r.next_service_date)) {
      const diff = daysBetweenIso(todayLocalIso(), r.next_service_date);
      if (diff < 0) {
        const over = Math.abs(diff);
        consider({ state: 'overdue', summary: `Service overdue by ${over} ${over === 1 ? 'day' : 'days'}`, kind: 'date' });
      } else if (diff <= s.serviceDueSoonDays) {
        consider({ state: 'due_soon', summary: diff === 0 ? 'Service due today' : `Service due in ${diff} ${diff === 1 ? 'day' : 'days'}`, kind: 'date' });
      }
    }

    if (r.next_service_meter != null && r.meter_value != null) {
      const rem = Math.round((Number(r.next_service_meter) - Number(r.meter_value)) * 10) / 10;
      const soonLim = unit === 'miles' ? Math.max(250, s.serviceDueSoonHours * 10) : s.serviceDueSoonHours;
      if (rem <= 0) {
        const over = Math.abs(rem);
        consider({ state: 'overdue', summary: over === 0 ? `Service due at ${fmtNum(r.next_service_meter)} ${unitShort}` : `Service overdue by ${fmtNum(over)} ${unitShort}`, kind: 'meter' });
      } else if (rem <= soonLim) {
        consider({ state: 'due_soon', summary: `Service due in ${fmtNum(rem)} ${unitShort}`, kind: 'meter' });
      }
    }

    if (!worst) return null;
    return {
      state: worst.state,
      summary: worst.summary,
      nextServiceDate: r.next_service_date || null,
      nextServiceMeter: r.next_service_meter != null ? Number(r.next_service_meter) : null,
      meterUnit: unit
    };
  }

  // ---------- Equipment Issues ----------
  function issueOut(r) {
    if (!r) return null;
    return {
      id: r.id,
      itemId: r.item_id,
      severity: r.severity,
      description: r.description,
      photoPath: r.photo_path || '',
      photoUrl: r.photo_path ? 'api/issues/media/' + encodeURIComponent(r.photo_path) : '',
      status: r.status,
      reportedById: r.reported_by_id ?? null,
      reportedByName: r.reported_by_name || '',
      createdAt: r.created_at,
      resolvedById: r.resolved_by_id ?? null,
      resolvedByName: r.resolved_by_name || '',
      resolvedAt: r.resolved_at || null,
      resolutionNote: r.resolution_note || ''
    };
  }

  function issueHealthOf(itemId) {
    const rows = db.prepare("SELECT severity, description FROM equipment_issues WHERE item_id = ? AND status = 'open' ORDER BY CASE severity WHEN 'down' THEN 0 ELSE 1 END, created_at DESC").all(itemId);
    if (!rows.length) return { health: 'ok', openCount: 0, downCount: 0, attentionCount: 0, topSummary: '' };
    const downCount = rows.filter(r => r.severity === 'down').length;
    const attentionCount = rows.length - downCount;
    return {
      health: downCount > 0 ? 'down' : 'attention',
      openCount: rows.length,
      downCount,
      attentionCount,
      topSummary: rows[0].description || ''
    };
  }

  function saveIssuePhoto(dataUrl) {
    if (!dataUrl) return '';
    const dec = decodeImage(dataUrl, 4 * 1024 * 1024);
    const filename = crypto.randomBytes(16).toString('hex') + '.' + dec.ext;
    fs.writeFileSync(path.join(ISSUES_DIR, filename), dec.buf);
    return filename;
  }

  app.get('/api/items/:id/issues', auth, (req, res) => {
    const it = getItem(req.params.id);
    if (!it) throw new HttpError(404, 'That equipment was not found.');
    if (it.type !== 'equipment') throw bad('Issues are only tracked on equipment.');
    const open = db.prepare("SELECT * FROM equipment_issues WHERE item_id = ? AND status = 'open' ORDER BY CASE severity WHEN 'down' THEN 0 ELSE 1 END, created_at DESC").all(it.id).map(issueOut);
    const resolved = db.prepare("SELECT * FROM equipment_issues WHERE item_id = ? AND status = 'resolved' ORDER BY resolved_at DESC, id DESC LIMIT 50").all(it.id).map(issueOut);
    const h = issueHealthOf(it.id);
    res.json({ open, resolved, health: h.health, summary: h });
  });

  app.post('/api/items/:id/issues', auth, (req, res) => {
    const it = getItem(req.params.id);
    if (!it) throw new HttpError(404, 'That equipment was not found.');
    if (it.type !== 'equipment') throw bad('Issues can only be reported on equipment.');
    const severity = String((req.body && req.body.severity) || '').trim();
    if (!ISSUE_SEVERITIES.includes(severity)) throw bad('Pick Needs Attention or Out of Service.');
    const description = str(req.body && req.body.description, { max: 1000, required: true, label: 'Issue description' });
    const photoPath = req.body && req.body.photoDataUrl ? saveIssuePhoto(req.body.photoDataUrl) : '';
    const t = now();
    let id;
    try {
      id = db.prepare(`INSERT INTO equipment_issues (item_id, severity, description, photo_path, status, reported_by_id, reported_by_name, created_at)
        VALUES (?,?,?,?, 'open', ?,?,?)`).run(it.id, severity, description, photoPath, req.user.id, req.user.name, t).lastInsertRowid;
    } catch (err) {
      if (photoPath) try { fs.unlinkSync(path.join(ISSUES_DIR, photoPath)); } catch { /* ignore */ }
      throw err;
    }
    const issue = issueOut(db.prepare('SELECT * FROM equipment_issues WHERE id = ?').get(id));
    const row = getItem(it.id);
    const label = severity === 'down' ? 'OUT OF SERVICE' : 'Needs Attention';
    setImmediate(() => pushToUsers({
      title: `${label}: ${it.name}`,
      body: `${req.user.name}: ${description}`.slice(0, 200),
      url: `#/equipment/${encodeURIComponent(it.id)}`,
      tag: `issue-${id}`,
      excludeUserId: req.user.id
    }));
    res.status(201).json({ issue, item: itemOut(row) });
  });

  app.post('/api/issues/:id/resolve', auth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw bad('Bad issue ID.');
    const existing = db.prepare('SELECT * FROM equipment_issues WHERE id = ?').get(id);
    if (!existing) throw new HttpError(404, 'That issue was not found.');
    const note = str(req.body && req.body.resolutionNote, { max: 500, label: 'Resolution note' });
    const t = now();
    db.prepare("UPDATE equipment_issues SET status = 'resolved', resolved_by_id = ?, resolved_by_name = ?, resolved_at = ?, resolution_note = ? WHERE id = ?")
      .run(req.user.id, req.user.name, t, note, id);
    const issue = issueOut(db.prepare('SELECT * FROM equipment_issues WHERE id = ?').get(id));
    const row = getItem(existing.item_id);
    res.json({ issue, item: row ? itemOut(row) : null });
  });

  app.get('/api/issues/media/:filename', auth, (req, res) => {
    const raw = String(req.params.filename || '');
    const safe = path.basename(raw);
    if (safe !== raw || !ISSUE_MEDIA_NAME.test(safe)) return res.status(400).json({ error: 'Invalid media filename.' });
    const full = path.resolve(ISSUES_DIR, safe);
    const base = path.resolve(ISSUES_DIR) + path.sep;
    if (!full.startsWith(base)) return res.status(400).json({ error: 'Invalid media path.' });
    if (!fs.existsSync(full)) return res.status(404).json({ error: 'Photo not found.' });
    const ext = safe.split('.').pop();
    res.set({
      'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream',
      'Cache-Control': 'private, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff'
    });
    res.sendFile(full);
  });

  // ---------- Material & Tool Requests ----------
  function requestOut(r) {
    return {
      id: r.id,
      itemId: r.item_id || null,
      itemName: r.item_name,
      categoryType: r.category_type,
      quantity: Number(r.quantity),
      unit: r.unit || 'each',
      jobsite: r.jobsite || '',
      urgency: r.urgency,
      notes: r.notes || '',
      status: r.status,
      requestedById: r.requested_by_id ?? null,
      requestedByName: r.requested_by_name || '',
      updatedById: r.updated_by_id ?? null,
      updatedByName: r.updated_by_name || '',
      createdAt: r.created_at,
      updatedAt: r.updated_at
    };
  }

  function requestCounts() {
    const rows = db.prepare('SELECT status, urgency, COUNT(*) c FROM material_requests GROUP BY status, urgency').all();
    const out = { open: 0, requested: 0, ordered: 0, delivered: 0, canceled: 0, urgentOpen: 0 };
    for (const r of rows) {
      if (out[r.status] !== undefined) out[r.status] += r.c;
      if (r.status === 'requested' || r.status === 'ordered') {
        out.open += r.c;
        if (r.urgency === 'urgent') out.urgentOpen += r.c;
      }
    }
    return out;
  }

  app.get('/api/material-requests', auth, (req, res) => {
    const f = String(req.query.status || 'all').toLowerCase();
    let where = '';
    const params = [];
    if (f === 'open') where = "WHERE status IN ('requested','ordered')";
    else if (REQ_STATUSES.includes(f)) { where = 'WHERE status = ?'; params.push(f); }
    const rows = db.prepare(`
      SELECT * FROM material_requests ${where}
      ORDER BY
        CASE status WHEN 'requested' THEN 0 WHEN 'ordered' THEN 1 WHEN 'delivered' THEN 2 ELSE 3 END,
        CASE urgency WHEN 'urgent' THEN 0 ELSE 1 END,
        created_at DESC, id DESC
      LIMIT 300
    `).all(...params);
    res.json({ requests: rows.map(requestOut), counts: requestCounts() });
  });

  app.post('/api/material-requests', auth, (req, res) => {
    const b = req.body || {};
    const itemName = str(b.itemName, { max: 140, required: true, label: 'Item name' });
    const categoryType = REQ_TYPES.includes(b.categoryType) ? b.categoryType : 'material';
    const quantity = b.quantity === undefined || b.quantity === '' ? 1 : Number(b.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1e7) throw bad('Quantity must be greater than 0.');
    const unit = str(b.unit, { max: 30, label: 'Unit' }) || 'each';
    const jobsite = str(b.jobsite, { max: 120, label: 'Jobsite' });
    const urgency = b.urgency === 'urgent' ? 'urgent' : 'normal';
    const notes = str(b.notes, { max: 500, label: 'Notes' });
    const itemId = b.itemId ? str(b.itemId, { max: 100 }) : null;
    const t = now();
    const id = db.prepare(`
      INSERT INTO material_requests (item_id, item_name, category_type, quantity, unit, jobsite, urgency, notes, status, requested_by_id, requested_by_name, updated_by_id, updated_by_name, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,'requested',?,?,?,?,?,?)
    `).run(itemId, itemName, categoryType, Math.round(quantity * 100) / 100, unit, jobsite, urgency, notes, req.user.id, req.user.name, req.user.id, req.user.name, t, t).lastInsertRowid;
    const rec = requestOut(db.prepare('SELECT * FROM material_requests WHERE id = ?').get(id));
    const qtyStr = `${fmtNum(rec.quantity)}${rec.unit && rec.unit !== 'each' ? ' ' + rec.unit : ''}`;
    const whereStr = rec.jobsite ? ` for ${rec.jobsite}` : '';
    setImmediate(() => pushToUsers({
      title: rec.urgency === 'urgent' ? `URGENT Request: ${rec.itemName}` : `New Request: ${rec.itemName}`,
      body: `${req.user.name} requested ${qtyStr}${whereStr}${rec.notes ? ' — ' + rec.notes : ''}`.slice(0, 200),
      url: '#/material-requests',
      tag: `mreq-${id}`,
      excludeUserId: req.user.id
    }));
    res.status(201).json({ request: rec, counts: requestCounts() });
  });

  app.patch('/api/material-requests/:id/status', auth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw bad('Bad request ID.');
    const cur = db.prepare('SELECT * FROM material_requests WHERE id = ?').get(id);
    if (!cur) throw new HttpError(404, 'That request was not found.');
    const status = String((req.body && req.body.status) || '').trim().toLowerCase();
    if (!REQ_STATUSES.includes(status)) throw bad('Invalid status.');
    const t = now();
    db.prepare('UPDATE material_requests SET status = ?, updated_by_id = ?, updated_by_name = ?, updated_at = ? WHERE id = ?')
      .run(status, req.user.id, req.user.name, t, id);
    const rec = requestOut(db.prepare('SELECT * FROM material_requests WHERE id = ?').get(id));
    if (status === 'ordered' || status === 'delivered') {
      const label = status === 'ordered' ? 'Ordered' : 'Delivered';
      setImmediate(() => pushToUsers({
        title: `Request ${label}: ${rec.itemName}`,
        body: `Marked ${label.toLowerCase()} by ${req.user.name}${rec.jobsite ? ' (' + rec.jobsite + ')' : ''}`,
        url: '#/material-requests',
        tag: `mreq-${id}-${status}`,
        excludeUserId: req.user.id
      }));
    }
    res.json({ request: rec, counts: requestCounts() });
  });

  // ---------- Feature 1: Jobsites Aggregation ----------
  function activeSiteOf(r) {
    if (['tool', 'equipment'].includes(r.type) && r.is_shop_tool && r.checked_out_at && String(r.checkout_location || '').trim()) {
      return r.checkout_location;
    }
    return r.location || '';
  }

  function buildJobsites() {
    const settings = getAlertSettings();
    const rows = db.prepare('SELECT * FROM items WHERE deleted_at IS NULL ORDER BY name COLLATE NOCASE').all();
    const map = new Map();
    let unassignedCount = 0;

    for (const r of rows) {
      const rawSite = activeSiteOf(r);
      const key = normSiteKey(rawSite);
      if (!key) { unassignedCount++; continue; }
      let entry = map.get(key);
      if (!entry) {
        entry = {
          key,
          name: cleanSiteLabel(rawSite),
          isShop: key === 'shop',
          rows: [],
          equipmentCount: 0,
          shopToolCount: 0,
          toolCount: 0,
          materialCount: 0,
          totalCount: 0,
          overdueCount: 0,
          downCount: 0,
          attentionCount: 0,
          serviceDueCount: 0
        };
        map.set(key, entry);
      }
      entry.rows.push(r);
      entry.totalCount++;
      if (r.type === 'equipment') {
        entry.equipmentCount++;
        const h = issueHealthOf(r.id);
        if (h.health === 'down') entry.downCount++;
        else if (h.health === 'attention') entry.attentionCount++;
        const svc = serviceStatusOf(r, settings);
        if (svc) entry.serviceDueCount++;
      } else if (r.type === 'tool') {
        if (r.is_shop_tool) entry.shopToolCount++;
        else entry.toolCount++;
      } else {
        entry.materialCount++;
      }
      if (['tool', 'equipment'].includes(r.type) && r.is_shop_tool && r.checked_out_at) {
        if (checkoutOverdueInfo(r, settings).isOverdue) entry.overdueCount++;
      }
    }

    const list = [...map.values()].sort((a, b) => {
      if (a.isShop !== b.isShop) return a.isShop ? 1 : -1; // active jobsites first, Shop clearly at end
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
    return { list, map, unassignedCount };
  }

  app.get('/api/jobsites', auth, (req, res) => {
    const { list, unassignedCount } = buildJobsites();
    const sites = list.map(({ rows, ...summary }) => summary);
    const totalItems = sites.reduce((s, x) => s + x.totalCount, 0);
    res.json({ sites, totalItems, unassignedCount });
  });

  app.get('/api/jobsites/:key', auth, (req, res) => {
    const key = normSiteKey(req.params.key);
    const { map } = buildJobsites();
    const entry = map.get(key);
    if (!entry) throw new HttpError(404, 'No items are currently at that jobsite.');
    const items = entry.rows.map(itemOut);
    const equipment = items.filter(i => i.type === 'equipment');
    const shopTools = items.filter(i => i.type === 'tool' && i.isShopTool);
    const tools = items.filter(i => i.type === 'tool' && !i.isShopTool);
    const materials = items.filter(i => i.type === 'material');
    const { rows, ...summary } = entry;
    res.json({ site: summary, equipment, shopTools, tools, materials });
  });

  // ---------- Feature 4: Unified Alerts ----------
  function computeAlerts() {
    const settings = getAlertSettings();
    const rows = db.prepare('SELECT * FROM items WHERE deleted_at IS NULL ORDER BY name COLLATE NOCASE').all();

    const overdueCheckouts = [];
    const serviceAlerts = [];

    for (const r of rows) {
      if (['tool', 'equipment'].includes(r.type) && r.is_shop_tool && r.checked_out_at) {
        const info = checkoutOverdueInfo(r, settings);
        if (info.isOverdue) {
          const pathPart = r.type === 'equipment' ? 'equipment' : 'tools';
          overdueCheckouts.push({
            itemId: r.id,
            itemType: r.type,
            itemName: r.name,
            location: r.checkout_location || r.location || '',
            checkedOutByName: r.checked_out_by_name || '',
            checkedOutAt: r.checked_out_at,
            daysOut: info.daysOut,
            threshold: info.overdueThreshold,
            href: `#/${pathPart}/${encodeURIComponent(r.id)}`
          });
        }
      }
      if (r.type === 'equipment') {
        const svc = serviceStatusOf(r, settings);
        if (svc) {
          serviceAlerts.push({
            itemId: r.id,
            itemName: r.name,
            location: r.location || '',
            state: svc.state,
            summary: svc.summary,
            nextServiceDate: svc.nextServiceDate,
            nextServiceMeter: svc.nextServiceMeter,
            meterUnit: svc.meterUnit,
            href: `#/equipment/${encodeURIComponent(r.id)}`
          });
        }
      }
    }

    overdueCheckouts.sort((a, b) => b.daysOut - a.daysOut);
    serviceAlerts.sort((a, b) => (a.state === b.state ? a.itemName.localeCompare(b.itemName) : a.state === 'overdue' ? -1 : 1));

    const issueRows = db.prepare(`
      SELECT ei.*, i.name AS item_name, i.location AS item_location
      FROM equipment_issues ei
      JOIN items i ON i.id = ei.item_id
      WHERE ei.status = 'open' AND i.deleted_at IS NULL
      ORDER BY CASE ei.severity WHEN 'down' THEN 0 ELSE 1 END, ei.created_at DESC
    `).all();
    const equipmentIssues = issueRows.map(r => ({
      id: r.id,
      itemId: r.item_id,
      itemName: r.item_name,
      location: r.item_location || '',
      severity: r.severity,
      description: r.description,
      photoUrl: r.photo_path ? 'api/issues/media/' + encodeURIComponent(r.photo_path) : '',
      reportedByName: r.reported_by_name || '',
      createdAt: r.created_at,
      href: `#/equipment/${encodeURIComponent(r.item_id)}`
    }));

    const reqRows = db.prepare(`
      SELECT * FROM material_requests
      WHERE status = 'requested'
      ORDER BY CASE urgency WHEN 'urgent' THEN 0 ELSE 1 END, created_at DESC
      LIMIT 50
    `).all();
    const pendingRequests = reqRows.map(r => ({
      ...requestOut(r),
      href: '#/material-requests'
    }));

    const totalCount = overdueCheckouts.length + equipmentIssues.length + serviceAlerts.length + pendingRequests.length;
    return { overdueCheckouts, equipmentIssues, serviceAlerts, pendingRequests, totalCount, settings };
  }

  app.get('/api/alerts', auth, (req, res) => {
    res.json(computeAlerts());
  });

  function alertCount() {
    return computeAlerts().totalCount;
  }

  // ---------- Backup / Restore helpers ----------
  function exportData() {
    const materialRequests = db.prepare('SELECT * FROM material_requests ORDER BY id').all();
    const equipmentIssues = db.prepare('SELECT * FROM equipment_issues ORDER BY id').all().map(r => {
      let photo = '';
      if (r.photo_path && ISSUE_MEDIA_NAME.test(r.photo_path)) {
        const p = path.join(ISSUES_DIR, r.photo_path);
        if (fs.existsSync(p)) {
          const ext = r.photo_path.split('.').pop();
          photo = `data:${MIME_BY_EXT[ext] || 'image/jpeg'};base64,${fs.readFileSync(p).toString('base64')}`;
        }
      }
      return { ...r, photo };
    });
    return { settings: getAlertSettings(), materialRequests, equipmentIssues };
  }

  function importData(opsData) {
    if (!opsData || typeof opsData !== 'object') return;
    if (opsData.settings) {
      if (opsData.settings.shopToolOverdueDays) setSetting('shop_tool_overdue_days', clampInt(opsData.settings.shopToolOverdueDays, 1, 365, 7));
      if (opsData.settings.shopEquipmentOverdueDays) setSetting('shop_equipment_overdue_days', clampInt(opsData.settings.shopEquipmentOverdueDays, 1, 365, 14));
    }
    if (Array.isArray(opsData.materialRequests)) {
      const ins = db.prepare(`INSERT OR IGNORE INTO material_requests
        (id, item_id, item_name, category_type, quantity, unit, jobsite, urgency, notes, status, requested_by_id, requested_by_name, updated_by_id, updated_by_name, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
      for (const r of opsData.materialRequests) {
        if (!r || !r.item_name) continue;
        ins.run(r.id || null, r.item_id || null, r.item_name, REQ_TYPES.includes(r.category_type) ? r.category_type : 'material',
          Number(r.quantity) || 1, r.unit || 'each', r.jobsite || '', r.urgency === 'urgent' ? 'urgent' : 'normal',
          r.notes || '', REQ_STATUSES.includes(r.status) ? r.status : 'requested',
          r.requested_by_id ?? null, r.requested_by_name || '', r.updated_by_id ?? null, r.updated_by_name || '',
          Number(r.created_at) || now(), Number(r.updated_at) || now());
      }
    }
    if (Array.isArray(opsData.equipmentIssues)) {
      const ins = db.prepare(`INSERT OR IGNORE INTO equipment_issues
        (id, item_id, severity, description, photo_path, status, reported_by_id, reported_by_name, created_at, resolved_by_id, resolved_by_name, resolved_at, resolution_note)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
      for (const r of opsData.equipmentIssues) {
        if (!r || !r.item_id || !r.description) continue;
        let photoPath = '';
        if (r.photo) { try { photoPath = saveIssuePhoto(r.photo); } catch { /* ignore */ } }
        ins.run(r.id || null, r.item_id, ISSUE_SEVERITIES.includes(r.severity) ? r.severity : 'attention', r.description,
          photoPath, r.status === 'resolved' ? 'resolved' : 'open', r.reported_by_id ?? null, r.reported_by_name || '',
          Number(r.created_at) || now(), r.resolved_by_id ?? null, r.resolved_by_name || '', r.resolved_at || null, r.resolution_note || '');
      }
    }
  }

  return {
    getAlertSettings,
    checkoutOverdueInfo,
    readServiceFields,
    applyServiceFields,
    serviceStatusOf,
    issueHealthOf,
    requestCounts,
    alertCount,
    exportData,
    importData
  };
};
