/* New Vision All in One — V29 (2.6.62 / G2.662) Complete Offline-First ERP, L&D, Gate Pass & Dual AD/BS Ageing */
(function () {
  'use strict';
  if (window.__NV_V29_LOADED__) return;
  window.__NV_V29_LOADED__ = true;

  var VER = '2.6.62';
  var GVER = 'G2.662';
  var DEFAULT_MANIFEST = 'https://raw.githubusercontent.com/newvisionnb-wq/new-vision-updates/refs/heads/main/version.json';
  var REF_TYPES = ['Customer', 'Office Staff', 'Traffic', 'Temple Donation'];
  var UOMS = ['PKT', 'POUCH', 'KG', 'LTR', 'BAG', 'CARTON', 'JAR', 'BOTTLE'];
  var BS_MONTHS = ['Baisakh (01)','Jestha (02)','Ashadh (03)','Shrawan (04)','Bhadra (05)','Ashwin (06)','Kartik (07)','Mangsir (08)','Poush (09)','Magh (10)','Falgun (11)','Chaitra (12)'];
  var BS_DAYS = [31,31,32,31,31,30,30,30,29,30,29,31];
  var AD_ANCHOR = Date.UTC(2026, 11, 24); // 2026-12-24 AD === 2083-09-09 BS
  var BS_ANCHOR = { y: 2083, m: 9, d: 9 };

  var KEYS = {
    coa: 'nv_v29_erp_coa',
    journals: 'nv_v29_erp_journals',
    gl: 'nv_v29_erp_gl',
    audit: 'nv_v29_erp_audit',
    pin: 'nv_v29_erp_pin',
    ldFallback: 'nv_v29_ld_fallback',
    syncQueue: 'nv_v29_sync_queue',
    syncUrl: 'nv_v29_sync_url',
    lastSync: 'nv_v29_last_sync',
    credits: 'nv_v29_erp_ledger_adj'
  };

  function pad(n) { return String(n).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function num(v) { var n = Number(String(v == null ? '' : v).replace(/,/g,'')); return isFinite(n) ? n : 0; }
  function money(v) { return num(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function todayAd() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function loadJ(k, fb) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function saveJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function adToBs(ad) {
    if (typeof window.adToBsApprox === 'function' && /^\d{4}-\d{2}-\d{2}$/.test(ad || '')) {
      try { var res = window.adToBsApprox(ad); if (res && /^\d{4}-\d{2}-\d{2}$/.test(res)) return res; } catch (e) {}
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ad || '');
    if (!m) return '';
    var ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var delta = Math.round((ms - AD_ANCHOR) / 86400000);
    var y = BS_ANCHOR.y, mo = BS_ANCHOR.m, d = BS_ANCHOR.d;
    while (delta > 0) {
      var dim = BS_DAYS[(mo - 1 + 12) % 12];
      if (d + delta <= dim) { d += delta; delta = 0; }
      else { delta -= (dim - d + 1); d = 1; mo++; if (mo > 12) { mo = 1; y++; } }
    }
    while (delta < 0) {
      if (d + delta >= 1) { d += delta; delta = 0; }
      else { delta += d; mo--; if (mo < 1) { mo = 12; y--; } d = BS_DAYS[(mo - 1 + 12) % 12]; }
    }
    return y + '-' + pad(mo) + '-' + pad(d);
  }

  function bsToAd(bs) {
    if (typeof window.bsToAd === 'function' && /^\d{4}-\d{2}-\d{2}$/.test(bs || '')) {
      try { var res = window.bsToAd(bs); if (res && /^\d{4}-\d{2}-\d{2}$/.test(res)) return res; } catch (e) {}
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(bs || '');
    if (!m) return '';
    var ty = +m[1], tm = +m[2], td = +m[3];
    if (tm < 1 || tm > 12 || td < 1 || td > 32) return '';
    var y = BS_ANCHOR.y, mo = BS_ANCHOR.m, d = BS_ANCHOR.d, days = 0, guard = 0;
    var cmp = function () { return y !== ty ? y - ty : (mo !== tm ? mo - tm : d - td); };
    while (cmp() < 0 && guard++ < 40000) {
      days++; d++;
      if (d > BS_DAYS[(mo - 1) % 12]) { d = 1; mo++; if (mo > 12) { mo = 1; y++; } }
    }
    while (cmp() > 0 && guard++ < 40000) {
      days--; d--;
      if (d < 1) { mo--; if (mo < 1) { mo = 12; y--; } d = BS_DAYS[(mo - 1) % 12]; }
    }
    var dt = new Date(AD_ANCHOR + days * 86400000);
    return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
  }

  // ---- Offline-First Sync Queue ----
  function getSyncQueue() { return loadJ(KEYS.syncQueue, []); }
  function logAudit(action, detail) {
    var logs = loadJ(KEYS.audit, []);
    logs.unshift({ ts: new Date().toISOString(), ad: todayAd(), action: action, detail: detail });
    saveJ(KEYS.audit, logs.slice(0, 250));
  }
  function queueSync(entity, payload) {
    var q = getSyncQueue();
    q.push({ id: 'SQ-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), ts: new Date().toISOString(), entity: entity, payload: payload });
    saveJ(KEYS.syncQueue, q);
    updateSyncStatusBadges();
    tryAutoSync();
  }
  var _syncBusy = false;
  async function tryAutoSync(manual) {
    var url = (localStorage.getItem(KEYS.syncUrl) || '').trim();
    var q = getSyncQueue();
    if (!url || !q.length || !navigator.onLine || _syncBusy) {
      updateSyncStatusBadges();
      return { ok: false, reason: !url ? 'local_only' : (!navigator.onLine ? 'offline' : 'idle') };
    }
    _syncBusy = true;
    try {
      var ac = new AbortController();
      var tm = setTimeout(function () { ac.abort(); }, 8000);
      var r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app: 'New Vision All in One', version: VER, exportedAt: new Date().toISOString(), items: q }),
        signal: ac.signal
      });
      clearTimeout(tm);
      if (r.ok) {
        saveJ(KEYS.syncQueue, []);
        localStorage.setItem(KEYS.lastSync, new Date().toISOString());
        logAudit('SYNC', 'Synced ' + q.length + ' record(s) to Data Center');
        updateSyncStatusBadges();
        return { ok: true, count: q.length };
      }
      throw new Error('HTTP ' + r.status);
    } catch (e) {
      if (manual) logAudit('SYNC_ERR', 'Kept locally: ' + (e.message || e));
      updateSyncStatusBadges();
      return { ok: false, reason: e.message || 'error' };
    } finally {
      _syncBusy = false;
    }
  }
  function getSyncBadgeText() {
    var q = getSyncQueue().length;
    var url = (localStorage.getItem(KEYS.syncUrl) || '').trim();
    if (!navigator.onLine) return 'Offline · Local Saved' + (q ? ' (' + q + ' queued)' : '');
    if (!url) return 'Online · Computer Saved' + (q ? ' (' + q + ' local)' : '');
    return q ? ('Sync Pending (' + q + ')') : 'Online · Synced';
  }
  function updateSyncStatusBadges() {
    var txt = getSyncBadgeText();
    var els = document.querySelectorAll('.nv29-sync-badge');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = txt;
      els[i].style.background = !navigator.onLine ? '#fef3c7' : '#dcfce7';
      els[i].style.color = !navigator.onLine ? '#92400e' : '#166534';
    }
  }
  window.addEventListener('online', function () { updateSyncStatusBadges(); tryAutoSync(false); });
  window.addEventListener('offline', function () { updateSyncStatusBadges(); });

  // ---- Main App State Bridge ----
  function getS() {
    try { return (typeof window.getNvState === 'function' ? window.getNvState() : null) || (typeof state !== 'undefined' ? state : null) || {}; } catch (e) { return {}; }
  }
  function saveS() {
    try { if (typeof window.nvSaveState === 'function') window.nvSaveState(); else if (typeof save === 'function') save(); } catch (e) {}
  }
  function getCompany() {
    var s = getS();
    var list = Array.isArray(s.companies) ? s.companies : [];
    var c = list.find(function (x) { return x.code === s.companyName || x.name === s.companyName; }) || list[0] || {};
    return {
      name: c.name || s.companyName || 'New Vision All in One',
      address: c.address || '',
      phone: c.phone || '',
      pan: c.pan || ''
    };
  }
  function getObjAmt(o) {
    if (!o) return 0;
    var cands = [o._billAmount, o.grandTotal, o.totalAmount, o.netAmount, o.netTotal, o.billAmount, o.total, o.amount];
    for (var i = 0; i < cands.length; i++) {
      var n = num(cands[i]);
      if (n > 0) return n;
    }
    if (Array.isArray(o.items)) {
      var sum = 0;
      o.items.forEach(function (it) {
        var ln = num(it.amount || it.total || (num(it.shipped || it.qty) * num(it.rate || it.price)));
        sum += ln;
      });
      if (sum > 0) return sum;
    }
    return 0;
  }

  function getLdList() {
    var s = getS();
    if (Array.isArray(s.looseDamageEntries)) return s.looseDamageEntries;
    return loadJ(KEYS.ldFallback, []);
  }
  function saveLdList(list) {
    var s = getS();
    if (s && typeof s === 'object') {
      s.looseDamageEntries = list;
      saveS();
    }
    saveJ(KEYS.ldFallback, list);
  }
  function addLdRecord(rec) {
    var list = getLdList().slice();
    list.unshift(rec);
    saveLdList(list);
    logAudit('L&D', 'Saved ' + (rec.ldNo || rec.id) + ' (' + (rec.partyMode || rec.store) + ' - ' + rec.name + ') Rs. ' + money(rec.total));
    queueSync('loose_damage', rec);
    try { if (typeof window.renderLooseDamage === 'function') window.renderLooseDamage(); } catch (e) {}
  }

  // ---- Seed ERP Chart of Accounts ----
  var DEFAULT_COA = [
    { code:'1100', name:'Cash in Hand', category:'Asset', normal:'Dr', openDr:0, openCr:0 },
    { code:'1120', name:'Bank Account', category:'Asset', normal:'Dr', openDr:0, openCr:0 },
    { code:'1200', name:'Accounts Receivable (Customers)', category:'Asset', normal:'Dr', openDr:0, openCr:0 },
    { code:'1300', name:'Inventory / Stock', category:'Asset', normal:'Dr', openDr:0, openCr:0 },
    { code:'1400', name:'VAT Receivable (Input 13%)', category:'Asset', normal:'Dr', openDr:0, openCr:0 },
    { code:'2100', name:'Accounts Payable (Vendors)', category:'Liability', normal:'Cr', openDr:0, openCr:0 },
    { code:'2200', name:'VAT Payable (Output 13%)', category:'Liability', normal:'Cr', openDr:0, openCr:0 },
    { code:'3100', name:'Owner Capital / Equity', category:'Equity', normal:'Cr', openDr:0, openCr:0 },
    { code:'4100', name:'Sales Revenue', category:'Revenue', normal:'Cr', openDr:0, openCr:0 },
    { code:'4200', name:'Sales Returns / Credit Memo', category:'Revenue', normal:'Dr', openDr:0, openCr:0 },
    { code:'5100', name:'Purchases / COGS', category:'Expense', normal:'Dr', openDr:0, openCr:0 },
    { code:'5500', name:'Loose & Damage Expense', category:'Expense', normal:'Dr', openDr:0, openCr:0 },
    { code:'5600', name:'Temple Donation / Traffic Expense', category:'Expense', normal:'Dr', openDr:0, openCr:0 },
    { code:'5800', name:'General & Vehicle Expense', category:'Expense', normal:'Dr', openDr:0, openCr:0 }
  ];
  function getCoa() { return loadJ(KEYS.coa, DEFAULT_COA); }
  function getGl() { return loadJ(KEYS.gl, []); }
  function postGlEntry(header, lines) {
    var gl = getGl();
    var dr = 0, cr = 0;
    lines.forEach(function (l) { dr += num(l.debit); cr += num(l.credit); });
    if (Math.abs(dr - cr) > 0.01) throw new Error('Debit (' + dr.toFixed(2) + ') must equal Credit (' + cr.toFixed(2) + ')!');
    var nextNo = gl.length ? Math.max.apply(null, gl.map(function (x) { return num(x.entryNo); })) + 1 : 1;
    lines.forEach(function (l) {
      if (num(l.debit) === 0 && num(l.credit) === 0) return;
      gl.unshift({
        id: 'GL-' + nextNo + '-' + Math.random().toString(36).slice(2, 5),
        entryNo: nextNo,
        dateAd: header.dateAd || todayAd(),
        dateBs: header.dateBs || adToBs(header.dateAd || todayAd()),
        voucherNo: header.voucherNo || ('JV-' + nextNo),
        voucherType: header.voucherType || 'Journal',
        accountCode: l.accountCode,
        accountName: l.accountName || '',
        party: l.party || header.party || '',
        description: l.description || header.narration || '',
        debit: num(l.debit),
        credit: num(l.credit)
      });
    });
    saveJ(KEYS.gl, gl);
    logAudit('GL_POST', (header.voucherNo || '') + ' (' + header.voucherType + ') Dr/Cr ' + money(dr));
    queueSync('gl_voucher', { header: header, lines: lines });
  }

  // ---- CSS (Crisp light-mode inputs, zero dark-mode black date boxes, zero floating bottom bar) ----
  function injectStyles() {
    if (document.getElementById('nv29-styles')) return;
    var st = document.createElement('style');
    st.id = 'nv29-styles';
    st.textContent = [
      '#nv-v28-bar{display:none!important}',
      '.nv29-overlay{position:fixed;inset:0;z-index:290000;background:rgba(15,23,42,.58);display:flex;align-items:center;justify-content:center;padding:8px;font-family:"Segoe UI",system-ui,sans-serif;color:#0f172a;color-scheme:light!important}',
      '.nv29-win{width:min(1360px,98vw);height:min(94vh,920px);background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 24px 60px rgba(0,0,0,.38);display:flex;flex-direction:column;overflow:hidden;color-scheme:light!important}',
      '.nv29-win.nv29-max{width:99.5vw!important;height:98.5vh!important;border-radius:4px}',
      '.nv29-win.nv29-min{height:auto!important;width:min(680px,96vw)!important}',
      '.nv29-win.nv29-min .nv29-body,.nv29-win.nv29-min .nv29-tabs{display:none!important}',
      '.nv29-head{background:#005a64;color:#fff;padding:8px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0}',
      '.nv29-head h3{margin:0;font-size:14px;font-weight:700;display:flex;align-items:center;gap:8px}',
      '.nv29-wbtns{display:flex;align-items:center;gap:5px}',
      '.nv29-wbtns button{height:26px;min-width:28px;padding:0 8px;border:1px solid rgba(255,255,255,.35);border-radius:5px;background:rgba(255,255,255,.15);color:#fff;font-size:12px;font-weight:700;cursor:pointer}',
      '.nv29-wbtns button:hover{background:rgba(255,255,255,.28)}',
      '.nv29-tabs{background:#ffffff;border-bottom:1px solid #cbd5e1;padding:6px 10px;display:flex;flex-wrap:wrap;gap:5px;flex-shrink:0}',
      '.nv29-tab{height:30px;padding:0 11px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;color:#1e293b;font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap}',
      '.nv29-tab.active{background:#005a64;color:#fff;border-color:#005a64}',
      '.nv29-body{flex:1;overflow:auto;padding:12px;background:#f1f5f9;color:#0f172a}',
      '.nv29-card{background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin-bottom:10px;color:#0f172a}',
      '.nv29-win input,.nv29-win select,.nv29-win textarea{background:#ffffff!important;color:#0f172a!important;border:1px solid #94a3b8!important;border-radius:5px!important;height:30px;padding:0 7px;font-size:12px;color-scheme:light!important;box-sizing:border-box}',
      '.nv29-win input[type="date"]::-webkit-calendar-picker-indicator{filter:none!important;cursor:pointer}',
      '.nv29-win table{width:100%;border-collapse:collapse;font-size:11.5px;background:#fff}',
      '.nv29-win th,.nv29-win td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left;color:#0f172a}',
      '.nv29-win th{background:#e2e8f0;font-weight:700;color:#0f172a}',
      '.nv29-r{text-align:right!important;font-variant-numeric:tabular-nums}',
      '.nv29-btn{height:30px;padding:0 12px;border:1px solid #0f766e;border-radius:5px;background:#0f766e;color:#fff;font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap}',
      '.nv29-btn.sec{background:#fff;color:#0f172a;border-color:#94a3b8}',
      '.nv29-btn.blue{background:#1d4ed8;border-color:#1d4ed8;color:#fff}',
      '.nv29-btn.green{background:#15803d;border-color:#15803d;color:#fff}',
      '.nv29-btn.red{background:#b91c1c;border-color:#b91c1c;color:#fff}',
      '.nv29-btn.sm{height:24px;padding:0 7px;font-size:11px}',
      '.nv29-grid{display:grid;gap:8px;align-items:end}',
      '.nv29-dual{display:grid;grid-template-columns:1fr 1fr;gap:4px;position:relative}',
      '.nv29-dbox{position:relative;display:flex;align-items:center}',
      '.nv29-dbox input{width:100%;padding-right:26px!important;font-family:Consolas,monospace;font-size:11.5px}',
      '.nv29-dico{position:absolute;right:3px;top:3px;height:24px;width:22px;border:0;background:transparent;cursor:pointer;font-size:13px;padding:0;line-height:1}',
      '.nv29-bspop{position:fixed;z-index:399999;width:248px;background:#fff;border:1px solid #64748b;border-radius:8px;box-shadow:0 14px 36px rgba(0,0,0,.35);padding:8px;color:#0f172a;font-family:"Segoe UI",sans-serif;color-scheme:light}',
      '.nv29-bsgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:6px}',
      '.nv29-bsgrid button{height:26px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:4px;cursor:pointer;font-size:11px;font-weight:600;color:#0f172a}',
      '.nv29-bsgrid button:hover,.nv29-bsgrid button.sel{background:#d97706;color:#fff;border-color:#d97706}',
      '.nv29-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:12px}',
      '.nv29-kpi-box{background:#fff;border:1px solid #cbd5e1;border-left:4px solid #005a64;border-radius:7px;padding:10px 12px}',
      '.nv29-kpi-box small{display:block;font-size:11px;color:#475569;font-weight:600}',
      '.nv29-kpi-box b{display:block;font-size:18px;color:#0f172a;margin-top:3px;font-variant-numeric:tabular-nums}',
      '.nv29-sync-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700;background:#dcfce7;color:#166534}',
      '.nv29-note{padding:7px 10px;border-radius:6px;background:#e0f2fe;border:1px solid #7dd3fc;color:#0c4a6e;font-size:12px;font-weight:600;margin-bottom:8px}',
      '.nv29-err{padding:7px 10px;border-radius:6px;background:#fee2e2;border:1px solid #fca5a5;color:#991b1b;font-size:12px;font-weight:600;margin-bottom:8px}',
      '.nv29-qa-erp{background:#e6f4f1!important;border:1px solid #0f766e!important}',
      '.nv29-qa-age{background:#eff6ff!important;border:1px solid #1d4ed8!important}',
      '.nv29-ld-gp-btn{background:#047857!important;color:#fff!important;border:0!important;font-weight:700!important}'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ---- Interactive Nepali BS Calendar Popup ----
  function openBsPopup(anchorEl, currentBs, onPick) {
    var old = document.getElementById('nv29BsPop');
    if (old) old.remove();
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(currentBs || adToBs(todayAd()));
    var py = m ? +m[1] : BS_ANCHOR.y;
    var pm = m ? +m[2] : BS_ANCHOR.m;
    var selD = m ? +m[3] : BS_ANCHOR.d;

    var pop = document.createElement('div');
    pop.id = 'nv29BsPop';
    pop.className = 'nv29-bspop';
    var rect = anchorEl.getBoundingClientRect();
    pop.style.left = Math.min(window.innerWidth - 260, Math.max(8, rect.left - 180)) + 'px';
    pop.style.top = Math.min(window.innerHeight - 270, rect.bottom + 4) + 'px';

    function draw() {
      var days = BS_DAYS[(pm - 1 + 12) % 12] || 30;
      var opts = BS_MONTHS.map(function (mn, i) { return '<option value="' + (i + 1) + '"' + (pm === i + 1 ? ' selected' : '') + '>' + mn + '</option>'; }).join('');
      var btns = '';
      for (var d = 1; d <= days; d++) {
        btns += '<button type="button" data-d="' + d + '" class="' + (d === selD ? 'sel' : '') + '">' + d + '</button>';
      }
      pop.innerHTML =
        '<div style="display:flex;gap:4px;align-items:center">' +
          '<button type="button" id="nvBsPrev" style="height:24px;width:24px;border:1px solid #cbd5e1;background:#f1f5f9;border-radius:4px;cursor:pointer">◀</button>' +
          '<select id="nvBsMo" style="flex:1;height:24px;font-size:11px;border:1px solid #94a3b8;border-radius:4px;background:#fff;color:#0f172a">' + opts + '</select>' +
          '<input id="nvBsYr" type="number" value="' + py + '" style="width:56px;height:24px;font-size:11px;border:1px solid #94a3b8;border-radius:4px;background:#fff;color:#0f172a">' +
          '<button type="button" id="nvBsNext" style="height:24px;width:24px;border:1px solid #cbd5e1;background:#f1f5f9;border-radius:4px;cursor:pointer">▶</button>' +
        '</div>' +
        '<div class="nv29-bsgrid">' + btns + '</div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:10.5px;color:#475569"><span>BS Calendar</span><button type="button" id="nvBsClose" style="border:0;background:transparent;color:#0f766e;font-weight:700;cursor:pointer">Close</button></div>';
      pop.querySelector('#nvBsPrev').onclick = function () { pm--; if (pm < 1) { pm = 12; py--; } draw(); };
      pop.querySelector('#nvBsNext').onclick = function () { pm++; if (pm > 12) { pm = 1; py++; } draw(); };
      pop.querySelector('#nvBsMo').onchange = function () { pm = +this.value; draw(); };
      pop.querySelector('#nvBsYr').onchange = function () { py = +this.value || 2083; draw(); };
      pop.querySelector('#nvBsClose').onclick = function () { pop.remove(); };
      pop.querySelectorAll('[data-d]').forEach(function (b) {
        b.onclick = function () {
          var bs = py + '-' + pad(pm) + '-' + pad(+b.dataset.d);
          var ad = bsToAd(bs);
          onPick(ad, bs);
          pop.remove();
        };
      });
    }
    document.body.appendChild(pop);
    draw();
    setTimeout(function () {
      var off = function (e) {
        if (!pop.contains(e.target) && e.target !== anchorEl) { pop.remove(); document.removeEventListener('mousedown', off); }
      };
      document.addEventListener('mousedown', off);
    }, 30);
  }

  function dualDateField(id, label, adVal) {
    var bsVal = adVal ? adToBs(adVal) : '';
    return '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:2px">' + esc(label) + '</label>' +
      '<div class="nv29-dual">' +
        '<div class="nv29-dbox"><input type="date" id="' + id + '_ad" value="' + esc(adVal || '') + '" title="AD Date"><button type="button" class="nv29-dico" id="' + id + '_ad_btn" title="AD Calendar">📅</button></div>' +
        '<div class="nv29-dbox"><input type="text" id="' + id + '_bs" value="' + esc(bsVal) + '" placeholder="YYYY-MM-DD BS" title="BS Date"><button type="button" class="nv29-dico" id="' + id + '_bs_btn" title="BS Calendar">🗓️</button></div>' +
      '</div></div>';
  }
  function wireDualDate(root, id, onChange) {
    var adEl = root.querySelector('#' + id + '_ad');
    var bsEl = root.querySelector('#' + id + '_bs');
    var adBtn = root.querySelector('#' + id + '_ad_btn');
    var bsBtn = root.querySelector('#' + id + '_bs_btn');
    if (!adEl || !bsEl) return;
    adEl.onchange = function () {
      var v = adEl.value || '';
      bsEl.value = v ? adToBs(v) : '';
      if (onChange) onChange(v, bsEl.value);
    };
    bsEl.oninput = function () {
      var v = bsEl.value.trim();
      if (!v) { adEl.value = ''; if (onChange) onChange('', ''); return; }
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        var ad = bsToAd(v);
        if (ad) { adEl.value = ad; if (onChange) onChange(ad, v); }
      }
    };
    if (adBtn) adBtn.onclick = function () { try { adEl.showPicker ? adEl.showPicker() : adEl.focus(); } catch (e) { adEl.focus(); } };
    if (bsBtn) bsBtn.onclick = function () {
      openBsPopup(bsBtn, bsEl.value || adToBs(adEl.value || todayAd()), function (ad, bs) {
        adEl.value = ad; bsEl.value = bs;
        if (onChange) onChange(ad, bs);
      });
    };
  }

  function makeModal(id, title, tabsHtml) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = id;
    ov.className = 'nv29-overlay';
    ov.innerHTML =
      '<div class="nv29-win">' +
        '<div class="nv29-head">' +
          '<h3>' + title + ' <span class="nv29-sync-badge" style="margin-left:8px">' + esc(getSyncBadgeText()) + '</span></h3>' +
          '<div class="nv29-wbtns">' +
            '<button type="button" data-w="back" title="Back">←</button>' +
            '<button type="button" data-w="min" title="Minimize">—</button>' +
            '<button type="button" data-w="max" title="Maximize">□</button>' +
            '<button type="button" data-w="close" title="Close">✕</button>' +
          '</div>' +
        '</div>' +
        (tabsHtml ? '<div class="nv29-tabs">' + tabsHtml + '</div>' : '') +
        '<div class="nv29-body"></div>' +
      '</div>';
    document.body.appendChild(ov);
    var win = ov.querySelector('.nv29-win');
    ov.querySelector('[data-w="close"]').onclick = function () { ov.remove(); };
    ov.querySelector('[data-w="back"]').onclick = function () { ov.remove(); };
    ov.querySelector('[data-w="min"]').onclick = function () { win.classList.toggle('nv29-min'); };
    ov.querySelector('[data-w="max"]').onclick = function () { win.classList.toggle('nv29-max'); win.classList.remove('nv29-min'); };
    return { overlay: ov, win: win, body: ov.querySelector('.nv29-body') };
  }

  function downloadCsv(name, rows) {
    var csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function printHtml(html) {
    var fr = document.createElement('iframe');
    fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(fr);
    fr.contentDocument.open();
    fr.contentDocument.write(html);
    fr.contentDocument.close();
    setTimeout(function () { fr.contentWindow.focus(); fr.contentWindow.print(); setTimeout(function () { fr.remove(); }, 1500); }, 250);
  }

  // ---- Aged Accounts Receivable Engine (Shared by Outer Ageing & ERP Ageing) ----
  function getMainBills(includeLong) {
    var s = getS();
    var seen = {};
    var out = [];
    function pushBill(b, isLong) {
      if (!b) return;
      var no = String(b._billNo || b.billNo || b.invoiceNo || b.id || '').trim();
      if (!no) return;
      var amt = getObjAmt(b);
      if (amt <= 0 && !isLong) return;
      var k = no.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      var ad = String(b._billDate || b.billDate || b.dateAd || b.date || b.ad || todayAd()).slice(0, 10);
      out.push({
        billNo: no,
        party: String(b.customerName || b.partyName || b.party || 'Unknown').trim(),
        dateAd: /^\d{4}-\d{2}-\d{2}$/.test(ad) ? ad : todayAd(),
        dateBs: b.dateBs || b.bs || adToBs(ad),
        type: isLong ? 'Long Bill' : 'Invoice',
        billAmt: amt,
        paidAmt: 0,
        isLong: !!isLong
      });
    }
    (s.billingHistory || []).forEach(function (b) { pushBill(b, false); });
    (s.postedBills || []).forEach(function (b) { pushBill(b, false); });
    if (includeLong) {
      (s.longBills || []).forEach(function (b) { pushBill(b, true); });
    }
    (s.orders || []).forEach(function (o) {
      var st = String(o.status || '').toUpperCase();
      if (st.indexOf('POSTED') >= 0 || o._billNo) pushBill(o, false);
      else if (includeLong && (st.indexOf('LONG') >= 0 || st.indexOf('LOCK') >= 0)) pushBill(o, true);
    });
    return out;
  }

  function buildAgeing(opts) {
    var bills = getMainBills(opts.includeLong);
    var s = getS();
    var credits = [];
    (s.collections || []).forEach(function (c) {
      credits.push({ party: String(c.customerName || c.partyName || c.party || '').trim(), billNo: String(c.billNo || '').trim(), amt: num(c.amount || c.paidAmount || c.total), ad: String(c.dateAd || c.ad || c.date || '').slice(0, 10) });
    });
    (s.creditMemos || []).forEach(function (m) {
      credits.push({ party: String(m.customerName || m.partyName || m.party || '').trim(), billNo: String(m.billNo || m.refBill || '').trim(), amt: num(m.amount || m.total || getObjAmt(m)), ad: String(m.dateAd || m.ad || m.date || '').slice(0, 10) });
    });
    loadJ(KEYS.credits, []).forEach(function (a) { credits.push(a); });

    var byRef = {}, byPartyUnalloc = {};
    credits.forEach(function (c) {
      if (c.amt <= 0) return;
      if (opts.asOfAd && c.ad && c.ad > opts.asOfAd) return;
      if (c.billNo) byRef[c.billNo.toLowerCase()] = (byRef[c.billNo.toLowerCase()] || 0) + c.amt;
      else if (c.party) byPartyUnalloc[c.party.toLowerCase()] = (byPartyUnalloc[c.party.toLowerCase()] || 0) + c.amt;
    });

    var q = String(opts.search || '').trim().toLowerCase();
    var rows = [];
    bills.forEach(function (b) {
      if (opts.fromAd && b.dateAd < opts.fromAd) return;
      if (opts.toAd && b.dateAd > opts.toAd) return;
      if (opts.asOfAd && b.dateAd > opts.asOfAd) return;
      if (q && (b.party.toLowerCase().indexOf(q) < 0 && b.billNo.toLowerCase().indexOf(q) < 0)) return;
      var refKey = b.billNo.toLowerCase();
      var due = b.billAmt;
      if (byRef[refKey] > 0) {
        var use1 = Math.min(due, byRef[refKey]);
        due -= use1; byRef[refKey] -= use1; b.paidAmt += use1;
      }
      rows.push(Object.assign({}, b, { dueAmt: due }));
    });
    // FIFO unallocated credits
    rows.forEach(function (r) {
      var pk = r.party.toLowerCase();
      if (byPartyUnalloc[pk] > 0 && r.dueAmt > 0) {
        var use2 = Math.min(r.dueAmt, byPartyUnalloc[pk]);
        r.dueAmt -= use2; r.paidAmt += use2; byPartyUnalloc[pk] -= use2;
      }
    });

    var asOfMs = Date.parse((opts.asOfAd || todayAd()) + 'T00:00:00Z');
    var finalRows = [];
    var tot = { bill:0, paid:0, due:0, notDue:0, b1:0, b31:0, b62:0, b92:0, b122:0 };
    rows.forEach(function (r) {
      if (!opts.showSettled && r.dueAmt <= 0.005 && r.billAmt > 0) return;
      var postMs = Date.parse(r.dateAd + 'T00:00:00Z');
      var dueMs = postMs + num(opts.creditDays) * 86400000;
      var dueDate = new Date(dueMs).toISOString().slice(0, 10);
      var daysPast = opts.agedBy === 'due'
        ? Math.round((asOfMs - dueMs) / 86400000)
        : Math.round((asOfMs - postMs) / 86400000);
      var notDue = 0, b1 = 0, b31 = 0, b62 = 0, b92 = 0, b122 = 0;
      if (r.dueAmt > 0.005) {
        if (daysPast <= 0) notDue = r.dueAmt;
        else if (daysPast <= 30) b1 = r.dueAmt;
        else if (daysPast <= 61) b31 = r.dueAmt;
        else if (daysPast <= 91) b62 = r.dueAmt;
        else if (daysPast <= 122) b92 = r.dueAmt;
        else b122 = r.dueAmt;
      }
      r.dueDate = dueDate; r.daysPast = daysPast;
      r.notDue = notDue; r.b1 = b1; r.b31 = b31; r.b62 = b62; r.b92 = b92; r.b122 = b122;
      tot.bill += r.billAmt; tot.paid += r.paidAmt; tot.due += r.dueAmt;
      tot.notDue += notDue; tot.b1 += b1; tot.b31 += b31; tot.b62 += b62; tot.b92 += b92; tot.b122 += b122;
      finalRows.push(r);
    });
    return { rows: finalRows, tot: tot };
  }

  function renderAgeingPanel(container, titleLabel) {
    var st = { fromAd: '', toAd: '', asOfAd: todayAd(), creditDays: 50, agedBy: 'due', includeLong: true, showSettled: true, search: '' };
    function draw() {
      var co = getCompany();
      var res = buildAgeing(st);
      container.innerHTML =
        '<div class="nv29-card">' +
          '<div class="nv29-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' +
            dualDateField('agFrom', 'From (AD ↔ BS)', st.fromAd) +
            dualDateField('agTo', 'To (AD ↔ BS)', st.toAd) +
            dualDateField('agAsOf', 'As Of (AD ↔ BS)', st.asOfAd) +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-top:8px">' +
            '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Aged By</label><select id="agBy"><option value="due"' + (st.agedBy==='due'?' selected':'') + '>Due Date</option><option value="posting"' + (st.agedBy==='posting'?' selected':'') + '>Posting Date</option></select></div>' +
            '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Credit Days</label><input id="agCr" type="number" min="0" value="' + st.creditDays + '" style="width:76px;text-align:right"></div>' +
            '<div style="flex:1;min-width:150px"><label style="display:block;font-size:11px;font-weight:700;color:#334155">Search Party / Bill</label><input id="agQ" value="' + esc(st.search) + '" placeholder="Party or Bill No..." style="width:100%"></div>' +
            '<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px;font-weight:600"><input id="agLong" type="checkbox" style="height:auto"' + (st.includeLong?' checked':'') + '> Long Bills</label>' +
            '<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px;font-weight:600"><input id="agSet" type="checkbox" style="height:auto"' + (st.showSettled?' checked':'') + '> Show Settled</label>' +
            '<button type="button" class="nv29-btn" id="agApply">Apply / Refresh</button>' +
            '<button type="button" class="nv29-btn sec" id="agClear">Clear</button>' +
            '<button type="button" class="nv29-btn blue" id="agCsv">Export CSV</button>' +
            '<button type="button" class="nv29-btn green" id="agPrint">Print / PDF</button>' +
          '</div>' +
        '</div>' +
        '<div class="nv29-card" style="overflow:auto">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px">' +
            '<div><div style="font-size:16px;font-weight:800;color:#0f172a">' + esc(titleLabel || 'Aged Accounts Receivable') + '</div>' +
            '<div style="font-size:11px;color:#475569">Aged as of ' + esc(st.asOfAd) + ' (' + esc(adToBs(st.asOfAd)) + ' BS) · Credit Days: ' + st.creditDays + ' · ' + esc(co.name) + '</div></div>' +
            '<div style="font-size:12px;font-weight:700;color:#005a64">' + res.rows.length + ' Bill(s) · Balance: Rs. ' + money(res.tot.due) + '</div>' +
          '</div>' +
          '<table><thead><tr>' +
            '<th>Posting Date (AD/BS)</th><th>Type</th><th>Document No.</th><th>Party Name</th><th class="nv29-r">Days</th><th>Due Date</th>' +
            '<th class="nv29-r">Original Amt</th><th class="nv29-r">Balance</th><th class="nv29-r">Not Due</th><th class="nv29-r">1-30 Days</th><th class="nv29-r">31-61 Days</th><th class="nv29-r">62-91 Days</th><th class="nv29-r">92-122 Days</th><th class="nv29-r">&gt;122 Days</th>' +
          '</tr></thead><tbody>' +
          (res.rows.length ? res.rows.map(function (r) {
            return '<tr><td>' + esc(r.dateAd) + '<br><span style="color:#64748b;font-size:10px">' + esc(r.dateBs) + ' BS</span></td>' +
              '<td>' + esc(r.type) + '</td><td><b>' + esc(r.billNo) + '</b></td><td>' + esc(r.party) + '</td>' +
              '<td class="nv29-r">' + r.daysPast + '</td><td>' + esc(r.dueDate) + '</td>' +
              '<td class="nv29-r">' + money(r.billAmt) + '</td><td class="nv29-r"><b>' + money(r.dueAmt) + '</b></td>' +
              '<td class="nv29-r">' + money(r.notDue) + '</td><td class="nv29-r">' + money(r.b1) + '</td><td class="nv29-r">' + money(r.b31) + '</td><td class="nv29-r">' + money(r.b62) + '</td><td class="nv29-r">' + money(r.b92) + '</td><td class="nv29-r">' + money(r.b122) + '</td></tr>';
          }).join('') : '<tr><td colspan="14" style="text-align:center;padding:24px;color:#64748b">No matching bills found.</td></tr>') +
          '</tbody><tfoot><tr style="background:#e2e8f0;font-weight:800">' +
            '<td colspan="6" class="nv29-r">GRAND TOTAL</td>' +
            '<td class="nv29-r">' + money(res.tot.bill) + '</td><td class="nv29-r">' + money(res.tot.due) + '</td>' +
            '<td class="nv29-r">' + money(res.tot.notDue) + '</td><td class="nv29-r">' + money(res.tot.b1) + '</td><td class="nv29-r">' + money(res.tot.b31) + '</td><td class="nv29-r">' + money(res.tot.b62) + '</td><td class="nv29-r">' + money(res.tot.b92) + '</td><td class="nv29-r">' + money(res.tot.b122) + '</td>' +
          '</tr></tfoot></table>' +
        '</div>';

      wireDualDate(container, 'agFrom', function (ad) { st.fromAd = ad; });
      wireDualDate(container, 'agTo', function (ad) { st.toAd = ad; });
      wireDualDate(container, 'agAsOf', function (ad) { st.asOfAd = ad || todayAd(); });
      container.querySelector('#agApply').onclick = function () {
        st.fromAd = container.querySelector('#agFrom_ad').value || '';
        st.toAd = container.querySelector('#agTo_ad').value || '';
        st.asOfAd = container.querySelector('#agAsOf_ad').value || todayAd();
        st.agedBy = container.querySelector('#agBy').value;
        st.creditDays = num(container.querySelector('#agCr').value);
        st.search = container.querySelector('#agQ').value;
        st.includeLong = container.querySelector('#agLong').checked;
        st.showSettled = container.querySelector('#agSet').checked;
        draw();
      };
      container.querySelector('#agClear').onclick = function () {
        st = { fromAd:'', toAd:'', asOfAd:todayAd(), creditDays:50, agedBy:'due', includeLong:true, showSettled:true, search:'' };
        draw();
      };
      container.querySelector('#agCsv').onclick = function () {
        var hdr = [['Posting AD','Posting BS','Type','Bill No','Party','Days','Due Date','Original','Balance','Not Due','1-30','31-61','62-91','92-122','>122']];
        res.rows.forEach(function (r) { hdr.push([r.dateAd,r.dateBs,r.type,r.billNo,r.party,r.daysPast,r.dueDate,r.billAmt.toFixed(2),r.dueAmt.toFixed(2),r.notDue.toFixed(2),r.b1.toFixed(2),r.b31.toFixed(2),r.b62.toFixed(2),r.b92.toFixed(2),r.b122.toFixed(2)]); });
        downloadCsv('Aged_Accounts_Receivable_' + st.asOfAd + '.csv', hdr);
      };
      container.querySelector('#agPrint').onclick = function () {
        var tbl = container.querySelector('table').outerHTML;
        printHtml('<!doctype html><html><head><meta charset="utf-8"><title>Aged Accounts Receivable</title><style>@page{size:A4 landscape;margin:8mm}body{font:10.5px Arial,sans-serif;color:#111}table{width:100%;border-collapse:collapse}th,td{border:1px solid #334155;padding:4px;text-align:left}th{background:#e2e8f0}.nv29-r{text-align:right}</style></head><body><h2>' + esc(co.name) + ' — Aged Accounts Receivable</h2><div>As of ' + esc(st.asOfAd) + ' (' + esc(adToBs(st.asOfAd)) + ' BS) · Credit Days: ' + st.creditDays + '</div><br>' + tbl + '</body></html>');
      };
    }
    draw();
  }

  function openOuterAgeingModal() {
    var m = makeModal('nv29AgeingModal', '📊 Aged Accounts Receivable — Main App Linked (' + GVER + ')', '');
    renderAgeingPanel(m.body, 'Aged Accounts Receivable');
  }

  // ---- Shared Item Wise Sales for Gate Pass Renderer (Outer Modal + Inside ERP) ----
  function renderGatePassPanel(container) {
    var st = { refType: 'All', name: 'All', mode: 'All', fromAd: '', toAd: '', filterOpen: true, preview: false };
    function getDetails() {
      var list = getLdList();
      var rows = [];
      list.forEach(function (d) {
        var rf = String(d.partyMode || d.store || 'Customer').trim();
        var nm = String(d.name || '').trim();
        var ad = String(d.ad || d.dateAd || '').slice(0, 10);
        var bs = d.bs || d.dateBs || (ad ? adToBs(ad) : '');
        var md = String(d.paymentType || 'Cash');
        if (st.refType !== 'All' && rf !== st.refType) return;
        if (st.refType !== 'All' && st.name !== 'All' && nm !== st.name) return;
        if (st.mode !== 'All' && md !== st.mode) return;
        if (st.fromAd && ad && ad < st.fromAd) return;
        if (st.toAd && ad && ad > st.toAd) return;
        (d.lines || []).forEach(function (ln) {
          var q = num(ln.qty), r = num(ln.rate);
          rows.push({
            docNo: d.ldNo || d.id || 'LD',
            dateAd: ad, dateBs: bs, mode: md, refType: rf, name: nm, address: d.address || '',
            product: String(ln.product || '').trim(), unit: String(ln.unit || 'PKT').toUpperCase(),
            qty: q, rate: r, amount: Math.round(q * r * 100) / 100, narration: ln.narration || ''
          });
        });
      });
      return rows;
    }
    function draw() {
      var co = getCompany();
      var list = getLdList();
      var nameMap = {};
      if (st.refType !== 'All') {
        list.forEach(function (d) {
          var rf = String(d.partyMode || d.store || 'Customer').trim();
          if (rf !== st.refType) return;
          var nm = String(d.name || '').trim();
          if (nm) nameMap[nm] = d.address || nameMap[nm] || '';
        });
      }
      var names = Object.keys(nameMap).sort();
      var details = getDetails();
      // Consolidate strictly by (Product + Rate + Unit)
      var smap = {};
      details.forEach(function (r) {
        var k = r.product.toLowerCase() + '|' + r.rate.toFixed(2) + '|' + r.unit;
        if (!smap[k]) smap[k] = { product: r.product, unit: r.unit, rate: r.rate, qty: 0, amount: 0 };
        smap[k].qty += r.qty;
        smap[k].amount = Math.round(smap[k].qty * smap[k].rate * 100) / 100;
      });
      var summary = Object.keys(smap).map(function (k) { return smap[k]; }).sort(function (a, b) {
        return a.product.localeCompare(b.product) || a.rate - b.rate || a.unit.localeCompare(b.unit);
      });
      var totQ = summary.reduce(function (a, b) { return a + b.qty; }, 0);
      var totA = summary.reduce(function (a, b) { return a + b.amount; }, 0);
      var showDetail = st.refType !== 'All';

      var filtHtml = (st.filterOpen && !st.preview) ? (
        '<div class="nv29-card">' +
          '<div class="nv29-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">' +
            '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Ref. Name</label><select id="gpRef" style="width:100%"><option value="All"' + (st.refType==='All'?' selected':'') + '>All</option>' +
              REF_TYPES.map(function (t) { return '<option value="' + esc(t) + '"' + (st.refType===t?' selected':'') + '>' + esc(t) + '</option>'; }).join('') +
            '</select></div>' +
            (st.refType !== 'All' ? (
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Name (Address)</label><select id="gpName" style="width:100%"><option value="All">All ' + esc(st.refType) + '</option>' +
                names.map(function (n) { return '<option value="' + esc(n) + '"' + (st.name===n?' selected':'') + '>' + esc(nameMap[n] ? (n + ' (' + nameMap[n] + ')') : n) + '</option>'; }).join('') +
              '</select></div>'
            ) : '') +
            '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Mode</label><select id="gpMode" style="width:100%"><option value="All"' + (st.mode==='All'?' selected':'') + '>All</option><option value="Cash"' + (st.mode==='Cash'?' selected':'') + '>Cash</option><option value="Credit"' + (st.mode==='Credit'?' selected':'') + '>Credit</option></select></div>' +
            dualDateField('gpFrom', 'From Date (AD ↔ BS)', st.fromAd) +
            dualDateField('gpTo', 'To Date (AD ↔ BS)', st.toAd) +
          '</div>' +
          '<div style="display:flex;gap:8px;margin-top:8px">' +
            '<button type="button" class="nv29-btn" id="gpApply">Apply</button>' +
            '<button type="button" class="nv29-btn sec" id="gpClear">Clear</button>' +
            '<button type="button" class="nv29-btn sec" id="gpCancel">Cancel</button>' +
          '</div>' +
        '</div>'
      ) : '';

      var detailHtml = showDetail ? (
        '<h4 style="margin:8px 0 4px;font-size:12px;text-transform:uppercase;color:#334155">Detail Entries (' + details.length + ')</h4>' +
        '<table><thead><tr><th>#</th><th>Date (AD/BS)</th><th>Doc</th><th>Name / Address</th><th>Product</th><th>Unit</th><th class="nv29-r">Qty</th><th class="nv29-r">Rate</th><th class="nv29-r">Amount</th></tr></thead><tbody>' +
        (details.length ? details.map(function (r, i) {
          return '<tr><td>' + (i+1) + '</td><td>' + esc(r.dateAd) + ' / ' + esc(r.dateBs) + '</td><td>' + esc(r.docNo) + '</td><td><b>' + esc(r.name) + '</b>' + (r.address ? ' (' + esc(r.address) + ')' : '') + '</td><td>' + esc(r.product) + '</td><td>' + esc(r.unit) + '</td><td class="nv29-r">' + r.qty + '</td><td class="nv29-r">' + money(r.rate) + '</td><td class="nv29-r"><b>' + money(r.amount) + '</b></td></tr>';
        }).join('') : '<tr><td colspan="9" style="text-align:center;padding:16px;color:#64748b">No entries match.</td></tr>') +
        '</tbody></table><br>'
      ) : '';

      container.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">' +
          '<button type="button" class="nv29-btn blue" id="gpTogFilt">🔎 Filter</button>' +
          '<button type="button" class="nv29-btn sec" id="gpPrev">👁️ ' + (st.preview ? 'Back to Edit' : 'Preview') + '</button>' +
          '<button type="button" class="nv29-btn" id="gpPrint">🖨️ Print</button>' +
          '<button type="button" class="nv29-btn" id="gpPdf">📄 PDF</button>' +
          '<button type="button" class="nv29-btn green" id="gpCsv">📊 Excel CSV</button>' +
        '</div>' +
        filtHtml +
        '<div class="nv29-card" id="gpSheet">' +
          '<div style="border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:flex-end">' +
            '<div><div style="font-size:16px;font-weight:800">' + esc(co.name) + '</div><div style="font-size:11px;color:#475569">' + esc(co.address) + (co.pan ? ' · PAN: ' + esc(co.pan) : '') + '</div></div>' +
            '<div style="text-align:right"><div style="font-size:13px;font-weight:800;color:#047857">ITEM WISE SALES FOR GATE PASS</div><div style="font-size:10.5px;color:#475569">Ref: ' + esc(st.refType) + (st.refType !== 'All' && st.name !== 'All' ? ' · ' + esc(st.name) : '') + ' · Printed: ' + todayAd() + ' (' + adToBs(todayAd()) + ' BS)</div></div>' +
          '</div>' +
          detailHtml +
          '<h4 style="margin:4px 0;font-size:12px;text-transform:uppercase;color:#334155">' + (showDetail ? 'Product-Wise Loading Summary' : 'Consolidated Summary (Product + Rate + Unit)') + '</h4>' +
          '<table><thead><tr><th>S.N.</th><th>Product Name</th><th>Unit</th><th class="nv29-r">Total Qty</th><th class="nv29-r">Rate (Rs.)</th><th class="nv29-r">Amount (Rs.)</th></tr></thead><tbody>' +
          (summary.length ? summary.map(function (r, i) {
            return '<tr><td>' + (i+1) + '</td><td><b>' + esc(r.product) + '</b></td><td>' + esc(r.unit) + '</td><td class="nv29-r"><b>' + r.qty + '</b></td><td class="nv29-r">' + money(r.rate) + '</td><td class="nv29-r"><b>' + money(r.amount) + '</b></td></tr>';
          }).join('') : '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b">No Loose &amp; Damage entries match.</td></tr>') +
          '</tbody><tfoot><tr style="background:#e2e8f0;font-weight:800"><td colspan="3" class="nv29-r">GRAND TOTAL</td><td class="nv29-r">' + totQ + '</td><td></td><td class="nv29-r">' + money(totA) + '</td></tr></tfoot></table>' +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:34px;text-align:center;font-size:11px;color:#475569"><div style="border-top:1px solid #64748b;padding-top:4px">Prepared By</div><div style="border-top:1px solid #64748b;padding-top:4px">Checked By</div><div style="border-top:1px solid #64748b;padding-top:4px">Driver</div><div style="border-top:1px solid #64748b;padding-top:4px">Gate Guard</div></div>' +
        '</div>';

      container.querySelector('#gpTogFilt').onclick = function () { st.filterOpen = !st.filterOpen; st.preview = false; draw(); };
      container.querySelector('#gpPrev').onclick = function () { st.preview = !st.preview; draw(); };
      if (st.filterOpen && !st.preview) {
        wireDualDate(container, 'gpFrom', function (ad) { st.fromAd = ad; });
        wireDualDate(container, 'gpTo', function (ad) { st.toAd = ad; });
        container.querySelector('#gpRef').onchange = function () { st.refType = this.value; st.name = 'All'; draw(); };
        container.querySelector('#gpApply').onclick = function () {
          st.refType = container.querySelector('#gpRef').value;
          var nmEl = container.querySelector('#gpName');
          st.name = nmEl ? nmEl.value : 'All';
          st.mode = container.querySelector('#gpMode').value;
          st.fromAd = container.querySelector('#gpFrom_ad').value || '';
          st.toAd = container.querySelector('#gpTo_ad').value || '';
          draw();
        };
        container.querySelector('#gpClear').onclick = function () {
          st.refType = 'All'; st.name = 'All'; st.mode = 'All'; st.fromAd = ''; st.toAd = ''; draw();
        };
        container.querySelector('#gpCancel').onclick = function () { st.filterOpen = false; draw(); };
      }
      var doPrint = function () {
        printHtml('<!doctype html><html><head><meta charset="utf-8"><title>Item Wise Sales for Gate Pass</title><style>@page{size:A4 portrait;margin:10mm}body{font:11px Arial,sans-serif;color:#111}table{width:100%;border-collapse:collapse}th,td{border:1px solid #334155;padding:4px 6px;text-align:left}th{background:#e2e8f0}.nv29-r{text-align:right}</style></head><body>' + container.querySelector('#gpSheet').innerHTML + '</body></html>');
      };
      container.querySelector('#gpPrint').onclick = doPrint;
      container.querySelector('#gpPdf').onclick = doPrint;
      container.querySelector('#gpCsv').onclick = function () {
        var rows = [['S.N.','Product','Unit','Total Qty','Rate','Amount']];
        summary.forEach(function (r, i) { rows.push([i+1, r.product, r.unit, r.qty, r.rate.toFixed(2), r.amount.toFixed(2)]); });
        rows.push(['','TOTAL','',totQ,'',totA.toFixed(2)]);
        downloadCsv('Gate_Pass_' + st.refType.replace(/\s+/g,'_') + '_' + todayAd() + '.csv', rows);
      };
    }
    draw();
  }

  function openGatePassModal() {
    var m = makeModal('nv29GatePassModal', '🚚 Item Wise Sales for Gate Pass (' + GVER + ')', '');
    renderGatePassPanel(m.body);
  }

  // ---- Loose & Damage INSIDE ERP (Synced Live with Outer Loose & Damage!) ----
  function renderErpLooseDamage(container) {
    var sub = 'entry';
    var draft = [];
    var curAd = todayAd();
    var msg = '';
    function draw() {
      var list = getLdList();
      var savedNames = {};
      list.forEach(function (x) { if (x.name) savedNames[x.name] = { addr: x.address || '', ref: x.partyMode || x.store || 'Customer' }; });
      (getS().customers || []).forEach(function (c) { if (c.name && !savedNames[c.name]) savedNames[c.name] = { addr: c.address || '', ref: 'Customer' }; });
      var prods = (getS().products || []).map(function (p) { return p.name || p.productName || ''; }).filter(Boolean);

      var bar =
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">' +
          '<button type="button" class="nv29-btn' + (sub==='entry'?'':' sec') + '" id="eldE">＋ New Entry</button>' +
          '<button type="button" class="nv29-btn' + (sub==='cash'?'':' sec') + '" id="eldCa">💵 Posted Cash</button>' +
          '<button type="button" class="nv29-btn' + (sub==='credit'?'':' sec') + '" id="eldCr">📝 Posted Credit</button>' +
          '<button type="button" class="nv29-btn' + (sub==='gp'?' green':' sec') + '" id="eldGp">🚚 Item Wise Sales for Gate Pass</button>' +
        '</div>' + (msg ? '<div class="nv29-note">' + esc(msg) + '</div>' : '');

      if (sub === 'gp') {
        container.innerHTML = bar + '<div id="eldGpWrap"></div>';
        renderGatePassPanel(container.querySelector('#eldGpWrap'));
      } else if (sub === 'cash' || sub === 'credit') {
        var modeName = sub === 'cash' ? 'Cash' : 'Credit';
        var rows = list.filter(function (x) { return (x.paymentType || 'Cash') === modeName; });
        container.innerHTML = bar + '<div class="nv29-card"><b>Posted ' + modeName + ' (' + rows.length + ')</b><br><br>' +
          (rows.length ? rows.map(function (d) {
            return '<div style="border:1px solid #cbd5e1;border-radius:6px;padding:8px;margin-bottom:8px">' +
              '<div style="font-weight:700;margin-bottom:4px">' + esc(d.ldNo || d.id) + ' · ' + esc(d.name) + (d.address ? ' (' + esc(d.address) + ')' : '') + ' · ' + esc(d.partyMode || d.store || 'Customer') + ' · ' + esc(d.ad || '') + ' / ' + esc(d.bs || '') + ' BS · Total: Rs. ' + money(d.total) + '</div>' +
              '<table><thead><tr><th>Product</th><th>Unit</th><th class="nv29-r">Qty</th><th class="nv29-r">Rate</th><th class="nv29-r">Amount</th></tr></thead><tbody>' +
              (d.lines || []).map(function (l) { return '<tr><td>' + esc(l.product) + '</td><td>' + esc(l.unit) + '</td><td class="nv29-r">' + num(l.qty) + '</td><td class="nv29-r">' + money(l.rate) + '</td><td class="nv29-r">' + money(l.amount) + '</td></tr>'; }).join('') +
              '</tbody></table></div>';
          }).join('') : '<div style="color:#64748b;padding:18px;text-align:center">No Posted ' + modeName + ' entries yet.</div>') +
        '</div>';
      } else {
        var tot = draft.reduce(function (a, b) { return a + num(b.amount); }, 0);
        container.innerHTML = bar +
          '<div class="nv29-card">' +
            '<div class="nv29-grid" style="grid-template-columns:repeat(auto-fit,minmax(175px,1fr))">' +
              dualDateField('eldDt', 'Date (AD ↔ BS)', curAd) +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Ref. Name *</label><select id="eldRef" style="width:100%">' + REF_TYPES.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Cash / Credit *</label><select id="eldPay" style="width:100%"><option>Cash</option><option>Credit</option></select></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Name *</label><input id="eldName" list="eldNamesList" placeholder="Saved or new name..." style="width:100%"><datalist id="eldNamesList">' + Object.keys(savedNames).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Address</label><input id="eldAddr" placeholder="Auto-fills or type..." style="width:100%"></div>' +
            '</div>' +
            '<div class="nv29-grid" style="grid-template-columns:2fr 95px 90px 100px 110px 110px;margin-top:8px">' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Product *</label><input id="eldProd" list="eldProdsList" placeholder="Product Name..." style="width:100%"><datalist id="eldProdsList">' + prods.map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Unit</label><select id="eldUnit" style="width:100%">' + UOMS.map(function (u) { return '<option>' + u + '</option>'; }).join('') + '</select></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Qty *</label><input id="eldQty" type="number" step="any" min="0" value="1" style="width:100%"></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Rate *</label><input id="eldRate" type="number" step="any" min="0" value="0" style="width:100%"></div>' +
              '<div><label style="display:block;font-size:11px;font-weight:700;color:#334155">Amount</label><input id="eldAmt" readonly value="0.00" style="width:100%;text-align:right;font-weight:700"></div>' +
              '<button type="button" class="nv29-btn" id="eldAdd">＋ Add Item</button>' +
            '</div>' +
          '</div>' +
          '<div class="nv29-card">' +
            '<table><thead><tr><th>#</th><th>Product</th><th>Unit</th><th class="nv29-r">Qty</th><th class="nv29-r">Rate</th><th class="nv29-r">Amount</th><th></th></tr></thead><tbody>' +
            (draft.length ? draft.map(function (l, i) { return '<tr><td>' + (i+1) + '</td><td>' + esc(l.product) + '</td><td>' + esc(l.unit) + '</td><td class="nv29-r">' + l.qty + '</td><td class="nv29-r">' + money(l.rate) + '</td><td class="nv29-r">' + money(l.amount) + '</td><td><button type="button" class="nv29-btn red sm" data-rm="' + i + '">✕</button></td></tr>'; }).join('') : '<tr><td colspan="7" style="text-align:center;color:#64748b;padding:12px">Add items above.</td></tr>') +
            '</tbody><tfoot><tr><td colspan="5" class="nv29-r"><b>TOTAL AMOUNT</b></td><td class="nv29-r"><b>Rs. ' + money(tot) + '</b></td><td></td></tr></tfoot></table>' +
            '<div style="margin-top:8px;display:flex;justify-content:flex-end"><button type="button" class="nv29-btn green" id="eldSave">💾 Save &amp; Post (Syncs with Main App)</button></div>' +
          '</div>';

        wireDualDate(container, 'eldDt', function (ad) { curAd = ad || todayAd(); });
        var nmEl = container.querySelector('#eldName');
        nmEl.oninput = function () {
          var hit = savedNames[nmEl.value.trim()];
          if (hit) {
            if (hit.addr) container.querySelector('#eldAddr').value = hit.addr;
            if (REF_TYPES.indexOf(hit.ref) >= 0) container.querySelector('#eldRef').value = hit.ref;
          }
        };
        var calc = function () {
          var a = num(container.querySelector('#eldQty').value) * num(container.querySelector('#eldRate').value);
          container.querySelector('#eldAmt').value = a.toFixed(2);
        };
        container.querySelector('#eldQty').oninput = calc;
        container.querySelector('#eldRate').oninput = calc;
        container.querySelector('#eldAdd').onclick = function () {
          var p = container.querySelector('#eldProd').value.trim();
          var q = num(container.querySelector('#eldQty').value);
          var r = num(container.querySelector('#eldRate').value);
          if (!p || q <= 0) { msg = '⚠️ Product और सही Qty लिखें।'; draw(); return; }
          draft.push({ product: p, unit: container.querySelector('#eldUnit').value, qty: q, rate: r, amount: Math.round(q * r * 100) / 100, narration: '' });
          msg = ''; draw();
        };
        container.querySelectorAll('[data-rm]').forEach(function (b) {
          b.onclick = function () { draft.splice(+b.dataset.rm, 1); draw(); };
        });
        container.querySelector('#eldSave').onclick = function () {
          var nm = container.querySelector('#eldName').value.trim();
          var rf = container.querySelector('#eldRef').value;
          var py = container.querySelector('#eldPay').value;
          if (!nm) { msg = '⚠️ Name भरें।'; draw(); return; }
          if (!draft.length) { msg = '⚠️ कम से कम एक Product जोड़ें।'; draw(); return; }
          var ad = container.querySelector('#eldDt_ad').value || todayAd();
          var totAmt = draft.reduce(function (a, b) { return a + num(b.amount); }, 0);
          var nextNo = 'LD-' + pad(list.length + 1);
          addLdRecord({
            id: 'LD-' + Date.now(), ldNo: nextNo, ad: ad, bs: adToBs(ad),
            partyMode: rf, store: rf, name: nm, address: container.querySelector('#eldAddr').value.trim(),
            paymentType: py, lines: draft.slice(), total: Math.round(totAmt * 100) / 100
          });
          draft = []; msg = '✅ ' + nextNo + ' Saved (Offline Local + Synced with Outer Loose & Damage)!'; draw();
        };
      }
      container.querySelector('#eldE').onclick = function () { sub = 'entry'; msg = ''; draw(); };
      container.querySelector('#eldCa').onclick = function () { sub = 'cash'; msg = ''; draw(); };
      container.querySelector('#eldCr').onclick = function () { sub = 'credit'; msg = ''; draw(); };
      container.querySelector('#eldGp').onclick = function () { sub = 'gp'; msg = ''; draw(); };
    }
    draw();
  }

  // ---- FULL OFFLINE ERP ACCOUNTING MODAL (No "Open Full ERP V1", No External Web Link) ----
  function openErpModal() {
    var tabs = [
      ['role', 'Role Center'],
      ['coa', 'Chart of Accounts'],
      ['journal', 'General Journal'],
      ['gl', 'G/L Entries'],
      ['audit', 'Audit Trail'],
      ['fin', 'TB / P&L / BS / 13% VAT'],
      ['ageing', 'ERP Ageing (Separate)'],
      ['ledger', 'Customers & Ledger'],
      ['ld', 'Loose & Damage & Gate Pass'],
      ['upd', 'Update Center'],
      ['manual', 'User Manual (PDF)']
    ];
    var m = makeModal('nv29ErpModal', '📒 New Vision ERP Accounting — Full Offline (' + GVER + ')',
      tabs.map(function (t, i) { return '<button type="button" class="nv29-tab' + (i===0?' active':'') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('')
    );
    var active = 'role';

    function showTab(tab) {
      active = tab;
      m.overlay.querySelectorAll('.nv29-tab').forEach(function (b) { b.classList.toggle('active', b.dataset.t === tab); });
      var b = m.body;
      var co = getCompany();

      if (tab === 'role') {
        var bills = getMainBills(true);
        var gl = getGl();
        var ld = getLdList();
        var q = getSyncQueue().length;
        var sUrl = localStorage.getItem(KEYS.syncUrl) || '';
        b.innerHTML =
          '<div class="nv29-kpi">' +
            '<div class="nv29-kpi-box"><small>Total Bills (Posted + Long)</small><b>' + bills.length + '</b></div>' +
            '<div class="nv29-kpi-box"><small>G/L Posted Lines</small><b>' + gl.length + '</b></div>' +
            '<div class="nv29-kpi-box"><small>Loose &amp; Damage Docs</small><b>' + ld.length + '</b></div>' +
            '<div class="nv29-kpi-box"><small>Offline Sync Queue</small><b>' + q + ' Pending</b></div>' +
          '</div>' +
          '<div class="nv29-card">' +
            '<h4 style="margin:0 0 8px">📶 Offline-First Data Center Auto-Sync</h4>' +
            '<p style="font-size:12px;color:#475569;margin:0 0 8px">इंटरनेट न होने पर सारा डेटा आपके कंप्यूटर / पेन ड्राइव में सुरक्षित रहता है। नीचे Data Center URL सेट होने पर इंटरनेट आते ही अपने आप सिंक हो जाएगा।</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
              '<input id="erpSyncUrl" value="' + esc(sUrl) + '" placeholder="Optional Data Center Sync API URL (https://...)" style="flex:1;min-width:260px">' +
              '<button type="button" class="nv29-btn" id="erpSaveSync">Save URL</button>' +
              '<button type="button" class="nv29-btn green" id="erpSyncNow">Sync Now</button>' +
            '</div>' +
            '<div id="erpSyncMsg" style="margin-top:6px;font-size:11.5px;color:#0f766e;font-weight:600">Last Sync: ' + esc(localStorage.getItem(KEYS.lastSync) || 'Local Only') + '</div>' +
          '</div>' +
          '<div class="nv29-card" style="display:flex;flex-wrap:wrap;gap:8px">' +
            '<button type="button" class="nv29-btn" data-jump="journal">＋ General Journal</button>' +
            '<button type="button" class="nv29-btn green" data-jump="ld">🚚 Loose &amp; Damage + Gate Pass</button>' +
            '<button type="button" class="nv29-btn blue" data-jump="ageing">📊 ERP Ageing</button>' +
            '<button type="button" class="nv29-btn sec" data-jump="fin">📈 TB / P&amp;L / BS / VAT</button>' +
          '</div>';
        b.querySelectorAll('[data-jump]').forEach(function (btn) { btn.onclick = function () { showTab(btn.dataset.jump); }; });
        b.querySelector('#erpSaveSync').onclick = function () {
          localStorage.setItem(KEYS.syncUrl, b.querySelector('#erpSyncUrl').value.trim());
          updateSyncStatusBadges();
          b.querySelector('#erpSyncMsg').textContent = '✅ Sync URL saved locally.';
        };
        b.querySelector('#erpSyncNow').onclick = async function () {
          var r = await tryAutoSync(true);
          b.querySelector('#erpSyncMsg').textContent = r.ok ? ('✅ Synced ' + r.count + ' records!') : ('ℹ️ Kept safely on computer (' + r.reason + ')');
        };
      } else if (tab === 'coa') {
        var coa = getCoa(), gl2 = getGl();
        var bal = {};
        gl2.forEach(function (g) { bal[g.accountCode] = (bal[g.accountCode] || 0) + num(g.debit) - num(g.credit); });
        b.innerHTML = '<div class="nv29-card"><b>Chart of Accounts (Nepal)</b><table><thead><tr><th>Code</th><th>Account Name</th><th>Category</th><th>Normal</th><th class="nv29-r">Net Balance (Dr+)</th></tr></thead><tbody>' +
          coa.map(function (c) { return '<tr><td><b>' + esc(c.code) + '</b></td><td>' + esc(c.name) + '</td><td>' + esc(c.category) + '</td><td>' + esc(c.normal) + '</td><td class="nv29-r">' + money(bal[c.code] || 0) + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
      } else if (tab === 'journal') {
        var coaJ = getCoa();
        var opts = coaJ.map(function (c) { return '<option value="' + esc(c.code) + '">' + esc(c.code + ' - ' + c.name) + '</option>'; }).join('');
        b.innerHTML = '<div class="nv29-card">' +
          '<div class="nv29-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">' +
            '<div><label style="display:block;font-size:11px;font-weight:700">Template</label><select id="jvType" style="width:100%"><option>General Journal (JV)</option><option>Payment Voucher (PV)</option><option>Receipt Voucher (RV)</option><option>Contra Voucher</option><option>Credit Note (CN)</option><option>Debit Note (DN)</option></select></div>' +
            dualDateField('jvDt', 'Posting Date (AD ↔ BS)', todayAd()) +
            '<div><label style="display:block;font-size:11px;font-weight:700">Narration</label><input id="jvNarr" placeholder="Journal narration..." style="width:100%"></div>' +
          '</div><br>' +
          '<table><thead><tr><th>Account</th><th>Description</th><th class="nv29-r">Debit</th><th class="nv29-r">Credit</th></tr></thead><tbody>' +
            '<tr><td><select id="jvA1" style="width:100%">' + opts + '</select></td><td><input id="jvD1" style="width:100%"></td><td><input id="jvDr1" type="number" step="0.01" value="0" style="width:100%;text-align:right"></td><td><input id="jvCr1" type="number" step="0.01" value="0" style="width:100%;text-align:right"></td></tr>' +
            '<tr><td><select id="jvA2" style="width:100%">' + opts + '</select></td><td><input id="jvD2" style="width:100%"></td><td><input id="jvDr2" type="number" step="0.01" value="0" style="width:100%;text-align:right"></td><td><input id="jvCr2" type="number" step="0.01" value="0" style="width:100%;text-align:right"></td></tr>' +
          '</tbody></table>' +
          '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="nv29-btn sec" id="jvAuto">Auto-Balance Line 2</button><button type="button" class="nv29-btn green" id="jvPost">Post Voucher to G/L</button><span id="jvMsg" style="font-size:12px;font-weight:700;align-self:center"></span></div>' +
        '</div>';
        wireDualDate(b, 'jvDt', null);
        b.querySelector('#jvAuto').onclick = function () {
          var dr1 = num(b.querySelector('#jvDr1').value), cr1 = num(b.querySelector('#jvCr1').value);
          b.querySelector('#jvDr2').value = cr1.toFixed(2);
          b.querySelector('#jvCr2').value = dr1.toFixed(2);
        };
        b.querySelector('#jvPost').onclick = function () {
          try {
            var a1 = b.querySelector('#jvA1'), a2 = b.querySelector('#jvA2');
            var ad = b.querySelector('#jvDt_ad').value || todayAd();
            postGlEntry({ dateAd: ad, dateBs: adToBs(ad), voucherNo: 'JV-' + Date.now().toString().slice(-5), voucherType: b.querySelector('#jvType').value, narration: b.querySelector('#jvNarr').value }, [
              { accountCode: a1.value, accountName: a1.options[a1.selectedIndex].text, description: b.querySelector('#jvD1').value, debit: num(b.querySelector('#jvDr1').value), credit: num(b.querySelector('#jvCr1').value) },
              { accountCode: a2.value, accountName: a2.options[a2.selectedIndex].text, description: b.querySelector('#jvD2').value, debit: num(b.querySelector('#jvDr2').value), credit: num(b.querySelector('#jvCr2').value) }
            ]);
            b.querySelector('#jvMsg').textContent = '✅ Posted to G/L (Offline Saved)!';
          } catch (e) { b.querySelector('#jvMsg').textContent = '⚠️ ' + e.message; }
        };
      } else if (tab === 'gl') {
        var glList = getGl();
        b.innerHTML = '<div class="nv29-card"><b>General Ledger Entries (' + glList.length + ')</b><table><thead><tr><th>#</th><th>Date (AD/BS)</th><th>Voucher</th><th>Type</th><th>Account</th><th>Description</th><th class="nv29-r">Debit</th><th class="nv29-r">Credit</th></tr></thead><tbody>' +
          (glList.length ? glList.map(function (g) { return '<tr><td>' + g.entryNo + '</td><td>' + esc(g.dateAd) + ' / ' + esc(g.dateBs) + '</td><td><b>' + esc(g.voucherNo) + '</b></td><td>' + esc(g.voucherType) + '</td><td>' + esc(g.accountName || g.accountCode) + '</td><td>' + esc(g.description) + '</td><td class="nv29-r">' + money(g.debit) + '</td><td class="nv29-r">' + money(g.credit) + '</td></tr>'; }).join('') : '<tr><td colspan="8" style="text-align:center;padding:18px;color:#64748b">No G/L entries posted yet.</td></tr>') +
        '</tbody></table></div>';
      } else if (tab === 'audit') {
        var aud = loadJ(KEYS.audit, []);
        b.innerHTML = '<div class="nv29-card"><b>Audit Trail (' + aud.length + ')</b><table><thead><tr><th>Timestamp</th><th>Action</th><th>Details</th></tr></thead><tbody>' +
          (aud.length ? aud.map(function (a) { return '<tr><td>' + esc(a.ts.replace('T',' ').slice(0,19)) + '</td><td><b>' + esc(a.action) + '</b></td><td>' + esc(a.detail) + '</td></tr>'; }).join('') : '<tr><td colspan="3" style="text-align:center;padding:18px;color:#64748b">No audit events yet.</td></tr>') +
        '</tbody></table></div>';
      } else if (tab === 'fin') {
        var glF = getGl(), coaF = getCoa(), tDr = 0, tCr = 0, rev = 0, exp = 0, vatOut = 0, vatIn = 0;
        var mapF = {};
        glF.forEach(function (g) {
          mapF[g.accountCode] = mapF[g.accountCode] || { dr: 0, cr: 0 };
          mapF[g.accountCode].dr += num(g.debit); mapF[g.accountCode].cr += num(g.credit);
          tDr += num(g.debit); tCr += num(g.credit);
          if (String(g.accountCode).startsWith('4')) rev += num(g.credit) - num(g.debit);
          if (String(g.accountCode).startsWith('5')) exp += num(g.debit) - num(g.credit);
          if (g.accountCode === '2200') vatOut += num(g.credit) - num(g.debit);
          if (g.accountCode === '1400') vatIn += num(g.debit) - num(g.credit);
        });
        b.innerHTML =
          '<div class="nv29-kpi">' +
            '<div class="nv29-kpi-box"><small>Total Revenue</small><b>Rs. ' + money(rev) + '</b></div>' +
            '<div class="nv29-kpi-box"><small>Total Expenses</small><b>Rs. ' + money(exp) + '</b></div>' +
            '<div class="nv29-kpi-box"><small>Net Profit / (Loss)</small><b>Rs. ' + money(rev - exp) + '</b></div>' +
            '<div class="nv29-kpi-box"><small>Net 13% VAT Payable</small><b>Rs. ' + money(vatOut - vatIn) + '</b></div>' +
          '</div>' +
          '<div class="nv29-card"><b>Trial Balance</b><table><thead><tr><th>Code</th><th>Account</th><th class="nv29-r">Debit</th><th class="nv29-r">Credit</th></tr></thead><tbody>' +
            coaF.map(function (c) { var x = mapF[c.code] || { dr:0, cr:0 }; return '<tr><td>' + esc(c.code) + '</td><td>' + esc(c.name) + '</td><td class="nv29-r">' + money(x.dr) + '</td><td class="nv29-r">' + money(x.cr) + '</td></tr>'; }).join('') +
          '</tbody><tfoot><tr style="background:#e2e8f0;font-weight:800"><td colspan="2" class="nv29-r">TOTAL</td><td class="nv29-r">' + money(tDr) + '</td><td class="nv29-r">' + money(tCr) + '</td></tr></tfoot></table></div>';
      } else if (tab === 'ageing') {
        renderAgeingPanel(b, 'ERP Aged Accounts Receivable (Separate)');
      } else if (tab === 'ledger') {
        var billsL = getMainBills(true);
        var adjs = loadJ(KEYS.credits, []);
        b.innerHTML = '<div class="nv29-card"><b>Customers &amp; Ledger (⋮ Actions: Apply / Unapply / Edit MR/CM / Credit Memo / Delete PIN)</b>' +
          '<table><thead><tr><th>Date</th><th>Bill No</th><th>Party</th><th>Type</th><th class="nv29-r">Amount</th><th>Actions (⋮)</th></tr></thead><tbody>' +
          (billsL.length ? billsL.map(function (x, i) {
            return '<tr><td>' + esc(x.dateAd) + '</td><td><b>' + esc(x.billNo) + '</b></td><td>' + esc(x.party) + '</td><td>' + esc(x.type) + '</td><td class="nv29-r">' + money(x.billAmt) + '</td>' +
              '<td><select data-act="' + i + '" style="height:24px;font-size:11px"><option value="">⋮ Choose...</option><option value="apply">Apply Payment (MR)</option><option value="unapply">Unapply Last</option><option value="cm">Create Credit Memo</option><option value="del">Delete Adj (PIN)</option></select></td></tr>';
          }).join('') : '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b">No bills found yet.</td></tr>') +
          '</tbody></table><div id="ledMsg" style="margin-top:8px;font-size:12px;font-weight:700;color:#0f766e">Saved MR/CM Adjustments: ' + adjs.length + '</div></div>';
        b.querySelectorAll('[data-act]').forEach(function (sel) {
          sel.onchange = function () {
            var act = sel.value; sel.value = '';
            var bill = billsL[+sel.dataset.act];
            if (!act || !bill) return;
            var msgEl = b.querySelector('#ledMsg');
            var listA = loadJ(KEYS.credits, []);
            if (act === 'apply') {
              listA.push({ billNo: bill.billNo, party: bill.party, amt: bill.billAmt, ad: todayAd(), kind: 'MR' });
              saveJ(KEYS.credits, listA); logAudit('APPLY', 'Applied MR on ' + bill.billNo);
              msgEl.textContent = '✅ Applied MR on ' + bill.billNo + ' (Saved locally)';
            } else if (act === 'unapply') {
              var next = listA.filter(function (a) { return a.billNo !== bill.billNo; });
              saveJ(KEYS.credits, next); logAudit('UNAPPLY', 'Unapplied ' + bill.billNo);
              msgEl.textContent = '✅ Unapplied adjustments on ' + bill.billNo;
            } else if (act === 'cm') {
              listA.push({ billNo: bill.billNo, party: bill.party, amt: Math.round(bill.billAmt * 100) / 100, ad: todayAd(), kind: 'CM' });
              saveJ(KEYS.credits, listA); logAudit('CM', 'Created Credit Memo for ' + bill.billNo);
              msgEl.textContent = '✅ Credit Memo linked to ' + bill.billNo;
            } else if (act === 'del') {
              msgEl.textContent = '🔒 Protected by PIN — use Setup/PIN to clear individual entries.';
            }
          };
        });
      } else if (tab === 'ld') {
        renderErpLooseDamage(b);
      } else if (tab === 'upd') {
        b.innerHTML = '<div class="nv29-card">' +
          '<h4 style="margin:0 0 8px">🔄 Online Update Center (' + GVER + ' / v' + VER + ')</h4>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="u29Url" value="' + esc(DEFAULT_MANIFEST) + '" style="flex:1;min-width:260px"><button type="button" class="nv29-btn" id="u29Check">Check Update</button></div>' +
          '<div id="u29Out" style="margin-top:8px;font-size:12px;font-weight:600"></div>' +
          '<hr style="margin:12px 0;border:0;border-top:1px solid #cbd5e1">' +
          '<div><label style="display:block;font-size:11.5px;font-weight:700;margin-bottom:4px">Upload Local Update (.js Patch)</label><input type="file" id="u29File" accept=".js"></div>' +
        '</div>';
        b.querySelector('#u29Check').onclick = async function () {
          var out = b.querySelector('#u29Out');
          out.textContent = 'Checking server (8s timeout)...';
          try {
            var ac = new AbortController();
            var tm = setTimeout(function () { ac.abort(); }, 8000);
            var r = await fetch(b.querySelector('#u29Url').value.trim() + '?t=' + Date.now(), { cache: 'no-store', signal: ac.signal });
            clearTimeout(tm);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            var j = await r.json();
            out.innerHTML = '✅ Server v<b>' + esc(j.version) + '</b> · ' + (j.exeUrl ? '<a href="' + esc(j.exeUrl) + '" target="_blank">EXE</a> ' : '') + (j.apkUrl ? '<a href="' + esc(j.apkUrl) + '" target="_blank">APK</a> ' : '') + (j.patchUrl ? '<a href="' + esc(j.patchUrl) + '" target="_blank">Patch</a>' : '');
          } catch (e) { out.textContent = 'ℹ️ Offline or unreachable (' + (e.message || e) + ') — App works 100% offline.'; }
        };
        b.querySelector('#u29File').onchange = function () {
          var f = this.files && this.files[0];
          if (!f) return;
          var rd = new FileReader();
          rd.onload = function () {
            try { new Function(String(rd.result || '')); localStorage.setItem('nv_live_patch_code', String(rd.result || '')); b.querySelector('#u29Out').textContent = '✅ Valid JS patch saved! Restart app to apply.'; }
            catch (e) { b.querySelector('#u29Out').textContent = '❌ Invalid JS file: ' + e.message; }
          };
          rd.readAsText(f);
        };
      } else if (tab === 'manual') {
        b.innerHTML = '<div class="nv29-card">' +
          '<button type="button" class="nv29-btn green" id="manPrint">🖨️ Print / Save PDF Manual</button><br><br>' +
          '<div id="manBody">' +
            '<h3>' + esc(co.name) + ' — New Vision All in One ' + GVER + ' User Manual</h3>' +
            '<ol style="line-height:1.8;font-size:12.5px">' +
              '<li><b>ERP Accounting:</b> Dashboard पर Mail के बगल में <b>ERP Accounting</b> खोलें। यह पूरी तरह Offline चलता है।</li>' +
              '<li><b>Ageing Report:</b> Mail के बगल में <b>Ageing Report</b> में AD ↔ BS कैलेंडर से सभी Posted व Long Bills देखें।</li>' +
              '<li><b>Loose &amp; Damage:</b> Ref. Name में 4 विकल्प हैं — Customer, Office Staff, Traffic, Temple Donation। सभी के लिए Cash/Credit व Rate/Amount चालू हैं।</li>' +
              '<li><b>Item Wise Sales for Gate Pass:</b> Ref. Name = All पर Product + Rate + Unit के अनुसार Total Qty दिखेगी; किसी एक को चुनने पर पूरी Detail + Loading Summary।</li>' +
              '<li><b>Pen Drive Backup:</b> G:\\New Vision App V29 PC &amp; Android\\Run_From_PenDrive.bat डबल क्लिक करके सीधे पेन ड्राइव से चलाएँ।</li>' +
            '</ol>' +
          '</div></div>';
        b.querySelector('#manPrint').onclick = function () {
          printHtml('<!doctype html><html><head><meta charset="utf-8"><title>User Manual</title></head><body style="font-family:Segoe UI,Arial,sans-serif">' + b.querySelector('#manBody').innerHTML + '</body></html>');
        };
      }
    }

    m.overlay.querySelectorAll('.nv29-tab').forEach(function (btn) {
      btn.onclick = function () { showTab(btn.dataset.t); };
    });
    showTab('role');
  }

  // ---- Inject Dashboard Quick Access Tiles right next to Mail + Gate Pass button inside Loose & Damage ----
  function syncDashboardTiles() {
    var qa = document.getElementById('quickAccessGrid');
    if (qa && !qa.querySelector('[data-qa="nvErpAccountingBtn"]')) {
      var erpBtn = document.createElement('button');
      erpBtn.type = 'button';
      erpBtn.className = 'quick-access-item nv29-qa-erp';
      erpBtn.setAttribute('data-qa', 'nvErpAccountingBtn');
      erpBtn.innerHTML = '<span class="qa-icon">📒</span><span class="qa-label">ERP Accounting</span>';
      erpBtn.onclick = openErpModal;

      var ageBtn = document.createElement('button');
      ageBtn.type = 'button';
      ageBtn.className = 'quick-access-item nv29-qa-age';
      ageBtn.setAttribute('data-qa', 'nvOuterAgeingBtn');
      ageBtn.innerHTML = '<span class="qa-icon">📊</span><span class="qa-label">Ageing Report</span>';
      ageBtn.onclick = openOuterAgeingModal;

      var mail = qa.querySelector('[data-qa="gmailBtn"]');
      if (mail && mail.nextSibling) { qa.insertBefore(ageBtn, mail.nextSibling); qa.insertBefore(erpBtn, ageBtn); }
      else if (mail) { qa.appendChild(erpBtn); qa.appendChild(ageBtn); }
      else { qa.appendChild(erpBtn); qa.appendChild(ageBtn); }
    }
    var oldBar = document.getElementById('nv-v28-bar');
    if (oldBar) oldBar.remove();
  }

  function syncLooseDamageUi() {
    var body = document.getElementById('looseDamageBody');
    if (!body) return;
    var hg = body.querySelector('.ld-home-grid');
    if (hg && !document.getElementById('nvLdGatePassHomeBtn')) {
      var b1 = document.createElement('button');
      b1.id = 'nvLdGatePassHomeBtn'; b1.type = 'button';
      b1.className = 'btn green ld-home-btn nv29-ld-gp-btn';
      b1.textContent = '🚚 Item Wise Sales for Gate Pass';
      b1.onclick = openGatePassModal;
      hg.appendChild(b1);
    }
    var tb = body.querySelector('.apo-tab-bar');
    if (tb && !document.getElementById('nvLdGatePassTabBtn')) {
      var b2 = document.createElement('button');
      b2.id = 'nvLdGatePassTabBtn'; b2.type = 'button';
      b2.className = 'btn green small nv29-ld-gp-btn';
      b2.textContent = '🚚 Item Wise Sales for Gate Pass';
      b2.onclick = openGatePassModal;
      tb.appendChild(b2);
    }
    // Ensure 4 Ref. Name options & Cash/Credit + Rate/Amount unlocked even if apo_p2 re-renders
    var pm = document.getElementById('ldPartyMode');
    if (pm) {
      REF_TYPES.forEach(function (t) {
        if (!Array.prototype.some.call(pm.options, function (o) { return o.value === t; })) {
          var op = document.createElement('option'); op.value = t; op.textContent = t; pm.appendChild(op);
        }
      });
    }
    var pay = document.getElementById('ldPayType');
    if (pay) {
      var cashOpt = pay.querySelector('option[value="Cash"]');
      if (cashOpt) cashOpt.disabled = false;
    }
    var rw = document.getElementById('ldRateWrap'), aw = document.getElementById('ldAmountWrap');
    if (rw) rw.style.display = '';
    if (aw) aw.style.display = '';
  }

  function boot() {
    injectStyles();
    syncDashboardTiles();
    syncLooseDamageUi();
    setInterval(function () {
      syncDashboardTiles();
      syncLooseDamageUi();
    }, 900);
    // Expose helpers
    window.openNvErpModal = openErpModal;
    window.openNvAgeingModal = openOuterAgeingModal;
    window.openNvGatePassModal = openGatePassModal;
    // Bump visible version badges
    var vt = document.querySelectorAll('.version, #appVersionBadge, .ver-text');
    for (var i = 0; i < vt.length; i++) {
      if (/G2\.6\d\d|2\.6\.\d\d/.test(vt[i].textContent || '')) {
        vt[i].textContent = vt[i].textContent.replace(/G2\.6\d\d/g, GVER).replace(/2\.6\.\d\d/g, VER);
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();