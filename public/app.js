/* Job Site Inventory v2.5 - materials main/subcategory hierarchy, per-person category order & hiding (plain JavaScript, no libraries) */
(function () {
  'use strict';

  const TYPES = {
    material: { key: 'material', path: 'materials', one: 'Material', many: 'Materials' },
    tool: { key: 'tool', path: 'tools', one: 'Tool', many: 'Tools' },
    equipment: { key: 'equipment', path: 'equipment', one: 'Equipment', many: 'Equipment', title: 'Equipment & Maintenance', countOne: 'machine', countMany: 'machines' }
  };
  const byPath = { materials: TYPES.material, tools: TYPES.tool, equipment: TYPES.equipment };

  const ICONS = {
    material: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><rect x="4" y="30" width="18" height="12" rx="1.5"/><rect x="26" y="30" width="18" height="12" rx="1.5"/><rect x="15" y="16" width="18" height="12" rx="1.5"/><rect x="4" y="16" width="9" height="12" rx="1.5"/><rect x="35" y="16" width="9" height="12" rx="1.5"/><rect x="4" y="4" width="18" height="10" rx="1.5"/><rect x="26" y="4" width="18" height="10" rx="1.5"/></g></svg>',
    tool: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M41.6 11.2 35 17.8l-4.8-4.8 6.6-6.6a11 11 0 0 0-14.3 13.6L6.3 36.2a3.4 3.4 0 0 0 0 4.8l.7.7a3.4 3.4 0 0 0 4.8 0l16.2-16.2A11 11 0 0 0 41.6 11.2z"/></svg>',
    equipment: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><rect x="3" y="35" width="28" height="9" rx="4.5"/><rect x="7" y="23" width="18" height="11" rx="2"/><rect x="10" y="15" width="10" height="9" rx="1.5"/><path d="M38 24h8l-2.5 9h-6.5z"/></g><path d="M23 27 34 10l7 14" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4a10 10 0 0 0-8.66 15h17.32A10 10 0 0 0 12 4zm0 2a8 8 0 0 1 7.4 11H4.6A8 8 0 0 1 12 6zm4.2 2.4-5 5.3a1.6 1.6 0 1 0 2.2 2.2z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.8 5.6 17.5 8.9 15.1 6.5l3.3-3.3a5.5 5.5 0 0 0-7.1 6.8L3.2 18.1a1.7 1.7 0 0 0 0 2.4l.3.3a1.7 1.7 0 0 0 2.4 0l8.1-8.1a5.5 5.5 0 0 0 6.8-7.1z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 3 6.5v11L12 22l9-4.5v-11L12 2zm0 2.2 6.6 3.3L12 10.8 5.4 7.5 12 4.2zM5 9.1l6 3v7.6l-6-3V9.1zm8 10.6v-7.6l6-3v7.6l-6 3z"/></svg>',
    person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path fill="currentColor" d="M3.5 21a8.5 8.5 0 0 1 17 0z"/></svg>',
    people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.6" fill="currentColor"/><circle cx="17" cy="9" r="2.8" fill="currentColor"/><path fill="currentColor" d="M1.5 20a7.5 7.5 0 0 1 15 0zM15.5 20a6 6 0 0 0-1.6-4.3A5.6 5.6 0 0 1 22.5 20z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2zM6 9h12l-1 12H7L6 9z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 2h6a2 2 0 0 1 2 2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2-2zm0 2v2h6V4H9zm-1 7h8v2H8v-2zm0 4h6v2H8v-2z"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 1 21h22L12 2zm0 4.5 7.5 13h-15L12 6.5zM11 10v5h2v-5h-2zm0 6.5v2h2v-2h-2z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3v18h2v-7h11l-2.5-4.5L18 5H7V3H5z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const app = document.getElementById('app');
  const titleEl = document.getElementById('pageTitle');
  const backBtn = document.getElementById('backBtn');
  const acctBtn = document.getElementById('acctBtn');
  const chatBtn = document.getElementById('chatBtn');
  const chatBadge = document.getElementById('chatBadge');
  const bellBtn = document.getElementById('bellBtn');
  const bellBadge = document.getElementById('bellBadge');
  const banner = document.getElementById('offlineBanner');
  let backTarget = '#/';
  const searchState = { home: '', material: { q: '', loc: '' }, tool: { q: '', loc: '' }, equipment: { q: '', loc: '', needs: false } };
  const S = { user: null, settings: {}, setupNeeded: false, setupCodeRequired: false, lastPassword: '', unread: 0, alertCount: 0, chatUnread: 0, inbox: null, requestCounts: null };
  let pageRefresh = null;
  const itemCache = new Map(); // last-seen items, used to show details when offline // set by pages that can quietly reload their data

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmtQty(n) { const v = Number(n); return isFinite(v) ? String(Math.round(v * 100) / 100) : '0'; }
  function fmtWhen(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const opts = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleString(undefined, opts);
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function isAdmin() { return S.user && S.user.role === 'admin'; }
  function canDelete() { return !!S.user; } // everyone can delete (admins can restore from Notifications)
  function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }

  function userInitialsFromUser(u) {
    if (!u) return '?';
    const f = String(u.firstName || '').trim();
    const l = String(u.lastName || '').trim();
    if (f && l) return (f[0] + l[0]).toUpperCase();
    const parts = String(u.name || f || '?').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length > 1) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }
  function previewAutoUsername(first, last) {
    const f = String(first || '').trim().replace(/[^a-zA-Z0-9]/g, '');
    const l = String(last || '').trim().replace(/[^a-zA-Z0-9]/g, '');
    if (!f && !l) return '—';
    const bf = f ? f[0].toUpperCase() + f.slice(1).toLowerCase() : 'First';
    const li = l ? l[0].toUpperCase() : '?';
    return bf + '-' + li;
  }
  function setHeader(title, back, showAcct) {
    titleEl.textContent = title;
    document.title = title === 'SiteStash' ? 'SiteStash' : title + ' - SiteStash';
    if (back) { backBtn.hidden = false; backTarget = back; } else backBtn.hidden = true;
    if (showAcct !== false && S.user && !S.user.mustChangePassword) {
      acctBtn.hidden = false;
      const ini = userInitialsFromUser(S.user);
      const initEl = document.getElementById('acctInitials') || acctBtn.querySelector('span');
      if (initEl) initEl.textContent = ini;
      const roleLbl = S.user.role === 'admin' ? 'Admin' : 'Crew';
      const label = `${S.user.name} (${roleLbl}) — My account`;
      acctBtn.setAttribute('aria-label', label);
      acctBtn.setAttribute('title', label);
    } else acctBtn.hidden = true;
    chatBtn.hidden = acctBtn.hidden;
    bellBtn.hidden = acctBtn.hidden;
    setBadge(S.unread);
    setChatBadge(S.chatUnread);
  }
  function bellTotal() {
    return (S.unread || 0) + (S.alertCount || 0);
  }
  function syncAppBadge() {
    const total = bellTotal() + (S.chatUnread || 0);
    if (S.user && navigator.setAppBadge) { (total ? navigator.setAppBadge(total) : navigator.clearAppBadge()).catch(() => {}); }
  }
  function setBadge(n, alerts) {
    S.unread = n || 0;
    if (typeof alerts === 'number') S.alertCount = alerts;
    const total = bellTotal();
    bellBadge.hidden = !total;
    bellBadge.textContent = total > 99 ? '99+' : String(total);
    bellBtn.setAttribute('aria-label', total ? `Alerts and notifications, ${total} active` : 'Alerts and notifications');
    syncAppBadge();
  }
  function setChatBadge(n) {
    S.chatUnread = n || 0;
    chatBadge.hidden = !S.chatUnread;
    chatBadge.textContent = S.chatUnread > 99 ? '99+' : String(S.chatUnread);
    chatBtn.setAttribute('aria-label', S.chatUnread ? `Company chat, ${S.chatUnread} unread` : 'Company chat');
    syncAppBadge();
  }
  async function refreshUnread() {
    if (!S.user || S.user.mustChangePassword) return;
    try {
      const r = await api('GET', 'notifications/unread');
      setBadge(r.unread, typeof r.alertCount === 'number' ? r.alertCount : S.alertCount);
      if (typeof r.chatUnread === 'number') setChatBadge(r.chatUnread);
    } catch (e) { /* ignore */ }
  }
  chatBtn.addEventListener('click', () => go('#/chat'));
  bellBtn.addEventListener('click', () => go('#/notifications'));
  backBtn.addEventListener('click', () => go(backTarget));
  acctBtn.addEventListener('click', () => go('#/account'));

  // ---------- light / dark mode (saved on this device; dark is the default) ----------
  const themeBtn = document.getElementById('themeBtn');
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function syncThemeControls() {
    const light = currentTheme() === 'light';
    const label = light ? 'Switch to dark mode' : 'Switch to light mode';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.setAttribute('title', label);
    themeBtn.setAttribute('aria-pressed', light ? 'true' : 'false');
    app.querySelectorAll('input[name="themeChoice"]').forEach(i => { i.checked = i.value === currentTheme(); });
  }
  function applyTheme(theme, save) {
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('sitestash_theme', t); } catch (e) { /* private mode */ } }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#e4e8ee' : '#121417');
    const apple = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (apple) apple.setAttribute('content', t === 'light' ? 'default' : 'black');
    syncThemeControls();
  }
  themeBtn.addEventListener('click', () => applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true));
  // Keep other open tabs / windows of the app in step.
  window.addEventListener('storage', e => { if (e.key === 'sitestash_theme') applyTheme(e.newValue === 'light' ? 'light' : 'dark', false); });
  syncThemeControls();

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function confirmBox(text, okLabel) {
    return new Promise(resolve => {
      const m = document.getElementById('modal'), ok = document.getElementById('modalOk'), cancel = document.getElementById('modalCancel');
      document.getElementById('modalText').textContent = text;
      ok.textContent = okLabel || 'Delete';
      m.hidden = false; cancel.focus();
      function done(v) { m.hidden = true; ok.onclick = cancel.onclick = m.onclick = null; resolve(v); }
      ok.onclick = () => done(true);
      cancel.onclick = () => done(false);
      m.onclick = e => { if (e.target === m) done(false); };
    });
  }
  function showError(el, msg) { if (!el) { alert(msg); return; } el.textContent = msg; el.hidden = !msg; if (msg) el.scrollIntoView({ block: 'nearest' }); }

  // ---------- connection + API ----------
  let offline = !navigator.onLine;
  function setOffline(v) { offline = v; banner.hidden = !v; }
  setOffline(offline);
  window.addEventListener('offline', () => setOffline(true));
  window.addEventListener('online', () => { setOffline(false); refreshQuietly(); });

  class ApiError extends Error { constructor(msg, status, data) { super(msg); this.status = status; this.data = data || {}; } }
  const NO_CONN = "No connection — changes can't be saved right now. Try again when you have signal.";

  async function api(method, path, body) {
    let res;
    try {
      res = await fetch('api/' + path, {
        method, credentials: 'same-origin',
        headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
        body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined
      });
    } catch (e) {
      setOffline(true);
      throw new ApiError(NO_CONN, 0);
    }
    // The service worker marks answers that came from the saved copy because we're offline.
    if (res.headers.get('X-From-Cache') === '1') setOffline(true);
    else if (res.status !== 504) setOffline(false);
    let data = null;
    try { data = await res.json(); } catch (e) { /* no body */ }
    if (res.status === 504 && res.headers.get('X-Offline') === '1') { setOffline(true); throw new ApiError(NO_CONN, 0); }
    if (res.status === 401 && path !== 'login' && path !== 'me/password') {
      S.user = null; clearApiCache();
      if (path !== 'state') { route(); }
      throw new ApiError((data && data.error) || 'Please sign in.', 401);
    }
    if (res.status === 403 && data && data.mustChangePassword) { S.user && (S.user.mustChangePassword = true); route(); }
    if (!res.ok) throw new ApiError((data && data.error) || `Something went wrong (${res.status}).`, res.status, data);
    return data;
  }
  function clearApiCache() { if (window.caches) caches.delete('jobsite-api').catch(() => {}); }

  async function loadState() {
    const s = await api('GET', 'state');
    S.user = s.user; S.settings = s.settings || S.settings; S.setupNeeded = s.setupNeeded; S.setupCodeRequired = s.setupCodeRequired; S.setupLocalOnly = !!s.setupLocalOnly; S.unread = s.unread || 0; S.alertCount = s.alertCount || 0; S.chatUnread = s.chatUnread || 0; S.inbox = s.inbox || null; S.requestCounts = s.requestCounts || null;
    if (s.categories) { S.cats = s.categories; S.fieldDefs = s.fieldDefs; S.units = s.units; S.icons = s.icons; }
  }
  async function loadCats() {
    const r = await api('GET', 'categories');
    S.cats = r.categories; S.fieldDefs = r.fieldDefs; S.units = r.units; S.icons = r.icons;
  }

  // ---------- material categories (mains → subs → items) ----------
  const catById = id => (S.cats || []).find(c => c.id === id) || null;
  const otherCat = () => catById('other') || { id: 'other', name: 'Other / Uncategorized', icon: '📦', fields: [], parentId: null, isParent: false };
  function lengthLabel(cat) {
    const f = (cat && cat.fields) || [];
    return f.includes('wireGauge') || f.includes('wireType') ? 'Length of wire' : f.includes('cableType') ? 'Cable length' : f.includes('pipeSize') || f.includes('pipeMaterial') ? 'Pipe length' : 'Length';
  }
  function qtyText(item) { return fmtQty(item.quantity) + (item.unit && item.unit !== 'each' ? ' ' + item.unit : ''); }
  function lenText(e) { return e && e.length != null ? `${Number(e.length).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${e.lengthUnit || 'ft'}` : ''; }
  // "12 AWG · THHN / THWN-2" (the extra choice fields, in the standard order)
  function specText(item) {
    const e = item.extra || {}, defs = S.fieldDefs || {};
    return Object.keys(defs).filter(k => defs[k].kind === 'choice' && e[k]).map(k => e[k]).join(' · ');
  }
  const catPath = id => '#/materials/c/' + encodeURIComponent(id || 'other');
  const parentPath = id => '#/materials/p/' + encodeURIComponent(id);
  const isParentCat = c => !!(c && (c.isParent || (S.cats || []).some(x => x.parentId === c.id)));
  const childrenOf = id => (S.cats || []).filter(c => c.parentId === id).sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
  // Main groups: parents with children, plus top-level leaves (e.g. Other) that are not themselves parents.
  function mainCats() {
    const cats = S.cats || [];
    const parentIds = new Set(cats.filter(c => c.parentId).map(c => c.parentId));
    return cats.filter(c => !c.parentId && (parentIds.has(c.id) || c.id === 'other' || !isParentCat(c)))
      .sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
  }
  function leafCats() {
    return (S.cats || []).filter(c => !isParentCat(c));
  }
  function crumbsHTML(parts) {
    // parts: [{ label, href? }]
    return `<nav class="crumbs" aria-label="Breadcrumb">${parts.map((p, i) => {
      const last = i === parts.length - 1;
      return last || !p.href
        ? `<span class="crumb current">${esc(p.label)}</span>`
        : `<a class="crumb" href="${p.href}">${esc(p.label)}</a>`;
    }).join('<span class="crumb-sep" aria-hidden="true">›</span>')}</nav>`;
  }
  function catOptionsHTML(selectedId) {
    const leaves = leafCats().filter(c => !c.hidden || c.id === selectedId);
    const byParent = new Map();
    const orphans = [];
    for (const c of leaves) {
      if (c.parentId && catById(c.parentId)) {
        if (!byParent.has(c.parentId)) byParent.set(c.parentId, []);
        byParent.get(c.parentId).push(c);
      } else orphans.push(c);
    }
    const parents = [...byParent.keys()].map(id => catById(id)).filter(Boolean)
      .sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
    let html = '';
    for (const p of parents) {
      html += `<optgroup label="${esc(p.icon + ' ' + p.name)}">`;
      for (const c of byParent.get(p.id)) {
        html += `<option value="${esc(c.id)}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.icon)}  ${esc(c.name)}</option>`;
      }
      html += '</optgroup>';
    }
    for (const c of orphans) {
      html += `<option value="${esc(c.id)}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.icon)}  ${esc(c.name)}</option>`;
    }
    return html;
  }

  // Search: every word typed must appear somewhere in name, quantity, location or description.
  function matches(item, query) {
    const words = String(query || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    const hay = [item.name, fmtQty(item.quantity), item.location, item.description, item.checkedOutByName || '', item.homeLocation || '',
      item.meterValue != null ? fmtQty(item.meterValue) : '', item.repairStatus ? 'repair needs repair ' + item.repairStatus.level.replace('_', ' ') : '',
      item.categoryName || '', (item.categoryId && catById(item.categoryId) && catById(item.categoryId).parentId && catById(catById(item.categoryId).parentId)) ? catById(catById(item.categoryId).parentId).name : '', item.unit && item.unit !== 'each' ? qtyText(item) : '',
      item.extra && item.extra.length != null ? lenText(item.extra) + ' ' + fmtQty(item.extra.length) + (item.extra.lengthUnit || 'ft') : '',
      ...Object.values((item.extra && typeof item.extra === 'object') ? item.extra : {}).filter(v => typeof v === 'string')].join(' \u0001 ').toLowerCase();
    return words.every(w => hay.includes(w));
  }
  const sortItems = items => items.sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base', numeric: true }));

  // ---------- image resize ----------
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that picture. Try another one.')); };
      img.src = url;
    });
  }
  function drawScaled(img, max, quality) {
    const w = img.naturalWidth, h = img.naturalHeight, scale = Math.min(1, max / Math.max(w, h));
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch); ctx.drawImage(img, 0, 0, cw, ch);
    return c.toDataURL('image/jpeg', quality);
  }
  async function processPhoto(file) {
    if (file.type && !/^image\//.test(file.type)) throw new Error('That file is not a picture.');
    const { img, url } = await loadImage(file);
    try { return { photo: drawScaled(img, 1024, 0.8), thumb: drawScaled(img, 240, 0.75) }; } finally { URL.revokeObjectURL(url); }
  }

  // ---------- shared pieces ----------
  function cardHTML(item, showType) {
    const t = TYPES[item.type] || TYPES.material;
    const mat = t.key === 'material', spec = mat ? specText(item) : '', len = mat ? lenText(item.extra) : '';
    const thumb = item.thumbUrl
      ? `<img class="thumb" src="${esc(item.thumbUrl)}" alt="" loading="lazy">`
      : mat ? `<div class="thumb thumb-empty material cat-thumb" aria-hidden="true">${esc(item.categoryIcon || '📦')}</div>`
      : `<div class="thumb thumb-empty ${t.key}" aria-hidden="true">${ICONS[t.key]}</div>`;
    return `<li><a class="card" href="#/${t.path}/${encodeURIComponent(item.id)}">
      ${thumb}
      <div class="card-body">
        ${showType ? `<span class="tag ${t.key}">${t.one}</span>` : ''}
        ${showType && mat ? `<span class="card-cat">${esc(item.categoryIcon || '📦')} ${esc(item.categoryName || '')}</span>` : ''}
        <span class="card-name">${esc(item.name) || '(no name)'}</span>
        ${len ? `<span class="card-len">Length: <b>${esc(len)}</b></span>` : ''}
        ${spec ? `<span class="card-spec">${esc(spec)}</span>` : ''}
        ${t.key === 'equipment' ? `${issueBadgeHTML(item)}${serviceBadgeHTML(item)}${statusBadge(item.repairStatus)}
          <span class="card-qty">${ICONS.gauge}<b>${item.meterValue != null ? fmtMeter(item.meterValue, item.meterUnit) : 'No ' + item.meterUnit + ' yet'}</b></span>`
          : `<span class="card-qty">Qty: <b>${esc(mat ? qtyText(item) : fmtQty(item.quantity))}</b></span>`}
        ${item.isShopTool ? `<span class="card-shop">${shopPillHTML(item)}${item.checkedOut && item.checkedOutByName ? `<span class="card-shop-by">by ${esc(item.checkedOutByName)}</span>` : ''}</span>` : ''}
        ${item.location ? `<span class="card-loc">${ICONS.pin}${esc(item.location)}</span>` : ''}
        ${item.deletePending ? '<span class="del-pending-badge small">Delete pending admin approval</span>' : ''}
      </div></a></li>`;
  }
  function searchBoxHTML(id, placeholder, value) {
    return `<div class="search"><label for="${id}" class="sr-only">Search</label>${ICONS.search}
      <input id="${id}" type="search" placeholder="${esc(placeholder)}" value="${esc(value)}" autocomplete="off" enterkeyhint="search">
      <button type="button" class="clear-btn" aria-label="Clear search" ${value ? '' : 'hidden'}>&times;</button></div>`;
  }
  function wireSearch(root, id, onChange) {
    const input = root.querySelector('#' + id), clear = input.parentElement.querySelector('.clear-btn');
    input.addEventListener('input', () => { clear.hidden = !input.value; onChange(input.value); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
    clear.addEventListener('click', () => { input.value = ''; clear.hidden = true; onChange(''); input.focus(); });
  }
  function passwordField(id, label, opts) {
    opts = opts || {};
    return `<div class="field"><label for="${id}">${label}${opts.hint ? ` <span class="hint">${opts.hint}</span>` : ''}</label>
      <input id="${id}" type="password" autocomplete="${opts.autocomplete || 'current-password'}" ${opts.minlength ? `minlength="${opts.minlength}"` : ''} maxlength="200" autocapitalize="off" spellcheck="false"></div>`;
  }
  function showPasswordToggle() {
    return `<label class="check"><input type="checkbox" class="showpw"> <span>Show password</span></label>`;
  }
  function wireShowPw(root) {
    const cb = root.querySelector('.showpw');
    if (cb) cb.addEventListener('change', () => root.querySelectorAll('input[type=password],input[data-pw]').forEach(i => { i.dataset.pw = 1; i.type = cb.checked ? 'text' : 'password'; }));
  }
  function errorBox(id) { return `<p class="error-box" id="${id}" role="alert" hidden></p>`; }
  async function withBusy(btn, fn) {
    if (btn.disabled) return;
    const label = btn.textContent; btn.disabled = true; btn.textContent = 'Please wait...';
    try { return await fn(); } finally { btn.disabled = false; btn.textContent = label; }
  }

  // ---------- sign in / setup ----------
  function renderSetup() {
    setHeader('Welcome', null, false);
    if (S.setupLocalOnly) {
      app.innerHTML = `<div class="auth-wrap"><img class="auth-logo" src="icons/icon-192.png?v=252" alt="">
        <h2>Almost ready</h2>
        <p>The boss needs to create the admin account first, <b>on the computer that runs the inventory</b>.</p>
        <p>Then come back here and sign in.</p>
        <button class="btn btn-primary btn-wide" type="button" id="reloadSetup">Check again</button></div>`;
      app.querySelector('#reloadSetup').addEventListener('click', () => location.reload());
      return;
    }
    app.innerHTML = `
      <div class="auth-wrap">
        <img class="auth-logo" src="icons/icon-192.png?v=252" alt="">
        <h2>Set up your inventory</h2>
        <p>Create the <b>admin</b> account. This is the boss account that can add crew members. You only do this once.</p>
        <form id="setupForm" class="form" novalidate>
          ${S.setupCodeRequired ? `<div class="field"><label for="s-code">Setup code <span class="hint">from whoever installed the app</span></label><input id="s-code" type="text" autocomplete="off" autocapitalize="off"></div>` : ''}
          <div class="field"><label for="s-first">First name</label><input id="s-first" type="text" autocomplete="given-name" maxlength="40" placeholder="e.g. Joseph"></div>
          <div class="field"><label for="s-last">Last name</label><input id="s-last" type="text" autocomplete="family-name" maxlength="40" placeholder="e.g. Liethen"></div>
          <div class="auto-user-preview"><span class="hint">Auto-generated username:</span> <b id="s-user-preview">—</b></div>
          ${passwordField('s-pw', 'Password', { hint: 'at least 8 characters', autocomplete: 'new-password', minlength: 8 })}
          ${passwordField('s-pw2', 'Type password again', { autocomplete: 'new-password' })}
          ${showPasswordToggle()}
          ${errorBox('setupErr')}
          <button class="btn btn-primary btn-wide" type="submit" id="setupBtn">Create admin account</button>
        </form>
      </div>`;
    wireShowPw(app);
    const f = app.querySelector('#setupForm'), err = app.querySelector('#setupErr');
    const syncSetupPreview = () => { const el = f.querySelector('#s-user-preview'); if (el) el.textContent = previewAutoUsername(f.querySelector('#s-first').value, f.querySelector('#s-last').value); };
    f.querySelector('#s-first').addEventListener('input', syncSetupPreview);
    f.querySelector('#s-last').addEventListener('input', syncSetupPreview);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => f.querySelector(id) ? f.querySelector(id).value : '';
      if (v('#s-pw') !== v('#s-pw2')) return showError(err, 'The two passwords are not the same.');
      withBusy(f.querySelector('#setupBtn'), async () => {
        try {
          const r = await api('POST', 'setup', { firstName: v('#s-first'), lastName: v('#s-last'), password: v('#s-pw'), setupCode: v('#s-code') });
          S.user = r.user; S.setupNeeded = false;
          toast('Account created · Username: ' + r.user.username); go('#/');
        } catch (ex) { showError(err, ex.message); }
      });
    });
  }

  function renderLogin() {
    setHeader('Sign in', null, false);
    app.innerHTML = `
      <div class="auth-wrap">
        <img class="auth-logo" src="icons/icon-192.png?v=252" alt="">
        <h2>SiteStash</h2>
        <form id="loginForm" class="form" novalidate>
          <div class="field"><label for="l-user">Username</label>
            <input id="l-user" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60" enterkeyhint="next"></div>
          ${passwordField('l-pw', 'Password')}
          ${showPasswordToggle()}
          ${errorBox('loginErr')}
          <button class="btn btn-primary btn-wide" type="submit" id="loginBtn">Sign in</button>
          <p class="hint center">Forgot your password? Ask your boss to reset it.</p>
        </form>
      </div>`;
    wireShowPw(app);
    const f = app.querySelector('#loginForm'), err = app.querySelector('#loginErr');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const username = f.querySelector('#l-user').value.trim(), password = f.querySelector('#l-pw').value;
      if (!username || !password) return showError(err, 'Please type your username and password.');
      withBusy(f.querySelector('#loginBtn'), async () => {
        try {
          const r = await api('POST', 'login', { username, password });
          S.user = r.user; S.lastPassword = r.user.mustChangePassword ? password : '';
          await loadState().catch(() => {});
          go('#/');
        } catch (ex) { showError(err, ex.message); f.querySelector('#l-pw').select(); }
      });
    });
  }

  function renderPasswordForm(forced) {
    setHeader(forced ? 'New password' : 'Change password', forced ? null : '#/account', !forced);
    const knowCurrent = forced && S.lastPassword;
    app.innerHTML = `
      <div class="auth-wrap">
        ${forced ? `<h2>Hi ${esc(firstName(S.user.name))}! Pick your own password</h2><p>You signed in with a temporary password. Choose a new one that only you know.</p>` : ''}
        <form id="pwForm" class="form" novalidate>
          ${knowCurrent ? '' : passwordField('p-cur', forced ? 'Temporary password' : 'Current password')}
          ${passwordField('p-new', 'New password', { hint: 'at least 8 characters', autocomplete: 'new-password', minlength: 8 })}
          ${passwordField('p-new2', 'Type new password again', { autocomplete: 'new-password' })}
          ${showPasswordToggle()}
          ${errorBox('pwErr')}
          <button class="btn btn-primary btn-wide" type="submit" id="pwBtn">Save new password</button>
          ${forced ? '<button type="button" class="btn btn-light btn-wide mt" id="pwLogout">Sign out</button>' : ''}
        </form>
      </div>`;
    wireShowPw(app);
    const f = app.querySelector('#pwForm'), err = app.querySelector('#pwErr');
    const lo = f.querySelector('#pwLogout'); if (lo) lo.addEventListener('click', logout);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const cur = knowCurrent ? S.lastPassword : f.querySelector('#p-cur').value;
      const n1 = f.querySelector('#p-new').value, n2 = f.querySelector('#p-new2').value;
      if (n1.length < 8) return showError(err, 'New password must be at least 8 characters.');
      if (n1 !== n2) return showError(err, 'The two new passwords are not the same.');
      withBusy(f.querySelector('#pwBtn'), async () => {
        try {
          await api('POST', 'me/password', { currentPassword: cur, newPassword: n1 });
          S.lastPassword = ''; S.user.mustChangePassword = false;
          toast('Password changed'); go(forced ? '#/' : '#/account');
        } catch (ex) { showError(err, ex.message); }
      });
    });
  }

  async function logout() {
    try {
      const sub = await currentSub();
      if (sub) { await api('POST', 'push/unsubscribe', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    } catch (e) { /* ignore */ }
    try { await api('POST', 'logout', {}); } catch (e) { /* still sign out locally */ }
    setBadge(0);
    S.user = null; clearApiCache(); toast('Signed out'); go('#/');
  }

  function renderAccount() {
    setHeader('My account', '#/', false);
    app.innerHTML = `
      <section class="panel">
        <div class="who"><span class="who-icon who-initials">${esc(userInitialsFromUser(S.user))}</span>
          <div><div class="who-name">${esc(S.user.name)}</div>
          <div class="muted">Username: <b>${esc(S.user.username)}</b> · ${isAdmin() ? 'Admin' : 'Crew'}</div></div></div>
      </section>
      <section class="panel theme-panel">
        <h2>Appearance</h2>
        <p class="hint">Light mode is brighter and easier to read outside in the sun. This choice is saved on this device.</p>
        <div class="seg theme-seg" role="radiogroup" aria-label="Appearance">
          <label><input type="radio" name="themeChoice" value="dark"><span>Dark mode</span></label>
          <label><input type="radio" name="themeChoice" value="light"><span>Light mode</span></label>
        </div>
      </section>
      ${isAdmin() ? `<section class="panel alert-settings-panel">
        <h2>Overdue Check-Out Alerts</h2>
        <p class="hint">Automatically flag checked-out Shop Tools and Shop Equipment as overdue after this many days.</p>
        <div class="alert-set-grid">
          <div class="field">
            <label for="setToolDays">Shop Tools (days)</label>
            <input id="setToolDays" type="number" inputmode="numeric" min="1" max="365" value="${esc((S.settings && S.settings.shopToolOverdueDays) || 7)}">
          </div>
          <div class="field">
            <label for="setEqDays">Shop Equipment (days)</label>
            <input id="setEqDays" type="number" inputmode="numeric" min="1" max="365" value="${esc((S.settings && S.settings.shopEquipmentOverdueDays) || 14)}">
          </div>
        </div>
        ${errorBox('alertSetErr')}
        <button type="button" class="btn btn-primary btn-wide" id="saveAlertSetBtn">Save alert thresholds</button>
      </section>` : ''}
      <a class="btn btn-light btn-wide mb" href="#/account/password">Change my password</a>
      <button type="button" class="btn btn-wide" id="logoutBtn">Sign out</button>
      <p class="hint center mt">You stay signed in on this device for 30 days. Sign out if this is a shared device.</p>`;
    app.querySelector('#logoutBtn').addEventListener('click', logout);
    app.querySelectorAll('input[name="themeChoice"]').forEach(i => i.addEventListener('change', () => { if (i.checked) applyTheme(i.value, true); }));
    syncThemeControls();
  }

  // ---------- home ----------
  async function renderHome() {
    setHeader('SiteStash', null);
    app.innerHTML = `
      <p class="hello">Signed in as <b>${esc(S.user.name)}</b> <span class="role-tag ${S.user.role}">${isAdmin() ? 'Admin' : 'Crew'}</span></p>
      ${isAdmin() ? '<div id="needsOkBanner"></div>' : ''}
      <div id="pushPrompt"></div>
      <section class="home-search">
        ${searchBoxHTML('homeSearch', 'Search everything', searchState.home)}
        <p class="result-count" id="homeCount" hidden></p>
        <ul class="cards" id="homeResults"></ul>
      </section>
      <div class="home-buttons" id="homeButtons">
        <a class="big-btn material" href="#/materials">${ICONS.material}<span class="bb-text"><span class="big-label">Materials</span><span class="big-count" id="nMat">&nbsp;</span></span></a>
        <a class="big-btn tool" href="#/tools">${ICONS.tool}<span class="bb-text"><span class="big-label">Tools</span><span class="big-count" id="nTool">&nbsp;</span></span></a>
        <a class="big-btn equipment" href="#/equipment">${ICONS.equipment}<span class="bb-text"><span class="big-label">Equipment &amp; Maintenance</span><span class="big-count" id="nEq">&nbsp;</span></span></a>
        <div class="home-quick-grid">
          <a class="quick-tile jobsites" href="#/jobsites">
            <span class="qt-ico">${ICONS.pin}</span>
            <span class="qt-text"><span class="qt-label">Jobsites</span><span class="qt-sub" id="nSites">&nbsp;</span></span>
          </a>
          <a class="quick-tile requests" href="#/material-requests">
            <span class="qt-ico">${ICONS.clipboard}</span>
            <span class="qt-text"><span class="qt-label">Requests</span><span class="qt-sub" id="nReqs">&nbsp;</span></span>
          </a>
        </div>
        ${isAdmin() ? `<div class="admin-links">
          <a class="btn btn-light" href="#/people">${ICONS.people}<span>People</span></a>
          <a class="btn btn-light" href="#/backup">${ICONS.box}<span>Backup</span></a></div>` : ''}
      </div>`;
    let items = [];
    const results = app.querySelector('#homeResults'), count = app.querySelector('#homeCount'), buttons = app.querySelector('#homeButtons');
    function update(q) {
      searchState.home = q;
      buttons.hidden = !!q.trim();
      if (!q.trim()) { results.innerHTML = ''; count.hidden = true; return; }
      const found = sortItems(items.filter(i => matches(i, q)));
      count.hidden = false;
      count.textContent = found.length ? `Found ${found.length}` : 'Nothing found. Try a different word.';
      results.innerHTML = found.map(i => cardHTML(i, true)).join('');
    }
    async function load() {
      const r = await api('GET', 'items');
      items = r.items; items.forEach(i => itemCache.set(i.id, i));
      const nm = items.filter(i => i.type === 'material').length, nt = items.filter(i => i.type === 'tool').length;
      const eq = items.filter(i => i.type === 'equipment'), ne = eq.length;
      const downOrBroken = eq.filter(i => i.issueHealth === 'down' || i.issueHealth === 'attention' || i.repairStatus).length;
      const a = app.querySelector('#nMat'), b = app.querySelector('#nTool'), c = app.querySelector('#nEq');
      if (a) a.textContent = `${nm} ${nm === 1 ? 'item' : 'items'}`;
      if (b) b.textContent = `${nt} ${nt === 1 ? 'item' : 'items'}`;
      if (c) c.textContent = `${ne} ${ne === 1 ? 'machine' : 'machines'}${downOrBroken ? ` · ${downOrBroken} flagged` : ''}`;
      const siteSet = new Set();
      items.forEach(i => {
        const raw = (i.isShopTool && i.checkedOut && i.checkoutLocation) ? i.checkoutLocation : (i.location || '');
        const k = raw.trim().replace(/\s+/g, ' ').toLowerCase();
        if (k) siteSet.add(k);
      });
      const ns = app.querySelector('#nSites');
      if (ns) ns.textContent = `${siteSet.size} active ${siteSet.size === 1 ? 'site' : 'sites'}`;
      try {
        const st = await api('GET', 'state');
        S.settings = st.settings || S.settings;
        S.inbox = st.inbox;
        S.requestCounts = st.requestCounts || null;
        setBadge(st.unread, st.alertCount);
        const nr = app.querySelector('#nReqs');
        if (nr && st.requestCounts) {
          const rc = st.requestCounts;
          nr.innerHTML = rc.open
            ? `${rc.open} open${rc.urgentOpen ? ` · <span class="qt-urgent">${rc.urgentOpen} urgent</span>` : ''}`
            : 'No open requests';
        }
      } catch (e) { /* ignore */ }
      if (isAdmin()) paintNeedsOk();
      update(searchState.home);
    }
    wireSearch(app, 'homeSearch', update);
    pageRefresh = load;
    if (isAdmin()) showHomePushPrompt(app.querySelector('#pushPrompt'));
    await load();
  }

  function paintNeedsOk() {
    const el = app.querySelector('#needsOkBanner');
    if (!el) return;
    const ib = S.inbox || {};
    const parts = [];
    if (ib.approvals) parts.push(`${ib.approvals} ${ib.approvals === 1 ? 'change' : 'changes'} to approve`);
    if (ib.repairs) parts.push(`${ib.repairs} open repair ${ib.repairs === 1 ? 'request' : 'requests'}${ib.down ? ` (${ib.down} down)` : ''}`);
    el.innerHTML = parts.length ? `<a class="needs-ok-banner ${ib.down ? 'has-down' : ''}" href="#/notifications">
      <span class="no-title">${ICONS.bell} Needs your OK</span><span class="no-body">${esc(parts.join(' · '))}</span><span class="no-go">Open ›</span></a>` : '';
  }

  // ---------- v2.5: each person's own category order + hidden categories (Materials main groups and subcategories) ----------
  // Saved on the server per user, so it follows the person to any phone or computer and never changes anyone else's page.
  let catCustomize = false;   // "Customize" mode: shows Hide / Show buttons
  let catDragActive = false;  // true while a category is being held/dragged (pauses quiet refreshes)
  let catPointerDown = false; // true while a finger/mouse is pressed on a category (pauses quiet refreshes so the grid isn't redrawn mid-hold)
  window.addEventListener('pointerup', () => { catPointerDown = false; });
  window.addEventListener('pointercancel', () => { catPointerDown = false; });
  const hiddenOpen = {};      // which "Hidden categories" sections are expanded
  const byUserOrder = (a, b) => {
    const ah = a.userSort != null, bh = b.userSort != null;
    if (ah && bh && a.userSort !== b.userSort) return a.userSort - b.userSort;
    if (ah !== bh) return ah ? -1 : 1; // categories this person never placed follow, in the default order
    return (a.sort - b.sort) || a.name.localeCompare(b.name);
  };
  const userMainCats = () => mainCats().slice().sort(byUserOrder);
  const userChildrenOf = id => childrenOf(id).slice().sort(byUserOrder);

  function catTileHTML(c, n, href, isHidden) {
    return `<li class="cat-tile ${isHidden ? 'is-user-hidden' : ''}" data-id="${esc(c.id)}">
      <a class="cat-btn ${n ? '' : 'zero'}" href="${href}" draggable="false">
        <span class="cat-icon" aria-hidden="true">${esc(c.icon)}</span>
        <span class="cat-name">${esc(c.name)}</span>
        <span class="cat-count">${n ? `${n} ${n === 1 ? 'item' : 'items'}` : 'Empty'}${c.hidden ? ' · hidden by admin' : ''}</span>
      </a>
      <span class="cat-grip" aria-hidden="true">⠿</span>
      ${isHidden
        ? `<button type="button" class="cat-eye cat-show" data-cat="${esc(c.id)}" data-hide="0" aria-label="Show ${esc(c.name)} again">👁 Show</button>`
        : `<button type="button" class="cat-eye" data-cat="${esc(c.id)}" data-hide="1" aria-label="Hide ${esc(c.name)}">🚫 Hide</button>`}
    </li>`;
  }
  function customizeBarHTML() {
    return `<div class="cat-tools">
        <button type="button" class="btn btn-light cat-customize-btn" id="customizeBtn" aria-pressed="${catCustomize}">${catCustomize ? '✓ Done customizing' : '✏️ Customize'}</button>
        <button type="button" class="btn btn-light cat-reset-btn" id="resetLayoutBtn" ${catCustomize ? '' : 'hidden'}>Reset this page</button>
      </div>
      <p class="hint cat-hint">${catCustomize
        ? 'Tap <b>Hide</b> to hide a category, or <b>Show</b> to bring it back. Drag categories (or click/press and hold one) to move them. Nothing is deleted.'
        : 'Tip: click and hold a category (press and hold on a phone) to drag it into a new spot. Tap <b>Customize</b> to hide categories you don\'t use. Only your own page changes.'}</p>`;
  }
  function hiddenSectionHTML(key, hiddenTiles) {
    if (!hiddenTiles.length) return '';
    return `<details class="hidden-cats" id="hiddenCats" data-key="${esc(key)}" ${hiddenOpen[key] ? 'open' : ''}>
        <summary>Hidden categories (${hiddenTiles.length})</summary>
        <p class="hint">These are only hidden on your page. Everything stored in them is still saved, and search still finds it. Tap a category to open it.</p>
        <ul class="cat-grid hidden-grid" id="hiddenGrid">${hiddenTiles.join('')}</ul>
      </details>`;
  }

  // Wires Customize / Hide / Show / Reset / drag for one category page.
  // ctx: { key, grid, getSiblings() -> all categories on this page in this user's order, repaint() }
  function wireCategoryLayout(ctx) {
    const cust = app.querySelector('#customizeBtn');
    if (cust) cust.addEventListener('click', () => { catCustomize = !catCustomize; ctx.repaint(); });
    const reset = app.querySelector('#resetLayoutBtn');
    if (reset) reset.addEventListener('click', async () => {
      const ids = ctx.getSiblings().map(c => c.id);
      if (!(await confirmBox('Put this page back to the normal order and show all hidden categories? Only your own page changes.', 'Reset'))) return;
      try {
        const r = await api('POST', 'me/category-prefs/reset', { ids });
        S.cats = r.categories; toast('Back to the normal layout'); ctx.repaint();
      } catch (e) { toast(e.message); }
    });
    app.querySelectorAll('.cat-eye').forEach(b => b.addEventListener('click', async e => {
      e.preventDefault(); e.stopPropagation();
      const hide = b.dataset.hide === '1';
      b.disabled = true;
      try {
        const r = await api('PUT', 'me/category-hidden', { categoryId: b.dataset.cat, hidden: hide });
        S.cats = r.categories;
        if (hide) toast('Hidden. Find it under "Hidden categories" at the bottom.');
        else toast('Shown again');
        ctx.repaint();
      } catch (err) { b.disabled = false; toast(err.message); }
    }));
    const det = app.querySelector('#hiddenCats');
    if (det) det.addEventListener('toggle', () => { hiddenOpen[ctx.key] = det.open; });

    async function saveOrder(grid) {
      const visibleNew = [...grid.querySelectorAll('.cat-tile')].map(li => li.dataset.id);
      const visSet = new Set(visibleNew);
      const queue = visibleNew.slice();
      // Keep hidden categories in their old slots; put the visible ones back in their new order.
      const full = [];
      for (const c of ctx.getSiblings()) { if (visSet.has(c.id)) { if (queue.length) full.push(queue.shift()); } else full.push(c.id); }
      full.push(...queue);
      catDragActive = true;
      try {
        const r = await api('PUT', 'me/category-order', { ids: full });
        S.cats = r.categories; toast('Order saved');
      } catch (e) { toast(e.message || 'Could not save the new order.'); }
      catDragActive = false;
      ctx.repaint();
    }
    enableCatDrag(ctx.grid, saveOrder);
  }

  // Click-and-hold (mouse) / press-and-hold (touch) drag to reorder tiles in a grid.
  function enableCatDrag(grid, onDrop) {
    if (!grid) return;
    const HOLD_MS = 280, MOVE_CANCEL = 9;
    let timer = null, pid = null, tile = null, sx = 0, sy = 0, lx = 0, ly = 0, dragging = false, startOrder = '';
    let suppressClick = false, scrollTimer = null, ghost = null;
    const orderNow = () => [...grid.querySelectorAll('.cat-tile')].map(li => li.dataset.id).join('|');
    const clearTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };
    const stopScroll = () => { if (scrollTimer) { clearInterval(scrollTimer); scrollTimer = null; } };

    function beginDrag() {
      timer = null;
      if (!tile) return;
      dragging = true; catDragActive = true;
      startOrder = orderNow();
      // A floating copy follows the finger/mouse; the real tile stays in the grid as a dashed placeholder.
      const rc = tile.getBoundingClientRect();
      ghost = tile.cloneNode(true);
      ghost.classList.remove('dragging'); ghost.classList.add('cat-ghost');
      ghost.style.width = rc.width + 'px'; ghost.style.height = rc.height + 'px';
      ghost.style.left = rc.left + 'px'; ghost.style.top = rc.top + 'px';
      document.body.appendChild(ghost);
      tile.classList.add('dragging');
      grid.classList.add('is-dragging');
      document.body.classList.add('cat-drag-lock');
      try { grid.setPointerCapture(pid); } catch (e) { /* ignore */ }
      if (navigator.vibrate) { try { navigator.vibrate(20); } catch (e) { /* ignore */ } }
    }
    function placeAt(x, y) {
      tile.style.visibility = 'hidden';
      const el = document.elementFromPoint(x, y);
      tile.style.visibility = '';
      const over = el && el.closest ? el.closest('.cat-tile') : null;
      grid.querySelectorAll('.drop-target').forEach(t => t.classList.remove('drop-target'));
      if (!over || over === tile || !grid.contains(over)) return;
      over.classList.add('drop-target');
      const r = over.getBoundingClientRect();
      const after = x > r.left + r.width / 2;
      if (after ? over.nextElementSibling !== tile : over.previousElementSibling !== tile) {
        if (after) over.after(tile); else over.before(tile);
      }
    }
    function autoScroll(y) {
      stopScroll();
      const edge = 90;
      let dy = 0;
      if (y < edge) dy = -14; else if (y > window.innerHeight - edge) dy = 14;
      if (dy) scrollTimer = setInterval(() => { window.scrollBy(0, dy); placeAt(lx, ly); }, 40);
    }
    function finish(cancelled) {
      clearTimer(); stopScroll();
      const was = dragging;
      if (ghost) { ghost.remove(); ghost = null; }
      if (tile) { tile.classList.remove('dragging'); tile.style.transform = ''; }
      grid.classList.remove('is-dragging');
      document.body.classList.remove('cat-drag-lock');
      grid.querySelectorAll('.drop-target').forEach(t => t.classList.remove('drop-target'));
      dragging = false; pid = null; tile = null;
      if (!was) { catDragActive = false; return; }
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 500);
      if (cancelled) { catDragActive = false; return; }
      if (orderNow() !== startOrder) onDrop(grid);
      else catDragActive = false;
    }

    grid.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!e.target.closest('button') && e.target.closest('.cat-tile')) catPointerDown = true;
      if (e.target.closest('button')) return;
      const li = e.target.closest('.cat-tile');
      if (!li || dragging) return;
      pid = e.pointerId; tile = li;
      sx = lx = e.clientX; sy = ly = e.clientY;
      clearTimer();
      timer = setTimeout(beginDrag, HOLD_MS);
    });
    grid.addEventListener('pointermove', e => {
      if (pid == null || e.pointerId !== pid) return;
      lx = e.clientX; ly = e.clientY;
      if (!dragging) {
        // Finger moved before the hold finished: this is a scroll or swipe, not a drag.
        if (Math.hypot(lx - sx, ly - sy) > MOVE_CANCEL) { clearTimer(); pid = null; tile = null; }
        return;
      }
      e.preventDefault();
      if (ghost) ghost.style.transform = `translate(${lx - sx}px, ${ly - sy}px) scale(1.05)`;
      placeAt(lx, ly);
      autoScroll(ly);
    });
    grid.addEventListener('pointerup', e => { if (e.pointerId === pid) finish(false); });
    grid.addEventListener('pointercancel', e => { if (e.pointerId === pid) finish(true); });
    // After the hold starts, stop the phone from scrolling the page.
    grid.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
    grid.addEventListener('contextmenu', e => { if (e.target.closest('.cat-tile')) e.preventDefault(); });
    grid.addEventListener('dragstart', e => e.preventDefault());
    grid.addEventListener('click', e => {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; return; }
      // In Customize mode, tapping a category doesn't open it (so Hide / Show is easy to use).
      if (catCustomize && e.target.closest('a.cat-btn')) { e.preventDefault(); }
    }, true);
  }

  // ---------- list ----------
  // Materials: main groups → subcategories → items. Search all materials on the home screen.
  function leafCountMap(items) {
    const counts = {};
    items.forEach(i => { counts[i.categoryId] = (counts[i.categoryId] || 0) + 1; });
    return counts;
  }
  function rollupCount(cat, counts) {
    if (!isParentCat(cat)) return counts[cat.id] || 0;
    return childrenOf(cat.id).reduce((n, ch) => n + (counts[ch.id] || 0), 0);
  }
  function catBtnHTML(c, n, href) {
    return `<li><a class="cat-btn ${n ? '' : 'zero'}" href="${href}">
      <span class="cat-icon" aria-hidden="true">${esc(c.icon)}</span>
      <span class="cat-name">${esc(c.name)}</span>
      <span class="cat-count">${n ? `${n} ${n === 1 ? 'item' : 'items'}` : 'Empty'}${c.hidden ? ' · hidden' : ''}</span>
    </a></li>`;
  }

  async function renderMaterialsHome() {
    const t = TYPES.material;
    setHeader('Materials', '#/');
    const st = searchState.material;
    app.innerHTML = `
      <section class="home-search">
        ${searchBoxHTML('matSearch', 'Search all materials', st.q)}
        <p class="result-count" id="matCount" hidden></p>
        <ul class="cards" id="matResults"></ul>
      </section>
      <div id="catArea">
        <a class="btn btn-primary btn-wide material" href="#/materials/new">${ICONS.plus}<span>Add Material</span></a>
        <div id="catLayout"><p class="muted">Loading...</p></div>
        ${isAdmin() ? `<a class="btn btn-light btn-wide mt" href="#/categories">${ICONS.wrench}<span>Manage categories</span></a>` : ''}
      </div>`;
    let items = [];
    const results = app.querySelector('#matResults'), count = app.querySelector('#matCount'), area = app.querySelector('#catArea');
    function update() {
      const q = st.q.trim();
      area.hidden = !!q;
      if (!q) { results.innerHTML = ''; count.hidden = true; return; }
      const found = sortItems(items.filter(i => matches(i, q)));
      count.hidden = false;
      count.textContent = found.length ? `Found ${found.length} in all materials` : 'Nothing found. Try a different word.';
      results.innerHTML = found.map(i => cardHTML(i, true)).join('');
    }
    // Main groups + top-level leaves (Other) on this page, in this user's order (admin-hidden ones only if they still have items).
    const pageMains = counts => userMainCats().filter(c => !c.hidden || rollupCount(c, counts) > 0);
    function paintGrid() {
      if (catDragActive || catPointerDown) return; // keep the grid still while a category is pressed or dragged
      const counts = leafCountMap(items);
      const mains = pageMains(counts);
      const tile = (c, hid) => { const n = rollupCount(c, counts); return catTileHTML(c, n, isParentCat(c) ? parentPath(c.id) : catPath(c.id), hid); };
      const shown = mains.filter(c => !c.userHidden), hidden = mains.filter(c => c.userHidden);
      app.querySelector('#catLayout').innerHTML = `
        <div class="pick-row"><p class="pick-cat">Pick a category:</p>${customizeBarHTML()}</div>
        <ul class="cat-grid ${catCustomize ? 'customizing' : ''}" id="catGrid">${shown.length ? shown.map(c => tile(c, false)).join('') : '<li class="muted">All categories are hidden. Open "Hidden categories" below to show them again.</li>'}</ul>
        ${hiddenSectionHTML('materials', hidden.map(c => tile(c, true)))}`;
      wireCategoryLayout({ key: 'materials', grid: app.querySelector('#catGrid'), getSiblings: () => pageMains(leafCountMap(items)), repaint: paintGrid });
    }
    async function load() {
      const [r] = await Promise.all([api('GET', 'items?type=material'), loadCats().catch(() => {})]);
      items = r.items; items.forEach(i => itemCache.set(i.id, i));
      paintGrid(); update();
    }
    wireSearch(app, 'matSearch', q => { st.q = q; update(); });
    pageRefresh = load;
    await load();
  }

  async function renderParentSubs(parentId) {
    if (!S.cats) await loadCats();
    let parent = catById(parentId);
    if (!parent) { await loadCats(); parent = catById(parentId); }
    if (!parent || !isParentCat(parent)) return go('#/materials');
    setHeader(parent.name, '#/materials');
    app.innerHTML = `
      ${crumbsHTML([{ label: 'Materials', href: '#/materials' }, { label: parent.name }])}
      <h2 class="cat-title"><span aria-hidden="true">${esc(parent.icon)}</span> ${esc(parent.name)}</h2>
      <div id="catLayout"><p class="muted">Loading...</p></div>`;
    async function load() {
      const [r] = await Promise.all([api('GET', 'items?type=material'), loadCats().catch(() => {})]);
      parent = catById(parentId) || parent;
      lastItems = r.items;
      paintSubs();
    }
    let lastItems = [];
    const pageSubs = () => userChildrenOf(parent.id).filter(c => !c.hidden || leafCountMap(lastItems)[c.id]);
    function paintSubs() {
      if (catDragActive || catPointerDown) return;
      const counts = leafCountMap(lastItems);
      const subs = pageSubs();
      const tile = (c, hid) => catTileHTML(c, counts[c.id] || 0, catPath(c.id), hid);
      const shown = subs.filter(c => !c.userHidden), hidden = subs.filter(c => c.userHidden);
      app.querySelector('#catLayout').innerHTML = `
        <div class="pick-row"><p class="pick-cat">Pick a subcategory:</p>${customizeBarHTML()}</div>
        <ul class="cat-grid ${catCustomize ? 'customizing' : ''}" id="catGrid">${shown.length ? shown.map(c => tile(c, false)).join('') : (subs.length ? '<li class="muted">All subcategories are hidden. Open "Hidden categories" below to show them again.</li>' : '<li class="muted">No subcategories yet.</li>')}</ul>
        ${hiddenSectionHTML('p:' + parent.id, hidden.map(c => tile(c, true)))}`;
      wireCategoryLayout({ key: 'p:' + parent.id, grid: app.querySelector('#catGrid'), getSiblings: pageSubs, repaint: paintSubs });
    }
    pageRefresh = load;
    await load();
  }

  async function renderList(t, catId) {
    let cat = null;
    if (t.key === 'material') {
      if (!catId) return renderMaterialsHome();
      if (!S.cats) await loadCats();
      cat = catById(catId);
      if (!cat) { await loadCats(); cat = catById(catId); }
      if (!cat) return go('#/materials');
    }
    // If someone opens a main group via /c/, send them to the subcategory picker.
    if (cat && isParentCat(cat)) return go(parentPath(cat.id));
    const parent = cat && cat.parentId ? catById(cat.parentId) : null;
    const back = cat ? (parent ? parentPath(parent.id) : '#/materials') : '#/';
    setHeader(cat ? cat.name : (t.title || t.many), back);
    const st = cat ? (searchState['cat:' + cat.id] = searchState['cat:' + cat.id] || { q: '', loc: '' }) : searchState[t.key];
    const addHref = cat ? `#/materials/new?cat=${encodeURIComponent(cat.id)}` : `#/${t.path}/new`;
    const crumb = cat ? crumbsHTML([
      { label: 'Materials', href: '#/materials' },
      ...(parent ? [{ label: parent.name, href: parentPath(parent.id) }] : []),
      { label: cat.name }
    ]) : '';
    app.innerHTML = `
      ${SHOP_KINDS.includes(t.key) ? '<div id="toolsTabs">' + toolsTabsHTML('all', [], t) + '</div>' : ''}
      ${crumb}
      ${cat ? `<h2 class="cat-title"><span aria-hidden="true">${esc(cat.icon)}</span> ${esc(cat.name)}</h2>` : ''}
      <a class="btn btn-primary btn-wide ${t.key}" href="${addHref}">${ICONS.plus}<span>Add ${cat ? 'to ' + esc(cat.name) : t.one}</span></a>
      <div class="filters">
        ${searchBoxHTML('listSearch', cat ? 'Search ' + cat.name : 'Search ' + t.many.toLowerCase(), st.q)}
        <label class="loc-filter" id="locWrap" hidden>${ICONS.pin}<span class="sr-only">Location</span><select id="locFilter"></select></label>
        ${t.key === 'equipment' ? `<label class="chip-toggle"><input type="checkbox" id="needsFilter" ${st.needs ? 'checked' : ''}><span>${ICONS.wrench} Needs repair only <b id="needsCount"></b></span></label>` : ''}
      </div>
      <div class="count-row"><p class="result-count" id="listCount">Loading...</p>
        <button type="button" class="btn btn-light btn-small" id="refreshBtn">${ICONS.refresh}<span>Refresh</span></button></div>
      <ul class="cards" id="list"></ul>
      <div class="empty" id="emptyMsg" hidden>
        ${cat ? `<div class="empty-icon material cat-emoji" aria-hidden="true">${esc(cat.icon)}</div>` : `<div class="empty-icon ${t.key}">${ICONS[t.key]}</div>`}
        ${cat ? `<p>Nothing in ${esc(cat.name)} yet.</p><p>Tap <b>Add</b> above to add the first one.</p>`
          : `<p>No ${t.many.toLowerCase()} yet.</p><p>Tap <b>Add ${t.one}</b> to add the first one.</p>`}</div>`;
    let items = [];
    const list = app.querySelector('#list'), count = app.querySelector('#listCount'), sel = app.querySelector('#locFilter');
    function update() {
      const found = items.filter(i => matches(i, st.q) && (!st.loc || (i.location || '').trim() === st.loc) && (!st.needs || i.repairStatus));
      const filtered = st.q.trim() || st.loc || st.needs;
      const nc = app.querySelector('#needsCount'); if (nc) { const n = items.filter(i => i.repairStatus).length; nc.textContent = n ? `(${n})` : ''; }
      app.querySelector('#emptyMsg').hidden = items.length > 0;
      count.textContent = !items.length ? '' : filtered
        ? (found.length ? `Showing ${found.length} of ${items.length}` : 'Nothing found. Try a different word.')
        : `${items.length} ${items.length === 1 ? (t.countOne || t.one.toLowerCase()) : (t.countMany || t.many.toLowerCase())}`;
      list.innerHTML = found.map(i => cardHTML(i, false)).join('');
    }
    async function load() {
      const r = await api('GET', 'items?type=' + t.key);
      r.items.forEach(i => itemCache.set(i.id, i));
      const tt = app.querySelector('#toolsTabs'); if (tt) tt.innerHTML = toolsTabsHTML('all', r.items, t);
      items = sortItems(cat ? r.items.filter(i => i.categoryId === cat.id) : r.items);
      const locs = [...new Set(items.map(i => (i.location || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
      if (st.loc && !locs.includes(st.loc)) st.loc = '';
      app.querySelector('#locWrap').hidden = locs.length < 2;
      sel.innerHTML = `<option value="">All locations</option>` + locs.map(l => `<option value="${esc(l)}" ${l === st.loc ? 'selected' : ''}>${esc(l)}</option>`).join('');
      update();
    }
    wireSearch(app, 'listSearch', q => { st.q = q; update(); });
    sel.addEventListener('change', () => { st.loc = sel.value; update(); });
    const nf = app.querySelector('#needsFilter'); if (nf) nf.addEventListener('change', () => { st.needs = nf.checked; update(); });
    app.querySelector('#refreshBtn').addEventListener('click', e => withBusy(e.currentTarget, async () => {
      try { await load(); toast('Up to date'); } catch (ex) { toast(ex.message); }
    }));
    pageRefresh = load;
    await load();
  }

  async function fetchItem(id) {
    try { const it = (await api('GET', 'items/' + encodeURIComponent(id))).item; itemCache.set(it.id, it); return it; }
    catch (ex) { if (ex.status === 0 && itemCache.has(id)) return itemCache.get(id); throw ex; }
  }

  // ---------- detail ----------
  async function renderDetail(t, id) {
    if (t.key === 'equipment') return renderEquipmentDetail(t, id);
    setHeader(t.one, '#/' + t.path);
    let item, checkouts = [];
    try {
      const full = await api('GET', 'items/' + encodeURIComponent(id));
      item = full.item; checkouts = full.checkouts || []; itemCache.set(item.id, item);
    }
    catch (ex) {
      if (ex.status === 404) { itemCache.delete(id); app.innerHTML = notFound(t); return; }
      if (ex.status === 0 && itemCache.has(id)) item = itemCache.get(id); // offline: show the last-seen copy
      else throw ex;
    }
    if (item.type !== t.key) { app.innerHTML = notFound(t); return; }
    const mat = t.key === 'material';
    if (mat && !S.cats) await loadCats().catch(() => {});
    const cat = mat ? (catById(item.categoryId) || otherCat()) : null;
    const listHref = mat ? catPath(item.categoryId) : (t.key === 'tool' && item.isShopTool ? '#/tools/shop' : '#/' + t.path);
    if (mat) setHeader(t.one, listHref);
    if (t.key === 'tool' && item.isShopTool) setHeader('Shop Tool', '#/tools/shop');
    const shopParts = t.key === 'tool' ? shopDetailParts(item, checkouts) : { top: '', bottom: '' };
    const defs = S.fieldDefs || {};
    const specs = mat ? Object.keys(defs).filter(k => defs[k].kind === 'choice' && item.extra && item.extra[k]) : [];
    const hasLen = mat && cat.fields.includes('length');
    function updatedLine() {
      return item.updatedByName ? `Updated by <b>${esc(item.updatedByName)}</b>, ${esc(fmtWhen(item.updatedAt))}` : `Updated ${esc(fmtWhen(item.updatedAt))}`;
    }
    app.innerHTML = `
      ${shopParts.top}
      ${deletePendingHTML(item)}
      <article class="detail">
        ${item.photoUrl ? `<img class="detail-photo" src="${esc(item.photoUrl)}" alt="Photo of ${esc(item.name)}">` :
          `<div class="detail-photo photo-empty ${t.key}">${mat ? `<span class="cat-photo" aria-hidden="true">${esc(cat.icon)}</span>` : ICONS[t.key]}<span>No photo</span></div>`}
        <div class="detail-info">
          <h2 class="detail-name">${esc(item.name)}</h2>
          ${mat ? `<a class="cat-link" href="${listHref}"><span aria-hidden="true">${esc(cat.icon)}</span> ${esc(item.categoryName)}</a>` : ''}
          <p class="updated" id="updatedLine">${updatedLine()}</p>
          ${hasLen ? `<section class="len-box">
            <div class="field-label">${esc(lengthLabel(cat))}</div>
            <div class="len-big" id="lenOut">${item.extra.length != null ? esc(lenText(item.extra)) : '<span class="muted">Not entered</span>'}</div>
            <label for="lenDelta" class="len-q">Used some or got more? Type how much:</label>
            <div class="len-adjust">
              <input id="lenDelta" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 50">
              <span class="len-unit">${esc((item.extra && item.extra.lengthUnit) || 'ft')}</span>
            </div>
            <div class="two-btns"><button type="button" class="btn btn-light" data-len="-1">&minus; Used</button>
              <button type="button" class="btn btn-light" data-len="1">+ Added</button></div>
          </section>` : ''}
          ${specs.map(k => `<div class="field-label">${esc(defs[k].label)}</div><p class="detail-text spec-val">${esc(item.extra[k])}</p>`).join('')}
          <div class="field-label">Quantity${mat && item.unit && item.unit !== 'each' ? ` (${esc(item.unit)})` : ''}</div>
          <div class="qty-row">
            <button type="button" class="qty-btn" data-step="-1" aria-label="One less">&minus;</button>
            <output class="qty-big" id="qtyOut">${fmtQty(item.quantity)}</output>
            <button type="button" class="qty-btn" data-step="1" aria-label="One more">+</button>
          </div>
          <div class="field-label">Location</div>
          <p class="detail-text">${item.location ? esc(item.location) : '<span class="muted">Not set</span>'}</p>
          <div class="field-label">Description</div>
          <p class="detail-text pre">${item.description ? esc(item.description) : '<span class="muted">None</span>'}</p>
          ${mat ? `<button type="button" class="btn btn-request btn-wide mb" id="reqItemBtn">${ICONS.clipboard}<span>Request more of this material</span></button>` : ''}
          <div class="action-row ${canDelete() ? '' : 'one'}">
            <a class="btn btn-primary ${t.key}" href="#/${t.path}/${encodeURIComponent(item.id)}/edit">Edit</a>
            ${canDelete() ? (item.deletePending ? '<button type="button" class="btn btn-danger" id="delBtn" disabled>Delete Requested</button>'
              : `<button type="button" class="btn btn-danger" id="delBtn">${!mat && !isAdmin() ? 'Request Delete' : 'Delete'}</button>`) : ''}
          </div>
        </div>
      </article>
      ${shopParts.bottom}`;
    if (shopParts.top) wireShopButtons(app, () => item, () => renderDetail(t, id));
    const dp = app.querySelector('img.detail-photo');
    if (dp && item.thumbUrl) dp.addEventListener('error', () => { if (!dp.dataset.fb) { dp.dataset.fb = 1; dp.src = item.thumbUrl; } });
    const out = app.querySelector('#qtyOut');
    app.querySelectorAll('.qty-btn').forEach(b => b.addEventListener('click', async () => {
      try {
        const r = await api('POST', `items/${encodeURIComponent(item.id)}/adjust`, { delta: Number(b.dataset.step) });
        item = r.item;
        out.textContent = fmtQty(item.quantity);
        app.querySelector('#updatedLine').innerHTML = updatedLine();
        toast('Quantity saved: ' + (mat ? qtyText(item) : fmtQty(item.quantity)));
      } catch (ex) { toast(ex.message); }
    }));
    app.querySelectorAll('[data-len]').forEach(b => b.addEventListener('click', async () => {
      const inp = app.querySelector('#lenDelta'), n = parseFloat(inp.value);
      if (!isFinite(n) || n <= 0) { toast('Type how much first, e.g. 50'); inp.focus(); return; }
      try {
        const r = await api('POST', `items/${encodeURIComponent(item.id)}/length`, { delta: n * Number(b.dataset.len) });
        item = r.item; inp.value = '';
        app.querySelector('#lenOut').textContent = lenText(item.extra);
        app.querySelector('#updatedLine').innerHTML = updatedLine();
        toast(`${lengthLabel(cat)} saved: ${lenText(item.extra)}`);
      } catch (ex) { toast(ex.message); }
    }));
    const reqBtn = app.querySelector('#reqItemBtn');
    if (reqBtn) reqBtn.addEventListener('click', () => openNewRequestModal({
      itemId: item.id,
      itemName: item.name,
      categoryType: item.type,
      unit: item.unit || 'each',
      jobsite: item.checkedOut ? (item.checkoutLocation || item.location || '') : (item.location || '')
    }));
    const del = app.querySelector('#delBtn');
    if (del) del.addEventListener('click', async () => {
      if (!mat && !isAdmin()) {
        const sent = await requestItemDelete(item);
        if (sent) await renderDetail(t, id);
        return;
      }
      if (!(await confirmBox(`Delete "${item.name}"? The boss will be told, and can bring it back if it was a mistake.`, 'Delete'))) return;
      try { await api('DELETE', 'items/' + encodeURIComponent(item.id)); itemCache.delete(item.id); toast('Deleted'); go(listHref); }
      catch (ex) { alert(ex.message); }
    });
    pageRefresh = async () => { const sm = document.getElementById('shopModal'); if (document.getElementById('modal').hidden && (!sm || sm.hidden) && !app.querySelector('#lenDelta:focus')) await renderDetail(t, id); };
  }
  function notFound(t) {
    return `<div class="empty"><p>That item was not found. It may have been deleted.</p>
      <a class="btn btn-primary ${t.key}" href="#/${t.path}">Back to ${t.many}</a></div>`;
  }

  // ---------- add / edit ----------
  // Extra fields for a category (generic: length, wire size, wire type, cable type, pipe size, pipe material...).
  function extrasHTML(cat, vals) {
    const defs = S.fieldDefs || {};
    vals = vals || {};
    return (cat.fields || []).filter(k => defs[k]).map(k => {
      const d = defs[k];
      if (d.kind === 'length') {
        const u = vals.lengthUnit === 'm' ? 'm' : 'ft';
        return `<div class="field"><label for="x-length">${esc(lengthLabel(cat))} <span class="hint">optional</span></label>
          <div class="len-row"><input id="x-length" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 500" value="${vals.length != null ? esc(vals.length) : ''}">
          <div class="seg seg-unit">${d.units.map(x => `<label><input type="radio" name="x-lunit" value="${x}" ${x === u ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></div></div>`;
      }
      const v = vals[k] || '', custom = v && !d.options.includes(v);
      return `<div class="field"><label for="x-${k}">${esc(d.label)} <span class="hint">optional</span></label>
        <select id="x-${k}" class="form-select" data-key="${k}">
          <option value="">— Choose —</option>
          ${d.options.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          <option value="__other" ${custom ? 'selected' : ''}>Other (type it)…</option>
        </select>
        <input id="x-${k}-other" type="text" maxlength="40" class="mt-s" placeholder="Type the ${esc(d.label.toLowerCase())}" value="${custom ? esc(v) : ''}" ${custom ? '' : 'hidden'}></div>`;
    }).join('');
  }
  function readExtras(box) {
    const out = {};
    const len = box.querySelector('#x-length');
    if (len && len.value.trim() !== '') { out.length = len.value.trim(); out.lengthUnit = (box.querySelector('input[name=x-lunit]:checked') || {}).value || 'ft'; }
    box.querySelectorAll('select[data-key]').forEach(sel => {
      const k = sel.dataset.key, v = sel.value === '__other' ? box.querySelector(`#x-${k}-other`).value.trim() : sel.value;
      if (v) out[k] = v;
    });
    return out;
  }
  function wireExtras(box) {
    box.querySelectorAll('select[data-key]').forEach(sel => sel.addEventListener('change', () => {
      const o = box.querySelector(`#x-${sel.dataset.key}-other`);
      o.hidden = sel.value !== '__other'; if (!o.hidden) o.focus();
    }));
  }

  async function renderForm(t, id, query) {
    query = query || {};
    let item = null;
    if (id) {
      try { item = await fetchItem(id); }
      catch (ex) { if (ex.status === 404) { setHeader(t.many, '#/' + t.path); app.innerHTML = notFound(t); return; } throw ex; }
    }
    const editing = !!item;
    const mat = t.key === 'material';
    if (mat) await loadCats().catch(() => {});
    let startCat = mat ? (editing ? (catById(item.categoryId) || otherCat()) : (catById(query.cat) || otherCat())) : null;
    if (mat && startCat && isParentCat(startCat)) {
      const first = childrenOf(startCat.id).find(c => !c.hidden) || otherCat();
      startCat = first;
    }
    const fromShopLater = SHOP_KINDS.includes(t.key) && !editing && query.shop === '1';
    const formBack = mat
      ? (editing ? `#/${t.path}/${encodeURIComponent(id)}` : (query.cat ? (catById(query.cat) && isParentCat(catById(query.cat)) ? parentPath(query.cat) : catPath(startCat.id)) : '#/materials'))
      : (fromShopLater ? '#/' + t.path + '/shop' : '#/' + t.path);
    setHeader(editing ? 'Edit ' + t.one : 'Add ' + t.one, editing ? `#/${t.path}/${encodeURIComponent(id)}` : formBack);
    const data = { photoPreview: item ? item.photoUrl : '', newPhoto: null, removePhoto: false };
    const v = item || { name: '', quantity: 1, location: '', description: '', meterUnit: 'hours' };
    const fromShop = SHOP_KINDS.includes(t.key) && !editing && query.shop === '1';
    if (fromShop && !v.location) v.location = 'Shop';
    const shopChecked = SHOP_KINDS.includes(t.key) && (editing ? !!item.isShopTool : fromShop);
    if (fromShop) setHeader('Add Shop ' + t.one, '#/' + t.path + '/shop');
    else if (editing && SHOP_KINDS.includes(t.key) && item.isShopTool) setHeader("Edit Shop " + t.one, `#/${t.path}/${encodeURIComponent(id)}`);
    app.innerHTML = `
      <form class="form" id="itemForm" novalidate>
        ${mat ? `<div class="field"><label for="f-cat">Category</label>
          <select id="f-cat" class="form-select big">${catOptionsHTML(startCat.id)}</select></div>` : ''}
        <div class="field">
          <label for="f-name">Name <span class="req">(required)</span></label>
          <input id="f-name" type="text" maxlength="120" autocomplete="off" autocapitalize="sentences"
            placeholder="${t.key === 'tool' ? 'e.g. Cordless drill' : t.key === 'equipment' ? 'e.g. CAT 305 mini excavator' : 'e.g. 2x4 lumber 8 ft'}" value="${esc(v.name)}">
          <p class="error" id="nameErr" hidden>Please type a name.</p>
        </div>
        <div class="field">
          <label for="f-qty">Quantity</label>
          <div class="qty-row">
            <button type="button" class="qty-btn" data-step="-1" aria-label="One less">&minus;</button>
            <input id="f-qty" type="number" inputmode="decimal" min="0" step="any" value="${fmtQty(v.quantity)}">
            <button type="button" class="qty-btn" data-step="1" aria-label="One more">+</button>
          </div>
        </div>
        ${mat ? `<div class="field"><label for="f-unit">Counted in</label>
          <select id="f-unit" class="form-select">${(S.units || ['each']).map(u => `<option value="${esc(u)}" ${u === ((item && item.unit) || 'each') ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div>
          <div id="extraFields">${extrasHTML(startCat, item && item.extra)}</div>` : ''}
        ${t.key === 'equipment' ? `<div class="field"><span class="label">Counts</span>
          <div class="seg"><label><input type="radio" name="unit" value="hours" ${(v.meterUnit || 'hours') === 'hours' ? 'checked' : ''}><span>Hours</span></label>
          <label><input type="radio" name="unit" value="miles" ${v.meterUnit === 'miles' ? 'checked' : ''}><span>Miles</span></label></div></div>
          ${editing ? '' : `<div class="field"><label for="f-meter">Hours / miles now <span class="hint">optional</span></label>
          <input id="f-meter" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 1250"></div>`}` : ''}
        <div class="field">
          <label for="f-loc">Location <span class="hint">Where is it?</span></label>
          <input id="f-loc" type="text" maxlength="120" list="locList" autocomplete="off" autocapitalize="sentences"
            placeholder="e.g. Truck 2, Shop, Smith job" value="${esc(v.location)}">
          <datalist id="locList"></datalist>
        </div>
        ${SHOP_KINDS.includes(t.key) ? `<div class="field shop-check-field">
          <label class="check shop-check"><input type="checkbox" id="f-shop" ${shopChecked ? 'checked' : ''} ${editing && item.checkedOut ? 'disabled' : ''}>
            <span>Keep in Shop section <span class="hint">(check out / check in)</span></span></label>
          ${editing && item.checkedOut ? `<p class="hint shop-check-hint">This ${t.key === 'equipment' ? 'equipment' : 'tool'} is checked out at <b>${esc(item.checkoutLocation)}</b>. Check it back in before taking it out of the Shop section.</p>` : ''}
        </div>` : ''}
        <div class="field">
          <span class="label">Photo</span>
          <div class="photo-box" id="photoBox"></div>
          <input id="f-photo" type="file" accept="image/*" capture="environment" class="sr-only" tabindex="-1">
          <div class="photo-actions">
            <label for="f-photo" class="btn btn-light" id="photoPick" role="button" tabindex="0">${ICONS.camera}<span id="photoPickText"></span></label>
            <button type="button" class="btn btn-light" id="photoRemove">Remove photo</button>
          </div>
          <p class="hint" id="photoStatus" aria-live="polite"></p>
        </div>
        ${t.key === 'equipment' ? `<details class="svc-sched-box" ${editing && (item.nextServiceDate || item.nextServiceMeter != null) ? 'open' : ''}>
          <summary>Service Schedule <span class="hint">(optional — for service due alerts)</span></summary>
          <div class="svc-sched-grid">
            <div class="field">
              <label for="f-next-svc-date">Next service date</label>
              <input id="f-next-svc-date" type="date" value="${esc((editing && item.nextServiceDate) || '')}">
            </div>
            <div class="field">
              <label for="f-next-svc-meter">Next service at (${esc(v.meterUnit || 'hours')})</label>
              <input id="f-next-svc-meter" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 1250" value="${editing && item.nextServiceMeter != null ? esc(item.nextServiceMeter) : ''}">
            </div>
          </div>
        </details>` : ''}
        <div class="field">
          <label for="f-desc">Description <span class="hint">Size, brand, notes...</span></label>
          <textarea id="f-desc" rows="4" maxlength="2000" autocapitalize="sentences">${esc(v.description)}</textarea>
        </div>
        ${errorBox('saveErr')}
        <div class="action-row sticky-actions">
          <a class="btn btn-light" href="${backTarget}">Cancel</a>
          <button type="submit" class="btn btn-primary ${t.key}" id="saveBtn">Save</button>
        </div>
      </form>`;
    api('GET', 'items?type=' + t.key).then(r => {
      const locs = [...new Set(r.items.map(i => (i.location || '').trim()).filter(Boolean))];
      const dl = app.querySelector('#locList'); if (dl) dl.innerHTML = locs.map(l => `<option value="${esc(l)}">`).join('');
    }).catch(() => {});

    const form = app.querySelector('#itemForm'), qty = form.querySelector('#f-qty');
    const extraBox = form.querySelector('#extraFields');
    if (extraBox) {
      wireExtras(extraBox);
      form.querySelector('#f-cat').addEventListener('change', e => {
        const keep = readExtras(extraBox); // keep typed values when switching between categories with the same fields
        extraBox.innerHTML = extrasHTML(catById(e.target.value) || otherCat(), keep);
        wireExtras(extraBox);
      });
    }
    form.querySelectorAll('.qty-btn').forEach(b => b.addEventListener('click', () => {
      qty.value = fmtQty(Math.max(0, (parseFloat(qty.value) || 0) + Number(b.dataset.step)));
    }));
    const photoBox = form.querySelector('#photoBox'), fileInput = form.querySelector('#f-photo'), status = form.querySelector('#photoStatus');
    const removeBtn = form.querySelector('#photoRemove'), pickText = form.querySelector('#photoPickText');
    let busy = false;
    function showPhoto() {
      const src = data.newPhoto ? data.newPhoto.photo : (data.removePhoto ? '' : data.photoPreview);
      photoBox.innerHTML = src ? `<img src="${esc(src)}" alt="Photo preview">` : `<div class="photo-empty ${t.key}">${ICONS.camera}<span>No photo yet</span></div>`;
      removeBtn.hidden = !src;
      pickText.textContent = src ? 'Change photo' : 'Take or choose photo';
    }
    showPhoto();
    form.querySelector('#photoPick').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      busy = true; status.textContent = 'Getting photo ready...';
      try { data.newPhoto = await processPhoto(f); data.removePhoto = false; status.textContent = ''; showPhoto(); }
      catch (err) { status.textContent = err.message || 'Could not use that photo.'; }
      finally { busy = false; fileInput.value = ''; }
    });
    removeBtn.addEventListener('click', () => { data.newPhoto = null; data.removePhoto = true; showPhoto(); });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (busy) { toast('Wait a moment, photo is still loading'); return; }
      const name = form.querySelector('#f-name').value.trim(), errEl = form.querySelector('#nameErr');
      if (!name) { errEl.hidden = false; form.querySelector('#f-name').focus(); return; }
      errEl.hidden = true;
      const q = parseFloat(qty.value);
      const body = {
        type: t.key, name, quantity: isFinite(q) && q > 0 ? Math.round(q * 100) / 100 : 0,
        location: form.querySelector('#f-loc').value.trim(), description: form.querySelector('#f-desc').value.trim()
      };
      if (mat) {
        body.categoryId = form.querySelector('#f-cat').value;
        body.unit = form.querySelector('#f-unit').value;
        body.extra = readExtras(extraBox);
        if (body.extra.length !== undefined && !(parseFloat(body.extra.length) >= 0)) { showError(form.querySelector('#saveErr'), 'Length must be a number.'); return; }
      }
      if (SHOP_KINDS.includes(t.key)) { const fs = form.querySelector('#f-shop'); if (fs) body.isShopTool = fs.checked; }
      if (t.key === 'equipment') {
        body.meterUnit = form.querySelector('input[name=unit]:checked').value;
        const fm = form.querySelector('#f-meter'); if (fm && fm.value !== '') body.meterValue = fm.value;
        const nsd = form.querySelector('#f-next-svc-date'); if (nsd) body.nextServiceDate = nsd.value.trim() || null;
        const nsm = form.querySelector('#f-next-svc-meter'); if (nsm) body.nextServiceMeter = nsm.value.trim() === '' ? null : nsm.value.trim();
      }
      if (data.newPhoto) { body.photo = data.newPhoto.photo; body.thumb = data.newPhoto.thumb; }
      else if (data.removePhoto) body.removePhoto = true;
      const saveErr = form.querySelector('#saveErr');
      withBusy(form.querySelector('#saveBtn'), async () => {
        try {
          const r = editing ? await api('PUT', 'items/' + encodeURIComponent(item.id), body) : await api('POST', 'items', body);
          toast('Saved');
          go(editing ? `#/${t.path}/${encodeURIComponent(r.item.id)}` : (mat ? catPath(r.item.categoryId) : (SHOP_KINDS.includes(t.key) && r.item.isShopTool ? '#/' + t.path + '/shop' : '#/' + t.path)));
        } catch (ex) { showError(saveErr, ex.message + (ex.status === 0 ? ' Your typing is kept on this screen.' : '')); }
      });
    });
    if (!editing) setTimeout(() => { if (window.matchMedia('(pointer: fine)').matches) form.querySelector('#f-name').focus(); }, 50);
  }

  // ---------- manage categories (admin) ----------
  async function renderCategories() {
    setHeader('Categories', '#/materials');
    const [r] = await Promise.all([api('GET', 'items?type=material'), loadCats()]);
    const counts = {};
    r.items.forEach(i => { counts[i.categoryId] = (counts[i.categoryId] || 0) + 1; });
    const defs = S.fieldDefs || {};
    // Display order: each main, then its children indented; then orphan leaves.
    const ordered = [];
    const seen = new Set();
    for (const m of mainCats()) {
      ordered.push(m); seen.add(m.id);
      for (const ch of childrenOf(m.id)) { ordered.push(ch); seen.add(ch.id); }
    }
    for (const c of S.cats) if (!seen.has(c.id)) ordered.push(c);
    app.innerHTML = `
      <a class="btn btn-primary btn-wide material" href="#/categories/new">${ICONS.plus}<span>Add a category</span></a>
      <p class="hint mt">Tap a category to rename it, change its icon, pick a parent (main group), or hide it. Use the arrows to change the order.</p>
      <ul class="mc-list" id="mcList">
        ${ordered.map((c, i) => {
          const n = isParentCat(c) ? childrenOf(c.id).reduce((s, ch) => s + (counts[ch.id] || 0), 0) : (counts[c.id] || 0);
          const parentLabel = c.parentId && catById(c.parentId) ? ` · under ${catById(c.parentId).name}` : (isParentCat(c) ? ' · main group' : '');
          return `<li class="mc-row ${c.hidden ? 'is-hidden' : ''} ${c.parentId ? 'is-child' : ''} ${isParentCat(c) ? 'is-parent' : ''}" data-id="${esc(c.id)}">
          <a class="mc-main" href="#/categories/${encodeURIComponent(c.id)}">
            <span class="mc-icon" aria-hidden="true">${esc(c.icon)}</span>
            <span class="mc-text"><b>${esc(c.name)}</b>
              <small>${n} ${n === 1 ? 'item' : 'items'}${parentLabel}${c.hidden ? ' · <span class="hid-tag">Hidden</span>' : ''}${c.fields && c.fields.length ? ' · Extra: ' + esc(c.fields.map(k => defs[k] ? defs[k].label : k).join(', ')) : ''}</small></span>
          </a>
          <div class="mc-move">
            <button type="button" class="mv" data-mv="-1" aria-label="Move ${esc(c.name)} up" ${i === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="mv" data-mv="1" aria-label="Move ${esc(c.name)} down" ${i === ordered.length - 1 ? 'disabled' : ''}>▼</button>
          </div></li>`;
        }).join('')}
      </ul>`;
    app.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', async () => {
      const ids = [...app.querySelectorAll('#mcList [data-id]')].map(el => el.dataset.id);
      const id = b.closest('[data-id]').dataset.id, i = ids.indexOf(id), j = i + Number(b.dataset.mv);
      if (j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]];
      try {
        const res = await api('POST', 'categories/order', { ids });
        S.cats = res.categories;
        await renderCategories();
        const again = app.querySelector(`[data-id="${CSS.escape(id)}"] [data-mv="${b.dataset.mv}"]`);
        (again && !again.disabled ? again : app.querySelector(`[data-id="${CSS.escape(id)}"] .mc-main`)).focus();
      } catch (ex) { toast(ex.message); }
    }));
  }

  async function renderCategoryForm(id) {
    await loadCats();
    const c = id ? catById(id) : null;
    if (id && !c) return go('#/categories');
    setHeader(c ? 'Edit category' : 'Add category', '#/categories');
    const defs = S.fieldDefs || {}, icons = S.icons || ['📦'];
    const icon = c ? c.icon : '📦';
    const iconList = icons.includes(icon) ? icons : [icon, ...icons];
    const isOther = c && c.id === 'other';
    const hasKids = c && isParentCat(c);
    // Parent choices: main groups only (no parent themselves). Can't nest under self or under a leaf.
    const parentChoices = (S.cats || []).filter(p => !p.parentId && p.id !== 'other' && (!c || p.id !== c.id) && !p.hidden);
    const curParent = c ? (c.parentId || '') : '';
    const parentField = isOther || hasKids ? '' : `
        <div class="field"><label for="c-parent">Parent (main group)</label>
          <select id="c-parent" class="form-select">
            <option value="" ${!curParent ? 'selected' : ''}>— Top level (main group or Other) —</option>
            ${parentChoices.map(p => `<option value="${esc(p.id)}" ${p.id === curParent ? 'selected' : ''}>${esc(p.icon)}  ${esc(p.name)}</option>`).join('')}
          </select>
          <p class="hint">Put this under a main group so it shows as a subcategory on Materials. Leave blank to make it a top-level main group.</p>
        </div>`;
    app.innerHTML = `
      <form class="form" id="catForm" novalidate>
        <div class="field"><label for="c-name">Name <span class="req">(required)</span></label>
          <input id="c-name" type="text" maxlength="60" autocapitalize="words" placeholder="e.g. Tile & Stone" value="${c ? esc(c.name) : ''}"></div>
        <div class="field"><span class="label">Icon</span>
          <div class="icon-pick" role="radiogroup" aria-label="Icon">
            ${iconList.map(e => `<label><input type="radio" name="icon" value="${esc(e)}" ${e === icon ? 'checked' : ''}><span aria-hidden="true">${esc(e)}</span></label>`).join('')}
          </div></div>
        ${parentField}
        <div class="field"><span class="label">Extra fields <span class="hint">shown when adding items in this category (not used on main groups)</span></span>
          ${Object.keys(defs).map(k => `<label class="switch-row"><input type="checkbox" name="fld" value="${k}" ${c && c.fields.includes(k) ? 'checked' : ''}><span class="switch" aria-hidden="true"></span><span>${esc(defs[k].label)}${defs[k].kind === 'length' ? ' (ft / m)' : ''}</span></label>`).join('')}
        </div>
        ${c && c.id !== 'other' ? `<div class="field"><label class="switch-row"><input type="checkbox" id="c-hidden" ${c.hidden ? 'checked' : ''}><span class="switch" aria-hidden="true"></span><span>Hide this category</span></label>
          <p class="hint">Hidden categories don't show on the Materials page or when adding items. If items are still in it, it keeps showing (marked hidden) until they are moved.</p></div>` : ''}
        ${errorBox('catErr')}
        <div class="action-row sticky-actions">
          <a class="btn btn-light" href="#/categories">Cancel</a>
          <button type="submit" class="btn btn-primary material" id="catBtn">Save</button>
        </div>
      </form>`;
    const f = app.querySelector('#catForm');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const body = {
        name: f.querySelector('#c-name').value.trim(),
        icon: (f.querySelector('input[name=icon]:checked') || {}).value || '📦',
        fields: [...f.querySelectorAll('input[name=fld]:checked')].map(i => i.value)
      };
      const parentSel = f.querySelector('#c-parent');
      if (parentSel) body.parentId = parentSel.value || null;
      const hid = f.querySelector('#c-hidden'); if (hid) body.hidden = hid.checked;
      if (!body.name) return showError(f.querySelector('#catErr'), 'Please type a name.');
      withBusy(f.querySelector('#catBtn'), async () => {
        try {
          const r = c ? await api('PUT', 'categories/' + encodeURIComponent(c.id), body) : await api('POST', 'categories', body);
          S.cats = r.categories; toast('Saved'); go('#/categories');
        } catch (ex) { showError(f.querySelector('#catErr'), ex.message); }
      });
    });
  }

  // ---------- people (admin) ----------
  function makeTempPassword() {
    const words = ['brick', 'nail', 'beam', 'stud', 'drill', 'level', 'truck', 'block', 'rebar', 'plank', 'joist', 'saw'];
    const a = new Uint32Array(2); crypto.getRandomValues(a);
    return words[a[0] % words.length] + '-' + String(1000 + (a[1] % 9000));
  }
  async function renderPeople() {
    setHeader('People', '#/');
    const r = await api('GET', 'users');
    app.innerHTML = `
      <a class="btn btn-primary btn-wide" href="#/people/new">${ICONS.plus}<span>Add a person</span></a>
      <ul class="cards people mt" id="people">
        ${r.users.map(u => `<li><a class="card person-card" href="#/people/${u.id}">
          <div class="thumb thumb-empty person ${u.disabled ? 'off' : ''}" aria-hidden="true">${ICONS.person}</div>
          <div class="card-body">
            <span class="card-name">${esc(u.name)}${u.id === S.user.id ? ' <span class="muted small">(you)</span>' : ''}</span>
            <span class="muted">Username: <b>${esc(u.username)}</b></span>
            <span><span class="role-tag ${u.role}">${u.role === 'admin' ? 'Admin' : 'Crew'}</span>
              ${u.disabled ? '<span class="role-tag off">Turned off</span>' : ''}
              ${u.mustChangePassword && !u.disabled ? '<span class="role-tag temp">Temp password</span>' : ''}</span>
          </div></a></li>`).join('')}
      </ul>
      <p class="hint mt">Admins can manage people, see notifications and restore deleted items. Everyone can add, edit and delete items.</p>`;
  }

  function renderAddPerson() {
    setHeader('Add person', '#/people');
    const temp = makeTempPassword();
    app.innerHTML = `
      <form class="form" id="personForm" novalidate>
        <div class="field"><label for="u-first">First name</label><input id="u-first" type="text" maxlength="40" autocomplete="off" placeholder="e.g. Mike"></div>
        <div class="field"><label for="u-last">Last name</label><input id="u-last" type="text" maxlength="40" autocomplete="off" placeholder="e.g. Torres"></div>
        <div class="auto-user-preview"><span class="hint">Username (auto-generated):</span> <b id="u-user-preview">—</b><span class="hint"> · adds 2, 3... if taken</span></div>
        <div class="field"><label for="u-pw">Temporary password <span class="hint">they'll change it when they first sign in</span></label>
          <input id="u-pw" type="text" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" value="${temp}"></div>
        <div class="field"><span class="label">Role</span>
          <div class="seg"><label><input type="radio" name="role" value="crew" checked><span>Crew</span></label>
          <label><input type="radio" name="role" value="admin"><span>Admin</span></label></div>
          <p class="hint">Crew: add, edit and delete items. Admin: also gets notifications, manages people, restores deleted items and backups.</p></div>
        ${errorBox('personErr')}
        <button type="submit" class="btn btn-primary btn-wide" id="personBtn">Add person</button>
      </form>`;
    const f = app.querySelector('#personForm');
    const syncPreview = () => { const el = f.querySelector('#u-user-preview'); if (el) el.textContent = previewAutoUsername(f.querySelector('#u-first').value, f.querySelector('#u-last').value); };
    f.querySelector('#u-first').addEventListener('input', syncPreview);
    f.querySelector('#u-last').addEventListener('input', syncPreview);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const body = { firstName: f.querySelector('#u-first').value, lastName: f.querySelector('#u-last').value, password: f.querySelector('#u-pw').value, role: f.querySelector('input[name=role]:checked').value };
      withBusy(f.querySelector('#personBtn'), async () => {
        try {
          const r = await api('POST', 'users', body);
          app.innerHTML = `<section class="panel success">
            <h2>${esc(r.user.name)} was added</h2>
            <p>Give them these to sign in:</p>
            <dl class="creds"><dt>Username</dt><dd>${esc(r.user.username)}</dd><dt>Temporary password</dt><dd>${esc(body.password)}</dd></dl>
            <p class="hint">They will pick their own password the first time they sign in.</p></section>
            <a class="btn btn-primary btn-wide" href="#/people">Done</a>`;
        } catch (ex) { showError(f.querySelector('#personErr'), ex.message); }
      });
    });
  }

  async function renderPerson(id) {
    setHeader('Person', '#/people');
    const r = await api('GET', 'users');
    const u = r.users.find(x => String(x.id) === String(id));
    if (!u) { app.innerHTML = '<div class="empty"><p>Person not found.</p><a class="btn btn-primary" href="#/people">Back to People</a></div>'; return; }
    const me = u.id === S.user.id;
    app.innerHTML = `
      <form class="form" id="editPerson" novalidate>
        <div class="field"><label for="e-first">First name</label><input id="e-first" type="text" maxlength="40" value="${esc(u.firstName || firstName(u.name))}"></div>
        <div class="field"><label for="e-last">Last name</label><input id="e-last" type="text" maxlength="40" value="${esc(u.lastName || String(u.name || '').trim().split(/\s+/).slice(1).join(' '))}"></div>
        <p>Username: <b>${esc(u.username)}</b> <span class="hint">(unchanged when editing name)</span></p>
        <div class="field"><span class="label">Role</span>
          <div class="seg"><label><input type="radio" name="role" value="crew" ${u.role === 'crew' ? 'checked' : ''}><span>Crew</span></label>
          <label><input type="radio" name="role" value="admin" ${u.role === 'admin' ? 'checked' : ''}><span>Admin</span></label></div>
          <p class="hint">Admins get notifications and can manage people.${me ? ' If you change yourself to Crew you lose these right away.' : ''}</p></div>
        ${errorBox('editErr')}
        <button class="btn btn-primary btn-wide" type="submit" id="editBtn">Save changes</button>
      </form>
      <section class="panel mt">
        <h2>Reset password</h2>
        <p>Use this if ${esc(firstName(u.name))} forgot their password. ${me ? '' : 'They will pick a new one after signing in.'}</p>
        <div class="field"><label for="r-pw">New temporary password</label>
          <input id="r-pw" type="text" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" value="${makeTempPassword()}"></div>
        ${errorBox('resetErr')}
        <button type="button" class="btn btn-light btn-wide" id="resetBtn">Reset password</button>
      </section>
      <section class="panel danger-zone">
        <h2>Access</h2>
        ${me ? '' : `<button type="button" class="btn btn-light btn-wide mb" id="toggleBtn">${u.disabled ? 'Turn sign-in back on' : 'Turn off sign-in (keep history)'}</button>`}
        <button type="button" class="btn btn-danger btn-wide" id="removeBtn">${me ? 'Remove my account' : 'Remove ' + esc(firstName(u.name))}</button>
        ${errorBox('accessErr')}
        <p class="hint mt">${me ? 'You can only remove yourself if there is another admin.' : 'Turning off stops them from signing in right away. Their name stays on items they changed.'}</p>
      </section>`;
    const f = app.querySelector('#editPerson');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const roleEl = f.querySelector('input[name=role]:checked');
      withBusy(f.querySelector('#editBtn'), async () => {
        try {
          if (me && u.role === 'admin' && roleEl.value === 'crew' &&
            !(await confirmBox('Change yourself to Crew? You will no longer be an admin.', 'Yes, change'))) return;
          await api('PUT', 'users/' + u.id, { firstName: f.querySelector('#e-first').value, lastName: f.querySelector('#e-last').value, role: roleEl.value });
          if (me) { await loadState(); toast('Saved'); go(isAdmin() ? '#/people' : '#/'); return; }
          toast('Saved'); go('#/people');
        } catch (ex) { showError(f.querySelector('#editErr'), ex.message); }
      });
    });
    app.querySelector('#resetBtn').addEventListener('click', e => withBusy(e.currentTarget, async () => {
      const pw = app.querySelector('#r-pw').value;
      try {
        await api('POST', `users/${u.id}/password`, { password: pw });
        showError(app.querySelector('#resetErr'), '');
        toast('Password reset');
        app.querySelector('#resetErr').insertAdjacentHTML('afterend', `<p class="ok-box">New password for <b>${esc(u.username)}</b>: <b>${esc(pw)}</b></p>`);
      } catch (ex) { showError(app.querySelector('#resetErr'), ex.message); }
    }));
    const tog = app.querySelector('#toggleBtn');
    if (tog) tog.addEventListener('click', async () => {
      try { await api('PUT', 'users/' + u.id, { disabled: !u.disabled }); toast(u.disabled ? 'Sign-in turned on' : 'Sign-in turned off'); renderPerson(id); }
      catch (ex) { showError(app.querySelector('#accessErr'), ex.message); }
    });
    const rem = app.querySelector('#removeBtn');
    if (rem) rem.addEventListener('click', async () => {
      if (!(await confirmBox(me ? 'Remove your own account? You will be signed out.' : `Remove ${u.name}? They won't be able to sign in. Items they changed stay.`, 'Remove'))) return;
      try {
        await api('DELETE', 'users/' + u.id);
        if (me) { S.user = null; clearApiCache(); toast('Your account was removed'); go('#/'); return; }
        toast('Removed'); go('#/people');
      } catch (ex) { showError(app.querySelector('#accessErr'), ex.message); }
    });
  }

  // ---------- equipment helpers ----------
  function fmtMeter(v, unit) {
    if (v === null || v === undefined || v === '') return '—';
    return Number(v).toLocaleString(undefined, { maximumFractionDigits: 1 }) + ' ' + (unit === 'miles' ? 'miles' : 'hours');
  }
  function todayStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function fmtDay(s) { if (!s) return ''; return new Date(s + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
  function fmtCost(c) { return c === null || c === undefined ? '' : '$' + Number(c).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  const URG = { can_wait: 'Can wait', soon: 'Soon', down: 'DOWN — not usable' };
  const RSTAT = { open: 'Waiting', in_progress: 'In progress', done: 'Done', declined: 'Declined' };
  function statusBadge(rs, big) {
    if (!rs) return '';
    const label = rs.level === 'down' ? 'DOWN — not usable' : rs.level === 'requested' ? 'Repair requested' : 'Repair in progress';
    return `<span class="status-badge ${rs.level} ${big ? 'big' : ''}">${ICONS.wrench}${label}</span>`;
  }
  function thumbsHTML(photos) {
    if (!photos || !photos.length) return '';
    return `<div class="rec-photos">${photos.map(p => `<a href="${esc(p.photoUrl)}" target="_blank" rel="noopener"><img src="${esc(p.thumbUrl)}" alt="Photo" loading="lazy"></a>`).join('')}</div>`;
  }
  // Pick up to `max` photos; returns controller with list + render
  function photoListControl(root, max, existing) {
    const state = { existing: (existing || []).slice(), added: [] };
    const box = root.querySelector('.multi-photos'), input = root.querySelector('.multi-input'), status = root.querySelector('.multi-status');
    function render() {
      const all = state.existing.map((p, i) => ({ src: p.thumbUrl, k: 'e' + i })).concat(state.added.map((p, i) => ({ src: p.thumb, k: 'a' + i })));
      box.innerHTML = all.map(p => `<div class="mp"><img src="${esc(p.src)}" alt="Photo"><button type="button" class="mp-x" data-k="${p.k}" aria-label="Remove photo">&times;</button></div>`).join('')
        + (all.length < max ? `<label class="mp-add" for="${input.id}" role="button" tabindex="0">${ICONS.camera}<span>Add photo</span></label>` : '');
    }
    box.addEventListener('click', e => {
      const x = e.target.closest('.mp-x'); if (!x) return;
      const k = x.dataset.k; if (k[0] === 'e') state.existing.splice(Number(k.slice(1)), 1); else state.added.splice(Number(k.slice(1)), 1);
      render();
    });
    box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('mp-add')) { e.preventDefault(); input.click(); } });
    input.addEventListener('change', async () => {
      const f = input.files && input.files[0]; if (!f) return;
      state.busy = true; status.textContent = 'Getting photo ready...';
      try { state.added.push(await processPhoto(f)); status.textContent = ''; render(); }
      catch (err) { status.textContent = err.message; } finally { state.busy = false; input.value = ''; }
    });
    render();
    return state;
  }

  function repairCardHTML(r, opts) {
    opts = opts || {};
    const admin = opts.admin && (r.status === 'open' || r.status === 'in_progress');
    return `<div class="repair-card urg-${r.urgency} st-${r.status}" data-repair="${esc(r.id)}">
      ${opts.showItem ? `<a class="rc-item" href="#/equipment/${encodeURIComponent(r.itemId)}">${r.itemThumbUrl ? `<img src="${esc(r.itemThumbUrl)}" alt="">` : `<span class="rc-noimg">${ICONS.equipment}</span>`}<b>${esc(r.itemName)}</b></a>` : ''}
      <div class="rc-tags"><span class="urg-tag ${r.urgency}">${URG[r.urgency]}</span><span class="rstat ${r.status}">${RSTAT[r.status]}</span></div>
      <p class="rc-problem pre">${esc(r.problem)}</p>
      ${r.photoUrl ? `<a href="${esc(r.photoUrl)}" target="_blank" rel="noopener"><img class="rc-photo" src="${esc(r.thumbUrl)}" alt="Photo of the problem"></a>` : ''}
      <p class="muted small">Requested by ${esc(r.requestedByName)}, ${esc(fmtWhen(r.createdAt))}${r.meter != null ? ' · at ' + esc(fmtMeter(r.meter, r.meterUnit)) : ''}</p>
      ${r.statusByName && r.status !== 'open' ? `<p class="rc-status">${RSTAT[r.status]} — ${esc(r.statusByName)}, ${esc(fmtWhen(r.updatedAt))}${r.statusNote ? `: “${esc(r.statusNote)}”` : ''}</p>` : ''}
      ${admin ? `<label class="sr-only" for="rn-${esc(r.id)}">Note</label>
        <input type="text" class="rc-note" id="rn-${esc(r.id)}" maxlength="500" placeholder="Note (needed to decline)">
        <div class="three-btns">
          ${r.status === 'open' ? `<button type="button" class="btn btn-light" data-rs="in_progress">In progress</button>` : ''}
          <button type="button" class="btn btn-approve" data-rs="done">Done</button>
          <button type="button" class="btn btn-light" data-rs="declined">Decline</button>
        </div>${errorBox('rcErr-' + esc(r.id))}` : ''}
    </div>`;
  }
  // Wire admin status buttons inside `root`. onDone(repair) after each change.
  function wireRepairButtons(root, onChange) {
    root.addEventListener('click', async e => {
      const b = e.target.closest('[data-rs]'); if (!b) return;
      const card = b.closest('[data-repair]'), id = card.dataset.repair, status = b.dataset.rs;
      const note = card.querySelector('.rc-note').value.trim();
      const err = card.querySelector('.error-box');
      if (status === 'declined' && !note) { showError(err, 'Write a short note saying why, then tap Decline.'); card.querySelector('.rc-note').focus(); return; }
      await withBusy(b, async () => {
        try {
          const r = await api('POST', `repairs/${encodeURIComponent(id)}/status`, { status, note });
          toast(status === 'done' ? 'Marked done' : status === 'declined' ? 'Declined' : 'Marked in progress');
          if (status === 'done' && await confirmBox('Repair done. Add it to the Maintenance & Repair Record now?', 'Yes, add record')) {
            go(`#/equipment/${encodeURIComponent(r.repair.itemId)}/log/new?repair=${encodeURIComponent(id)}`); return;
          }
          await onChange(r.repair);
        } catch (ex) { showError(err, ex.message); }
      });
    });
  }

  function auditLines(rec) {
    return rec.audit.filter(a => a.action !== 'created').map(a => {
      const when = fmtDay(new Date(a.at).toISOString().slice(0, 10)) === '' ? '' : new Date(a.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const what = a.details && a.details.changes && a.details.changes.length ? ': ' + esc(a.details.changes.join(', ')) : '';
      if (a.action === 'changed') return a.approvedByName
        ? `<li>Changed on ${when}, asked by ${esc(a.byName)}, <b>approved by ${esc(a.approvedByName)}</b>${what}</li>`
        : `<li>Changed on ${when} by <b>${esc(a.byName)}</b> (admin)${what}</li>`;
      if (a.action === 'change_denied') return `<li class="denied">Change asked by ${esc(a.byName)} on ${when} was <b>not approved</b> by ${esc(a.approvedByName)}${a.note ? `: “${esc(a.note)}”` : ''}</li>`;
      if (a.action === 'deleted') return `<li>Deleted on ${when}${a.approvedByName ? `, approved by ${esc(a.approvedByName)}` : ` by ${esc(a.byName)}`}</li>`;
      return '';
    }).join('');
  }
  function recordHTML(rec, itemId) {
    const lines = auditLines(rec);
    const base = `#/equipment/${encodeURIComponent(itemId)}/log/${encodeURIComponent(rec.id)}`;
    return `<li class="rec rec-${rec.kind}">
      <div class="rec-head"><span class="kind-tag rk-${rec.kind}">${rec.kind === 'repair' ? 'Repair' : 'Maintenance'}</span>
        <b>${esc(fmtDay(rec.doneDate))}</b>${rec.meter != null ? ` · ${esc(fmtMeter(rec.meter, rec.meterUnit))}` : ''}
        <span class="locked" title="Locked">${ICONS.lock}</span></div>
      <p class="rec-work pre">${esc(rec.work)}</p>
      ${rec.performedBy || rec.cost != null ? `<p class="rec-meta">${rec.performedBy ? `Done by: <b>${esc(rec.performedBy)}</b>` : ''}${rec.performedBy && rec.cost != null ? ' · ' : ''}${rec.cost != null ? `Cost: <b>${esc(fmtCost(rec.cost))}</b>` : ''}</p>` : ''}
      ${thumbsHTML(rec.photos)}
      <p class="muted small">Logged by ${esc(rec.createdByName)}, ${esc(fmtWhen(rec.createdAt))}</p>
      ${lines ? `<ul class="audit">${lines}</ul>` : ''}
      ${rec.pending ? `<p class="pending-badge">⏳ Change waiting for approval <span>(${rec.pending.kind === 'delete' ? 'delete' : esc(rec.pending.changes.join(', '))} — asked by ${esc(rec.pending.requestedByName)})</span></p>` : ''}
      <div class="rec-actions">
        ${isAdmin()
          ? `<a class="btn btn-light btn-small" href="${base}/edit">Edit</a><button type="button" class="btn btn-light btn-small" data-del-rec="${esc(rec.id)}">Delete</button>
             ${rec.pending ? `<a class="btn btn-approve btn-small" href="#/notifications">Review request</a>` : ''}`
          : (rec.pending ? '' : `<a class="btn btn-light btn-small" href="${base}/ask">Ask to change</a>`)}
      </div>
    </li>`;
  }

  async function renderEquipmentDetail(t, id) {
    setHeader('Equipment', '#/equipment');
    let item, checkouts = [];
    try {
      const full = await api('GET', 'items/' + encodeURIComponent(id));
      item = full.item; checkouts = full.checkouts || []; itemCache.set(item.id, item);
    } catch (ex) {
      if (ex.status === 404) { itemCache.delete(id); app.innerHTML = notFound(t); return; }
      if (ex.status === 0 && itemCache.has(id)) item = itemCache.get(id); // offline: last-seen copy
      else throw ex;
    }
    if (item.type !== 'equipment') { app.innerHTML = notFound(t); return; }
    let log = { readings: [], records: [], repairs: [] };
    let issuesData = { open: [], resolved: [], health: item.issueHealth || 'ok' };
    try {
      const [lg, iss] = await Promise.all([
        api('GET', `equipment/${encodeURIComponent(id)}/log`),
        api('GET', `items/${encodeURIComponent(id)}/issues`)
      ]);
      log = lg; issuesData = iss;
    } catch (ex) { if (ex.status !== 0) throw ex; }
    const unit = item.meterUnit === 'miles' ? 'miles' : 'hours';
    const open = log.repairs.filter(r => r.status === 'open' || r.status === 'in_progress');
    const closed = log.repairs.filter(r => !(r.status === 'open' || r.status === 'in_progress'));
    const base = `#/equipment/${encodeURIComponent(item.id)}`;
    if (item.isShopTool) setHeader('Shop Equipment', '#/equipment/shop');
    const shopParts = shopDetailParts(item, checkouts);
    app.innerHTML = `
      ${shopParts.top}
      ${deletePendingHTML(item)}
      <article class="detail eq-detail">
        ${item.photoUrl ? `<img class="detail-photo" src="${esc(item.photoUrl)}" alt="Photo of ${esc(item.name)}">` :
          `<div class="detail-photo photo-empty equipment">${ICONS.equipment}<span>No photo</span></div>`}
        <div class="detail-info">
          <h2 class="detail-name">${esc(item.name)}</h2>
          <div class="eq-badges-row">${issueBadgeHTML(item, true)}${serviceBadgeHTML(item, true)}${statusBadge(item.repairStatus, true)}</div>
          ${item.serviceStatus ? `<div class="svc-banner ${item.serviceStatus.state}">${ICONS.alert}<span><b>${esc(item.serviceStatus.summary)}</b>${item.nextServiceDate ? ` · Due ${esc(item.nextServiceDate)}` : ''}${item.nextServiceMeter != null ? ` · At ${esc(fmtMeter(item.nextServiceMeter, item.meterUnit))}` : ''}</span></div>` : ''}
          <p class="updated">${item.updatedByName ? `Updated by <b>${esc(item.updatedByName)}</b>, ${esc(fmtWhen(item.updatedAt))}` : ''}</p>
          <section class="meter-box">
            <div class="field-label">${ICONS.gauge} ${unit === 'miles' ? 'Miles' : 'Hours'}</div>
            <div class="meter-big">${item.meterValue != null ? Number(item.meterValue).toLocaleString(undefined, { maximumFractionDigits: 1 }) : '—'} <span>${unit}</span></div>
            <p class="muted">${item.meterUpdatedAt ? `Last updated ${esc(fmtWhen(item.meterUpdatedAt))} by ${esc(item.meterUpdatedByName)}` : 'Not entered yet'}</p>
            <a class="btn btn-primary equipment btn-wide" href="${base}/meter">${ICONS.gauge}<span>Update ${unit}</span></a>
            ${log.readings.length ? `<details class="history"><summary>History (${log.readings.length})</summary><ul>
              ${log.readings.map(r => `<li><b>${esc(fmtMeter(r.value, r.unit))}</b> — ${esc(r.byName)}, ${esc(fmtWhen(r.at))}${r.lower ? ' <span class="warn-tag">Lower than before</span>' : ''}</li>`).join('')}</ul></details>` : ''}
          </section>
          <div class="eq-quick-actions">
            <button type="button" class="btn btn-issue-report btn-wide" id="reportIssueBtn">${ICONS.flag}<span>Report Issue / Down</span></button>
            <a class="btn btn-repair btn-wide" href="${base}/repair">${ICONS.wrench}<span>Request a repair</span></a>
          </div>
          ${issuesSectionHTML(issuesData)}
          ${open.length ? `<section class="repairs-open"><h3>Repair requests</h3>${open.map(r => repairCardHTML(r, { admin: isAdmin() })).join('')}</section>` : ''}
          <div class="field-label">Quantity</div>
          <div class="qty-row">
            <button type="button" class="qty-btn" data-step="-1" aria-label="One less">&minus;</button>
            <output class="qty-big" id="qtyOut">${fmtQty(item.quantity)}</output>
            <button type="button" class="qty-btn" data-step="1" aria-label="One more">+</button>
          </div>
          <div class="field-label">Location</div>
          <p class="detail-text">${item.location ? esc(item.location) : '<span class="muted">Not set</span>'}</p>
          <div class="field-label">Description</div>
          <p class="detail-text pre">${item.description ? esc(item.description) : '<span class="muted">None</span>'}</p>
        </div>
      </article>
      <section class="panel log-panel">
        <h2>${ICONS.wrench} Maintenance &amp; Repair Record</h2>
        <a class="btn btn-primary equipment btn-wide" href="${base}/log/new">${ICONS.plus}<span>Add maintenance or repair</span></a>
        ${log.records.length ? `<ul class="rec-list">${log.records.map(r => recordHTML(r, item.id)).join('')}</ul>`
          : '<p class="muted mt">Nothing logged yet.</p>'}
        ${!isAdmin() && log.records.length ? `<p class="hint">${ICONS.lock} Saved entries are locked. Use “Ask to change” and the boss will approve it.</p>` : ''}
      </section>
      ${closed.length ? `<details class="panel"><summary class="sum-big">Past repair requests (${closed.length})</summary>${closed.map(r => repairCardHTML(r)).join('')}</details>` : ''}
      ${shopParts.bottom}
      <div class="action-row">
        <a class="btn btn-primary equipment" href="${base}/edit">Edit</a>
        ${item.deletePending ? '<button type="button" class="btn btn-danger" id="delBtn" disabled>Delete Requested</button>'
          : `<button type="button" class="btn btn-danger" id="delBtn">${isAdmin() ? 'Delete' : 'Request Delete'}</button>`}
      </div>`;
    const out = app.querySelector('#qtyOut');
    app.querySelectorAll('.qty-btn').forEach(b => b.addEventListener('click', async () => {
      try { const r = await api('POST', `items/${encodeURIComponent(item.id)}/adjust`, { delta: Number(b.dataset.step) }); item = r.item; out.textContent = fmtQty(item.quantity); toast('Quantity saved: ' + fmtQty(item.quantity)); }
      catch (ex) { toast(ex.message); }
    }));
    if (shopParts.top) wireShopButtons(app, () => item, () => renderEquipmentDetail(t, id));
    const rib = app.querySelector('#reportIssueBtn');
    if (rib) rib.addEventListener('click', () => openReportIssueModal(item, () => renderEquipmentDetail(t, id)));
    app.querySelectorAll('[data-resolve-issue]').forEach(btn => btn.addEventListener('click', () => {
      const iss = issuesData.open.find(x => String(x.id) === btn.dataset.resolveIssue);
      if (iss) openResolveIssueModal(iss, () => renderEquipmentDetail(t, id));
    }));
    app.querySelectorAll('[data-issue-photo]').forEach(img => img.addEventListener('click', () => openChatLightbox(img.dataset.issuePhoto)));
    wireRepairButtons(app, () => renderEquipmentDetail(t, id));
    app.querySelectorAll('[data-del-rec]').forEach(b => b.addEventListener('click', async () => {
      if (!(await confirmBox('Delete this record entry? It stays in the history as deleted.', 'Delete'))) return;
      try { await api('DELETE', 'records/' + encodeURIComponent(b.dataset.delRec)); toast('Entry deleted'); renderEquipmentDetail(t, id); } catch (ex) { toast(ex.message); }
    }));
    app.querySelector('#delBtn').addEventListener('click', async () => {
      if (!isAdmin()) {
        const sent = await requestItemDelete(item);
        if (sent) await renderEquipmentDetail(t, id);
        return;
      }
      if (!(await confirmBox(`Delete "${item.name}"? The boss will be told, and can bring it back if it was a mistake.`, 'Delete'))) return;
      try { await api('DELETE', 'items/' + encodeURIComponent(item.id)); itemCache.delete(item.id); toast('Deleted'); go('#/equipment'); }
      catch (ex) { alert(ex.message); }
    });
    pageRefresh = async () => { const sm = document.getElementById('shopModal'); if (document.getElementById('modal').hidden && (!sm || sm.hidden) && !app.querySelector('.rc-note:focus')) await renderEquipmentDetail(t, id); };
  }

  async function loadEquipment(id) {
    const item = await fetchItem(id);
    if (item.type !== 'equipment') throw new ApiError('That machine was not found.', 404);
    return item;
  }

  async function renderMeter(id) {
    const item = await loadEquipment(id);
    const unit = item.meterUnit === 'miles' ? 'miles' : 'hours';
    setHeader('Update ' + unit, `#/equipment/${encodeURIComponent(id)}`);
    app.innerHTML = `
      <form class="form" id="meterForm" novalidate>
        <h2 class="center">${esc(item.name)}</h2>
        <p class="center muted">Last reading: <b>${esc(fmtMeter(item.meterValue, unit))}</b>${item.meterUpdatedAt ? ` (${esc(fmtWhen(item.meterUpdatedAt))}, ${esc(item.meterUpdatedByName)})` : ''}</p>
        <label for="m-val" class="big-label-text">What does the ${unit === 'miles' ? 'odometer' : 'hour meter'} say now?</label>
        <input id="m-val" class="huge-input" type="number" inputmode="decimal" min="0" step="any" value="${item.meterValue != null ? esc(item.meterValue) : ''}" placeholder="0">
        <p class="center unit-word">${unit}</p>
        ${errorBox('meterErr')}
        <button type="submit" class="btn btn-primary equipment btn-wide" id="meterBtn">Save ${unit}</button>
      </form>`;
    const f = app.querySelector('#meterForm'), inp = f.querySelector('#m-val');
    setTimeout(() => { inp.focus(); inp.select(); }, 60);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const v = parseFloat(inp.value);
      if (!isFinite(v) || v < 0) return showError(f.querySelector('#meterErr'), `Type the ${unit} as a number.`);
      if (item.meterValue != null && v < item.meterValue &&
        !(await confirmBox(`${fmtMeter(v, unit)} is LOWER than the last reading (${fmtMeter(item.meterValue, unit)}). Save anyway? The boss will be told.`, 'Save anyway'))) return;
      withBusy(f.querySelector('#meterBtn'), async () => {
        try {
          const r = await api('POST', `items/${encodeURIComponent(id)}/meter`, { value: v });
          itemCache.set(r.item.id, r.item);
          toast(r.lower ? 'Saved (lower than before — the boss was told)' : `Saved: ${fmtMeter(v, unit)}`);
          go(`#/equipment/${encodeURIComponent(id)}`);
        } catch (ex) { showError(f.querySelector('#meterErr'), ex.message); }
      });
    });
  }

  // mode: 'new' | 'edit' (admin, direct) | 'ask' (request a change)
  async function renderRecordForm(id, recId, mode, query) {
    const item = await loadEquipment(id);
    const unit = item.meterUnit === 'miles' ? 'miles' : 'hours';
    let rec = null, repair = null;
    if (recId) rec = (await api('GET', 'records/' + encodeURIComponent(recId))).record;
    if (mode === 'new' && query.repair) {
      try { repair = (await api('GET', `equipment/${encodeURIComponent(id)}/log`)).repairs.find(r => r.id === query.repair) || null; } catch (e) { /* ignore */ }
    }
    if (mode === 'ask' && rec && rec.pending) { toast('A change is already waiting for approval'); go(`#/equipment/${encodeURIComponent(id)}`); return; }
    const v = rec || { kind: repair ? 'repair' : 'maintenance', doneDate: todayStr(), meter: repair && repair.meter != null ? repair.meter : item.meterValue, work: repair ? 'Fixed: ' + repair.problem : '', performedBy: '', cost: null };
    const back = `#/equipment/${encodeURIComponent(id)}`;
    setHeader(mode === 'ask' ? 'Ask to change' : mode === 'edit' ? 'Edit record' : 'Add record', back);
    app.innerHTML = `
      <form class="form" id="recForm" novalidate>
        <p class="form-for">${ICONS.equipment}<b>${esc(item.name)}</b></p>
        ${mode === 'ask' ? `<p class="ask-intro">${ICONS.lock} This entry is locked. Change what is wrong below and say why. <b>The boss has to approve it</b> before it changes.</p>
          <label class="switch-row"><input type="checkbox" id="askDelete"><span class="switch" aria-hidden="true"></span><span>Ask to delete this entry instead</span></label>` : ''}
        ${repair ? `<p class="ok-box">Adding the record for repair request: “${esc(repair.problem)}”</p>` : ''}
        <div id="recFields">
          <div class="field"><span class="label">Type</span>
            <div class="seg"><label><input type="radio" name="kind" value="maintenance" ${v.kind === 'maintenance' ? 'checked' : ''}><span>Maintenance</span></label>
            <label><input type="radio" name="kind" value="repair" ${v.kind === 'repair' ? 'checked' : ''}><span>Repair</span></label></div></div>
          <div class="field"><label for="r-date">Date done</label><input id="r-date" type="date" max="${todayStr()}" value="${esc(v.doneDate)}"></div>
          <div class="field"><label for="r-meter">${unit === 'miles' ? 'Miles' : 'Hours'} at the time <span class="hint">optional</span></label>
            <input id="r-meter" type="number" inputmode="decimal" min="0" step="any" value="${v.meter != null ? esc(v.meter) : ''}"></div>
          <div class="field"><label for="r-work">What was done <span class="req">(required)</span></label>
            <textarea id="r-work" rows="4" maxlength="2000" placeholder="e.g. Changed engine oil and filters, greased all points">${esc(v.work)}</textarea></div>
          <div class="field"><label for="r-by">Who did it / shop <span class="hint">optional</span></label>
            <input id="r-by" type="text" maxlength="120" placeholder="e.g. Mike, or Joe's Diesel Repair" value="${esc(v.performedBy || '')}"></div>
          <div class="field"><label for="r-cost">Cost <span class="hint">optional</span></label>
            <div class="money"><span>$</span><input id="r-cost" type="text" inputmode="decimal" maxlength="14" placeholder="0.00" value="${v.cost != null ? esc(Number(v.cost).toFixed(2)) : ''}"></div></div>
          ${mode === 'ask' ? (rec.photos.length ? `<div class="field"><span class="label">Photos</span>${thumbsHTML(rec.photos)}<p class="hint">Photos can only be changed by an admin.</p></div>` : '')
            : `<div class="field"><span class="label">Photos / receipt <span class="hint">optional, up to 4</span></span>
              <div class="multi-photos"></div><input type="file" id="r-photo" class="multi-input sr-only" accept="image/*" capture="environment" tabindex="-1">
              <p class="hint multi-status" aria-live="polite"></p></div>`}
        </div>
        ${mode === 'ask' ? `<div class="field"><label for="r-reason">Why? <span class="req">(required)</span></label>
          <textarea id="r-reason" rows="2" maxlength="500" placeholder="e.g. I typed the wrong hours"></textarea></div>` : ''}
        ${mode !== 'ask' ? `<p class="hint">${ICONS.lock} After saving, this entry is locked.${isAdmin() ? ' (Admins can still edit; changes are recorded.)' : ' To fix a mistake later, use “Ask to change”.'}</p>` : ''}
        ${errorBox('recErr')}
        <div class="action-row sticky-actions">
          <a class="btn btn-light" href="${back}">Cancel</a>
          <button type="submit" class="btn btn-primary equipment" id="recBtn">${mode === 'ask' ? 'Send for approval' : 'Save'}</button>
        </div>
      </form>`;
    const f = app.querySelector('#recForm');
    const photos = mode === 'ask' ? null : photoListControl(f, 4, rec ? rec.photos : []);
    const askDel = f.querySelector('#askDelete');
    if (askDel) askDel.addEventListener('change', () => { f.querySelector('#recFields').hidden = askDel.checked; f.querySelector('#recBtn').textContent = askDel.checked ? 'Ask to delete' : 'Send for approval'; });
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (photos && photos.busy) { toast('Wait a moment, photo is still loading'); return; }
      const err = f.querySelector('#recErr');
      const fields = {
        kind: f.querySelector('input[name=kind]:checked').value, doneDate: f.querySelector('#r-date').value,
        meter: f.querySelector('#r-meter').value, work: f.querySelector('#r-work').value.trim(),
        performedBy: f.querySelector('#r-by').value.trim(), cost: f.querySelector('#r-cost').value.trim()
      };
      const deleting = askDel && askDel.checked;
      if (!deleting && !fields.work) return showError(err, 'Please write what was done.');
      if (!deleting && !fields.doneDate) return showError(err, 'Please pick the date it was done.');
      withBusy(f.querySelector('#recBtn'), async () => {
        try {
          if (mode === 'new') {
            await api('POST', `items/${encodeURIComponent(id)}/records`, { ...fields, photos: photos.added, repairRequestId: repair ? repair.id : undefined });
            toast('Saved to the record');
          } else if (mode === 'edit') {
            await api('PUT', 'records/' + encodeURIComponent(recId), { ...fields, keepPhotos: photos.existing.map(p => p.photoUrl), newPhotos: photos.added });
            toast('Record changed');
          } else {
            const reason = f.querySelector('#r-reason').value.trim();
            if (!reason) { showError(err, 'Please say why it should change.'); return; }
            await api('POST', `records/${encodeURIComponent(recId)}/change-requests`, deleting ? { kind: 'delete', reason } : { kind: 'edit', proposed: fields, reason });
            toast('Sent to the boss for approval');
          }
          go(back);
        } catch (ex) { showError(err, ex.message); }
      });
    });
  }

  async function renderRepairForm(id) {
    const item = await loadEquipment(id);
    const unit = item.meterUnit === 'miles' ? 'miles' : 'hours';
    const back = `#/equipment/${encodeURIComponent(id)}`;
    setHeader('Repair request', back);
    const data = { photo: null };
    app.innerHTML = `
      <form class="form" id="repForm" novalidate>
        <p class="form-for">${ICONS.equipment}<b>${esc(item.name)}</b></p>
        <div class="field"><label for="p-what">What's wrong? <span class="req">(required)</span></label>
          <textarea id="p-what" rows="4" maxlength="2000" placeholder="e.g. Hydraulic hose leaking on the boom"></textarea></div>
        <div class="field"><span class="label">How urgent?</span>
          <div class="urgency">
            <label><input type="radio" name="urg" value="can_wait"><span class="u-can_wait">Can wait</span></label>
            <label><input type="radio" name="urg" value="soon"><span class="u-soon">Soon</span></label>
            <label><input type="radio" name="urg" value="down"><span class="u-down">DOWN — not usable</span></label>
          </div></div>
        <div class="field"><span class="label">Photo <span class="hint">optional</span></span>
          <div class="photo-box" id="pPhotoBox"></div>
          <input id="p-photo" type="file" accept="image/*" capture="environment" class="sr-only" tabindex="-1">
          <label for="p-photo" class="btn btn-light btn-wide mt" role="button" tabindex="0">${ICONS.camera}<span id="pPhotoText">Take or choose photo</span></label>
          <p class="hint" id="pPhotoStatus" aria-live="polite"></p></div>
        <div class="field"><label for="p-meter">${unit === 'miles' ? 'Miles' : 'Hours'} now <span class="hint">optional</span></label>
          <input id="p-meter" type="number" inputmode="decimal" min="0" step="any" value="${item.meterValue != null ? esc(item.meterValue) : ''}"></div>
        ${errorBox('repErr')}
        <div class="action-row sticky-actions">
          <a class="btn btn-light" href="${back}">Cancel</a>
          <button type="submit" class="btn btn-repair" id="repBtn">Send request</button>
        </div>
      </form>`;
    const f = app.querySelector('#repForm');
    const box = f.querySelector('#pPhotoBox'), inp = f.querySelector('#p-photo'), st = f.querySelector('#pPhotoStatus');
    function show() { box.innerHTML = data.photo ? `<img src="${data.photo.photo}" alt="Photo preview">` : `<div class="photo-empty equipment">${ICONS.camera}<span>No photo</span></div>`; f.querySelector('#pPhotoText').textContent = data.photo ? 'Change photo' : 'Take or choose photo'; }
    show();
    let busy = false;
    inp.addEventListener('change', async () => {
      const file = inp.files && inp.files[0]; if (!file) return;
      busy = true; st.textContent = 'Getting photo ready...';
      try { data.photo = await processPhoto(file); st.textContent = ''; show(); } catch (ex) { st.textContent = ex.message; } finally { busy = false; inp.value = ''; }
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (busy) { toast('Wait a moment, photo is still loading'); return; }
      const err = f.querySelector('#repErr');
      const problem = f.querySelector('#p-what').value.trim(), urg = f.querySelector('input[name=urg]:checked');
      if (!problem) return showError(err, "Please write what's wrong.");
      if (!urg) return showError(err, 'Please pick how urgent it is.');
      withBusy(f.querySelector('#repBtn'), async () => {
        try {
          const body = { problem, urgency: urg.value, meter: f.querySelector('#p-meter').value };
          if (data.photo) { body.photo = data.photo.photo; body.thumb = data.photo.thumb; }
          const r = await api('POST', `items/${encodeURIComponent(id)}/repairs`, body);
          itemCache.set(r.item.id, r.item);
          toast('Repair request sent to the boss'); go(back);
        } catch (ex) { showError(err, ex.message); }
      });
    });
  }

  // ---------- v2.10.3: crew delete requests for tools & equipment ----------
  function deletePendingHTML(item) {
    const d = item && item.deletePending;
    if (!d) return '';
    return `<div class="del-pending-box" role="status"><b class="del-pending-badge">Delete pending admin approval</b>
      <span>Requested by <b>${esc(d.requestedByName)}</b>, ${esc(fmtWhen(d.createdAt))}${d.reason ? ` — “${esc(d.reason)}”` : ''}. It stays in the roster until an admin approves.</span></div>`;
  }
  async function requestItemDelete(item) {
    const what = item.type === 'equipment' ? 'equipment' : 'tool';
    const res = await openShopModal({
      title: 'Request Delete',
      okLabel: 'Send Delete Request',
      okClass: 'shop-del',
      body: `<p class="del-ask">Ask an admin to delete <b>${esc(item.name)}</b>?</p>
        <p class="hint">This will send a delete request to an Admin. The ${what} will stay in the roster until it is approved.</p>
        <div class="field">
          <label for="delReason">Reason <span class="hint">(optional — e.g. lost, broken beyond repair, sold)</span></label>
          <input id="delReason" type="text" maxlength="500" placeholder="Why should it be deleted?">
        </div>`,
      read(m) { return { reason: m.querySelector('#delReason').value.trim() }; }
    });
    if (!res) return false;
    try {
      await api('DELETE', 'items/' + encodeURIComponent(item.id), { reason: res.reason });
      itemCache.delete(item.id);
      toast('Delete request sent to an admin');
      refreshUnread();
      return true;
    } catch (ex) { alert(ex.message); return ex.status === 409; }
  }
  function itemDeleteCardHTML(d) {
    const what = d.itemType === 'equipment' ? (d.itemIsShop ? 'Shop Equipment' : 'Equipment') : (d.itemIsShop ? 'Shop Tool' : 'Tool');
    const href = `#/${d.itemType === 'equipment' ? 'equipment' : 'tools'}/${encodeURIComponent(d.itemId)}`;
    return `<div class="approval-card item-del-card" data-idr="${esc(d.id)}">
      <div class="rc-tags"><span class="kind-tag kind-approval">Delete approval needed</span><span class="kind-tag">${esc(what)}</span></div>
      <p class="ap-text"><b>${esc(d.requestedByName)}</b> asks to <b>delete</b> the ${d.itemType === 'equipment' ? 'equipment' : 'tool'}
        <a href="${href}"><b>${esc(d.itemName)}</b></a>${d.itemLocation ? ` — ${esc(d.itemLocation)}` : ''}</p>
      ${d.reason ? `<p class="reason">Why: “${esc(d.reason)}”</p>` : '<p class="reason muted">No reason given.</p>'}
      <p class="muted small">Asked ${esc(fmtWhen(d.createdAt))}. It stays in the roster until you approve.</p>
      <label class="sr-only" for="idn-${esc(d.id)}">Note</label>
      <input type="text" class="ap-note" id="idn-${esc(d.id)}" maxlength="500" placeholder="Note to ${esc(firstName(d.requestedByName))} (optional)">
      <div class="two-btns"><button type="button" class="btn btn-danger" data-idr-decide="1">✓ Approve Delete</button>
        <button type="button" class="btn btn-light" data-idr-decide="0">✕ Deny</button></div>
      ${errorBox('idrErr-' + esc(d.id))}
    </div>`;
  }

  // ---------- approvals ("Needs your OK") ----------
  const FIELD_ROWS = [['kind', 'Type'], ['doneDate', 'Date'], ['meter', 'Hours/miles'], ['work', 'What was done'], ['performedBy', 'Done by'], ['cost', 'Cost']];
  function fieldVal(k, v, unit) {
    if (v === null || v === undefined || v === '') return '<span class="muted">(none)</span>';
    if (k === 'kind') return v === 'repair' ? 'Repair' : 'Maintenance';
    if (k === 'doneDate') return esc(fmtDay(v));
    if (k === 'meter') return esc(fmtMeter(v, unit));
    if (k === 'cost') return esc(fmtCost(v));
    return esc(v);
  }
  function approvalCardHTML(c) {
    const unit = c.old.meterUnit;
    let table;
    if (c.kind === 'delete') {
      table = `<p class="del-ask">Asks to <b>DELETE</b> this entry:</p><div class="del-list">${FIELD_ROWS.map(([k, l]) => `<p><b>${l}:</b> ${fieldVal(k, c.old[k], unit)}</p>`).join('')}</div>`;
    } else {
      const ch = FIELD_ROWS.filter(([k]) => (c.old[k] ?? null) !== (c.proposed[k] ?? null));
      const same = FIELD_ROWS.filter(([k]) => (c.old[k] ?? null) === (c.proposed[k] ?? null));
      table = ch.map(([k, l]) => `<div class="chg"><div class="chg-name">${l}</div><div class="chg-cols">
          <div class="chg-old"><small>Now</small>${fieldVal(k, c.old[k], unit)}</div>
          <div class="chg-new"><small>Change to</small>${fieldVal(k, c.proposed[k], unit)}</div></div></div>`).join('')
        + (same.length ? `<p class="chg-same">Not changing: ${same.map(([k, l]) => `${l} (${fieldVal(k, c.old[k], unit)})`).join(', ')}</p>` : '');
    }
    return `<div class="approval-card" data-cr="${esc(c.id)}">
      <div class="rc-tags"><span class="kind-tag kind-approval">Approval needed</span></div>
      <p class="ap-text"><b>${esc(c.requestedByName)}</b> asks to ${c.kind === 'delete' ? '<b>delete</b>' : '<b>change</b>'} a record on
        <a href="#/equipment/${encodeURIComponent(c.itemId)}"><b>${esc(c.itemName)}</b></a></p>
      <p class="reason">Why: “${esc(c.reason)}”</p>
      ${table}
      <p class="muted small">Asked ${esc(fmtWhen(c.createdAt))}</p>
      <label class="sr-only" for="dn-${esc(c.id)}">Note</label>
      <input type="text" class="ap-note" id="dn-${esc(c.id)}" maxlength="500" placeholder="Note to ${esc(firstName(c.requestedByName))} (optional)">
      <div class="two-btns"><button type="button" class="btn btn-approve" data-decide="1">✓ Approve</button>
        <button type="button" class="btn btn-danger" data-decide="0">✕ Deny</button></div>
      ${errorBox('apErr-' + esc(c.id))}
    </div>`;
  }
  async function renderNeedsOk(el, onChange) {
    const ib = await api('GET', 'inbox');
    S.inbox = ib.counts;
    const dels = ib.itemDeletes || [];
    if (!ib.approvals.length && !ib.repairs.length && !dels.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<section class="needs-ok">
      <h2>${ICONS.bell} Needs your OK</h2>
      ${dels.map(itemDeleteCardHTML).join('')}
      ${ib.approvals.map(approvalCardHTML).join('')}
      ${ib.repairs.map(r => repairCardHTML(r, { admin: true, showItem: true })).join('')}
    </section>`;
    el.querySelectorAll('[data-decide]').forEach(b => b.addEventListener('click', async () => {
      const card = b.closest('[data-cr]'), approve = b.dataset.decide === '1';
      const note = card.querySelector('.ap-note').value.trim();
      if (!approve && !(await confirmBox('Deny this change? Nothing will change, and they will be told.', 'Deny'))) return;
      await withBusy(b, async () => {
        try {
          await api('POST', `change-requests/${encodeURIComponent(card.dataset.cr)}/decide`, { approve, note });
          toast(approve ? 'Approved — the record was changed' : 'Denied');
          await onChange();
        } catch (ex) { showError(card.querySelector('.error-box'), ex.message); }
      });
    }));
    el.querySelectorAll('[data-idr-decide]').forEach(b => b.addEventListener('click', async () => {
      const card = b.closest('[data-idr]'), approve = b.dataset.idrDecide === '1';
      const note = card.querySelector('.ap-note').value.trim();
      if (approve && !(await confirmBox('Approve this delete? It will be removed from the roster (you can restore it from Notifications).', 'Approve Delete'))) return;
      if (!approve && !(await confirmBox('Deny this delete request? It stays in the roster, and they will be told.', 'Deny'))) return;
      await withBusy(b, async () => {
        try {
          await api('POST', `item-delete-requests/${encodeURIComponent(card.dataset.idr)}/decide`, { approve, note });
          toast(approve ? 'Approved — removed from the roster' : 'Denied — kept in the roster');
          await onChange();
        } catch (ex) { showError(card.querySelector('.error-box'), ex.message); }
      });
    }));
    wireRepairButtons(el, onChange);
  }

  // ---------- my requests (everyone) ----------
  async function renderMyRequests() {
    setHeader('My requests', '#/');
    const [mine, notes] = await Promise.all([api('GET', 'my/requests'), api('GET', 'notifications?limit=30')]);
    const updates = notes.items.filter(n => n.forMe);
    const crStatus = c => c.status === 'pending' ? '<span class="rstat open">Waiting for approval</span>'
      : c.status === 'approved' ? `<span class="rstat done">Approved by ${esc(c.decidedByName)}</span>` : `<span class="rstat declined">Not approved — ${esc(c.decidedByName)}</span>`;
    const fresh = updates.filter(n => !n.read), older = updates.filter(n => n.read);
    app.innerHTML = `
      ${isAdmin() ? '<a class="btn btn-light btn-small mb" href="#/notifications">‹ Back to Notifications</a>' : ''}
      ${fresh.length ? `<section class="panel"><h2>New for you</h2><ul class="notif-list">${fresh.map(notifHTML).join('')}</ul></section>` : ''}
      <section class="panel">
        <h2>${ICONS.wrench} My repair requests</h2>
        ${mine.repairs.length ? mine.repairs.map(r => repairCardHTML(r, { showItem: true })).join('') : '<p class="muted">None yet. Use “Request a repair” on a machine.</p>'}
      </section>
      <section class="panel">
        <h2>${ICONS.lock} My change requests</h2>
        ${mine.changeRequests.length ? mine.changeRequests.map(c => `<div class="cr-card">
            <a href="#/equipment/${encodeURIComponent(c.itemId)}"><b>${esc(c.itemName)}</b></a>
            <div class="rc-tags">${crStatus(c)}</div>
            <p>${c.kind === 'delete' ? 'Asked to <b>delete</b> an entry' : 'Asked to change: ' + esc(c.changes.join(', '))}</p>
            <p class="muted small">Why: “${esc(c.reason)}” · ${esc(fmtWhen(c.createdAt))}</p>
            ${c.decisionNote ? `<p class="rc-status">Note: “${esc(c.decisionNote)}”</p>` : ''}
          </div>`).join('') : '<p class="muted">None yet. Use “Ask to change” on a locked record entry.</p>'}
      </section>
      ${older.length ? `<details class="panel older-updates"><summary>Earlier updates (${older.length})</summary><ul class="notif-list">${older.map(notifHTML).join('')}</ul></details>` : ''}`;
    const unreadIds = updates.filter(n => !n.read).map(n => n.id);
    if (unreadIds.length) api('POST', 'notifications/read', { ids: unreadIds }).then(r => setBadge(r.unread)).catch(() => {});
    app.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
      const n = updates.find(x => String(x.id) === b.dataset.open);
      if (n && n.itemExists && !n.itemDeleted) go(`#/${(TYPES[n.itemType] || TYPES.material).path}/${encodeURIComponent(n.itemId)}`);
    }));
    pageRefresh = async () => { await renderMyRequests(); };
  }

  // ---------- push notifications on this device ----------
  function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  async function currentSub() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    const reg = await navigator.serviceWorker.getRegistration();
    return reg && reg.pushManager ? reg.pushManager.getSubscription() : null;
  }
  // on | off | denied | ios-home | unsupported
  async function pushState() {
    const supported = window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    if (!window.isSecureContext) return 'insecure'; // e.g. a phone opening http://192.168.x.x:3000 on the office Wi-Fi
    if (!supported) return isIOS() && !isStandalone() ? 'ios-home' : 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    const sub = await currentSub().catch(() => null);
    return sub && Notification.permission === 'granted' ? 'on' : 'off';
  }
  function b64ToBytes(b64) {
    const pad = '='.repeat((4 - b64.length % 4) % 4);
    const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, c => c.charCodeAt(0));
  }
  async function enablePush() {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error(perm === 'denied'
      ? 'Notifications are blocked for this app. Turn them on in your phone or browser settings, then try again.'
      : 'Notifications were not turned on.');
    const { publicKey } = await api('GET', 'push/key');
    const reg = await navigator.serviceWorker.ready;
    const key = b64ToBytes(publicKey);
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      const old = sub.options && sub.options.applicationServerKey ? new Uint8Array(sub.options.applicationServerKey) : null;
      if (old && (old.length !== key.length || old.some((v, i) => v !== key[i]))) { await sub.unsubscribe(); sub = null; }
    }
    if (!sub) {
      try { sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); }
      catch (ex) { throw new Error("This device couldn't turn on notifications. Check that notifications are allowed for this app in the phone or browser settings, then try again."); }
    }
    await api('POST', 'push/subscribe', { subscription: sub.toJSON() });
  }
  async function disablePush() {
    const sub = await currentSub();
    if (sub) { await api('POST', 'push/unsubscribe', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
  }
  const IOS_HINT = `<p><b>On iPhone or iPad:</b> notifications only work when the app is on your Home Screen (iOS 16.4 or newer).</p>
    <ol class="steps"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with arrow).</li>
    <li>Tap <b>Add to Home Screen</b>.</li><li>Open the app from the Home Screen, sign in, and come back here.</li></ol>`;
  async function renderPushCard(el, opts) {
    opts = opts || {};
    const st = await pushState();
    if (opts.promptOnly && st !== 'off' && st !== 'ios-home') { el.innerHTML = ''; return; }
    const head = `<h2>${ICONS.bell} Alerts on this device</h2>`;
    let body = '';
    if (st === 'insecure') body = `<p>Phone alerts need a secure (https) address, so they are off when the inventory runs on a computer in the office.
      Check the <b>bell</b> at the top instead — it shows everything new.</p>`;
    else if (st === 'on') body = `<p class="ok-line">Notifications are <b>ON</b> for this device.</p>
        <div class="two-btns"><button type="button" class="btn btn-light" id="pushTest">Send a test</button>
        <button type="button" class="btn btn-light" id="pushOff">Turn off</button></div>`;
    else if (st === 'off') body = `<p>Get an alert on this device when a change needs your OK, a repair is requested, or someone adds or deletes an item.</p>
        <button type="button" class="btn btn-primary btn-wide" id="pushOn">${ICONS.bell}<span>Turn on notifications on this device</span></button>
        ${opts.promptOnly ? '<button type="button" class="btn btn-light btn-wide mt" id="pushLater">Not now</button>' : ''}
        ${isIOS() ? '<p class="hint mt">iPhone: works only from the Home Screen app (iOS 16.4+).</p>' : ''}`;
    else if (st === 'ios-home') body = IOS_HINT + (opts.promptOnly ? '<button type="button" class="btn btn-light btn-wide" id="pushLater">Not now</button>' : '');
    else if (st === 'denied') body = `<p>Notifications are <b>blocked</b> for this app. To get alerts, allow notifications for this site in your phone or browser settings, then come back.</p>`;
    else body = `<p>This browser can't show notifications. You will still see everything on this page.</p>`;
    el.innerHTML = `<section class="panel push-card">${head}${body}${errorBox('pushErr')}</section>`;
    const err = el.querySelector('#pushErr');
    const on = el.querySelector('#pushOn');
    if (on) on.addEventListener('click', () => withBusy(on, async () => {
      try { await enablePush(); toast('Notifications turned on'); await renderPushCard(el, Object.assign({}, opts, { promptOnly: false })); }
      catch (ex) { showError(err, ex.message || 'Could not turn on notifications.'); }
    }));
    const off = el.querySelector('#pushOff');
    if (off) off.addEventListener('click', () => withBusy(off, async () => { await disablePush(); toast('Notifications turned off'); await renderPushCard(el, opts); }));
    const test = el.querySelector('#pushTest');
    if (test) test.addEventListener('click', () => withBusy(test, async () => {
      try { await api('POST', 'push/test', {}); toast('Test sent'); } catch (ex) { showError(err, ex.message); }
    }));
    const later = el.querySelector('#pushLater');
    if (later) later.addEventListener('click', () => { localStorage.setItem('pushPromptHidden', '1'); el.innerHTML = ''; });
  }
  function showHomePushPrompt(el) {
    if (localStorage.getItem('pushPromptHidden') === '1') return;
    renderPushCard(el, { promptOnly: true }).catch(() => {});
  }

  // ---------- notifications (admins) ----------
  const KIND_LABEL = { add: 'Added', delete: 'Deleted', restore: 'Restored', edit: 'Edited', qty: 'Quantity',
    approval: 'Approval needed', repair: 'Repair request', meter_low: 'Meter lower than before', record: 'Record added',
    record_edit: 'Record changed', request_result: 'Answer', repair_status: 'Repair update', checkout: 'Checked out', checkin: 'Checked in' };
  const NEW_KINDS = ['approval', 'repair', 'meter_low', 'record', 'record_edit', 'request_result', 'repair_status'];
  function notifHTML(n) {
    const t = TYPES[n.itemType] || TYPES.material;
    const sn = n.snapshot || {}, d = n.details || {};
    const verbs = { add: 'added', delete: 'deleted', restore: 'restored', edit: 'changed', qty: 'changed the quantity of' };
    const thumb = n.thumbUrl ? `<img class="thumb" src="${esc(n.thumbUrl)}" alt="" loading="lazy">`
      : `<div class="thumb thumb-empty ${t.key}" aria-hidden="true">${ICONS[t.key]}</div>`;
    let text, line2 = '', tagCls = n.kind;
    const who = `<b>${esc(n.mine ? 'You' : n.actorName)}</b>`, name = `<b>${esc(sn.name)}</b>`;
    if (!NEW_KINDS.includes(n.kind)) {
      text = `${who} ${verbs[n.kind]} ${name}`;
      const u = sn.unit && sn.unit !== 'each' ? ' ' + esc(sn.unit) : '';
      if (n.kind === 'qty' && d.field === 'length') { text = `${who} changed the length of ${name}`; line2 = `Length ${fmtQty(d.from)} → <b>${fmtQty(d.to)} ${esc(d.unit || 'ft')}</b>`; }
      else if (n.kind === 'qty') line2 = `Qty ${fmtQty(d.from)} → <b>${fmtQty(d.to)}${u}</b>`;
      else if (n.kind === 'edit') line2 = esc((d.changes || []).join(', '));
      else if (n.kind === 'checkout') { text = `${who} checked out ${name}`; line2 = `To <b>${esc(d.location || '')}</b>` + (d.note ? ` — “${esc(d.note)}”` : ''); }
      else if (n.kind === 'checkin') { text = `${who} checked ${name} back in`; line2 = `Back at <b>${esc(d.location || 'Shop')}</b>` + (d.from ? ` (was at ${esc(d.from)})` : ''); }
      else line2 = `Qty ${fmtQty(sn.quantity)}${u}${sn.length != null ? ` — Length ${fmtQty(sn.length)} ${esc(sn.lengthUnit || 'ft')}` : ''}${sn.location ? ' — ' + esc(sn.location) : ''}`;
      if (sn.categoryName) line2 = `<span class="notif-cat">${esc(sn.categoryName)}</span> ${line2}`;
    } else if (n.kind === 'approval' && d.itemDelete) {
      text = `${who} asks to <b>delete</b> the ${n.itemType === 'equipment' ? 'equipment' : 'tool'} ${name}`;
      line2 = d.reason ? `“${esc(d.reason)}”` : '';
      if (n.refStatus && n.refStatus.status !== 'pending') line2 += `${line2 ? '<br>' : ''}<b>${n.refStatus.status === 'approved' ? 'Approved' : 'Denied'} by ${esc(n.refStatus.by)}</b>`;
      else line2 += `${line2 ? '<br>' : ''}<b class="waiting">Waiting for admin OK</b>`;
    } else if (n.kind === 'approval') {
      text = `${who} asks to ${d.kind === 'delete' ? 'delete' : 'change'} a record on ${name}`;
      line2 = `${d.kind === 'delete' ? '' : esc((d.changes || []).join(', ')) + ' — '}“${esc(d.reason || '')}”`;
      if (n.refStatus && n.refStatus.status !== 'pending') line2 += `<br><b>${n.refStatus.status === 'approved' ? 'Approved' : 'Denied'} by ${esc(n.refStatus.by)}</b>`;
      else line2 += '<br><b class="waiting">Waiting for your OK</b>';
    } else if (n.kind === 'repair') {
      text = `${who} requested a repair on ${name}`;
      line2 = `<span class="urg-tag ${esc(d.urgency)}">${URG[d.urgency] || ''}</span> ${esc(d.problem || '')}`;
      if (n.refStatus) line2 += `<br><b>Now: ${RSTAT[n.refStatus.status] || ''}</b>`;
    } else if (n.kind === 'meter_low') {
      text = `${who} entered a LOWER reading on ${name}`;
      line2 = `${esc(fmtMeter(d.from, d.unit))} → <b>${esc(fmtMeter(d.to, d.unit))}</b>`;
    } else if (n.kind === 'record') {
      text = `${who} logged ${d.kind === 'repair' ? 'a repair' : 'maintenance'} on ${name}`; line2 = esc(d.work || '');
    } else if (n.kind === 'record_edit') {
      text = `${who} edited a record on ${name}`; line2 = esc((d.changes || []).join(', '));
    } else if (n.kind === 'request_result') {
      tagCls = d.approved ? 'request_ok' : 'request_no';
      text = `${who} <b>${d.approved ? 'approved' : 'did not approve'}</b> your ${d.kind === 'delete' ? 'delete' : 'change'} request on ${name}`;
      line2 = d.note ? `“${esc(d.note)}”` : '';
    } else if (n.kind === 'repair_status') {
      text = `${who} marked your repair request on ${name}: <b>${RSTAT[d.status] || ''}</b>`;
      line2 = esc(d.problem || '') + (d.note ? ` — “${esc(d.note)}”` : '');
    }
    const label = n.kind === 'request_result' ? (d.approved ? 'Approved' : 'Not approved') : n.kind === 'qty' && d.field === 'length' ? 'Length' : KIND_LABEL[n.kind] || n.kind;
    const del = n.kind === 'delete';
    return `<li class="notif ${n.read ? '' : 'unread'} kind-${n.kind}" data-id="${n.id}">
      <button type="button" class="notif-main" data-open="${n.id}">
        ${thumb}
        <span class="notif-body">
          <span class="notif-top"><span class="kind-tag kind-${tagCls}">${label}</span>
            ${n.read ? '' : '<span class="new-dot">New</span>'}</span>
          <span class="notif-text">${text}</span>
          <span class="notif-line">${line2}</span>
          <span class="notif-when">${esc(fmtWhen(n.createdAt))}</span>
        </span>
      </button>
      ${del ? `<div class="deleted-snap">
          ${sn.description ? `<p class="pre">${esc(sn.description)}</p>` : ''}
          ${n.itemDeleted ? `<button type="button" class="btn btn-primary btn-wide restore-btn" data-restore="${esc(n.itemId)}">Restore this ${t.one.toLowerCase()}</button>`
            : (n.itemExists ? '<p class="restored-note">Back in the list (restored).</p>' : '<p class="muted">Removed for good.</p>')}
        </div>` : ''}
    </li>`;
  }

  async function renderNotifications() {
    setHeader('Alerts', '#/');
    if (!isAdmin()) {
      app.innerHTML = `
        <div id="alertsArea"></div>
        <section class="panel">
          <h2>My Repair &amp; Change Requests</h2>
          <p class="hint">Check the status of repair requests or record changes you submitted.</p>
          <a class="btn btn-light btn-wide" href="#/requests">Open My Requests</a>
        </section>`;
      const loadAlertsOnly = async () => {
        await renderAlertsArea(app.querySelector('#alertsArea'));
        refreshUnread();
      };
      pageRefresh = loadAlertsOnly;
      await loadAlertsOnly();
      return;
    }
    app.innerHTML = `
      <div id="alertsArea"></div>
      <div id="needsOk"></div>
      <div id="pushCard"></div>
      <a class="btn btn-light btn-wide mb" href="#/requests">My requests</a>
      <div class="past-notif-head">
        <h2>Past notifications</h2>
        <button type="button" class="btn btn-light btn-small" id="clearPast" disabled>Clear all</button>
      </div>
      <div class="notif-tools">
        <div class="seg" role="group" aria-label="Show">
          <label><input type="radio" name="nf" value="key"><span>Important</span></label>
          <label><input type="radio" name="nf" value="all"><span>Everything</span></label>
        </div>
        <div class="chips" role="group" aria-label="Type">
          <button type="button" class="chip on" data-kf="">All</button>
          <button type="button" class="chip" data-kf="approval">Approvals</button>
          <button type="button" class="chip" data-kf="repair">Repairs</button>
          <button type="button" class="chip" data-kf="meter">Meter</button>
          <button type="button" class="chip" data-kf="items">Items</button>
        </div>
        <div class="count-row"><p class="result-count" id="unreadLine"></p>
          <button type="button" class="btn btn-light btn-small" id="markAll">Mark all read</button></div>
      </div>
      <ul class="notif-list" id="notifList"><li class="muted">Loading...</li></ul>
      <button type="button" class="btn btn-light btn-wide mt" id="moreBtn" hidden>Show older</button>`;
    renderPushCard(app.querySelector('#pushCard')).catch(() => {});
    const okEl = app.querySelector('#needsOk');
    const reloadOk = async () => { await renderNeedsOk(okEl, reloadAll); };
    const reloadAll = async () => { await Promise.all([renderAlertsArea(app.querySelector('#alertsArea')), reloadOk(), load(false)]); };
    let list = [], kf = '', clearedOnce = false;
    const KF = { approval: ['approval', 'request_result'], repair: ['repair', 'repair_status', 'record', 'record_edit'], meter: ['meter_low'], items: ['add', 'delete', 'restore', 'edit', 'qty'] };
    app.querySelectorAll('[data-kf]').forEach(b => b.addEventListener('click', () => {
      kf = b.dataset.kf; app.querySelectorAll('[data-kf]').forEach(x => x.classList.toggle('on', x === b)); paint(S.unread);
    }));
    const ul = app.querySelector('#notifList'), more = app.querySelector('#moreBtn');
    function paint(unread) {
      setBadge(unread);
      app.querySelector('#unreadLine').textContent = unread ? `${unread} new` : 'All caught up';
      app.querySelector('#markAll').hidden = !unread;
      const shown = kf ? list.filter(n => KF[kf].includes(n.kind)) : list;
      const clearBtn = app.querySelector('#clearPast');
      if (clearBtn) clearBtn.disabled = !list.length;
      ul.innerHTML = shown.length ? shown.map(notifHTML).join('')
        : `<li class="empty"><p>${list.length ? 'Nothing here yet.' : (clearedOnce ? 'Past notifications cleared.' : 'Nothing here yet.')}</p></li>`;
    }
    async function load(append) {
      const before = append && list.length ? list[list.length - 1].id : '';
      const r = await api('GET', 'notifications' + (before ? '?before=' + before : ''));
      list = append ? list.concat(r.items) : r.items;
      app.querySelectorAll('input[name=nf]').forEach(i => { i.checked = i.value === r.filter; });
      more.hidden = !r.more;
      paint(r.unread);
    }
    app.querySelectorAll('input[name=nf]').forEach(i => i.addEventListener('change', async () => {
      try { await api('PUT', 'notifications/prefs', { filter: i.value }); await load(false); } catch (ex) { toast(ex.message); }
    }));
    app.querySelector('#markAll').addEventListener('click', async () => {
      try { const r = await api('POST', 'notifications/read', { all: true }); list.forEach(n => { n.read = true; }); paint(r.unread); toast('All marked as read'); }
      catch (ex) { toast(ex.message); }
    });
    more.addEventListener('click', () => withBusy(more, () => load(true)));
    app.querySelector('#clearPast').addEventListener('click', async e => {
      const btn = e.currentTarget;
      if (!list.length) return;
      if (!(await confirmBox('Clear all past notifications?', 'Clear all'))) return;
      await withBusy(btn, async () => {
        try {
          const r = await api('POST', 'notifications/clear', {});
          list = []; kf = ''; clearedOnce = true;
          app.querySelectorAll('[data-kf]').forEach(x => x.classList.toggle('on', x.dataset.kf === ''));
          more.hidden = true;
          ul.classList.add('notif-clearing');
          await new Promise(res => setTimeout(res, 180));
          paint(typeof r.unreadNotifications === 'number' ? r.unreadNotifications : 0);
          ul.classList.remove('notif-clearing');
          refreshUnread();
          toast('Past notifications cleared');
        } catch (ex) { toast(ex.message || 'Could not clear notifications.'); }
      });
      btn.disabled = !list.length;
    });
    ul.addEventListener('click', async e => {
      const rb = e.target.closest('[data-restore]');
      if (rb) {
        withBusy(rb, async () => {
          try { await api('POST', `items/${encodeURIComponent(rb.dataset.restore)}/restore`, {}); toast('Restored'); await load(false); }
          catch (ex) { toast(ex.message); }
        });
        return;
      }
      const ob = e.target.closest('[data-open]');
      if (!ob) return;
      const n = list.find(x => String(x.id) === ob.dataset.open);
      if (!n) return;
      if (!n.read) {
        n.read = true;
        api('POST', 'notifications/read', { ids: [n.id] }).then(r => setBadge(r.unread)).catch(() => {});
      }
      const t = TYPES[n.itemType] || TYPES.material;
      if (n.itemExists && !n.itemDeleted) go(`#/${t.path}/${encodeURIComponent(n.itemId)}`);
      else paint(Math.max(0, S.unread - 1));
    });
    pageRefresh = async () => { if (!okEl.querySelector('input:focus')) await reloadAll(); };
    await reloadAll();
  }

  // ---------- backup (admin) ----------
  function renderBackup() {
    setHeader('Backup', '#/');
    app.innerHTML = `
      <section class="panel">
        <h2>Download a backup</h2>
        <p>One file with all materials (and categories), tools, equipment (hours/miles, maintenance records, repair requests), photos and people. Keep it somewhere safe and private (it contains sign-in info).</p>
        <a class="btn btn-primary btn-wide" href="api/backup" download id="dlBackup">Download backup file</a>
      </section>
      <section class="panel">
        <h2>Restore</h2>
        <p>Pick a backup file. Items in the file are added; items that already exist are replaced with the file's copy. People who are missing are added back.</p>
        <p>Files saved by the <b>old version</b> of this app (from each phone's "Save backup file") work here too.</p>
        <input type="file" id="importFile" accept=".json,application/json" class="sr-only" tabindex="-1">
        <label for="importFile" class="btn btn-light btn-wide" role="button">Choose backup file</label>
        <p class="hint" id="importStatus" aria-live="polite"></p>
      </section>`;
    const imp = app.querySelector('#importFile'), st = app.querySelector('#importStatus');
    imp.addEventListener('change', async () => {
      const f = imp.files && imp.files[0];
      if (!f) return;
      st.textContent = 'Uploading... please keep this screen open.';
      try {
        const text = await f.text();
        try { JSON.parse(text); } catch (e) { throw new Error('This is not a backup file.'); }
        const r = await api('POST', 'restore', text);
        st.textContent = `Done: ${r.items} ${r.items === 1 ? 'item' : 'items'} restored` + (r.categories ? `, ${r.categories} categories` : '') + (r.records ? `, ${r.records} maintenance/repair records` : '') + (r.repairs ? `, ${r.repairs} repair requests` : '') + (r.people ? `, ${r.people} people added` : '') + (r.skipped ? ` (${r.skipped} skipped because they were not valid)` : '') + '.';
        toast('Restore finished');
      } catch (ex) { st.textContent = 'Could not restore: ' + ex.message; }
      finally { imp.value = ''; }
    });
  }


  // ---------- v2.8 Shop Tools: check out / check in ----------
  const SHOP_KINDS = ['tool', 'equipment'];
  const shopState = { tool: { filter: 'all', q: '' }, equipment: { filter: 'all', q: '' } };
  ICONS.shop = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9.5 12 3l9 6.5V11H3V9.5zM5 12h14v9H5v-9zm3 2v5h3v-5H8zm5 0v5h3v-5h-3z"/></svg>';
  ICONS.cart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 3h3.2l.6 2H21l-2.4 8H8.1l-.3 1.2c-.1.4.2.8.6.8H19v2H8.4a2.6 2.6 0 0 1-2.5-3.3L7 10 4.7 5H2V3zm6 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm9 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM13 6v2h-2v2h2v2h2v-2h2V8h-2V6h-2z"/></svg>';
  let newToolOpen = 0;
  // A "New Tool Purchase" request = a tool request not tied to any tool the company already owns.
  function isNewToolPurchase(r) { return r.categoryType === 'tool' && !r.itemId; }
  function toolsTabsHTML(active, tools, t) {
    t = t || TYPES.tool;
    const eq = t.key === 'equipment';
    const shop = (tools || []).filter(i => i.isShopTool);
    const out = shop.filter(i => i.checkedOut).length;
    return `<nav class="shop-tabs ${eq ? '' : 'tools-3'}" aria-label="${eq ? 'Equipment' : 'Tools'} sections">
      <a class="shop-tab ${active === 'all' ? 'on' : ''}" href="#/${t.path}" ${active === 'all' ? 'aria-current="page"' : ''}>${ICONS[t.key]}<span>All ${t.many}</span></a>
      <a class="shop-tab ${active === 'shop' ? 'on' : ''}" href="#/${t.path}/shop" ${active === 'shop' ? 'aria-current="page"' : ''}>${ICONS.shop}<span>Shop ${t.many}</span>${shop.length ? `<span class="shop-tab-count">${shop.length}</span>` : ''}${out ? `<span class="shop-tab-out">${out} out</span>` : ''}</a>
      ${eq ? '' : `<a class="shop-tab request-new ${active === 'request' ? 'on' : ''}" href="#/tools/request-new" ${active === 'request' ? 'aria-current="page"' : ''}>${ICONS.cart}<span>Request New Tool</span>${newToolOpen ? `<span class="shop-tab-count">${newToolOpen}</span>` : ''}</a>`}
    </nav>`;
  }
  function fmtDayShort(ts) {
    const d = new Date(ts), o = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return d.toLocaleDateString(undefined, o);
  }
  function daysOutCount(startTs, endTs) {
    if (!startTs) return 0;
    return Math.floor(Math.max(0, (endTs || Date.now()) - startTs) / 86400000);
  }
  function outDaysBadgeText(ts) {
    if (!ts) return '';
    const days = daysOutCount(ts);
    if (days <= 0) return 'Out today (Day 1)';
    if (days === 1) return 'Out 1 day';
    return `Out ${days} days`;
  }
  function checkoutDurationLabel(startTs, endTs) {
    if (!startTs || !endTs) return '';
    const days = daysOutCount(startTs, endTs);
    if (days <= 0) return '(< 1 day)';
    if (days === 1) return '(1 day)';
    return `(${days} days)`;
  }
  function outSinceText(ts) {
    if (!ts) return '';
    return 'Out since ' + fmtDayShort(ts);
  }
  function shopPillHTML(item, big) {
    if (!item.checkedOut) return `<span class="shop-pill in ${big ? 'big' : ''}">At the Shop</span>`;
    const dayTxt = outDaysBadgeText(item.checkedOutAt);
    const over = !!item.isOverdue;
    const badgeTxt = dayTxt ? (over ? dayTxt + ' · Overdue' : dayTxt) : (over ? 'Overdue' : '');
    return `<span class="shop-pill-row"><span class="shop-pill out ${big ? 'big' : ''}">Out on site</span>${badgeTxt ? `<span class="shop-days-badge ${over ? 'is-overdue' : ''} ${big ? 'big' : ''}">${esc(badgeTxt)}</span>` : ''}</span>`;
  }
  function shopInfoHTML(item) {
    if (item.checkedOut) {
      return `<span class="shop-where">${ICONS.pin}<b>${esc(item.checkoutLocation || item.location || 'On site')}</b></span>
        <span class="shop-meta">${ICONS.person}${esc(item.checkedOutByName || 'Someone')}</span>
        <span class="shop-meta">${esc(outSinceText(item.checkedOutAt))}</span>
        ${item.checkoutNote ? `<span class="shop-note">“${esc(item.checkoutNote)}”</span>` : ''}`;
    }
    return `<span class="shop-where shop-home">${ICONS.shop}<span>Home: <b>${esc(item.homeLocation || item.location || 'Shop')}</b></span></span>`;
  }
  function shopActionBtnHTML(item, big) {
    return item.checkedOut
      ? `<button type="button" class="btn shop-btn shop-in ${big ? 'btn-wide' : ''}" data-checkin="${esc(item.id)}">Check Back In</button>`
      : `<button type="button" class="btn shop-btn shop-out ${big ? 'btn-wide' : ''}" data-checkout="${esc(item.id)}">Check Out</button>`;
  }
  function shopCardHTML(item) {
    const thumb = item.thumbUrl
      ? `<img class="thumb" src="${esc(item.thumbUrl)}" alt="" loading="lazy">`
      : `<div class="thumb thumb-empty ${item.type}" aria-hidden="true">${ICONS[item.type] || ICONS.tool}</div>`;
    const eq = item.type === 'equipment';
    return `<li class="shop-card ${item.checkedOut ? 'is-out' : 'is-in'}">
      <a class="shop-card-main" href="#/${eq ? 'equipment' : 'tools'}/${encodeURIComponent(item.id)}">
        ${thumb}
        <div class="card-body">
          <span class="card-name">${esc(item.name) || '(no name)'}</span>
          ${shopPillHTML(item)}
          ${shopInfoHTML(item)}
          ${eq ? `<span class="card-qty shop-meter">${ICONS.gauge}<b>${item.meterValue != null ? fmtMeter(item.meterValue, item.meterUnit) : 'No ' + (item.meterUnit || 'hours') + ' yet'}</b></span>${issueBadgeHTML(item)}${serviceBadgeHTML(item)}${statusBadge(item.repairStatus)}` : ''}
        </div>
      </a>
      <div class="shop-card-actions">${shopActionBtnHTML(item)}</div>
    </li>`;
  }

  // Modal for checkout (asks where) and check-in (confirm return).
  function shopModalEl() {
    let m = document.getElementById('shopModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'shopModal'; m.className = 'modal'; m.hidden = true;
    m.innerHTML = `<div class="modal-box shop-modal-box" role="dialog" aria-modal="true" aria-labelledby="shopModalTitle">
      <h2 id="shopModalTitle" class="shop-modal-title"></h2>
      <div id="shopModalBody"></div>
      <p class="error" id="shopModalErr" role="alert" hidden></p>
      <div class="modal-actions">
        <button type="button" id="shopModalCancel" class="btn btn-light">Cancel</button>
        <button type="button" id="shopModalOk" class="btn shop-btn"></button>
      </div>
    </div>`;
    document.body.appendChild(m);
    return m;
  }
  async function knownLocations() {
    try {
      const r = await api('GET', 'items');
      const set = new Set();
      r.items.forEach(i => [i.location, i.checkoutLocation, i.homeLocation].forEach(l => { l = (l || '').trim(); if (l) set.add(l); }));
      return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    } catch (e) { return []; }
  }
  function openShopModal(opts) {
    return new Promise(resolve => {
      const m = shopModalEl();
      m.querySelector('#shopModalTitle').textContent = opts.title;
      m.querySelector('#shopModalBody').innerHTML = opts.body;
      const ok = m.querySelector('#shopModalOk'), cancel = m.querySelector('#shopModalCancel'), err = m.querySelector('#shopModalErr');
      ok.textContent = opts.okLabel; ok.className = 'btn shop-btn ' + (opts.okClass || 'shop-out');
      err.hidden = true; err.textContent = '';
      m.hidden = false;
      const done = v => { m.hidden = true; ok.onclick = cancel.onclick = m.onclick = null; m.onkeydown = null; resolve(v); };
      cancel.onclick = () => done(null);
      m.onclick = e => { if (e.target === m) done(null); };
      m.onkeydown = e => { if (e.key === 'Escape') done(null); };
      ok.onclick = () => {
        const v = opts.read ? opts.read(m, err) : true;
        if (v === false) return;
        done(v);
      };
      if (opts.afterOpen) opts.afterOpen(m, ok);
    });
  }
  async function checkoutTool(item) {
    const locs = await knownLocations();
    const chips = locs.filter(l => l.toLowerCase() !== (item.homeLocation || 'shop').toLowerCase()).slice(0, 8);
    const res = await openShopModal({
      title: 'Check out ' + item.name,
      okLabel: 'Check Out', okClass: 'shop-out',
      body: `<div class="field">
          <label for="shopLoc">Where will this ${item.type === 'equipment' ? 'equipment' : 'tool'} be? <span class="req">(required)</span></label>
          <input id="shopLoc" type="text" maxlength="120" list="shopLocList" autocomplete="off" autocapitalize="sentences" placeholder="e.g. Oak St Bridge, Smith job">
          <datalist id="shopLocList">${locs.map(l => `<option value="${esc(l)}">`).join('')}</datalist>
          ${chips.length ? `<div class="shop-loc-chips" aria-label="Pick a location">${chips.map(l => `<button type="button" class="shop-loc-chip" data-loc="${esc(l)}">${esc(l)}</button>`).join('')}</div>` : ''}
        </div>
        <div class="field">
          <label for="shopNote">Note <span class="hint">${item.type === 'equipment' ? 'optional — operator, trailer, crew, etc.' : 'optional — truck, crew, etc.'}</span></label>
          <input id="shopNote" type="text" maxlength="300" autocomplete="off" autocapitalize="sentences" placeholder="${item.type === 'equipment' ? 'e.g. Operator: Mike' : "e.g. With Mike's crew"}">
        </div>`,
      afterOpen(m, ok) {
        const inp = m.querySelector('#shopLoc');
        m.querySelectorAll('.shop-loc-chip').forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.loc; inp.focus(); }));
        m.querySelector('#shopModalBody').onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); ok.click(); } };
        setTimeout(() => { if (window.matchMedia('(pointer: fine)').matches) inp.focus(); }, 50);
      },
      read(m, err) {
        const location = m.querySelector('#shopLoc').value.trim();
        if (!location) { err.textContent = 'Please say where this ' + (item.type === 'equipment' ? 'equipment' : 'tool') + ' will be.'; err.hidden = false; m.querySelector('#shopLoc').focus(); return false; }
        return { location, note: m.querySelector('#shopNote').value.trim() };
      }
    });
    if (!res) return null;
    try {
      const r = await api('POST', 'items/' + encodeURIComponent(item.id) + '/checkout', res);
      itemCache.set(r.item.id, r.item);
      toast('Checked out to ' + res.location);
      return r.item;
    } catch (ex) { alert(ex.message); return null; }
  }
  async function checkinTool(item) {
    const home = item.homeLocation || 'Shop';
    const res = await openShopModal({
      title: 'Check back in',
      okLabel: 'Check Back In', okClass: 'shop-in',
      body: `<p class="shop-modal-text">Return <b>${esc(item.name)}</b> to <b>${esc(home)}</b>?</p>
        ${item.checkoutLocation ? `<p class="shop-modal-sub">It is out at ${esc(item.checkoutLocation)}${item.checkedOutByName ? ', checked out by ' + esc(item.checkedOutByName) : ''}.</p>` : ''}
        <div class="field">
          <label for="shopBackLoc">Back to <span class="hint">change only if it goes somewhere else</span></label>
          <input id="shopBackLoc" type="text" maxlength="120" autocomplete="off" autocapitalize="sentences" value="${esc(home)}">
        </div>`,
      read(m) { return { location: m.querySelector('#shopBackLoc').value.trim() }; }
    });
    if (!res) return null;
    try {
      const r = await api('POST', 'items/' + encodeURIComponent(item.id) + '/checkin', res.location ? { location: res.location } : {});
      itemCache.set(r.item.id, r.item);
      toast('Checked back in to ' + (r.item.location || 'Shop'));
      return r.item;
    } catch (ex) { alert(ex.message); return null; }
  }
  function wireShopButtons(root, findItem, onDone) {
    root.querySelectorAll('[data-checkout]').forEach(b => b.addEventListener('click', async e => {
      e.preventDefault();
      const it = findItem(b.dataset.checkout); if (!it) return;
      const r = await checkoutTool(it); if (r) await onDone();
    }));
    root.querySelectorAll('[data-checkin]').forEach(b => b.addEventListener('click', async e => {
      e.preventDefault();
      const it = findItem(b.dataset.checkin); if (!it) return;
      const r = await checkinTool(it); if (r) await onDone();
    }));
  }

  async function renderShopTools(t) {
    t = t || TYPES.tool;
    const st = shopState[t.key];
    const one = t.key === 'equipment' ? 'Equipment' : 'Tool', many = t.key === 'equipment' ? 'equipment' : 'tools';
    setHeader('Shop ' + t.many, '#/');
    app.innerHTML = `
      <div id="shopTabs">${toolsTabsHTML('shop', [], t)}</div>
      <a class="btn btn-primary btn-wide ${t.key}" href="#/${t.path}/new?shop=1">${ICONS.plus}<span>Add Shop ${one}</span></a>
      <div class="shop-summary" id="shopSummary"></div>
      <div class="shop-filters" role="group" aria-label="Show">
        <button type="button" class="shop-filter" data-f="all">All</button>
        <button type="button" class="shop-filter" data-f="in">At Shop</button>
        <button type="button" class="shop-filter" data-f="out">Checked Out</button>
      </div>
      ${searchBoxHTML('shopSearch', 'Search shop ' + many, st.q)}
      <div class="count-row"><p class="result-count" id="shopCount">Loading...</p>
        <button type="button" class="btn btn-light btn-small" id="refreshBtn">${ICONS.refresh}<span>Refresh</span></button></div>
      <ul class="cards shop-cards" id="shopList"></ul>
      <div class="empty" id="shopEmpty" hidden></div>`;
    let tools = [], items = [];
    const list = app.querySelector('#shopList');
    function update() {
      const shop = items.filter(i => i.isShopTool);
      const nOut = shop.filter(i => i.checkedOut).length, nIn = shop.length - nOut;
      app.querySelector('#shopTabs').innerHTML = toolsTabsHTML('shop', tools, t);
      app.querySelector('#shopSummary').innerHTML = shop.length
        ? `<span class="shop-sum in"><b>${nIn}</b> at the shop</span><span class="shop-sum out"><b>${nOut}</b> checked out</span>` : '';
      app.querySelectorAll('.shop-filter').forEach(b => {
        const f = b.dataset.f, n = f === 'all' ? shop.length : f === 'in' ? nIn : nOut;
        b.classList.toggle('on', st.filter === f);
        b.setAttribute('aria-pressed', st.filter === f ? 'true' : 'false');
        b.innerHTML = `${f === 'all' ? 'All' : f === 'in' ? 'At Shop' : 'Checked Out'} <span class="shop-filter-n">${n}</span>`;
      });
      let found = shop.filter(i => matches(i, st.q));
      if (st.filter === 'in') found = found.filter(i => !i.checkedOut);
      if (st.filter === 'out') found = found.filter(i => i.checkedOut);
      // Checked-out tools first so what is out on a site is easy to spot, then by name.
      found = sortItems(found.slice()).sort((a, b) => (b.checkedOut ? 1 : 0) - (a.checkedOut ? 1 : 0));
      list.innerHTML = found.map(shopCardHTML).join('');
      const empty = app.querySelector('#shopEmpty');
      empty.hidden = found.length > 0;
      if (!shop.length) empty.innerHTML = `<div class="empty-icon ${t.key}">${ICONS.shop}</div><p>No shop ${many} yet.</p>
        <p>Tap <b>Add Shop ${one}</b> to add ${many} that live at the shop and go out to jobsites.</p>
        <p class="muted">Already have the ${t.key === 'equipment' ? 'machine' : 'tool'} in ${t.many}? Open it, tap <b>Edit</b>, and check <b>Keep in Shop section</b>.</p>`;
      else if (!found.length) empty.innerHTML = `<p>${st.q.trim() ? 'Nothing found. Try a different word.' : st.filter === 'out' ? 'No shop ' + many + ' are checked out right now.' : 'All shop ' + many + ' are checked out right now.'}</p>`;
      app.querySelector('#shopCount').textContent = !shop.length ? '' : found.length === shop.length ? `${shop.length} shop ${shop.length === 1 ? one.toLowerCase() : many}` : `Showing ${found.length} of ${shop.length}`;
      wireShopButtons(list, id => items.find(i => i.id === id), load);
    }
    async function load() {
      const r = await api('GET', 'items?type=' + t.key);
      tools = r.items; items = r.items;
      r.items.forEach(i => itemCache.set(i.id, i));
      update();
    }
    app.querySelectorAll('.shop-filter').forEach(b => b.addEventListener('click', () => { st.filter = b.dataset.f; update(); }));
    wireSearch(app, 'shopSearch', q => { st.q = q; update(); });
    app.querySelector('#refreshBtn').addEventListener('click', e => withBusy(e.currentTarget, async () => {
      try { await load(); toast('Up to date'); } catch (ex) { toast(ex.message); }
    }));
    pageRefresh = async () => { const m = document.getElementById('shopModal'); if (m && !m.hidden) return; await load(); };
    await load();
  }

  function shopDetailParts(item, checkouts) {
    if (!item.isShopTool) return { top: '', bottom: '' };
    const banner = item.checkedOut
      ? `<section class="shop-banner out">
          ${shopPillHTML(item, true)}
          <p class="shop-banner-where">${ICONS.pin}<span>At <b>${esc(item.checkoutLocation || item.location)}</b></span></p>
          <p class="shop-banner-meta">Checked out by <b>${esc(item.checkedOutByName || 'Someone')}</b> · ${esc(outSinceText(item.checkedOutAt))}</p>
          ${item.checkoutNote ? `<p class="shop-banner-meta">Note: “${esc(item.checkoutNote)}”</p>` : ''}
          <p class="shop-banner-meta">Home: ${esc(item.homeLocation || 'Shop')}</p>
        </section>`
      : `<section class="shop-banner in">
          ${shopPillHTML(item, true)}
          <p class="shop-banner-where">${ICONS.shop}<span>At <b>${esc(item.location || item.homeLocation || 'Shop')}</b></span></p>
          <p class="shop-banner-meta">Ready to check out to a jobsite.</p>
        </section>`;
    const hist = (checkouts || []).length
      ? `<ul class="shop-history">${checkouts.map(c => `<li class="shop-hist ${c.checkedInAt ? '' : 'open'}">
          <p class="shop-hist-where">${ICONS.pin}<b>${esc(c.checkoutLocation)}</b></p>
          <p class="shop-hist-line">Out: ${esc(fmtWhen(c.checkedOutAt))} · by ${esc(c.checkedOutByName || 'Someone')}</p>
          ${c.checkoutNote ? `<p class="shop-hist-line">Note: “${esc(c.checkoutNote)}”</p>` : ''}
          ${c.checkedInAt
            ? `<p class="shop-hist-line">Back: ${esc(fmtWhen(c.checkedInAt))}${c.checkedInByName ? ' · by ' + esc(c.checkedInByName) : ''} <span class="shop-hist-days">${esc(checkoutDurationLabel(c.checkedOutAt, c.checkedInAt))}</span></p>`
            : `<p class="shop-hist-line shop-hist-open">Still out · ${esc(outDaysBadgeText(c.checkedOutAt))}</p>`}
          ${c.checkinNote ? `<p class="shop-hist-line">Return note: “${esc(c.checkinNote)}”</p>` : ''}
        </li>`).join('')}</ul>`
      : `<p class="muted">No check-outs yet.</p>`;
    return {
      top: `<div class="shop-detail" id="shopDetail">
        <div class="shop-detail-head"><a href="#/${item.type === 'equipment' ? 'equipment' : 'tools'}/shop">${ICONS.shop}<span>Shop ${item.type === 'equipment' ? 'Equipment' : 'Tool'}</span></a></div>
        ${banner}
        ${shopActionBtnHTML(item, true)}
      </div>`,
      bottom: `<section class="shop-hist-sec"><h3 class="shop-hist-title">Check-out history</h3>${hist}</section>`
    };
  }


  // ---------- v2.9 Company Chat (Everyone group + 1-on-1 DMs + photo/video/voice) ----------
  let chatCleanup = null;
  function stopChatTimers() {
    if (chatCleanup) { try { chatCleanup(); } catch (e) { /* ignore */ } chatCleanup = null; }
  }
  function fmtChatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const nowD = new Date();
    const sameDay = d.getFullYear() === nowD.getFullYear() && d.getMonth() === nowD.getMonth() && d.getDate() === nowD.getDate();
    if (sameDay) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    const opts = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
    if (d.getFullYear() !== nowD.getFullYear()) opts.year = 'numeric';
    return d.toLocaleString(undefined, opts);
  }
  function fmtChatShortTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const nowD = new Date();
    const sameDay = d.getFullYear() === nowD.getFullYear() && d.getMonth() === nowD.getMonth() && d.getDate() === nowD.getDate();
    if (sameDay) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    const opts = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== nowD.getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString(undefined, opts);
  }
  function fmtDurSec(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function chatPreviewLine(msg, showSender) {
    if (!msg) return 'No messages yet';
    const mediaTag = msg.mediaType === 'image' ? '📷 Photo'
      : msg.mediaType === 'video' ? '🎥 Video'
      : msg.mediaType === 'audio' ? '🎤 Voice message'
      : '';
    const text = mediaTag && msg.body ? (mediaTag + ' · ' + msg.body) : (mediaTag || msg.body || '');
    const prefix = showSender && msg.senderName ? (msg.senderId === S.user.id ? 'You: ' : firstName(msg.senderName) + ': ') : (msg.senderId === S.user.id ? 'You: ' : '');
    return prefix + text;
  }
  function userInitials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }
  function openChatLightbox(src) {
    let lb = document.getElementById('chatLightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'chatLightbox';
      lb.className = 'chat-lightbox';
      lb.innerHTML = '<button type="button" class="chat-lb-close" aria-label="Close photo">&times;</button><img alt="Chat photo">';
      lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('chat-lb-close')) lb.hidden = true; });
      document.body.appendChild(lb);
    }
    lb.querySelector('img').src = src;
    lb.hidden = false;
  }

  async function uploadChatMedia(blob, kind, mimeOverride) {
    const ct = mimeOverride || blob.type || (kind === 'image' ? 'image/jpeg' : kind === 'video' ? 'video/mp4' : 'audio/mp4');
    let res;
    try {
      res = await fetch('api/chat/upload', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': ct, 'X-Media-Kind': kind },
        body: blob
      });
    } catch (e) {
      setOffline(true);
      throw new ApiError(NO_CONN, 0);
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* ignore */ }
    if (!res.ok) throw new ApiError((data && data.error) || `Upload failed (${res.status}).`, res.status, data);
    return data;
  }

  async function renderChatInbox() {
    setHeader('Company Chat', '#/');
    app.innerHTML = '<div class="chat-inbox"><p class="muted">Loading chats...</p></div>';
    const seq = renderSeq;

    async function loadInbox() {
      const r = await api('GET', 'chat/threads');
      if (seq !== renderSeq) return;
      setChatBadge(r.totalUnread || 0);
      const g = r.group;
      const gUnread = g.unread ? `<span class="chat-unread-pill">${g.unread > 99 ? '99+' : g.unread}</span>` : '';
      const dmsHtml = r.dms.length
        ? `<ul class="chat-dm-list">${r.dms.map(d => `<li>
            <a class="chat-row ${d.unread ? 'has-unread' : ''}" href="#/chat/${encodeURIComponent(d.threadKey)}">
              <span class="chat-avatar" aria-hidden="true">${esc(userInitials(d.name))}</span>
              <span class="chat-row-body">
                <span class="chat-row-top">
                  <span class="chat-row-name">${esc(d.name)}${d.role === 'admin' ? ' <span class="chat-role-tag">Admin</span>' : ''}</span>
                  <span class="chat-row-time">${d.lastMessage ? esc(fmtChatShortTime(d.lastMessage.createdAt)) : ''}</span>
                </span>
                <span class="chat-row-preview">${d.lastMessage ? esc(chatPreviewLine(d.lastMessage, false)) : '<span class="chat-row-empty">Tap to start a 1-on-1 chat</span>'}</span>
              </span>
              ${d.unread ? `<span class="chat-unread-pill">${d.unread > 99 ? '99+' : d.unread}</span>` : ''}
            </a>
          </li>`).join('')}</ul>`
        : `<div class="chat-empty-note"><p>No other crew accounts yet.</p>${isAdmin() ? '<p class="hint">Add people under <b>People</b> and they will show up here automatically.</p>' : ''}</div>`;

      app.innerHTML = `<div class="chat-inbox">
        <section class="chat-section">
          <h2 class="chat-sec-title">Company Group</h2>
          <a class="chat-row chat-group-card ${g.unread ? 'has-unread' : ''}" href="#/chat/${encodeURIComponent(g.threadKey)}">
            <span class="chat-avatar chat-avatar-group" aria-hidden="true">${ICONS.people}</span>
            <span class="chat-row-body">
              <span class="chat-row-top">
                <span class="chat-row-name">Everyone</span>
                <span class="chat-row-time">${g.lastMessage ? esc(fmtChatShortTime(g.lastMessage.createdAt)) : ''}</span>
              </span>
              <span class="chat-row-sub">${esc(g.subtitle)} · ${g.memberCount} ${g.memberCount === 1 ? 'person' : 'people'}</span>
              <span class="chat-row-preview">${esc(chatPreviewLine(g.lastMessage, true))}</span>
            </span>
            ${gUnread}
          </a>
        </section>
        <section class="chat-section">
          <h2 class="chat-sec-title">Direct Messages</h2>
          ${dmsHtml}
        </section>
      </div>`;
    }

    await loadInbox();
    const timer = setInterval(() => { if (!document.hidden && seq === renderSeq) loadInbox().catch(() => {}); }, 5000);
    chatCleanup = () => clearInterval(timer);
    pageRefresh = loadInbox;
  }

  function renderChatBubbleEl(msg, isGroup) {
    const mine = msg.senderId === S.user.id;
    const row = document.createElement('div');
    row.className = 'chat-msg ' + (mine ? 'mine' : 'theirs');
    row.dataset.msgId = String(msg.id);

    let mediaHtml = '';
    if (msg.mediaType === 'image' && msg.mediaUrl) {
      mediaHtml = `<button type="button" class="chat-img-btn" data-full="${esc(msg.mediaUrl)}" aria-label="View full photo"><img class="chat-img" src="${esc(msg.mediaUrl)}" alt="Photo" loading="lazy"></button>`;
    } else if (msg.mediaType === 'video' && msg.mediaUrl) {
      mediaHtml = `<video class="chat-video" controls playsinline preload="metadata" src="${esc(msg.mediaUrl)}"></video>`;
    } else if (msg.mediaType === 'audio' && msg.mediaUrl) {
      mediaHtml = `<div class="chat-audio-wrap"><audio class="chat-audio" controls preload="metadata" src="${esc(msg.mediaUrl)}"></audio>${msg.mediaDurationSec != null ? `<span class="chat-audio-dur">${esc(fmtDurSec(msg.mediaDurationSec))}</span>` : ''}</div>`;
    }

    row.innerHTML = `<div class="chat-bubble">
      ${isGroup && !mine ? `<div class="chat-sender">${esc(msg.senderName)}</div>` : ''}
      ${mediaHtml}
      ${msg.body ? `<div class="chat-text">${esc(msg.body)}</div>` : ''}
      <div class="chat-time">${esc(fmtChatTime(msg.createdAt))}</div>
    </div>`;

    const imgBtn = row.querySelector('.chat-img-btn');
    if (imgBtn) imgBtn.addEventListener('click', () => openChatLightbox(imgBtn.dataset.full));
    return row;
  }

  async function renderChatThread(threadKey) {
    setHeader('Chat', '#/chat');
    app.innerHTML = '<div class="chat-view"><p class="muted" style="padding:16px">Loading messages...</p></div>';
    const seq = renderSeq;

    const initial = await api('GET', 'chat/messages?thread=' + encodeURIComponent(threadKey) + '&markRead=1');
    if (seq !== renderSeq) return;
    setHeader(initial.thread.title, '#/chat');
    setChatBadge(initial.unread || 0);
    const isGroup = initial.thread.kind === 'group';

    app.innerHTML = `<div class="chat-view">
      <div class="chat-thread-bar">
        <span class="chat-thread-sub">${esc(initial.thread.subtitle)}</span>
      </div>
      <div class="chat-messages" id="chatMessages" role="log" aria-live="polite"></div>
      <div class="chat-attach-preview" id="chatPreview" hidden>
        <div class="chat-preview-inner" id="chatPreviewInner"></div>
        <button type="button" class="chat-preview-clear" id="chatPreviewClear" aria-label="Remove attachment">&times;</button>
      </div>
      <div class="chat-rec-bar" id="chatRecBar" hidden>
        <span class="chat-rec-dot" aria-hidden="true"></span>
        <span class="chat-rec-label">Recording <b id="chatRecTimer">0:00</b></span>
        <button type="button" class="btn btn-light chat-rec-cancel" id="chatRecCancel">Cancel</button>
        <button type="button" class="btn chat-send-btn chat-rec-stop" id="chatRecStop">Stop &amp; Send</button>
      </div>
      <form class="chat-composer" id="chatForm">
        <input type="file" id="chatPhotoInput" accept="image/*" hidden>
        <input type="file" id="chatVideoInput" accept="video/*" hidden>
        <div class="chat-media-btns">
          <button type="button" class="chat-tool-btn" id="chatPhotoBtn" aria-label="Send photo" title="Send photo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>
          </button>
          <button type="button" class="chat-tool-btn" id="chatVideoBtn" aria-label="Send video" title="Send video">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17 10.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3.5l5 4.5V6l-5 4.5z"/></svg>
          </button>
          <button type="button" class="chat-tool-btn" id="chatMicBtn" aria-label="Record voice message" title="Voice message">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 14a3.5 3.5 0 0 0 3.5-3.5V5.5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 14zm6-3.5a1 1 0 1 0-2 0 4 4 0 0 1-8 0 1 1 0 1 0-2 0 6 6 0 0 0 5 5.91V19H8.5a1 1 0 1 0 0 2h7a1 1 0 1 0 0-2H13v-2.59A6 6 0 0 0 18 10.5z"/></svg>
          </button>
        </div>
        <textarea id="chatInput" class="chat-input" rows="1" maxlength="4000" placeholder="Message..."></textarea>
        <button type="submit" class="btn chat-send-btn" id="chatSendBtn" aria-label="Send message">Send</button>
      </form>
    </div>`;

    const listEl = document.getElementById('chatMessages');
    const formEl = document.getElementById('chatForm');
    const inputEl = document.getElementById('chatInput');
    const sendBtn = document.getElementById('chatSendBtn');
    const photoInput = document.getElementById('chatPhotoInput');
    const videoInput = document.getElementById('chatVideoInput');
    const previewEl = document.getElementById('chatPreview');
    const previewInner = document.getElementById('chatPreviewInner');
    const previewClear = document.getElementById('chatPreviewClear');
    const recBar = document.getElementById('chatRecBar');
    const recTimerEl = document.getElementById('chatRecTimer');
    const recCancelBtn = document.getElementById('chatRecCancel');
    const recStopBtn = document.getElementById('chatRecStop');

    let lastId = 0;
    const seenIds = new Set();
    let pendingFile = null; // { file, kind, objUrl }
    let sending = false;
    let mediaRecorder = null;
    let recStream = null;
    let recChunks = [];
    let recStart = 0;
    let recInterval = null;
    let recCancelled = false;

    function isNearBottom() {
      return listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight < 120;
    }
    function scrollToBottom() {
      listEl.scrollTop = listEl.scrollHeight;
    }
    function ensureEmptyState() {
      const existing = listEl.querySelector('.chat-empty-msg');
      if (seenIds.size === 0) {
        if (!existing) {
          const p = document.createElement('p');
          p.className = 'chat-empty-msg muted';
          p.textContent = isGroup ? 'No messages yet. Say hello to the crew!' : `Start a 1-on-1 chat with ${initial.thread.title}.`;
          listEl.appendChild(p);
        }
      } else if (existing) {
        existing.remove();
      }
    }
    function appendMessages(msgs, forceScroll) {
      if (!msgs || !msgs.length) { ensureEmptyState(); return false; }
      const shouldScroll = forceScroll || isNearBottom();
      let added = false;
      for (const m of msgs) {
        if (seenIds.has(m.id)) continue;
        seenIds.add(m.id);
        if (m.id > lastId) lastId = m.id;
        listEl.appendChild(renderChatBubbleEl(m, isGroup));
        added = true;
      }
      ensureEmptyState();
      if (added && shouldScroll) scrollToBottom();
      return added;
    }

    appendMessages(initial.messages, true);
    if (lastId > 0) api('POST', 'chat/read', { threadKey, lastReadMessageId: lastId }).then(r => setChatBadge(r.unread)).catch(() => {});

    function clearPending() {
      if (pendingFile && pendingFile.objUrl) URL.revokeObjectURL(pendingFile.objUrl);
      pendingFile = null;
      previewInner.innerHTML = '';
      previewEl.hidden = true;
      photoInput.value = '';
      videoInput.value = '';
    }
    function setPending(file, kind) {
      if (!file) return;
      const limitMb = kind === 'video' ? 75 : 15;
      if (file.size > limitMb * 1024 * 1024) { toast(`That file is too big (max ${limitMb} MB).`); return; }
      clearPending();
      const objUrl = URL.createObjectURL(file);
      pendingFile = { file, kind, objUrl };
      if (kind === 'image') {
        previewInner.innerHTML = `<img class="chat-prev-thumb" src="${objUrl}" alt=""><span>Photo ready to send</span>`;
      } else {
        previewInner.innerHTML = `<span class="chat-prev-badge">🎥 Video</span><span>${esc(file.name || 'Video')} (${(file.size / (1024 * 1024)).toFixed(1)} MB)</span>`;
      }
      previewEl.hidden = false;
      inputEl.focus();
    }

    document.getElementById('chatPhotoBtn').addEventListener('click', () => photoInput.click());
    document.getElementById('chatVideoBtn').addEventListener('click', () => videoInput.click());
    photoInput.addEventListener('change', () => { if (photoInput.files && photoInput.files[0]) setPending(photoInput.files[0], 'image'); });
    videoInput.addEventListener('change', () => { if (videoInput.files && videoInput.files[0]) setPending(videoInput.files[0], 'video'); });
    previewClear.addEventListener('click', clearPending);

    // Auto-grow textarea & Enter to send on desktop
    inputEl.addEventListener('input', () => {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
    });
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && window.innerWidth >= 700) {
        e.preventDefault();
        formEl.requestSubmit();
      }
    });

    async function sendMessage(e) {
      e.preventDefault();
      if (sending) return;
      const text = inputEl.value.trim();
      if (!text && !pendingFile) return;
      sending = true;
      sendBtn.disabled = true;
      const origLabel = sendBtn.textContent;
      sendBtn.textContent = pendingFile ? 'Uploading...' : 'Sending...';
      try {
        let media = null;
        if (pendingFile) {
          media = await uploadChatMedia(pendingFile.file, pendingFile.kind);
        }
        const payload = {
          threadKey,
          body: text,
          ...(media ? { mediaType: media.mediaType, mediaPath: media.mediaPath, mediaMime: media.mediaMime } : {})
        };
        const r = await api('POST', 'chat/messages', payload);
        inputEl.value = '';
        inputEl.style.height = 'auto';
        clearPending();
        appendMessages([r.message], true);
        setChatBadge(r.unread);
      } catch (ex) {
        toast(ex.message || 'Could not send message.');
      } finally {
        sending = false;
        sendBtn.disabled = false;
        sendBtn.textContent = origLabel;
      }
    }
    formEl.addEventListener('submit', sendMessage);

    // Voice message recording
    function stopRecStream() {
      if (recInterval) { clearInterval(recInterval); recInterval = null; }
      if (recStream) { recStream.getTracks().forEach(t => t.stop()); recStream = null; }
      mediaRecorder = null;
      recBar.hidden = true;
      formEl.hidden = false;
    }
    function pickAudioMime() {
      if (!window.MediaRecorder || typeof MediaRecorder.isTypeSupported !== 'function') return '';
      const prefs = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg'];
      return prefs.find(t => MediaRecorder.isTypeSupported(t)) || '';
    }
    document.getElementById('chatMicBtn').addEventListener('click', async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
        toast('Voice recording is not supported on this browser.');
        return;
      }
      try {
        recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        toast('Microphone permission was denied. Allow mic access in browser settings to send voice messages.');
        return;
      }
      try {
        const mime = pickAudioMime();
        mediaRecorder = mime ? new MediaRecorder(recStream, { mimeType: mime }) : new MediaRecorder(recStream);
        recChunks = [];
        recCancelled = false;
        recStart = Date.now();
        recTimerEl.textContent = '0:00';
        formEl.hidden = true;
        recBar.hidden = false;
        recInterval = setInterval(() => {
          recTimerEl.textContent = fmtDurSec((Date.now() - recStart) / 1000);
        }, 250);

        mediaRecorder.ondataavailable = ev => { if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
        mediaRecorder.onstop = async () => {
          const durSec = Math.max(1, Math.round((Date.now() - recStart) / 1000));
          const actualMime = (mediaRecorder && mediaRecorder.mimeType) || mime || 'audio/mp4';
          const chunks = recChunks.slice();
          const cancelled = recCancelled;
          stopRecStream();
          if (cancelled || !chunks.length) return;
          const blob = new Blob(chunks, { type: actualMime });
          if (!blob.size) return;
          toast('Sending voice message...');
          try {
            const up = await uploadChatMedia(blob, 'audio', actualMime.split(';')[0]);
            const r = await api('POST', 'chat/messages', {
              threadKey,
              body: '',
              mediaType: 'audio',
              mediaPath: up.mediaPath,
              mediaMime: up.mediaMime,
              mediaDurationSec: durSec
            });
            appendMessages([r.message], true);
            setChatBadge(r.unread);
          } catch (ex) {
            toast(ex.message || 'Could not send voice message.');
          }
        };
        mediaRecorder.start();
      } catch (err) {
        stopRecStream();
        toast('Could not start voice recording on this device.');
      }
    });
    recCancelBtn.addEventListener('click', () => {
      recCancelled = true;
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      else stopRecStream();
    });
    recStopBtn.addEventListener('click', () => {
      recCancelled = false;
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    });

    // Live polling every 3.5 seconds — appends only new messages without disrupting typing or playback
    let polling = false;
    async function pollNew() {
      if (polling || document.hidden || seq !== renderSeq) return;
      polling = true;
      try {
        const r = await api('GET', 'chat/messages?thread=' + encodeURIComponent(threadKey) + '&afterId=' + lastId);
        if (seq !== renderSeq) return;
        if (r.messages && r.messages.length) {
          appendMessages(r.messages, false);
          const hasOthers = r.messages.some(m => m.senderId !== S.user.id);
          if (hasOthers) {
            const rd = await api('POST', 'chat/read', { threadKey, lastReadMessageId: lastId });
            setChatBadge(rd.unread);
          }
        }
      } catch (e) { /* ignore transient poll errors */ }
      finally { polling = false; }
    }
    const pollTimer = setInterval(pollNew, 3500);
    chatCleanup = () => {
      clearInterval(pollTimer);
      clearPending();
      recCancelled = true;
      if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (e) { /* ignore */ } }
      stopRecStream();
    };
    pageRefresh = pollNew;
  }

  // ---------- router ----------
  let renderSeq = 0, booted = false;

  // ---------- v2.10.0: Badges, Jobsites View, Material & Tool Requests, Equipment Issues & Alerts ----------
  function issueBadgeHTML(item, big) {
    if (!item || item.type !== 'equipment') return '';
    if (item.issueHealth === 'down') {
      return `<span class="issue-badge down ${big ? 'big' : ''}">${ICONS.alert}<span>Out of Service</span></span>`;
    }
    if (item.issueHealth === 'attention') {
      return `<span class="issue-badge attention ${big ? 'big' : ''}">${ICONS.flag}<span>Needs Attention</span></span>`;
    }
    return '';
  }

  function serviceBadgeHTML(item, big) {
    if (!item || item.type !== 'equipment' || !item.serviceStatus) return '';
    const st = item.serviceStatus;
    const lbl = st.state === 'overdue' ? 'Service Overdue' : 'Service Due Soon';
    return `<span class="svc-badge ${st.state} ${big ? 'big' : ''}">${ICONS.wrench}<span>${lbl}</span></span>`;
  }

  function issuesSectionHTML(data) {
    const open = (data && data.open) || [];
    const resolved = (data && data.resolved) || [];
    if (!open.length && !resolved.length) return '';
    const renderCard = (iss, isOpen) => `
      <div class="issue-card ${iss.severity} ${isOpen ? 'open' : 'resolved'}">
        <div class="issue-card-top">
          <span class="issue-sev-pill ${iss.severity}">${iss.severity === 'down' ? 'Out of Service' : 'Needs Attention'}</span>
          <span class="issue-meta">${esc(iss.reportedByName)} · ${esc(fmtWhen(iss.createdAt))}</span>
        </div>
        <p class="issue-desc">${esc(iss.description)}</p>
        ${iss.photoUrl ? `<img class="issue-thumb" src="${esc(iss.photoUrl)}" data-issue-photo="${esc(iss.photoUrl)}" alt="Issue photo">` : ''}
        ${isOpen
          ? `<div class="issue-card-actions"><button type="button" class="btn btn-light issue-resolve-btn" data-resolve-issue="${iss.id}">${ICONS.check}<span>Mark Resolved</span></button></div>`
          : `<div class="issue-resolved-meta">Resolved by <b>${esc(iss.resolvedByName || 'Someone')}</b> · ${esc(fmtWhen(iss.resolvedAt))}${iss.resolutionNote ? ` — “${esc(iss.resolutionNote)}”` : ''}</div>`}
      </div>`;
    return `
      <section class="issues-section">
        ${open.length ? `<h3>Open Equipment Issues (${open.length})</h3><div class="issues-list">${open.map(i => renderCard(i, true)).join('')}</div>` : ''}
        ${resolved.length ? `<details class="history issues-resolved-hist"><summary>Resolved Issues (${resolved.length})</summary><div class="issues-list">${resolved.map(i => renderCard(i, false)).join('')}</div></details>` : ''}
      </section>`;
  }

  async function openReportIssueModal(item, onDone) {
    let photoDataUrl = '';
    const res = await openShopModal({
      title: 'Report Equipment Issue',
      okLabel: 'Flag Equipment',
      okClass: 'btn-danger',
      body: `
        <p class="shop-modal-text">Flagging <b>${esc(item.name)}</b></p>
        <div class="field">
          <span class="label">Status</span>
          <div class="seg issue-sev-seg" role="radiogroup">
            <label><input type="radio" name="issueSev" value="attention" checked><span class="sev-opt-att">Needs Attention</span></label>
            <label><input type="radio" name="issueSev" value="down"><span class="sev-opt-down">Out of Service</span></label>
          </div>
        </div>
        <div class="field">
          <label for="issueDesc">What's wrong?</label>
          <textarea id="issueDesc" rows="3" maxlength="1000" placeholder="e.g. Hydraulic hose leak, flat front tire, won't start…"></textarea>
        </div>
        <div class="field">
          <span class="label">Photo <span class="hint">(optional)</span></span>
          <input id="issuePhotoIn" type="file" accept="image/*" capture="environment" class="sr-only">
          <div class="issue-photo-pick-row">
            <label for="issuePhotoIn" class="btn btn-light issue-photo-btn">${ICONS.camera}<span>Add Photo</span></label>
            <button type="button" class="btn btn-light issue-photo-clear" id="issuePhotoClear" hidden>Remove</button>
          </div>
          <div id="issuePhotoPrev" class="issue-photo-prev" hidden></div>
        </div>`,
      wire(m) {
        const inp = m.querySelector('#issuePhotoIn');
        const prev = m.querySelector('#issuePhotoPrev');
        const clr = m.querySelector('#issuePhotoClear');
        inp.addEventListener('change', async () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          try {
            const p = await processPhoto(f);
            photoDataUrl = p.photo;
            prev.innerHTML = `<img src="${esc(p.thumb)}" alt="Preview">`;
            prev.hidden = false;
            clr.hidden = false;
          } catch (ex) { toast(ex.message || 'Could not read photo'); }
        });
        clr.addEventListener('click', () => {
          photoDataUrl = ''; inp.value = ''; prev.innerHTML = ''; prev.hidden = true; clr.hidden = true;
        });
      },
      read(m, err) {
        const sev = m.querySelector('input[name="issueSev"]:checked').value;
        const desc = m.querySelector('#issueDesc').value.trim();
        if (!desc) { err.textContent = 'Please describe the issue.'; err.hidden = false; m.querySelector('#issueDesc').focus(); return false; }
        return { severity: sev, description: desc, photoDataUrl };
      }
    });
    if (!res) return;
    try {
      const r = await api('POST', `items/${encodeURIComponent(item.id)}/issues`, res);
      if (r.item) itemCache.set(r.item.id, r.item);
      refreshUnread();
      toast(res.severity === 'down' ? 'Flagged Out of Service' : 'Flagged Needs Attention');
      if (onDone) await onDone();
    } catch (ex) { alert(ex.message); }
  }

  async function openResolveIssueModal(issue, onDone) {
    const res = await openShopModal({
      title: 'Resolve Issue',
      okLabel: 'Mark Resolved',
      okClass: 'shop-in',
      body: `
        <p class="shop-modal-text">Resolve: <b>${esc(issue.description)}</b></p>
        <div class="field">
          <label for="resNote">Resolution note <span class="hint">(optional)</span></label>
          <input id="resNote" type="text" maxlength="500" placeholder="e.g. Replaced hydraulic hose, tested OK">
        </div>`,
      read(m) { return { resolutionNote: m.querySelector('#resNote').value.trim() }; }
    });
    if (!res) return;
    try {
      const r = await api('POST', `issues/${encodeURIComponent(issue.id)}/resolve`, res);
      if (r.item) itemCache.set(r.item.id, r.item);
      refreshUnread();
      toast('Issue marked resolved');
      if (onDone) await onDone();
    } catch (ex) { alert(ex.message); }
  }

  // ---------- Feature 1: Jobsites View ----------
  async function renderJobsites() {
    setHeader('Jobsites', '#/');
    app.innerHTML = `
      <section class="home-search">
        ${searchBoxHTML('siteSearch', 'Filter jobsites…', '')}
      </section>
      <p class="result-count" id="sitesSummary">Loading jobsites…</p>
      <ul class="site-cards" id="siteList"></ul>`;

    let sites = [];
    let totalItems = 0;
    const listEl = app.querySelector('#siteList');
    const sumEl = app.querySelector('#sitesSummary');

    function paint(q) {
      const ql = String(q || '').trim().toLowerCase();
      const shown = ql ? sites.filter(s => s.name.toLowerCase().includes(ql)) : sites;
      sumEl.textContent = shown.length
        ? `${shown.length} active ${shown.length === 1 ? 'site' : 'sites'} · ${totalItems} items tracked`
        : (sites.length ? 'No jobsites match your search.' : 'No jobsites yet. Add locations to items or check out tools to a site.');
      if (!shown.length) {
        listEl.innerHTML = `<li class="empty"><p class="muted">${sites.length ? 'Try another search word.' : 'Items with a Location or Checked-Out site will appear here automatically.'}</p></li>`;
        return;
      }
      listEl.innerHTML = shown.map(s => {
        const pills = [];
        if (s.equipmentCount) pills.push(`<span class="site-pill eq">${s.equipmentCount} Equipment</span>`);
        if (s.shopToolCount) pills.push(`<span class="site-pill st">${s.shopToolCount} Shop ${s.shopToolCount === 1 ? 'Tool' : 'Tools'}</span>`);
        if (s.toolCount) pills.push(`<span class="site-pill tl">${s.toolCount} ${s.toolCount === 1 ? 'Tool' : 'Tools'}</span>`);
        if (s.materialCount) pills.push(`<span class="site-pill mt">${s.materialCount} ${s.materialCount === 1 ? 'Material' : 'Materials'}</span>`);
        const warns = [];
        if (s.downCount) warns.push(`<span class="site-warn down">${s.downCount} Out of Service</span>`);
        if (s.attentionCount) warns.push(`<span class="site-warn att">${s.attentionCount} Needs Attention</span>`);
        if (s.overdueCount) warns.push(`<span class="site-warn over">${s.overdueCount} Overdue</span>`);
        if (s.serviceDueCount) warns.push(`<span class="site-warn svc">${s.serviceDueCount} Service Due</span>`);
        return `<li><a class="site-card ${s.isShop ? 'is-shop' : ''} ${s.downCount || s.overdueCount ? 'has-alert' : ''}" href="#/jobsites/${encodeURIComponent(s.key)}">
          <div class="site-card-head">
            <span class="site-card-name">${ICONS.pin}<span>${esc(s.name)}</span>${s.isShop ? '<span class="site-shop-tag">Shop</span>' : ''}</span>
            <span class="site-card-total">${s.totalCount} ›</span>
          </div>
          <div class="site-pills">${pills.join('')}</div>
          ${warns.length ? `<div class="site-warns">${warns.join('')}</div>` : ''}
        </a></li>`;
      }).join('');
    }

    async function load() {
      const r = await api('GET', 'jobsites');
      sites = r.sites || [];
      totalItems = r.totalItems || 0;
      paint(app.querySelector('#siteSearch').value);
    }

    wireSearch(app, 'siteSearch', paint);
    pageRefresh = load;
    await load();
  }

  async function renderJobsiteDetail(siteKey) {
    setHeader('Jobsite', '#/jobsites');
    app.innerHTML = '<p class="muted center mt">Loading site inventory…</p>';
    let data;
    try {
      data = await api('GET', 'jobsites/' + encodeURIComponent(siteKey));
    } catch (ex) {
      if (ex.status === 404) {
        app.innerHTML = '<div class="empty"><p>No items are currently at this jobsite.</p><a class="btn btn-light" href="#/jobsites">Back to Jobsites</a></div>';
        return;
      }
      throw ex;
    }
    const { site, equipment, shopTools, tools, materials } = data;
    const allItems = [...equipment, ...shopTools, ...tools, ...materials];
    allItems.forEach(i => itemCache.set(i.id, i));
    setHeader(site.name, '#/jobsites');

    function siteItemCardHTML(item) {
      const t = TYPES[item.type] || TYPES.material;
      const thumb = item.thumbUrl
        ? `<img class="thumb" src="${esc(item.thumbUrl)}" alt="" loading="lazy">`
        : item.type === 'material'
          ? `<div class="thumb thumb-empty material cat-thumb" aria-hidden="true">${esc(item.categoryIcon || '📦')}</div>`
          : `<div class="thumb thumb-empty ${t.key}" aria-hidden="true">${ICONS[t.key]}</div>`;
      const showCheckin = item.isShopTool && item.checkedOut;
      return `<li class="site-item-card ${item.isOverdue ? 'is-overdue' : ''} ${item.issueHealth === 'down' ? 'is-down' : ''}">
        <a class="site-item-main" href="#/${t.path}/${encodeURIComponent(item.id)}">
          ${thumb}
          <div class="card-body">
            <span class="card-name">${esc(item.name)}</span>
            ${item.type === 'equipment' ? `${issueBadgeHTML(item)}${serviceBadgeHTML(item)}${statusBadge(item.repairStatus)}` : ''}
            ${item.isShopTool ? shopPillHTML(item) : ''}
            ${item.checkedOut && item.checkedOutByName ? `<span class="shop-meta">${ICONS.person}${esc(item.checkedOutByName)} · ${esc(outSinceText(item.checkedOutAt))}</span>` : ''}
            ${item.type === 'material' ? `<span class="card-qty">Qty: <b>${esc(qtyText(item))}</b></span>` : (item.type === 'tool' && !item.isShopTool ? `<span class="card-qty">Qty: <b>${esc(fmtQty(item.quantity))}</b></span>` : '')}
            ${item.type === 'equipment' && item.meterValue != null ? `<span class="card-qty">${ICONS.gauge}<b>${esc(fmtMeter(item.meterValue, item.meterUnit))}</b></span>` : ''}
          </div>
        </a>
        ${showCheckin ? `<div class="site-item-actions"><button type="button" class="btn shop-btn shop-in" data-checkin="${esc(item.id)}">Check Back In</button></div>` : ''}
      </li>`;
    }

    const sec = (title, arr) => arr.length ? `
      <section class="site-group">
        <h3 class="site-group-title">${title} <span class="site-group-n">${arr.length}</span></h3>
        <ul class="site-items-list">${arr.map(siteItemCardHTML).join('')}</ul>
      </section>` : '';

    app.innerHTML = `
      <div class="site-hero">
        <div class="site-hero-top">
          <h2>${ICONS.pin} ${esc(site.name)}</h2>
          ${site.isShop ? '<span class="site-shop-tag">Shop</span>' : ''}
        </div>
        <p class="muted">${site.totalCount} ${site.totalCount === 1 ? 'item' : 'items'} currently here</p>
      </div>
      ${sec('Equipment &amp; Shop Equipment', equipment)}
      ${sec('Shop Tools', shopTools)}
      ${sec('Other Tools', tools)}
      ${sec('Materials', materials)}`;

    wireShopButtons(app, id => allItems.find(x => x.id === id), () => renderJobsiteDetail(siteKey));
    pageRefresh = () => renderJobsiteDetail(siteKey);
  }

  // ---------- Feature 2: Material & Tool Requests ----------
  async function openNewRequestModal(prefill) {
    prefill = prefill || {};
    const locs = await knownLocations();
    const buy = !!prefill.newToolPurchase;
    const res = await openShopModal({
      title: buy ? 'Request New Tool Purchase' : 'New Material / Tool Request',
      okLabel: 'Submit Request',
      okClass: 'shop-out',
      body: `
        <div class="field">
          <label for="mrName">${buy ? 'Tool name' : 'Item needed'}</label>
          <input id="mrName" type="text" maxlength="140" placeholder="${buy ? 'e.g. Milwaukee M18 Hammer Drill' : 'e.g. 2x4x8 Studs, 14&quot; Diamond Blade…'}" value="${esc(prefill.itemName || '')}">
        </div>
        <div class="mr-form-row">
          <div class="field">
            <label for="mrQty">Quantity</label>
            <input id="mrQty" type="number" inputmode="decimal" min="0.01" step="any" value="${esc(prefill.quantity || 1)}">
          </div>
          ${buy ? '' : `<div class="field">
            <label for="mrUnit">Unit</label>
            <input id="mrUnit" type="text" maxlength="30" placeholder="each, boxes, ft…" value="${esc(prefill.unit || 'each')}">
          </div>`}
        </div>
        ${buy ? `<p class="hint ntp-hint">For a tool the company does not own yet. It will be tagged <b>New Tool Purchase</b> in Requests.</p>` : `<div class="field">
          <label for="mrType">Category</label>
          <select id="mrType">
            <option value="material" ${(prefill.categoryType || 'material') === 'material' ? 'selected' : ''}>Material</option>
            <option value="tool" ${prefill.categoryType === 'tool' ? 'selected' : ''}>Tool</option>
            <option value="equipment" ${prefill.categoryType === 'equipment' ? 'selected' : ''}>Equipment</option>
            <option value="other" ${prefill.categoryType === 'other' ? 'selected' : ''}>Other</option>
          </select>
        </div>`}
        <div class="field">
          <label for="mrSite">${buy ? 'Jobsite / Needed for' : 'Jobsite / Where needed'}</label>
          <input id="mrSite" type="text" maxlength="120" placeholder="e.g. Oak St Bridge" value="${esc(prefill.jobsite || '')}">
          ${locs.length ? `<div class="shop-loc-chips">${locs.slice(0, 6).map(l => `<button type="button" class="shop-loc-chip" data-pick-loc="${esc(l)}">${esc(l)}</button>`).join('')}</div>` : ''}
        </div>
        <div class="field">
          <span class="label">Urgency</span>
          <div class="seg" role="radiogroup">
            <label><input type="radio" name="mrUrg" value="normal" checked><span>Normal</span></label>
            <label><input type="radio" name="mrUrg" value="urgent"><span class="mr-urg-opt">Urgent</span></label>
          </div>
        </div>
        <div class="field">
          <label for="mrNotes">${buy ? 'Details / Why needed' : 'Notes'} <span class="hint">(optional)</span></label>
          <input id="mrNotes" type="text" maxlength="500" placeholder="${buy ? 'Brand, model, store link, or reason…' : 'Brand, spec, needed by tomorrow AM…'}">
        </div>`,
      wire(m) {
        const siteIn = m.querySelector('#mrSite');
        m.querySelectorAll('[data-pick-loc]').forEach(ch => ch.addEventListener('click', () => { siteIn.value = ch.dataset.pickLoc; }));
      },
      read(m, err) {
        const itemName = m.querySelector('#mrName').value.trim();
        if (!itemName) { err.textContent = buy ? 'Please enter the tool name.' : 'Please enter the item needed.'; err.hidden = false; m.querySelector('#mrName').focus(); return false; }
        const quantity = parseFloat(m.querySelector('#mrQty').value);
        if (!isFinite(quantity) || quantity <= 0) { err.textContent = 'Quantity must be greater than 0.'; err.hidden = false; m.querySelector('#mrQty').focus(); return false; }
        return {
          itemId: buy ? null : (prefill.itemId || null),
          itemName,
          quantity,
          unit: buy ? 'each' : (m.querySelector('#mrUnit').value.trim() || 'each'),
          categoryType: buy ? 'tool' : m.querySelector('#mrType').value,
          jobsite: m.querySelector('#mrSite').value.trim(),
          urgency: m.querySelector('input[name="mrUrg"]:checked').value,
          notes: m.querySelector('#mrNotes').value.trim()
        };
      }
    });
    if (!res) return null;
    try {
      const r = await api('POST', 'material-requests', res);
      S.requestCounts = r.counts;
      refreshUnread();
      toast(buy ? 'New tool purchase request submitted' : 'Request submitted');
      return r.request;
    } catch (ex) { alert(ex.message); return null; }
  }

  async function renderMaterialRequests() {
    setHeader('Requests', '#/');
    let activeTab = 'open';
    let requests = [];
    let counts = { open: 0, requested: 0, ordered: 0, delivered: 0, canceled: 0, urgentOpen: 0 };

    app.innerHTML = `
      <div class="mr-top-bar">
        <button type="button" class="btn btn-primary material btn-wide" id="newMrBtn">${ICONS.plus}<span>New Request</span></button>
      </div>
      <div class="mr-tabs" id="mrTabs"></div>
      <ul class="mr-list" id="mrList"></ul>`;

    const tabsEl = app.querySelector('#mrTabs');
    const listEl = app.querySelector('#mrList');

    const statusLabel = { requested: 'Requested', ordered: 'Ordered', delivered: 'Delivered', canceled: 'Canceled' };

    function paint() {
      const tabs = [
        { k: 'open', l: 'Open', n: counts.open },
        { k: 'requested', l: 'Requested', n: counts.requested },
        { k: 'ordered', l: 'Ordered', n: counts.ordered },
        { k: 'delivered', l: 'Delivered', n: counts.delivered },
        { k: 'all', l: 'All', n: counts.requested + counts.ordered + counts.delivered + counts.canceled }
      ];
      tabsEl.innerHTML = tabs.map(tb =>
        `<button type="button" class="shop-filter ${activeTab === tb.k ? 'on' : ''}" data-mr-tab="${tb.k}">${tb.l} <span class="shop-filter-n">${tb.n}</span></button>`
      ).join('');
      tabsEl.querySelectorAll('[data-mr-tab]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.mrTab; paint(); }));

      const shown = requests.filter(r => {
        if (activeTab === 'all') return true;
        if (activeTab === 'open') return r.status === 'requested' || r.status === 'ordered';
        return r.status === activeTab;
      });
      if (!shown.length) {
        listEl.innerHTML = `<li class="empty"><p class="muted">No ${activeTab === 'all' ? '' : activeTab + ' '}requests right now.</p></li>`;
        return;
      }
      listEl.innerHTML = shown.map(r => {
        const qtyStr = `${fmtQty(r.quantity)}${r.unit && r.unit !== 'each' ? ' ' + r.unit : ''}`;
        let actions = '';
        if (r.status === 'requested') {
          actions = `
            <button type="button" class="btn mr-act-btn ordered" data-mr-set="${r.id}:ordered">Mark Ordered</button>
            <button type="button" class="btn mr-act-btn delivered" data-mr-set="${r.id}:delivered">Mark Delivered</button>
            <button type="button" class="btn btn-light mr-act-btn cancel" data-mr-set="${r.id}:canceled">Cancel</button>`;
        } else if (r.status === 'ordered') {
          actions = `
            <button type="button" class="btn mr-act-btn delivered" data-mr-set="${r.id}:delivered">Mark Delivered</button>
            <button type="button" class="btn btn-light mr-act-btn" data-mr-set="${r.id}:requested">Back to Requested</button>
            <button type="button" class="btn btn-light mr-act-btn cancel" data-mr-set="${r.id}:canceled">Cancel</button>`;
        } else {
          actions = `<button type="button" class="btn btn-light mr-act-btn" data-mr-set="${r.id}:requested">Reopen</button>`;
        }
        return `<li class="mr-card status-${r.status} ${r.urgency === 'urgent' && (r.status === 'requested' || r.status === 'ordered') ? 'is-urgent' : ''}">
          <div class="mr-card-head">
            <span class="mr-item-name">${esc(r.itemName)}</span>
            <span class="mr-badges">
              ${isNewToolPurchase(r) ? '<span class="mr-ntp-pill">New Tool Purchase</span>' : ''}
              ${r.urgency === 'urgent' ? '<span class="mr-urg-pill">URGENT</span>' : ''}
              <span class="mr-status-pill ${r.status}">${statusLabel[r.status] || r.status}</span>
            </span>
          </div>
          <div class="mr-meta-row">
            <span class="mr-qty">Qty: <b>${esc(qtyStr)}</b></span>
            ${r.jobsite ? `<span class="mr-site">${ICONS.pin}${esc(r.jobsite)}</span>` : ''}
          </div>
          ${r.notes ? `<p class="mr-notes">“${esc(r.notes)}”</p>` : ''}
          <div class="mr-by">Requested by <b>${esc(r.requestedByName)}</b> · ${esc(fmtWhen(r.createdAt))}${r.updatedByName && r.updatedAt !== r.createdAt ? ` · Updated by <b>${esc(r.updatedByName)}</b>` : ''}</div>
          <div class="mr-actions">${actions}</div>
        </li>`;
      }).join('');
    }

    async function load() {
      const r = await api('GET', 'material-requests?status=all');
      requests = r.requests || [];
      counts = r.counts || counts;
      S.requestCounts = counts;
      paint();
    }

    app.querySelector('#newMrBtn').addEventListener('click', async () => {
      const created = await openNewRequestModal({});
      if (created) await load();
    });

    listEl.addEventListener('click', async e => {
      const btn = e.target.closest('[data-mr-set]');
      if (!btn) return;
      const [id, status] = btn.dataset.mrSet.split(':');
      withBusy(btn, async () => {
        try {
          await api('PATCH', `material-requests/${encodeURIComponent(id)}/status`, { status });
          toast('Marked ' + (statusLabel[status] || status));
          refreshUnread();
          await load();
        } catch (ex) { toast(ex.message); }
      });
    });

    pageRefresh = load;
    await load();
  }

  // ---------- v2.10.3: Request New Tool Purchase (Tools department) ----------
  const MR_STATUS_LABEL = { requested: 'Requested', ordered: 'Ordered', delivered: 'Delivered', canceled: 'Canceled' };
  function mrActionsHTML(r) {
    if (r.status === 'requested') return `
            <button type="button" class="btn mr-act-btn ordered" data-mr-set="${r.id}:ordered">Mark Ordered</button>
            <button type="button" class="btn mr-act-btn delivered" data-mr-set="${r.id}:delivered">Mark Delivered</button>
            <button type="button" class="btn btn-light mr-act-btn cancel" data-mr-set="${r.id}:canceled">Cancel</button>`;
    if (r.status === 'ordered') return `
            <button type="button" class="btn mr-act-btn delivered" data-mr-set="${r.id}:delivered">Mark Delivered</button>
            <button type="button" class="btn btn-light mr-act-btn" data-mr-set="${r.id}:requested">Back to Requested</button>
            <button type="button" class="btn btn-light mr-act-btn cancel" data-mr-set="${r.id}:canceled">Cancel</button>`;
    return `<button type="button" class="btn btn-light mr-act-btn" data-mr-set="${r.id}:requested">Reopen</button>`;
  }
  function newToolCardHTML(r) {
    const open = r.status === 'requested' || r.status === 'ordered';
    return `<li class="mr-card ntp-card status-${r.status} ${r.urgency === 'urgent' && open ? 'is-urgent' : ''}">
          <div class="mr-card-head">
            <span class="mr-item-name">${esc(r.itemName)}</span>
            <span class="mr-badges">
              <span class="mr-ntp-pill">New Tool Purchase</span>
              ${r.urgency === 'urgent' ? '<span class="mr-urg-pill">URGENT</span>' : ''}
              <span class="mr-status-pill ${r.status}">${MR_STATUS_LABEL[r.status] || r.status}</span>
            </span>
          </div>
          <div class="mr-meta-row">
            <span class="mr-qty">Qty: <b>${esc(fmtQty(r.quantity))}</b></span>
            ${r.jobsite ? `<span class="mr-site">${ICONS.pin}${esc(r.jobsite)}</span>` : ''}
          </div>
          ${r.notes ? `<p class="mr-notes">“${esc(r.notes)}”</p>` : ''}
          <div class="mr-by">Requested by <b>${esc(r.requestedByName)}</b> · ${esc(fmtWhen(r.createdAt))}${r.updatedByName && r.updatedAt !== r.createdAt ? ` · Updated by <b>${esc(r.updatedByName)}</b>` : ''}</div>
          <div class="mr-actions">${mrActionsHTML(r)}</div>
        </li>`;
  }

  async function renderNewToolRequests() {
    setHeader('Request New Tool', '#/tools');
    let activeTab = 'open';
    let requests = [];
    app.innerHTML = `
      <div id="ntpTabs">${toolsTabsHTML('request', [], TYPES.tool)}</div>
      <section class="panel ntp-intro">
        <h2>${ICONS.cart} Request a New Tool Purchase</h2>
        <p class="hint">Need a tool the company doesn't have yet? Ask for it to be bought here. Tools the company already owns are checked out instead.</p>
        <button type="button" class="btn btn-primary tool btn-wide" id="ntpNewBtn">${ICONS.plus}<span>Request New Tool Purchase</span></button>
      </section>
      <h3 class="ntp-list-title">New Tool Purchase Requests</h3>
      <div class="mr-tabs" id="ntpFilters"></div>
      <ul class="mr-list" id="ntpList"></ul>
      <p class="hint ntp-foot">These also show up in <a href="#/material-requests">Requests</a>, tagged <b>New Tool Purchase</b>.</p>`;
    const tabsEl = app.querySelector('#ntpTabs');
    const filtersEl = app.querySelector('#ntpFilters');
    const listEl = app.querySelector('#ntpList');

    function paint() {
      const n = st => requests.filter(r => r.status === st).length;
      const openN = requests.filter(r => r.status === 'requested' || r.status === 'ordered').length;
      newToolOpen = openN;
      tabsEl.innerHTML = toolsTabsHTML('request', [], TYPES.tool);
      const tabs = [
        { k: 'open', l: 'Open', n: openN },
        { k: 'requested', l: 'Requested', n: n('requested') },
        { k: 'ordered', l: 'Ordered', n: n('ordered') },
        { k: 'delivered', l: 'Delivered', n: n('delivered') },
        { k: 'all', l: 'All', n: requests.length }
      ];
      filtersEl.innerHTML = tabs.map(tb =>
        `<button type="button" class="shop-filter ${activeTab === tb.k ? 'on' : ''}" data-ntp-tab="${tb.k}">${tb.l} <span class="shop-filter-n">${tb.n}</span></button>`
      ).join('');
      filtersEl.querySelectorAll('[data-ntp-tab]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.ntpTab; paint(); }));
      const shown = requests.filter(r => activeTab === 'all' ? true : activeTab === 'open' ? (r.status === 'requested' || r.status === 'ordered') : r.status === activeTab);
      listEl.innerHTML = shown.length ? shown.map(newToolCardHTML).join('')
        : `<li class="empty"><p class="muted">No ${activeTab === 'all' ? '' : activeTab + ' '}new tool purchase requests right now.</p></li>`;
    }

    async function load() {
      const [r, tools] = await Promise.all([
        api('GET', 'material-requests?status=all'),
        api('GET', 'items?type=tool').catch(() => ({ items: [] }))
      ]);
      requests = (r.requests || []).filter(isNewToolPurchase);
      S.requestCounts = r.counts || S.requestCounts;
      paint();
      tabsEl.innerHTML = toolsTabsHTML('request', tools.items || [], TYPES.tool);
    }

    app.querySelector('#ntpNewBtn').addEventListener('click', async () => {
      const created = await openNewRequestModal({ newToolPurchase: true });
      if (created) { activeTab = 'open'; await load(); }
    });

    listEl.addEventListener('click', async e => {
      const btn = e.target.closest('[data-mr-set]');
      if (!btn) return;
      const [id, status] = btn.dataset.mrSet.split(':');
      withBusy(btn, async () => {
        try {
          await api('PATCH', `material-requests/${encodeURIComponent(id)}/status`, { status });
          toast('Marked ' + (MR_STATUS_LABEL[status] || status));
          refreshUnread();
          await load();
        } catch (ex) { toast(ex.message); }
      });
    });

    pageRefresh = load;
    await load();
  }

  // ---------- Feature 4: Unified Active Alerts Area (in Bell / Notifications) ----------
  async function renderAlertsArea(el) {
    if (!el) return;
    let data;
    try { data = await api('GET', 'alerts'); } catch (e) { return; }
    S.alertCount = data.totalCount || 0;
    setBadge(S.unread, S.alertCount);

    if (!data.totalCount) {
      el.innerHTML = `<section class="panel alerts-panel all-clear">
        <h2>${ICONS.check} Active Alerts</h2>
        <p class="muted">All clear — no overdue check-outs, open equipment issues, service alerts, or pending requests.</p>
      </section>`;
      return;
    }

    const blocks = [];

    if (data.equipmentIssues.length) {
      blocks.push(`<div class="alert-group">
        <h3 class="alert-group-title down">${ICONS.alert} Equipment Issues (${data.equipmentIssues.length})</h3>
        <div class="alert-items">${data.equipmentIssues.map(i => `
          <a class="alert-row ${i.severity}" href="${esc(i.href)}">
            <div class="alert-row-main">
              <div class="alert-row-top">
                <span class="alert-item-name">${esc(i.itemName)}</span>
                <span class="issue-sev-pill ${i.severity}">${i.severity === 'down' ? 'Out of Service' : 'Needs Attention'}</span>
              </div>
              <div class="alert-row-sub">${esc(i.description)}</div>
              <div class="alert-row-meta">Reported by ${esc(i.reportedByName)} · ${esc(fmtWhen(i.createdAt))}</div>
            </div>
            <span class="alert-go">›</span>
          </a>`).join('')}</div>
      </div>`);
    }

    if (data.overdueCheckouts.length) {
      blocks.push(`<div class="alert-group">
        <h3 class="alert-group-title overdue">${ICONS.pin} Overdue Check-Outs (${data.overdueCheckouts.length})</h3>
        <div class="alert-items">${data.overdueCheckouts.map(o => `
          <a class="alert-row overdue" href="${esc(o.href)}">
            <div class="alert-row-main">
              <div class="alert-row-top">
                <span class="alert-item-name">${esc(o.itemName)}</span>
                <span class="shop-days-badge is-overdue">Out ${o.daysOut} ${o.daysOut === 1 ? 'day' : 'days'}</span>
              </div>
              <div class="alert-row-sub">At <b>${esc(o.location || 'Site')}</b> · Checked out by ${esc(o.checkedOutByName || 'Someone')}</div>
              <div class="alert-row-meta">Over ${o.threshold}-day limit</div>
            </div>
            <span class="alert-go">›</span>
          </a>`).join('')}</div>
      </div>`);
    }

    if (data.serviceAlerts.length) {
      blocks.push(`<div class="alert-group">
        <h3 class="alert-group-title svc">${ICONS.wrench} Equipment Service (${data.serviceAlerts.length})</h3>
        <div class="alert-items">${data.serviceAlerts.map(s => `
          <a class="alert-row svc-${s.state}" href="${esc(s.href)}">
            <div class="alert-row-main">
              <div class="alert-row-top">
                <span class="alert-item-name">${esc(s.itemName)}</span>
                <span class="svc-badge ${s.state}">${s.state === 'overdue' ? 'Service Overdue' : 'Due Soon'}</span>
              </div>
              <div class="alert-row-sub">${esc(s.summary)}${s.location ? ` · ${esc(s.location)}` : ''}</div>
            </div>
            <span class="alert-go">›</span>
          </a>`).join('')}</div>
      </div>`);
    }

    if (data.pendingRequests.length) {
      blocks.push(`<div class="alert-group">
        <h3 class="alert-group-title req">${ICONS.clipboard} Pending Requests (${data.pendingRequests.length})</h3>
        <div class="alert-items">${data.pendingRequests.map(r => {
          const qtyStr = `${fmtQty(r.quantity)}${r.unit && r.unit !== 'each' ? ' ' + r.unit : ''}`;
          return `<a class="alert-row ${r.urgency === 'urgent' ? 'urgent' : 'req'}" href="${esc(r.href)}">
            <div class="alert-row-main">
              <div class="alert-row-top">
                <span class="alert-item-name">${esc(r.itemName)} (${esc(qtyStr)})</span>
                ${r.urgency === 'urgent' ? '<span class="mr-urg-pill">URGENT</span>' : '<span class="mr-status-pill requested">Requested</span>'}
              </div>
              <div class="alert-row-sub">${r.jobsite ? `For <b>${esc(r.jobsite)}</b> · ` : ''}By ${esc(r.requestedByName)}</div>
            </div>
            <span class="alert-go">›</span>
          </a>`;
        }).join('')}</div>
      </div>`);
    }

    el.innerHTML = `<section class="panel alerts-panel">
      <div class="alerts-head">
        <h2>${ICONS.bell} Active Alerts</h2>
        <span class="alerts-total-pill">${data.totalCount} active</span>
      </div>
      ${blocks.join('')}
    </section>`;
  }

  async function route() {
    const seq = ++renderSeq;
    stopChatTimers();
    pageRefresh = null;
    document.getElementById('modal').hidden = true;
    const [hashPath, hashQuery] = location.hash.split('?');
    const query = Object.fromEntries(new URLSearchParams(hashQuery || ''));
    const parts = (hashPath.replace(/^#\/?/, '') || '').split('/').filter(Boolean).map(decodeURIComponent);
    try {
      if (!booted) {
        try { await loadState(); booted = true; }
        catch (ex) {
          if (ex.status === 0) { app.innerHTML = `<div class="empty"><p>${esc(NO_CONN)}</p><button class="btn btn-primary" id="reloadBtn">Try again</button></div>`;
            app.querySelector('#reloadBtn').addEventListener('click', () => location.reload()); return; }
          throw ex;
        }
      }
      if (S.setupNeeded) return renderSetup();
      if (!S.user) return renderLogin();
      if (S.user.mustChangePassword) return renderPasswordForm(true);
      const adminPages = ['people', 'backup', 'categories'];
      if (adminPages.includes(parts[0]) && !isAdmin()) return go('#/');
      if (!parts.length) await renderHome();
      else if (parts[0] === 'account') parts[1] === 'password' ? renderPasswordForm(false) : renderAccount();
      else if (parts[0] === 'backup') renderBackup();
      else if (parts[0] === 'chat') parts[1] ? await renderChatThread(parts[1]) : await renderChatInbox();
      else if (parts[0] === 'jobsites') parts[1] ? await renderJobsiteDetail(parts[1]) : await renderJobsites();
      else if (parts[0] === 'material-requests') await renderMaterialRequests();
      else if (parts[0] === 'notifications') await renderNotifications();
      else if (parts[0] === 'requests') await renderMyRequests();
      else if (parts[0] === 'categories') parts[1] ? await renderCategoryForm(parts[1] === 'new' ? null : parts[1]) : await renderCategories();
      else if (parts[0] === 'materials' && parts[1] === 'p') await renderParentSubs(parts[2]);
      else if (parts[0] === 'materials' && parts[1] === 'c') await renderList(TYPES.material, parts[2]);
      else if (parts[0] === 'equipment' && parts[1] && parts[1] !== 'new' && parts[2] && parts[2] !== 'edit') {
        const [p0, q] = location.hash.split('?');
        const query = Object.fromEntries(new URLSearchParams(q || ''));
        const ps = p0.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
        if (ps[2] === 'meter') await renderMeter(ps[1]);
        else if (ps[2] === 'repair') await renderRepairForm(ps[1]);
        else if (ps[2] === 'log' && ps[3] === 'new') await renderRecordForm(ps[1], null, 'new', query);
        else if (ps[2] === 'log' && ps[3] && ps[4] === 'edit' && isAdmin()) await renderRecordForm(ps[1], ps[3], 'edit', query);
        else if (ps[2] === 'log' && ps[3] && ps[4] === 'ask') await renderRecordForm(ps[1], ps[3], 'ask', query);
        else return go('#/equipment/' + encodeURIComponent(ps[1]));
      }
      else if (parts[0] === 'people') {
        if (!parts[1]) await renderPeople();
        else if (parts[1] === 'new') renderAddPerson();
        else await renderPerson(parts[1]);
      } else if (parts[0] === 'tools' && parts[1] === 'request-new' && parts.length === 2) {
        await renderNewToolRequests();
      } else if ((parts[0] === 'tools' || parts[0] === 'equipment') && parts[1] === 'shop' && parts.length === 2) {
        await renderShopTools(byPath[parts[0]]);
      } else if (byPath[parts[0]]) {
        const t = byPath[parts[0]];
        if (parts.length === 1) await renderList(t);
        else if (parts[1] === 'new') await renderForm(t, null, query);
        else if (parts[2] === 'edit') await renderForm(t, parts[1]);
        else await renderDetail(t, parts[1]);
      } else return go('#/');
    } catch (err) {
      if (err.status === 401) return; // already sent to sign-in
      console.error(err);
      if (seq === renderSeq) app.innerHTML = `<div class="empty"><p>${esc(err.message || 'Something went wrong.')}</p>
        <button class="btn btn-primary" id="retryBtn">Try again</button></div>`;
      const rb = document.getElementById('retryBtn'); if (rb) rb.addEventListener('click', route);
    }
    if (seq === renderSeq) window.scrollTo(0, 0);
    if (parts[0] !== 'notifications') refreshUnread();
  }

  // Keep lists fresh for everyone: reload when the app comes back to the front, and every 30 seconds while open.
  let lastRefresh = 0;
  async function refreshQuietly() {
    if (document.hidden || Date.now() - lastRefresh < 3000) return;
    if (catDragActive || catPointerDown) return; // don't redraw the category grid while someone is pressing or dragging a category
    lastRefresh = Date.now();
    if (!pageRefresh || !location.hash.startsWith('#/notifications')) refreshUnread();
    if (!pageRefresh) return;
    try { await pageRefresh(); } catch (e) { /* banner already shows connection problems */ }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshQuietly(); });
  window.addEventListener('focus', refreshQuietly);
  setInterval(refreshQuietly, 30000);

  // A push arrived while the app is open: update the bell right away.
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    if (e.data && e.data.type === 'push') { refreshUnread(); if ((location.hash.startsWith('#/notifications') || location.hash.startsWith('#/chat')) && pageRefresh) pageRefresh().catch(() => {}); }
  });
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    // When a newer version of the app takes over, reload once so the screen matches it.
    // Only if an older version was already running this page (never on a first install), and never in a loop.
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    if (hadController) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
      });
    }
    let swReg = null;
    const checkForUpdate = () => { if (swReg) swReg.update().catch(() => {}); };
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(reg => { swReg = reg; checkForUpdate(); }).catch(err => console.warn('SW failed', err));
    });
    // Coming back to the app (e.g. reopening it on an iPhone): look for a newer version.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
  }
})();
