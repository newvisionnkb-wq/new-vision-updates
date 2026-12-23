/* === NV_V27_MASTER_START === */
(function () {
  'use strict';
  if (window.__NV_V27_MASTER_VER === '2.6.60') return;
  window.__NV_V27_MASTER_VER = '2.6.60';
  window.appVersion = '2.6.60';

  const NV_VER = '2.6.60';
  const NV_GVER = 'G2.660';
  const NV_OTP_URL = 'https://script.google.com/macros/s/AKfycbzlCvL-NkD-OSx7zTjMZqghKPsOpEmqUc3z6eaf3itvcL_WI3RkljM8VmYdlG01uZMsFQ/exec';
  const NV_DEFAULT_VER_URL = 'https://raw.githubusercontent.com/newvisionnb-wq/new-vision-updates/refs/heads/main/version.json';
  const isAndroid = /Android/i.test(navigator.userAgent || '') || !!window.AndroidBridge;

  try {
    if (localStorage.getItem('nv_stack_cleaned_v') !== NV_VER) {
      localStorage.removeItem('apo_patch_stack');
      localStorage.removeItem('apo_live_patch');
      localStorage.setItem('nv_stack_cleaned_v', NV_VER);
    }
  } catch (e) {}

  function getS() {
    try {
      if (typeof window.getNvState === 'function') {
        const gs = window.getNvState();
        if (gs && typeof gs === 'object') return gs;
      }
      if (typeof window.state === 'object' && window.state) return window.state;
      const evState = (0, eval)('typeof state !== "undefined" ? state : null');
      if (evState && typeof evState === 'object') return evState;
      if (typeof window._state === 'object' && window._state) return window._state;
      const rawLs = localStorage.getItem('allProductOrderState') || localStorage.getItem('apo_state') || '';
      if (rawLs && rawLs.startsWith('{')) return JSON.parse(rawLs);
    } catch (e) {}
    return {};
  }
  function doSave() {
    try {
      if (typeof window.nvSaveState === 'function') { window.nvSaveState(); return; }
      if (typeof window._nvOrigSaveFn === 'function') { window._nvOrigSaveFn(); return; }
      const evSave = (0, eval)('typeof save === "function" ? save : null');
      if (typeof evSave === 'function') { evSave(); return; }
      if (typeof window.save === 'function') window.save();
    } catch (e) {}
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    const cleaned = String(v == null ? '' : v).replace(/[^0-9.\-]/g, '');
    const n = parseFloat(cleaned);
    return isFinite(n) ? n : 0;
  }
  function fmtAmt(v) {
    return num(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtBal(v) {
    const n = num(v);
    if (Math.abs(n) < 0.005) return '<span>0.00</span>';
    if (n < 0) return '<span style="color:#15803d;font-weight:800">Rs. ' + fmtAmt(Math.abs(n)) + ' Cr</span>';
    return '<span style="color:#b91c1c;font-weight:800">Rs. ' + fmtAmt(n) + ' Dr</span>';
  }
  function todayAd() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yestAd() {
    const d = new Date(); d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  window.nvCmAmt = function (cm) {
    if (!cm) return 0;
    const candidates = [cm.total, cm.grandTotal, cm.netTotal, cm.amount, cm.creditAmount, cm.returnAmount, cm.billTotal, cm.netAmount, cm.taxableTotal, cm.subTotal];
    for (let i = 0; i < candidates.length; i++) {
      const val = num(candidates[i]);
      if (val > 0) return val;
    }
    const items = Array.isArray(cm.items) ? cm.items : (Array.isArray(cm.lines) ? cm.lines : []);
    if (items.length) {
      const sum = items.reduce((acc, it) => {
        if (!it) return acc;
        return acc + num(it.amount || it.total || it.lineTotal || it.netAmount || (num(it.qty || it.quantity || 0) * num(it.rate || it.price || 0)));
      }, 0);
      if (sum > 0) return sum;
    }
    return 0;
  };
  function nvBillAmt(b) {
    if (!b) return 0;
    const candidates = [b.total, b.grandTotal, b.netTotal, b.billAmount, b.amount, b.grossTotal, b.payable, b.subTotal];
    for (let i = 0; i < candidates.length; i++) {
      const val = num(candidates[i]);
      if (val > 0) return val;
    }
    const items = Array.isArray(b.items) ? b.items : (Array.isArray(b.lines) ? b.lines : []);
    if (items.length) {
      const sum = items.reduce((acc, it) => {
        if (!it) return acc;
        return acc + num(it.amount || it.total || it.lineTotal || it.netAmount || (num(it.qty || it.quantity || 0) * num(it.rate || it.price || 0)));
      }, 0);
      if (sum > 0) return sum;
    }
    return 0;
  }

  setTimeout(() => {
    try {
      const s = getS();
      if (s && typeof s === 'object') {
        s.settings = s.settings || {};
        s.version = NV_VER;
        if (!s.settings.otpWebhookUrl || /YOUR_SCRIPT_ID/i.test(s.settings.otpWebhookUrl) || s.settings.otpWebhookUrl !== NV_OTP_URL) {
          s.settings.otpWebhookUrl = NV_OTP_URL;
        }
        if (!s.settings.cloudVersionUrl) s.settings.cloudVersionUrl = NV_DEFAULT_VER_URL;
      }
    } catch (e) {}
  }, 300);

  function syncVersionText() {
    try {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = w.nextNode())) {
        const t = node.nodeValue;
        if (!t) continue;
        if (/G2\.6\d{2}|v2\.6\.(?:2[0-9]|5[0-7])\b/i.test(t)) {
          node.nodeValue = t.replace(/G2\.6\d{2}/g, NV_GVER).replace(/v2\.6\.(?:2[0-9]|5[0-7])\b/gi, 'v' + NV_VER);
        }
      }
    } catch (e) {}
  }
  setTimeout(syncVersionText, 400);
  setTimeout(syncVersionText, 1500);

  const BS_DATA = {
    2075:[31,31,32,31,31,31,30,29,30,29,30,30], 2076:[31,32,31,32,31,30,30,30,29,29,30,30],
    2077:[31,32,31,32,31,30,30,30,29,30,29,31], 2078:[31,31,31,32,31,31,30,29,30,29,30,30],
    2079:[31,31,32,31,31,31,30,29,30,29,30,30], 2080:[31,32,31,32,31,30,30,30,29,29,30,30],
    2081:[31,32,31,32,31,30,30,30,29,30,29,31], 2082:[31,31,32,31,31,31,30,29,30,29,30,30],
    2083:[31,31,32,31,31,31,30,29,30,29,30,30], 2084:[31,32,31,32,31,30,30,30,29,29,30,30],
    2085:[31,32,31,32,31,30,30,30,29,30,29,31], 2086:[31,31,32,31,31,31,30,29,30,29,30,30],
    2087:[31,31,32,31,31,31,30,29,30,29,30,30], 2088:[31,32,31,32,31,30,30,30,29,29,30,30],
    2089:[31,32,31,32,31,30,30,30,29,30,29,31], 2090:[31,31,32,31,31,31,30,29,30,29,30,30]
  };
  const BS_MONTHS = ['बैशाख','जेठ','असार','साउन','भदौ','असोज','कार्तिक','मंसिर','पुष','माघ','फागुन','चैत'];
  const REF_AD = Date.UTC(2018, 3, 14);

  function adToBs(adStr) {
    if (!adStr || !/^\d{4}-\d{2}-\d{2}$/.test(adStr)) return '';
    const p = adStr.split('-').map(Number);
    let days = Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - REF_AD) / 86400000);
    if (days < 0) return '';
    let by = 2075;
    while (BS_DATA[by]) {
      const yrDays = BS_DATA[by].reduce((a, b) => a + b, 0);
      if (days < yrDays) break;
      days -= yrDays; by++;
    }
    if (!BS_DATA[by]) return '';
    let bm = 0;
    while (bm < 12 && days >= BS_DATA[by][bm]) { days -= BS_DATA[by][bm]; bm++; }
    return by + '-' + String(bm + 1).padStart(2, '0') + '-' + String(days + 1).padStart(2, '0');
  }
  function bsToAd(bsStr) {
    if (!bsStr || !/^\d{4}-\d{2}-\d{2}$/.test(bsStr)) return '';
    const p = bsStr.split('-').map(Number);
    const by = p[0], bm = p[1], bd = p[2];
    if (!BS_DATA[by] || bm < 1 || bm > 12 || bd < 1 || bd > BS_DATA[by][bm - 1]) return '';
    let days = 0;
    for (let y = 2075; y < by; y++) { if (!BS_DATA[y]) return ''; days += BS_DATA[y].reduce((a, b) => a + b, 0); }
    for (let m = 0; m < bm - 1; m++) days += BS_DATA[by][m];
    days += (bd - 1);
    const d = new Date(REF_AD + days * 86400000);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  window.nvAdToBs = adToBs;
  window.nvBsToAd = bsToAd;

  function openNepaliPicker(anchorEl, currentBs, onSelect) {
    document.getElementById('nvNepCalPop')?.remove();
    const cur = (currentBs && /^\d{4}-\d{2}-\d{2}$/.test(currentBs)) ? currentBs.split('-').map(Number) : (adToBs(todayAd()) || '2083-09-07').split('-').map(Number);
    let vy = BS_DATA[cur[0]] ? cur[0] : 2083;
    let vm = cur[1] - 1;
    const pop = document.createElement('div');
    pop.id = 'nvNepCalPop';
    pop.style.cssText = 'position:fixed;z-index:999999;background:#fff;border:1px solid #94a3b8;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.25);padding:10px;width:258px;font-family:inherit;color:#0f172a;';
    const r = anchorEl.getBoundingClientRect();
    pop.style.top = Math.min(window.innerHeight - 290, r.bottom + 4) + 'px';
    pop.style.left = Math.max(8, Math.min(window.innerWidth - 270, r.left)) + 'px';
    function renderCal() {
      const mDays = (BS_DATA[vy] && BS_DATA[vy][vm]) || 30;
      const firstAd = bsToAd(vy + '-' + String(vm + 1).padStart(2, '0') + '-01');
      const startWd = firstAd ? new Date(firstAd + 'T00:00:00').getDay() : 0;
      let cells = '';
      for (let i = 0; i < startWd; i++) cells += '<span></span>';
      for (let d = 1; d <= mDays; d++) {
        const val = vy + '-' + String(vm + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        const active = val === currentBs;
        cells += '<button type="button" data-bs="' + val + '" style="border:none;border-radius:6px;padding:4px 0;cursor:pointer;font-size:12px;background:' + (active ? '#16a34a' : '#f1f5f9') + ';color:' + (active ? '#fff' : '#0f172a') + ';font-weight:' + (active ? '700' : '500') + '">' + d + '</button>';
      }
      pop.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
          '<button type="button" id="nvCalPrev" style="border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:2px 8px;cursor:pointer">◀</button>' +
          '<b style="font-size:13px">' + BS_MONTHS[vm] + ' ' + vy + '</b>' +
          '<button type="button" id="nvCalNext" style="border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:2px 8px;cursor:pointer">▶</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;font-size:11px;text-align:center;color:#64748b;margin-bottom:4px"><span>आ</span><span>सो</span><span>मं</span><span>बु</span><span>बि</span><span>शु</span><span>श</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">' + cells + '</div>' +
        '<div style="display:flex;justify-content:space-between;margin-top:8px"><button type="button" id="nvCalToday" style="border:none;background:#0284c7;color:#fff;border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer">आज</button><button type="button" id="nvCalClose" style="border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer">बन्द</button></div>';
      pop.querySelector('#nvCalPrev').onclick = () => { vm--; if (vm < 0) { vm = 11; if (BS_DATA[vy - 1]) vy--; } renderCal(); };
      pop.querySelector('#nvCalNext').onclick = () => { vm++; if (vm > 11) { vm = 0; if (BS_DATA[vy + 1]) vy++; } renderCal(); };
      pop.querySelector('#nvCalToday').onclick = () => { const tb = adToBs(todayAd()); onSelect(tb); pop.remove(); };
      pop.querySelector('#nvCalClose').onclick = () => pop.remove();
      pop.querySelectorAll('[data-bs]').forEach(b => b.onclick = () => { onSelect(b.dataset.bs); pop.remove(); });
    }
    renderCal();
    document.body.appendChild(pop);
    setTimeout(() => {
      const outside = (ev) => { if (!pop.contains(ev.target) && ev.target !== anchorEl) { pop.remove(); document.removeEventListener('mousedown', outside); } };
      document.addEventListener('mousedown', outside);
    }, 30);
  }

  function makeBsBoxHtml(id, placeholder) {
    return '<span style="position:relative;display:inline-flex;align-items:center">' +
      '<input id="' + id + '" type="text" placeholder="' + (placeholder || 'YYYY-MM-DD') + '" style="width:118px;padding:4px 24px 4px 6px;border:1px solid #94a3b8;border-radius:6px;font-size:12px;background:#fff">' +
      '<button type="button" data-bspick="' + id + '" title="Nepali Calendar" style="position:absolute;right:3px;border:none;background:transparent;cursor:pointer;font-size:13px;padding:0;line-height:1">📅</button>' +
    '</span>';
  }
  function bindAdBsPair(adId, bsId, onChange) {
    const adEl = document.getElementById(adId), bsEl = document.getElementById(bsId);
    if (!adEl || !bsEl) return;
    adEl.onchange = () => { bsEl.value = adEl.value ? adToBs(adEl.value) : ''; if (onChange) onChange(); };
    bsEl.onchange = () => { const v = bsEl.value.trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) adEl.value = bsToAd(v) || adEl.value; if (onChange) onChange(); };
    const btn = bsEl.parentElement && bsEl.parentElement.querySelector('[data-bspick="' + bsId + '"]');
    if (btn) btn.onclick = (e) => {
      e.preventDefault(); e.stopPropagation();
      openNepaliPicker(bsEl, bsEl.value.trim(), (pickedBs) => {
        bsEl.value = pickedBs;
        const conv = bsToAd(pickedBs);
        if (conv) adEl.value = conv;
        if (onChange) onChange();
      });
    };
  }

  if (!document.getElementById('nvV27Style')) {
    const st = document.createElement('style');
    st.id = 'nvV27Style';
    st.textContent =
      '.nv-cle-tab{padding:5px 10px;border-radius:7px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e293b;font-size:12px;font-weight:700;cursor:pointer;}' +
      '.nv-cle-tab.active{background:#0284c7;border-color:#0284c7;color:#fff;}' +
      '.nv-dot-btn{border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:2px 7px;font-weight:900;cursor:pointer;line-height:1.1;}' +
      '.nv-dot-btn:hover{background:#e2e8f0;}' +
      '#colBankSingle{width:100%;padding:6px 10px;border:1px solid #94a3b8;border-radius:8px;background:#fff;font-size:13px;}' +
      '.nv-upd-tab{padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-size:12px;font-weight:700;cursor:pointer;}' +
      '.nv-upd-tab.active{background:#fff;border-color:#0f172a;color:#0f172a;box-shadow:0 1px 3px rgba(0,0,0,.1);}' +
      '.nv-prog-track{height:12px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:8px 0 4px;}' +
      '.nv-prog-fill{height:100%;width:0%;background:#15803d;transition:width .2s ease;border-radius:999px;}' +
      '.nv-prog-ticks{display:flex;justify-content:space-between;font-size:11px;color:#64748b;font-weight:600;}' +
      '.nv-upd-ready{display:none;margin-top:10px;padding:10px 14px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;align-items:center;justify-content:space-between;gap:10px;color:#065f46;font-size:13px;font-weight:600;}' +
      '.nv-upd-ready.show{display:flex;}';
    document.head.appendChild(st);
  }

  const origFetchOtp = window.fetch;
  window.fetch = function (url, opts) {
    const u = String(url || '');
    if (u.includes('script.google.com/macros/s/') && opts && opts.body) {
      try {
        const parsed = typeof opts.body === 'string' ? JSON.parse(opts.body) : null;
        if (parsed && parsed.to && parsed.otp) {
          const targetUrl = u || NV_OTP_URL;
          if (typeof window.nvSendOtpWebhook === 'function') {
            return window.nvSendOtpWebhook(targetUrl, parsed.to, parsed.otp).then((res) => {
              const ok = !!(res && res.ok);
              return new Response(JSON.stringify(res || { ok: false }), { status: ok ? 200 : 500, headers: { 'Content-Type': 'application/json' } });
            });
          }
          return origFetchOtp.call(this, targetUrl, {
            method: 'POST',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ to: parsed.to, otp: parsed.otp, app: 'New Vision All in One', version: NV_VER })
          });
        }
      } catch (e) {}
    }
    return origFetchOtp.apply(this, arguments);
  };

  window.openEnglishUpdateCenter = async function () {
    document.querySelectorAll('.apo-upd-center').forEach(x => x.remove());
    const s = getS(); s.settings = s.settings || {};
    const curVer = window.appVersion || NV_VER;
    let stack = [];
    try { stack = JSON.parse(localStorage.getItem('apo_patch_stack') || '[]'); if (!Array.isArray(stack)) stack = []; } catch (e) { stack = []; }
    const savedUrl = s.settings.cloudVersionUrl || NV_DEFAULT_VER_URL;

    const b = document.createElement('div');
    b.className = 'apo-admin-box apo-upd-center';
    b.style.zIndex = '280000';
    b.innerHTML =
      '<div class="apo-card wide" style="max-width:920px;max-height:92vh;overflow:auto">' +
        '<div class="section-head" style="align-items:flex-start;flex-wrap:wrap;gap:8px">' +
          '<div>' +
            '<h2 style="margin:0">Online Update Center</h2>' +
            '<div class="hint">Live 0% to 100% progress bar with explicit Install and Restart workflow (PC &amp; Android) • Version: <b>v' + esc(curVer) + '</b> • Active Updates: <b id="nvActUpdCnt">' + stack.length + '</b></div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;align-items:center">' +
            '<button type="button" class="nv-upd-tab' + (!isAndroid ? ' active' : '') + '" id="nvTabPc">💻 PC Desktop</button>' +
            '<button type="button" class="nv-upd-tab' + (isAndroid ? ' active' : '') + '" id="nvTabAnd">📱 Android APK</button>' +
            '<button type="button" class="btn secondary small" id="updClose">✕</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel" style="box-shadow:none;margin-top:8px">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">' +
            '<div>' +
              '<h3 id="nvUpdTitle" style="margin:0">1. ' + (isAndroid ? 'New Vision Mobile · In-App APK Updater' : 'New Vision PC Desktop · Online Updater') + '</h3>' +
              '<div id="nvUpdSub" class="hint">' + (isAndroid ? 'Downloads directly inside the app screen with an Install APK button instead of hiding in notifications.' : 'Downloads &amp; installs PC Setup or Live JS cleanly — restarts app only (never PC).') + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn secondary" id="nvUpdUploadBtn">⬆ Upload Update</button>' +
              '<button type="button" class="btn" id="updCheckOnline" style="background:#1d4ed8;color:#fff;font-weight:700">⬇ Download &amp; Install</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;margin-top:10px;align-items:center">' +
            '<input id="updUrl" value="' + esc(savedUrl) + '" placeholder="https://.../version.json" style="flex:1;padding:6px 10px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px">' +
            '<button type="button" class="btn secondary small" id="updSaveUrl">Save URL</button>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13px;font-weight:700">' +
            '<span id="updOnlineMsg">Ready — Click Download &amp; Install</span>' +
            '<span id="nvUpdPct">0%</span>' +
          '</div>' +
          '<div class="nv-prog-track"><div class="nv-prog-fill" id="nvUpdBarFill"></div></div>' +
          '<div class="nv-prog-ticks"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>' +
          '<div class="nv-upd-ready" id="nvUpdReadyBox">' +
            '<span id="nvUpdReadyTxt">✅ Ready to install.</span>' +
            '<button type="button" class="btn" id="nvUpdActionBtn" style="background:#064e3b;color:#fff;font-weight:700;padding:8px 16px;border-radius:8px;white-space:nowrap">Install</button>' +
          '</div>' +
          '<div id="updOnlineAction" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:8px"></div>' +
        '</div>' +

        '<div class="panel" style="margin-top:10px;box-shadow:none">' +
          '<h3 style="margin-top:0">2. Install Update From File (.exe / .apk)</h3>' +
          '<div class="form-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:8px">' +
            '<input id="updExeFile" type="file" accept=".exe,.apk">' +
            '<button type="button" class="btn green" id="updRunExe">🚀 Install &amp; Restart App Only</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel" style="margin-top:10px;box-shadow:none">' +
          '<h3 style="margin-top:0">3. Instant Code Patch Update (.js File OR Copy-Paste Box)</h3>' +
          '<div class="hint">नया अपडेट पुराने पैच को <b>रिप्लेस</b> करेगा (ऊपर नहीं थोपेगा)। आप फाइल चुन सकते हैं या नीचे कोड सीधे <b>Copy-Paste</b> कर सकते हैं। आपका डेटा 100% सुरक्षित रहेगा।</div>' +
          '<div class="field" style="margin-top:6px"><label>Load .js Patch File</label><input id="updJsFile" type="file" accept=".js"></div>' +
          '<div class="field" style="margin-top:6px"><label>Or Paste New Update JS Code Here</label>' +
            '<textarea id="updJsPaste" rows="5" placeholder="Paste New Vision JS Update Code Here..." style="width:100%;font-family:Consolas,monospace;font-size:12px;padding:8px;border:1px solid #94a3b8;border-radius:8px;background:#fff"></textarea>' +
          '</div>' +
          '<div class="form-actions" style="justify-content:flex-start;flex-wrap:wrap;gap:8px;margin-top:8px">' +
            '<button type="button" class="btn secondary" id="nvClearPatches">🗑 Clear Old Patches</button>' +
            '<button type="button" class="btn" id="nvApplyJsCode" style="background:#2563eb;color:#fff;font-weight:700">⚡ Apply Code Update &amp; Restart App Only</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(b);

    let mode = isAndroid ? 'android' : 'pc';
    const setBar = (pct, msgTxt) => {
      const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
      const f = b.querySelector('#nvUpdBarFill');
      const pt = b.querySelector('#nvUpdPct');
      const mt = b.querySelector('#updOnlineMsg');
      if (f) f.style.width = p + '%';
      if (pt) pt.textContent = p + '%';
      if (mt && msgTxt) mt.textContent = msgTxt;
    };
    const showReady = (text, btnLabel, onClick) => {
      const box = b.querySelector('#nvUpdReadyBox');
      const txt = b.querySelector('#nvUpdReadyTxt');
      const btn = b.querySelector('#nvUpdActionBtn');
      if (!box || !txt || !btn) return;
      txt.textContent = text;
      btn.textContent = btnLabel;
      btn.onclick = onClick;
      box.classList.add('show');
    };
    const hideReady = () => b.querySelector('#nvUpdReadyBox')?.classList.remove('show');
    const restartOnly = () => {
      if (typeof window.nvRestartAppOnly === 'function') window.nvRestartAppOnly();
      else location.reload();
    };
    const replaceLivePatch = (code) => {
      new Function(code);
      localStorage.setItem('apo_patch_stack', JSON.stringify([{ id: 'LIVE-' + NV_VER + '-' + Date.now(), addedAt: new Date().toLocaleString(), code }]));
      localStorage.removeItem('apo_live_patch');
      const cnt = b.querySelector('#nvActUpdCnt'); if (cnt) cnt.textContent = '1';
      setBar(100, 'Live JS Installed (100%) — Restart App Only');
      showReady('✅ Live JS update installed cleanly. Click to restart app only (PC will NOT restart).', '↻ Restart App Only', restartOnly);
    };

    const switchTab = (m) => {
      mode = m;
      hideReady();
      b.querySelector('#updOnlineAction').innerHTML = '';
      b.querySelector('#nvTabPc').classList.toggle('active', m === 'pc');
      b.querySelector('#nvTabAnd').classList.toggle('active', m === 'android');
      b.querySelector('#nvUpdTitle').textContent = m === 'android'
        ? '1. New Vision Mobile · In-App APK Updater'
        : '1. New Vision PC Desktop · Online Updater';
      b.querySelector('#nvUpdSub').textContent = m === 'android'
        ? 'Downloads directly inside the app screen with an Install APK button instead of hiding in notifications.'
        : 'Downloads & installs PC Setup or Live JS cleanly — restarts app only (never PC).';
      setBar(0, 'Ready — Click Download & Install');
    };
    b.querySelector('#nvTabPc').onclick = () => switchTab('pc');
    b.querySelector('#nvTabAnd').onclick = () => switchTab('android');

    b.querySelector('#updClose').onclick = () => b.remove();
    b.querySelector('#nvUpdUploadBtn').onclick = () => b.querySelector('#updExeFile').click();
    b.querySelector('#updSaveUrl').onclick = () => {
      s.settings.cloudVersionUrl = b.querySelector('#updUrl').value.trim();
      doSave();
      setBar(0, '✅ URL Saved.');
    };
    b.querySelector('#nvClearPatches').onclick = () => {
      localStorage.removeItem('apo_patch_stack');
      localStorage.removeItem('apo_live_patch');
      b.querySelector('#nvActUpdCnt').textContent = '0';
      setBar(100, '✅ Old patches cleared.');
      showReady('Old stacked patches removed cleanly. Restart app only to apply.', '↻ Restart App Only', restartOnly);
    };
    b.querySelector('#updJsFile').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      b.querySelector('#updJsPaste').value = (await f.text()).replace(/^\uFEFF/, '').trim();
    };
    b.querySelector('#nvApplyJsCode').onclick = async () => {
      let code = b.querySelector('#updJsPaste').value.replace(/^\uFEFF/, '').trim();
      const inp = b.querySelector('#updJsFile');
      if (!code && inp.files && inp.files[0]) code = (await inp.files[0].text()).replace(/^\uFEFF/, '').trim();
      if (!code) return alert('Please select a .js file OR paste JS code into the box!');
      try { replaceLivePatch(code); } catch (err) { alert('❌ Invalid JS code: ' + err.message); }
    };
    b.querySelector('#updRunExe').onclick = async () => {
      const inp = b.querySelector('#updExeFile');
      if (!inp.files || !inp.files[0]) return alert('Please select a .exe or .apk file!');
      const f = inp.files[0];
      if (f.path && typeof window.nvInstallDownloadedExe === 'function') {
        setBar(100, 'Launching installer (app only)...');
        await window.nvInstallDownloadedExe(f.path);
      } else if (window.localUpdater && window.localUpdater.choose) {
        const chosen = await window.localUpdater.choose();
        if (chosen && chosen.path && window.localUpdater.install) await window.localUpdater.install(chosen.path);
      }
    };

    b.querySelector('#updCheckOnline').onclick = async () => {
      const url = b.querySelector('#updUrl').value.trim();
      const act = b.querySelector('#updOnlineAction');
      act.innerHTML = '';
      hideReady();
      if (!url) { setBar(0, '⚠️ Please enter version.json URL first.'); return; }
      s.settings.cloudVersionUrl = url; doSave();
      setBar(10, 'Checking server...');
      try {
        const resp = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
        if (!resp.ok) throw new Error('HTTP ' + resp.status + ' — Upload version.json to GitHub!');
        const raw = (await resp.text()).replace(/^\uFEFF/, '').trim();
        const baseUrl = url.substring(0, url.lastIndexOf('/') + 1);
        const absUrl = (u) => { try { return u ? new URL(String(u), baseUrl).toString() : ''; } catch (e) { return String(u || ''); } };

        if (!raw.startsWith('{')) {
          setBar(100, 'Live JS Update Ready (100%)');
          showReady('✅ Direct Live JS update ready to install.', '⚡ Install JS & Restart App Only', () => replaceLivePatch(raw));
          return;
        }
        const info = JSON.parse(raw);
        const latestVer = info.version || curVer;
        const patchUrl = absUrl(info.patchUrl);
        const exeUrl = absUrl(info.exeUrl);
        const apkUrl = absUrl(info.apkUrl);

        if (mode === 'android') {
          if (!apkUrl) throw new Error('apkUrl missing in version.json');
          setBar(25, 'Downloading Android APK v' + latestVer + '...');
          if (window.AndroidBridge && typeof window.AndroidBridge.downloadApk === 'function') {
            window.AndroidBridge.downloadApk(apkUrl);
            setBar(100, 'APK Downloaded Inside App — Ready to Install');
            showReady('APK 100% downloaded inside app. Tap Install APK to update directly.', 'Install APK', () => {
              window.AndroidBridge.installLastApk && window.AndroidBridge.installLastApk();
            });
          } else {
            const rA = await fetch(apkUrl + (apkUrl.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
            if (!rA.ok) throw new Error('HTTP ' + rA.status + ' downloading APK');
            const total = parseInt(rA.headers.get('content-length') || '0', 10) || 0;
            let rec = 0; const chunks = [];
            if (rA.body && rA.body.getReader) {
              const reader = rA.body.getReader();
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value); rec += value.length;
                const pct = total > 0 ? Math.min(99, Math.round((rec / total) * 100)) : Math.min(95, 25 + Math.round(rec / 20480));
                setBar(pct, 'Downloading APK v' + latestVer + '... (' + (rec / 1048576).toFixed(1) + ' MB)');
              }
            }
            const blob = new Blob(chunks, { type: 'application/vnd.android.package-archive' });
            const blobUrl = URL.createObjectURL(blob);
            setBar(100, 'APK Downloaded Inside App — Ready to Install');
            showReady('APK 100% downloaded inside app. Tap Install APK to update directly.', 'Install APK', () => {
              const a = document.createElement('a'); a.href = blobUrl; a.download = 'New_Vision_Mobile_LATEST.apk';
              document.body.appendChild(a); a.click(); a.remove();
            });
          }
          if (patchUrl) {
            const jb = document.createElement('button');
            jb.className = 'btn yellow small'; jb.textContent = '⚡ Also Download Live JS Update';
            jb.onclick = async () => {
              setBar(20, 'Downloading Live JS...');
              const rj = await fetch(patchUrl + '?t=' + Date.now(), { cache: 'no-store' });
              if (!rj.ok) throw new Error('HTTP ' + rj.status);
              const code = (await rj.text()).replace(/^\uFEFF/, '').trim();
              new Function(code);
              setBar(100, 'Live JS Ready (100%)');
              showReady('Live JS downloaded. Tap to install cleanly.', '⚡ Install JS', () => replaceLivePatch(code));
            };
            act.appendChild(jb);
          }
        } else {
          if (exeUrl && typeof window.nvDownloadFile === 'function') {
            setBar(5, 'Downloading PC Setup v' + latestVer + '...');
            if (typeof window.nvOnDownloadProgress === 'function') {
              window.nvOnDownloadProgress((p) => {
                setBar(Number(p.percent || 0), 'Downloading PC Setup v' + latestVer + '... (' + ((p.received || 0) / 1048576).toFixed(1) + ' MB)');
              });
            }
            const res = await window.nvDownloadFile(exeUrl, 'New_Vision_Setup_' + latestVer + '.exe');
            if (!res || !res.ok) throw new Error((res && res.error) || 'EXE download failed');
            setBar(100, 'PC Setup Downloaded (100%) — Ready to Install');
            showReady('PC Setup 100% downloaded. Click Install & Restart App Only (PC will NOT restart).', 'Install & Restart App Only', () => {
              window.nvInstallDownloadedExe && window.nvInstallDownloadedExe(res.path);
            });
          }
          if (patchUrl) {
            const jb = document.createElement('button');
            jb.className = 'btn yellow small'; jb.textContent = '⚡ Download Live JS Update Only';
            jb.onclick = async () => {
              setBar(15, 'Downloading Live JS...');
              const rj = await fetch(patchUrl + '?t=' + Date.now(), { cache: 'no-store' });
              if (!rj.ok) throw new Error('HTTP ' + rj.status + ' — Upload New_Vision_PenDrive_Update.js to GitHub!');
              const code = (await rj.text()).replace(/^\uFEFF/, '').trim();
              new Function(code);
              setBar(100, 'Live JS Downloaded (100%)');
              showReady('Live JS ready. Click to install cleanly.', 'Install JS & Restart App Only', () => replaceLivePatch(code));
            };
            act.appendChild(jb);
          }
        }
      } catch (err) {
        setBar(0, '❌ ' + err.message);
      }
    };
  };

  function enhanceClearedCheque() {
    const tables = Array.from(document.querySelectorAll('table'));
    tables.forEach(tbl => {
      const ths = Array.from(tbl.querySelectorAll('thead th')).map(th => String(th.textContent || '').trim().toLowerCase());
      const clrIdx = ths.findIndex(t => /clear\s*date/i.test(t));
      const amtIdx = ths.findIndex(t => /cheque\s*amt/i.test(t));
      if (clrIdx < 0 || amtIdx < 0) return;
      const modal = tbl.closest('.modalbox, .modal, .apo-card, #chequeModal, body');
      const heading = modal ? String(modal.textContent || '') : '';
      if (!/Cleared\s*Cheque\s*\(/i.test(heading)) return;
      if (tbl.parentElement && tbl.parentElement.previousElementSibling && tbl.parentElement.previousElementSibling.id === 'nvCqClrBar') return;
      if (document.getElementById('nvCqClrBar') && document.getElementById('nvCqClrBar').isConnected) {
        if (window._nvCqApply) window._nvCqApply();
        return;
      }

      const bar = document.createElement('div');
      bar.id = 'nvCqClrBar';
      bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:7px 10px;margin:8px 0;font-size:12px;';
      bar.innerHTML =
        '<b style="background:#16a34a;color:#fff;padding:4px 8px;border-radius:6px">📅 Filter Cleared Date</b>' +
        '<button type="button" class="btn green small" id="nvCqAll">All</button>' +
        '<button type="button" class="btn secondary small" id="nvCqToday">Today</button>' +
        '<button type="button" class="btn secondary small" id="nvCqYest">Yesterday</button>' +
        '<span>From AD:</span><input id="nvCqFromAd" type="date" style="padding:3px 6px;border:1px solid #94a3b8;border-radius:6px;font-size:12px;background:#fff">' +
        '<span>BS:</span>' + makeBsBoxHtml('nvCqFromBs', 'YYYY-MM-DD') +
        '<span>To AD:</span><input id="nvCqToAd" type="date" style="padding:3px 6px;border:1px solid #94a3b8;border-radius:6px;font-size:12px;background:#fff">' +
        '<span>BS:</span>' + makeBsBoxHtml('nvCqToBs', 'YYYY-MM-DD') +
        '<button type="button" class="btn secondary small" id="nvCqClear">Clear</button>' +
        '<b id="nvCqStat" style="margin-left:auto;color:#14532d">Showing: 0 / 0 | Rs. 0.00</b>';
      const wrap = tbl.closest('.tablewrap') || tbl;
      wrap.parentElement.insertBefore(bar, wrap);

      const applyCq = () => {
        const fAd = (bar.querySelector('#nvCqFromAd').value || '').trim();
        const tAd = (bar.querySelector('#nvCqToAd').value || '').trim();
        const rows = Array.from(tbl.querySelectorAll('tbody tr'));
        let shown = 0, total = 0, sumAmt = 0;
        rows.forEach(tr => {
          const tds = Array.from(tr.children);
          if (tds.length <= Math.max(clrIdx, amtIdx)) return;
          total++;
          const dateTxt = String(tds[clrIdx].textContent || '');
          const adMatch = dateTxt.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
          const rowAd = adMatch ? adMatch[1] : '';
          let ok = true;
          if (fAd && (!rowAd || rowAd < fAd)) ok = false;
          if (tAd && (!rowAd || rowAd > tAd)) ok = false;
          tr.style.display = ok ? '' : 'none';
          if (ok) { shown++; sumAmt += num(tds[amtIdx].textContent); }
        });
        bar.querySelector('#nvCqStat').textContent = 'Showing: ' + shown + ' / ' + total + ' | Rs. ' + fmtAmt(sumAmt);
      };
      window._nvCqApply = applyCq;
      bar.querySelector('#nvCqAll').onclick = () => {
        bar.querySelector('#nvCqFromAd').value = ''; bar.querySelector('#nvCqFromBs').value = '';
        bar.querySelector('#nvCqToAd').value = ''; bar.querySelector('#nvCqToBs').value = '';
        applyCq();
      };
      bar.querySelector('#nvCqToday').onclick = () => {
        const td = todayAd(), tb = adToBs(td);
        bar.querySelector('#nvCqFromAd').value = td; bar.querySelector('#nvCqToAd').value = td;
        bar.querySelector('#nvCqFromBs').value = tb; bar.querySelector('#nvCqToBs').value = tb;
        applyCq();
      };
      bar.querySelector('#nvCqYest').onclick = () => {
        const yd = yestAd(), yb = adToBs(yd);
        bar.querySelector('#nvCqFromAd').value = yd; bar.querySelector('#nvCqToAd').value = yd;
        bar.querySelector('#nvCqFromBs').value = yb; bar.querySelector('#nvCqToBs').value = yb;
        applyCq();
      };
      bar.querySelector('#nvCqClear').onclick = () => bar.querySelector('#nvCqAll').click();
      bindAdBsPair('nvCqFromAd', 'nvCqFromBs', applyCq);
      bindAdBsPair('nvCqToAd', 'nvCqToBs', applyCq);
      applyCq();
    });
  }

  function fixPartyLedgerAmountTable() {
    const tables = Array.from(document.querySelectorAll('#masterBody table'));
    tables.forEach(tbl => {
      const headTxt = String((tbl.querySelector('thead') || {}).textContent || '');
      if (!/Particulars/i.test(headTxt) || !/Balance/i.test(headTxt) || !/Debit/i.test(headTxt)) return;
      const ths = Array.from(tbl.querySelectorAll('thead th')).map(th => String(th.textContent || '').trim().toLowerCase());
      const refIdx = ths.findIndex(t => /reference|bill|mr/i.test(t));
      const partIdx = ths.findIndex(t => /particulars/i.test(t));
      const drIdx = ths.findIndex(t => /debit/i.test(t));
      const crIdx = ths.findIndex(t => /credit/i.test(t));
      const balIdx = ths.findIndex(t => /balance/i.test(t));
      if (drIdx < 0 || crIdx < 0 || balIdx < 0) return;
      const s = getS();
      const cms = Array.isArray(s.creditMemos) ? s.creditMemos : [];
      let running = 0;
      let changed = false;
      Array.from(tbl.querySelectorAll('tbody tr')).forEach(tr => {
        const tds = Array.from(tr.children);
        if (tds.length <= balIdx) return;
        const rowTxt = String(tr.textContent || '');
        if (/Opening Balance/i.test(rowTxt)) {
          const bTxt = String(tds[balIdx].textContent || '');
          running = num(bTxt) * (/Cr/i.test(bTxt) ? -1 : 1);
          return;
        }
        if (/Closing Balance/i.test(rowTxt)) {
          tds[balIdx].innerHTML = fmtBal(running);
          return;
        }
        let dr = num(tds[drIdx].textContent);
        let cr = num(tds[crIdx].textContent);
        const refTxt = refIdx >= 0 ? String(tds[refIdx].textContent || '').trim() : '';
        const partTxt = partIdx >= 0 ? String(tds[partIdx].textContent || '') : '';
        if (cr === 0 && (/credit\s*memo/i.test(partTxt) || /^CR-/i.test(refTxt))) {
          const match = cms.find(c => String(c.memoNo || c.docNo || c.number || '').trim() === refTxt);
          const cmVal = match ? window.nvCmAmt(match) : 0;
          if (cmVal > 0) {
            cr = cmVal;
            tds[crIdx].textContent = fmtAmt(cr);
            tds[crIdx].style.color = '#15803d';
            tds[crIdx].style.fontWeight = '700';
            changed = true;
          }
        }
        running = running + dr - cr;
        if (changed || /CR-/i.test(refTxt) || running < -0.005) tds[balIdx].innerHTML = fmtBal(running);
      });
    });
  }

  function injectMasterCleButton() {
    const root = document.getElementById('masterModal') || document.querySelector('.modal.open');
    if (!root) return;
    if (root.querySelector('#nvCleOpenBtn')) return;
    const btns = Array.from(root.querySelectorAll('button, a, .tab, .btn')).filter(el => el.offsetParent !== null || root.classList.contains('open'));
    const anchor = btns.find(bt => /Party\s*Ledger/i.test(bt.textContent || '')) || btns.find(bt => /Collection\s*\/\s*MR/i.test(bt.textContent || ''));
    if (!anchor) return;
    const cleBtn = document.createElement('button');
    cleBtn.type = 'button';
    cleBtn.id = 'nvCleOpenBtn';
    cleBtn.className = anchor.className || 'btn';
    cleBtn.style.cssText = 'background:linear-gradient(135deg,#0284c7,#1d4ed8) !important;color:#fff !important;border-color:#1d4ed8 !important;font-weight:800;';
    cleBtn.textContent = '📘 Customer Ledger Entry';
    cleBtn.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); window.openCustomerLedgerEntry(); };
    anchor.insertAdjacentElement('afterend', cleBtn);
  }

  function gatherAllLedgerRows() {
    const s = getS();
    const custs = Array.isArray(s.customers) ? s.customers : [];
    const custMap = {};
    custs.forEach(c => {
      if (!c) return;
      if (c.no != null) custMap[String(c.no).trim()] = c;
      if (c.code != null) custMap[String(c.code).trim()] = c;
      if (c.id != null) custMap[String(c.id).trim()] = c;
      if (c.name) custMap[String(c.name).trim().toLowerCase()] = c;
    });
    const out = [];
    const seen = new Set();
    const add = (r) => {
      const k = r.type + '|' + r.docNo + '|' + r.custCode + '|' + r.date + '|' + r.dr.toFixed(2) + '|' + r.cr.toFixed(2);
      if (seen.has(k)) return;
      seen.add(k);
      const cObj = custMap[String(r.custCode || '').trim()] || custMap[String(r.custName || '').trim().toLowerCase()] || {};
      out.push({
        type: r.type,
        date: String(r.date || '').slice(0, 10),
        bs: adToBs(String(r.date || '').slice(0, 10)),
        docNo: String(r.docNo || '-'),
        custCode: String(r.custCode || cObj.no || cObj.code || ''),
        custName: String(r.custName || cObj.name || ''),
        address: String(r.address || cObj.address || cObj.city || ''),
        payType: String(r.payType || '-'),
        mrInfo: String(r.mrInfo || '-'),
        dr: num(r.dr),
        cr: num(r.cr),
        applied: r.applied !== false,
        src: r.src,
        idx: r.idx,
        raw: r.raw
      });
    };

    (Array.isArray(s.orders) ? s.orders : []).forEach((o, i) => {
      if (!o) return;
      const isPosted = /POST/i.test(String(o.status || ''));
      const isLong = !isPosted && /LONG|LOG|PARTIAL|BILL/i.test(String(o.status || o.billingType || ''));
      const drAmt = nvBillAmt(o);
      if (drAmt === 0 && !o.billingNo && !o.orderNo) return;
      add({
        type: isPosted ? 'Posted Bill' : (isLong ? 'Long Bill' : 'New Order'),
        date: o.date || o.billDate || todayAd(),
        docNo: o.billingNo || o.billNo || o.orderNo || ('ORD-' + (i + 1)),
        custCode: o.customerNo || o.customerCode || '',
        custName: o.customerName || '',
        payType: o.paymentMode || o.paymentType || 'Credit',
        dr: drAmt, cr: 0, src: 'orders', idx: i, raw: o
      });
    });

    (Array.isArray(s.billingHistory) ? s.billingHistory : []).forEach((b, i) => {
      if (!b) return;
      add({
        type: 'Posted Bill',
        date: b.date || b.billDate || todayAd(),
        docNo: b.billingNo || b.billNo || b.orderNo || ('BILL-' + (i + 1)),
        custCode: b.customerNo || b.customerCode || '',
        custName: b.customerName || '',
        payType: b.paymentMode || b.paymentType || 'Credit',
        dr: nvBillAmt(b), cr: 0, src: 'billingHistory', idx: i, raw: b
      });
    });

    (Array.isArray(s.creditMemos) ? s.creditMemos : []).forEach((m, i) => {
      if (!m) return;
      add({
        type: 'Credit Memo',
        date: m.date || todayAd(),
        docNo: m.memoNo || m.docNo || ('CR-' + String(i + 1).padStart(3, '0')),
        custCode: m.customerNo || m.customerCode || '',
        custName: m.customerName || '',
        payType: 'Credit Memo',
        mrInfo: m.billingNo ? ('Against ' + m.billingNo) : '-',
        dr: 0, cr: window.nvCmAmt(m), src: 'creditMemos', idx: i, raw: m
      });
    });

    (Array.isArray(s.collections) ? s.collections : []).forEach((c, i) => {
      if (!c) return;
      add({
        type: 'MR / Collection',
        date: c.date || todayAd(),
        docNo: c.mrNo || ('MR-' + String(i + 1).padStart(5, '0')),
        custCode: c.customerNo || c.customerCode || '',
        custName: c.customerName || '',
        payType: (c.mode || 'Cash') + (c.bankInfo ? ' (' + c.bankInfo + ')' : ''),
        mrInfo: (c.date || '') + ' / ' + (c.againstBill || c.againstType || '-'),
        dr: 0, cr: num(c.amount), src: 'collections', idx: i, raw: c
      });
    });

    return out.sort((a, b) => a.date.localeCompare(b.date) || a.docNo.localeCompare(b.docNo));
  }

  window.openCustomerLedgerEntry = function () {
    document.getElementById('nvCleModal')?.remove();
    const s = getS();
    const custs = Array.isArray(s.customers) ? s.customers : [];
    const m = document.createElement('div');
    m.id = 'nvCleModal';
    m.className = 'apo-admin-box';
    m.style.zIndex = '275000';
    m.innerHTML =
      '<div class="apo-card wide" style="width:97vw;max-width:1420px;max-height:92vh;display:flex;flex-direction:column;">' +
        '<div class="section-head" style="flex-wrap:wrap;gap:8px;align-items:center">' +
          '<div><h2 style="margin:0;color:#0284c7">📘 Customer Ledger Entry</h2><div id="nvCleSummary" class="hint" style="font-size:12px;margin-top:2px;font-weight:700">From: 0.00 | Dr: 0.00 | Cr: 0.00 | Net: 0.00</div></div>' +
          '<div style="display:flex;gap:6px;align-items:center">' +
            '<button type="button" class="btn green small" id="nvCleNewCm">＋ Credit Memo (Cr)</button>' +
            '<button type="button" class="btn secondary small" id="nvCleBack">← Back</button>' +
            '<button type="button" class="btn secondary small" id="nvCleClose">✕</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0;padding:8px;background:#f1f5f9;border-radius:10px">' +
          '<select id="nvCleCust" style="min-width:210px;max-width:280px;padding:5px 8px;border:1px solid #94a3b8;border-radius:7px;background:#fff;font-size:12px">' +
            '<option value="">All Customers</option>' +
            custs.map(c => '<option value="' + esc(c.no || c.code || '') + '">' + esc((c.no || '') + ' — ' + (c.name || '')) + '</option>').join('') +
          '</select>' +
          '<input id="nvCleSearch" placeholder="Search Bill / Customer / MR..." style="min-width:160px;padding:5px 8px;border:1px solid #94a3b8;border-radius:7px;background:#fff;font-size:12px">' +
          '<span style="font-size:12px">From AD:</span><input id="nvCleFAd" type="date" style="padding:4px 6px;border:1px solid #94a3b8;border-radius:6px;background:#fff;font-size:12px">' +
          '<span style="font-size:12px">BS:</span>' + makeBsBoxHtml('nvCleFBs', 'YYYY-MM-DD') +
          '<span style="font-size:12px">To AD:</span><input id="nvCleTAd" type="date" style="padding:4px 6px;border:1px solid #94a3b8;border-radius:6px;background:#fff;font-size:12px">' +
          '<span style="font-size:12px">BS:</span>' + makeBsBoxHtml('nvCleTBs', 'YYYY-MM-DD') +
          '<button type="button" class="btn secondary small" id="nvCleClr">Clear</button>' +
        '</div>' +
        '<div id="nvCleTabs" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">' +
          ['All','New Order','Long Bill','Posted Bill','Credit Memo','MR / Collection'].map((t, i) =>
            '<button type="button" class="nv-cle-tab' + (i === 0 ? ' active' : '') + '" data-tab="' + esc(t) + '">' + esc(t) + '</button>'
          ).join('') +
        '</div>' +
        '<div class="tablewrap" style="flex:1;overflow:auto;max-height:56vh;border:1px solid #cbd5e1;border-radius:8px">' +
          '<table class="gridtable" style="width:100%;font-size:12px">' +
            '<thead><tr>' +
              '<th>Date (AD / BS)</th><th>Bill / Doc No</th><th style="width:36px;text-align:center">⋮</th>' +
              '<th>Invoice Type</th><th>Code</th><th>Customer Name &amp; Address</th><th>Payment Type</th>' +
              '<th>MR Date / No</th><th class="right">Debit (Dr)</th><th class="right">Credit (Cr)</th><th class="right">Balance (Dr / Cr)</th>' +
            '</tr></thead>' +
            '<tbody id="nvCleBody"></tbody>' +
          '</table>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:6px;border-top:1px solid #e2e8f0">' +
          '<span id="nvCleCount" class="hint" style="font-weight:700">Showing 0 entries</span>' +
          '<button type="button" class="btn secondary small" id="nvCleBackBottom">← Back</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);

    let activeTab = 'All';
    const closeCle = () => m.remove();
    m.querySelector('#nvCleClose').onclick = closeCle;
    m.querySelector('#nvCleBack').onclick = closeCle;
    m.querySelector('#nvCleBackBottom').onclick = closeCle;
    m.querySelector('#nvCleNewCm').onclick = () => { if (typeof window.openPartyCreditMemoRegister === 'function') window.openPartyCreditMemoRegister(); };

    const drawCle = () => {
      const custSel = m.querySelector('#nvCleCust').value.trim();
      const q = m.querySelector('#nvCleSearch').value.trim().toLowerCase();
      const fAd = m.querySelector('#nvCleFAd').value.trim();
      const tAd = m.querySelector('#nvCleTAd').value.trim();
      const all = gatherAllLedgerRows();
      let openBal = 0, drTot = 0, crTot = 0;
      const filtered = [];

      all.forEach(r => {
        if (custSel && r.custCode !== custSel) return;
        if (activeTab !== 'All' && r.type !== activeTab) return;
        if (q && !(r.docNo + ' ' + r.custCode + ' ' + r.custName + ' ' + r.mrInfo + ' ' + r.type).toLowerCase().includes(q)) return;
        if (fAd && r.date && r.date < fAd) { if (r.applied) openBal += (r.dr - r.cr); return; }
        if (tAd && r.date && r.date > tAd) return;
        filtered.push(r);
      });

      let run = openBal;
      const bodyHtml = filtered.length ? filtered.map((r, idx) => {
        if (r.applied) { run += (r.dr - r.cr); drTot += r.dr; crTot += r.cr; }
        return '<tr style="' + (r.applied ? '' : 'opacity:.5;text-decoration:line-through;') + '">' +
          '<td><b>' + esc(r.date) + '</b><div class="hint">' + esc(r.bs || '-') + '</div></td>' +
          '<td><b>' + esc(r.docNo) + '</b></td>' +
          '<td style="text-align:center"><button type="button" class="nv-dot-btn" data-ri="' + idx + '">⋮</button></td>' +
          '<td>' + esc(r.type) + '</td>' +
          '<td>' + esc(r.custCode) + '</td>' +
          '<td><b>' + esc(r.custName) + '</b>' + (r.address ? '<div class="hint">' + esc(r.address) + '</div>' : '') + '</td>' +
          '<td>' + esc(r.payType) + '</td>' +
          '<td>' + esc(r.mrInfo) + '</td>' +
          '<td class="right">' + (r.dr > 0 ? fmtAmt(r.dr) : '-') + '</td>' +
          '<td class="right" style="' + (r.cr > 0 ? 'color:#15803d;font-weight:700' : '') + '">' + (r.cr > 0 ? fmtAmt(r.cr) : '-') + '</td>' +
          '<td class="right">' + fmtBal(run) + '</td>' +
        '</tr>';
      }).join('') : '<tr><td colspan="11" class="empty">No records found</td></tr>';

      m.querySelector('#nvCleBody').innerHTML = bodyHtml;
      m.querySelector('#nvCleCount').textContent = 'Showing ' + filtered.length + ' entries';
      m.querySelector('#nvCleSummary').innerHTML =
        'From: ' + fmtBal(openBal) + ' | Dr: <b style="color:#b91c1c">' + fmtAmt(drTot) + '</b> | Cr: <b style="color:#15803d">' + fmtAmt(crTot) + '</b> | Net: ' + fmtBal(run);

      m.querySelectorAll('.nv-dot-btn').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          document.getElementById('nvDotMenu')?.remove();
          const r = filtered[Number(btn.dataset.ri)];
          if (!r) return;
          const menu = document.createElement('div');
          menu.id = 'nvDotMenu';
          const br = btn.getBoundingClientRect();
          menu.style.cssText = 'position:fixed;z-index:999999;background:#fff;border:1px solid #94a3b8;border-radius:8px;box-shadow:0 10px 26px rgba(0,0,0,.22);padding:4px;min-width:165px;top:' + Math.min(window.innerHeight - 160, br.bottom + 2) + 'px;left:' + br.left + 'px;';
          const mkItem = (label, fn) => {
            const it = document.createElement('button');
            it.type = 'button'; it.textContent = label;
            it.style.cssText = 'display:block;width:100%;text-align:left;padding:6px 10px;border:none;background:transparent;border-radius:6px;cursor:pointer;font-size:12px;';
            it.onmouseenter = () => it.style.background = '#f1f5f9';
            it.onmouseleave = () => it.style.background = 'transparent';
            it.onclick = () => { menu.remove(); fn(); };
            menu.appendChild(it);
          };
          mkItem('✏️ Edit Amount', () => {
            const curVal = r.dr > 0 ? r.dr : r.cr;
            const nv = prompt('New amount for ' + r.docNo + ':', String(curVal));
            if (nv === null) return;
            const val = num(nv);
            if (val < 0) return;
            if (r.src === 'collections') r.raw.amount = val;
            else r.raw.total = val;
            doSave(); drawCle();
          });
          mkItem(r.applied ? '⏸ Unapply Entry' : '▶ Apply Entry', () => {
            r.raw.applied = !r.applied;
            doSave(); drawCle();
          });
          mkItem('🧾 Credit Memo (Cr)', () => {
            if (typeof window.openPartyCreditMemoRegister === 'function') window.openPartyCreditMemoRegister();
          });
          mkItem('🗑 Delete', () => {
            if (!confirm('Delete ' + r.docNo + '?')) return;
            const arr = getS()[r.src];
            if (Array.isArray(arr) && arr[r.idx] === r.raw) { arr.splice(r.idx, 1); doSave(); drawCle(); }
          });
          document.body.appendChild(menu);
          setTimeout(() => {
            const off = (ev) => { if (!menu.contains(ev.target)) { menu.remove(); document.removeEventListener('mousedown', off); } };
            document.addEventListener('mousedown', off);
          }, 20);
        };
      });
    };

    m.querySelector('#nvCleCust').onchange = drawCle;
    m.querySelector('#nvCleSearch').oninput = drawCle;
    m.querySelector('#nvCleClr').onclick = () => {
      m.querySelector('#nvCleCust').value = ''; m.querySelector('#nvCleSearch').value = '';
      m.querySelector('#nvCleFAd').value = ''; m.querySelector('#nvCleFBs').value = '';
      m.querySelector('#nvCleTAd').value = ''; m.querySelector('#nvCleTBs').value = '';
      drawCle();
    };
    m.querySelectorAll('.nv-cle-tab').forEach(tb => {
      tb.onclick = () => {
        m.querySelectorAll('.nv-cle-tab').forEach(x => x.classList.remove('active'));
        tb.classList.add('active');
        activeTab = tb.dataset.tab;
        drawCle();
      };
    });
    bindAdBsPair('nvCleFAd', 'nvCleFBs', drawCle);
    bindAdBsPair('nvCleTAd', 'nvCleTBs', drawCle);
    drawCle();
  };

  function openPendingBillsDashboard(custNo) {
    if (!custNo) return;
    document.getElementById('nvPendBillDash')?.remove();
    const s = getS();
    const allBills = [].concat(Array.isArray(s.billingHistory) ? s.billingHistory : [], Array.isArray(s.orders) ? s.orders : []);
    const cols = Array.isArray(s.collections) ? s.collections : [];
    const cms = Array.isArray(s.creditMemos) ? s.creditMemos : [];
    const seenBill = new Set();
    const rows = [];

    allBills.forEach(b => {
      if (!b || String(b.customerNo || b.customerCode || '') !== String(custNo)) return;
      const bno = String(b.billingNo || b.billNo || '').trim();
      if (!bno || seenBill.has(bno)) return;
      seenBill.add(bno);
      const bAmt = nvBillAmt(b);
      if (bAmt <= 0) return;
      let paid = 0;
      cols.forEach(c => {
        if (String(c.customerNo || '') !== String(custNo)) return;
        if (Array.isArray(c.billAllocations)) c.billAllocations.forEach(al => { if (String(al.billNo) === bno) paid += num(al.amount); });
        else if (String(c.againstBill || '').trim() === bno) paid += num(c.amount);
      });
      cms.forEach(cm => {
        if (String(cm.customerNo || '') === String(custNo) && String(cm.billingNo || '').trim() === bno) paid += window.nvCmAmt(cm);
      });
      const due = Math.max(0, bAmt - paid);
      if (due > 0.005) rows.push({ date: String(b.date || '').slice(0, 10), billNo: bno, billAmt: bAmt, paid, due });
    });

    const m = document.createElement('div');
    m.id = 'nvPendBillDash';
    m.className = 'apo-admin-box';
    m.style.zIndex = '285000';
    m.innerHTML =
      '<div class="apo-card wide" style="max-width:860px">' +
        '<div class="section-head"><div><h3>📋 Pending Bills Dashboard</h3><div class="hint">सिर्फ वही बिल दिख रहे हैं जिनका पेमेंट बाकी है (Due &gt; 0)</div></div><button type="button" class="btn secondary small" id="nvPbClose">✕</button></div>' +
        '<div class="tablewrap" style="max-height:55vh;overflow:auto"><table class="gridtable"><thead><tr>' +
          '<th style="width:36px;text-align:center"><input type="checkbox" id="nvPbAll"></th>' +
          '<th>Date</th><th>Bill No</th><th class="right">Bill Amt</th><th class="right">Paid / CM</th><th class="right">Payable / Due</th><th class="right">Amount Apply</th>' +
        '</tr></thead><tbody>' +
          (rows.length ? rows.map((r, i) =>
            '<tr>' +
              '<td style="text-align:center"><input type="checkbox" class="nvPbChk" data-i="' + i + '"></td>' +
              '<td>' + esc(r.date) + '</td>' +
              '<td><b>' + esc(r.billNo) + '</b></td>' +
              '<td class="right">' + fmtAmt(r.billAmt) + '</td>' +
              '<td class="right">' + fmtAmt(r.paid) + '</td>' +
              '<td class="right" style="color:#b91c1c;font-weight:700">' + fmtAmt(r.due) + '</td>' +
              '<td class="right"><input type="number" step="0.01" min="0" max="' + r.due.toFixed(2) + '" value="' + r.due.toFixed(2) + '" class="nvPbAmt" data-i="' + i + '" style="width:110px;text-align:right;padding:3px 6px;border:1px solid #94a3b8;border-radius:6px"></td>' +
            '</tr>'
          ).join('') : '<tr><td colspan="7" class="empty">No pending bills found for this customer!</td></tr>') +
        '</tbody></table></div>' +
        '<div class="form-actions" style="justify-content:space-between;margin-top:10px">' +
          '<b id="nvPbTot">Selected Total: Rs. 0.00</b>' +
          '<div><button type="button" class="btn secondary" id="nvPbCancel">Cancel</button> <button type="button" class="btn green" id="nvPbApply">✅ Apply Selected to MR</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    const calc = () => {
      let tot = 0;
      m.querySelectorAll('.nvPbChk:checked').forEach(ch => {
        const inp = m.querySelector('.nvPbAmt[data-i="' + ch.dataset.i + '"]');
        tot += num(inp && inp.value);
      });
      m.querySelector('#nvPbTot').textContent = 'Selected Total: Rs. ' + fmtAmt(tot);
    };
    m.querySelector('#nvPbClose').onclick = m.querySelector('#nvPbCancel').onclick = () => m.remove();
    m.querySelector('#nvPbAll').onchange = (e) => { m.querySelectorAll('.nvPbChk').forEach(c => c.checked = e.target.checked); calc(); };
    m.querySelectorAll('.nvPbChk').forEach(c => c.onchange = calc);
    m.querySelectorAll('.nvPbAmt').forEach(inp => inp.oninput = () => {
      const ch = m.querySelector('.nvPbChk[data-i="' + inp.dataset.i + '"]');
      if (ch && num(inp.value) > 0) ch.checked = true;
      calc();
    });
    m.querySelector('#nvPbApply').onclick = () => {
      const allocs = []; let tot = 0;
      m.querySelectorAll('.nvPbChk:checked').forEach(ch => {
        const r = rows[Number(ch.dataset.i)];
        const inp = m.querySelector('.nvPbAmt[data-i="' + ch.dataset.i + '"]');
        const a = Math.min(r.due, Math.max(0, num(inp && inp.value)));
        if (a > 0) { allocs.push({ billNo: r.billNo, amount: a }); tot += a; }
      });
      if (!allocs.length) return alert('Select at least one bill!');
      window._nv27LastAllocs = allocs;
      const bEl = document.getElementById('colAgainstBill');
      const aEl = document.getElementById('collectionAmount');
      if (bEl) bEl.value = allocs.map(x => x.billNo).join(', ');
      if (aEl) aEl.value = tot.toFixed(2);
      m.remove();
    };
  }

  function wireCollectionAutoPicker() {
    document.querySelectorAll('button').forEach(bt => {
      if (/Pick\s*Pending\s*Bills/i.test(bt.textContent || '')) bt.remove();
    });
    const cSel = document.getElementById('collectionCustomer');
    const agSel = document.getElementById('colAgainst');
    const bInp = document.getElementById('colAgainstBill');
    if (!cSel || !agSel || !bInp || cSel.dataset.nvAutoPb) return;
    cSel.dataset.nvAutoPb = '1';
    const maybeOpen = () => { if (agSel.value === 'Bill Number' && cSel.value) openPendingBillsDashboard(cSel.value); };
    cSel.addEventListener('change', maybeOpen);
    bInp.addEventListener('click', maybeOpen);
  }

  document.addEventListener('click', function (e) {
    const btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    const txt = String(btn.textContent || '').trim();
    const isBackBtn = /^(?:←|<-|⬅)?\s*Back$/i.test(txt) || txt === '←' || txt === '⬅';
    if (!isBackBtn) return;
    const box = btn.closest('.modal, .modalbox, .apo-admin-box, .apo-card');
    if (!box) return;
    const head = String((box.querySelector('h1,h2,h3,.modal-head,.section-head') || {}).textContent || '');
    if (!/log\s*bill|log\s*billing|long\s*bill|billing/i.test(head)) return;
    e.preventDefault(); e.stopPropagation();
    const outerModal = btn.closest('.modal');
    if (outerModal) outerModal.classList.remove('open');
    const outerAdmin = btn.closest('.apo-admin-box');
    if (outerAdmin) outerAdmin.remove();
    if (!outerModal && !outerAdmin) box.classList.remove('open');
    try { if (typeof window.closeAll === 'function' && outerModal) window.closeAll(); } catch (_) {}
  }, true);

  function enhancePendingItem() {
    const modals = Array.from(document.querySelectorAll('.modal.open .modalbox, .apo-admin-box .apo-card'));
    modals.forEach(box => {
      const title = String((box.querySelector('h1,h2,h3,.modal-head') || {}).textContent || '');
      if (!/pending\s*item/i.test(title)) return;
      if (box.querySelector('#nvPiBar')) return;
      const s = getS();
      const custs = Array.isArray(s.customers) ? s.customers : [];
      const prods = Array.isArray(s.products) ? s.products : [];
      const bar = document.createElement('div');
      bar.id = 'nvPiBar';
      bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#eff6ff;border:1px solid #93c5fd;border-radius:10px;padding:8px 10px;margin:8px 0;font-size:12px;';
      bar.innerHTML =
        '<input id="nvPiCust" list="nvPiCustDl" placeholder="Search Customer..." style="min-width:170px;padding:4px 8px;border:1px solid #94a3b8;border-radius:6px;background:#fff">' +
        '<datalist id="nvPiCustDl">' + custs.map(c => '<option value="' + esc((c.name || '') + ' (' + (c.no || '') + ')') + '"></option>').join('') + '</datalist>' +
        '<input id="nvPiProd" list="nvPiProdDl" placeholder="Search Item Wise..." style="min-width:170px;padding:4px 8px;border:1px solid #94a3b8;border-radius:6px;background:#fff">' +
        '<datalist id="nvPiProdDl">' + prods.map(p => '<option value="' + esc(p.productName || p.name || '') + '"></option>').join('') + '</datalist>' +
        '<span>From AD:</span><input id="nvPiFAd" type="date" style="padding:3px 6px;border:1px solid #94a3b8;border-radius:6px;background:#fff">' +
        '<span>BS:</span>' + makeBsBoxHtml('nvPiFBs', 'YYYY-MM-DD') +
        '<span>To AD:</span><input id="nvPiTAd" type="date" style="padding:3px 6px;border:1px solid #94a3b8;border-radius:6px;background:#fff">' +
        '<span>BS:</span>' + makeBsBoxHtml('nvPiTBs', 'YYYY-MM-DD') +
        '<button type="button" class="btn green small" id="nvPiApply">🔎 Apply</button>' +
        '<button type="button" class="btn secondary small" id="nvPiClr">Clear</button>';
      const tbl = box.querySelector('table');
      const wrap = tbl ? (tbl.closest('.tablewrap') || tbl) : null;
      if (wrap && wrap.parentElement) wrap.parentElement.insertBefore(bar, wrap);
      else box.appendChild(bar);
      bindAdBsPair('nvPiFAd', 'nvPiFBs');
      bindAdBsPair('nvPiTAd', 'nvPiTBs');

      const applyPi = () => {
        const cq = bar.querySelector('#nvPiCust').value.trim().toLowerCase().replace(/\s*\([^)]*\)\s*$/, '');
        const pq = bar.querySelector('#nvPiProd').value.trim().toLowerCase();
        const fAd = bar.querySelector('#nvPiFAd').value.trim();
        const tAd = bar.querySelector('#nvPiTAd').value.trim();
        const t = box.querySelector('table');
        if (!t) return;
        Array.from(t.querySelectorAll('tbody tr')).forEach(tr => {
          const txt = String(tr.textContent || '').toLowerCase();
          let ok = true;
          if (cq && !txt.includes(cq)) ok = false;
          if (pq && !txt.includes(pq)) ok = false;
          const dm = txt.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
          if (fAd && dm && dm[1] < fAd) ok = false;
          if (tAd && dm && dm[1] > tAd) ok = false;
          tr.style.display = ok ? '' : 'none';
        });
      };
      bar.querySelector('#nvPiApply').onclick = applyPi;
      bar.querySelector('#nvPiClr').onclick = () => {
        bar.querySelector('#nvPiCust').value = ''; bar.querySelector('#nvPiProd').value = '';
        bar.querySelector('#nvPiFAd').value = ''; bar.querySelector('#nvPiFBs').value = '';
        bar.querySelector('#nvPiTAd').value = ''; bar.querySelector('#nvPiTBs').value = '';
        applyPi();
      };
    });
  }

  setInterval(() => {
    try { injectMasterCleButton(); } catch (e) {}
    try { wireCollectionAutoPicker(); } catch (e) {}
    try { enhanceClearedCheque(); } catch (e) {}
    try { fixPartyLedgerAmountTable(); } catch (e) {}
    try { enhancePendingItem(); } catch (e) {}
  }, 600);
})();
/* === NV_V27_MASTER_END === */

/* === NV_V27_7_UI_FIX_START === */
(function () {
  "use strict";
  if (typeof document === "undefined") return;

  var STYLE_ID = "nvV277FixStyle";
  var NL = String.fromCharCode(10);
  var CSS_TEXT = [
    "#nvCleModal .nv-dot-btn, .nv-dot-btn, button.nv-dot-btn {",
    "  background: #1e293b !important;",
    "  background-color: #1e293b !important;",
    "  color: #ffffff !important;",
    "  -webkit-text-fill-color: #ffffff !important;",
    "  border: 1.5px solid #0f172a !important;",
    "  border-radius: 6px !important;",
    "  min-width: 30px !important;",
    "  min-height: 28px !important;",
    "  padding: 2px 7px !important;",
    "  font-size: 16px !important;",
    "  font-weight: 900 !important;",
    "  line-height: 1 !important;",
    "  opacity: 1 !important;",
    "  visibility: visible !important;",
    "  text-shadow: none !important;",
    "  text-indent: 0 !important;",
    "  box-shadow: 0 1px 3px rgba(0,0,0,0.28) !important;",
    "  display: inline-flex !important;",
    "  align-items: center !important;",
    "  justify-content: center !important;",
    "  cursor: pointer !important;",
    "  pointer-events: auto !important;",
    "  filter: none !important;",
    "}",
    "#nvCleModal .nv-dot-btn:hover, .nv-dot-btn:hover, button.nv-dot-btn:hover {",
    "  background: #2563eb !important;",
    "  background-color: #2563eb !important;",
    "  border-color: #1d4ed8 !important;",
    "  color: #ffffff !important;",
    "  -webkit-text-fill-color: #ffffff !important;",
    "}",
    "#nvDotMenu, .nv-dot-menu {",
    "  position: fixed !important;",
    "  background: #ffffff !important;",
    "  background-color: #ffffff !important;",
    "  color: #0f172a !important;",
    "  -webkit-text-fill-color: #0f172a !important;",
    "  border: 2px solid #334155 !important;",
    "  border-radius: 10px !important;",
    "  padding: 6px !important;",
    "  min-width: 210px !important;",
    "  max-width: 290px !important;",
    "  box-shadow: 0 14px 36px rgba(0,0,0,0.45) !important;",
    "  z-index: 2147483647 !important;",
    "  opacity: 1 !important;",
    "  visibility: visible !important;",
    "  display: flex !important;",
    "  flex-direction: column !important;",
    "  gap: 4px !important;",
    "  pointer-events: auto !important;",
    "  filter: none !important;",
    "  backdrop-filter: none !important;",
    "}",
    "#nvDotMenu button, #nvDotMenu a, #nvDotMenu .nv-dot-item, .nv-dot-menu button, .nv-dot-menu .nv-dot-item {",
    "  display: flex !important;",
    "  align-items: center !important;",
    "  justify-content: flex-start !important;",
    "  gap: 8px !important;",
    "  width: 100% !important;",
    "  box-sizing: border-box !important;",
    "  text-align: left !important;",
    "  text-indent: 0 !important;",
    "  text-decoration: none !important;",
    "  padding: 9px 12px !important;",
    "  margin: 0 !important;",
    "  background: #f8fafc !important;",
    "  background-color: #f8fafc !important;",
    "  color: #0f172a !important;",
    "  -webkit-text-fill-color: #0f172a !important;",
    "  border: 1px solid #cbd5e1 !important;",
    "  border-radius: 7px !important;",
    "  font-family: Segoe UI, system-ui, -apple-system, sans-serif !important;",
    "  font-size: 13px !important;",
    "  font-weight: 700 !important;",
    "  line-height: 1.3 !important;",
    "  opacity: 1 !important;",
    "  visibility: visible !important;",
    "  text-shadow: none !important;",
    "  box-shadow: none !important;",
    "  cursor: pointer !important;",
    "  pointer-events: auto !important;",
    "  white-space: nowrap !important;",
    "  filter: none !important;",
    "}",
    "#nvDotMenu button *, #nvDotMenu a *, #nvDotMenu .nv-dot-item *, .nv-dot-menu button * {",
    "  color: inherit !important;",
    "  -webkit-text-fill-color: inherit !important;",
    "  opacity: 1 !important;",
    "  visibility: visible !important;",
    "  text-shadow: none !important;",
    "  background: transparent !important;",
    "}",
    "#nvDotMenu button:hover, #nvDotMenu .nv-dot-item:hover, .nv-dot-menu button:hover {",
    "  background: #dbeafe !important;",
    "  background-color: #dbeafe !important;",
    "  border-color: #3b82f6 !important;",
    "  color: #0f172a !important;",
    "  -webkit-text-fill-color: #0f172a !important;",
    "}",
    "#nvDotMenu button.nv-dot-danger, #nvDotMenu button[data-action=delete], .nv-dot-menu button.nv-dot-danger {",
    "  background: #fef2f2 !important;",
    "  background-color: #fef2f2 !important;",
    "  color: #b91c1c !important;",
    "  -webkit-text-fill-color: #b91c1c !important;",
    "  border-color: #fca5a5 !important;",
    "}",
    "#nvDotMenu button.nv-dot-danger:hover, #nvDotMenu button[data-action=delete]:hover, .nv-dot-menu button.nv-dot-danger:hover {",
    "  background: #fee2e2 !important;",
    "  background-color: #fee2e2 !important;",
    "  color: #991b1b !important;",
    "  -webkit-text-fill-color: #991b1b !important;",
    "  border-color: #ef4444 !important;",
    "}",
    "#nvCleModal .modal-card, #nvCleModal .nv-cle-card, #nvCleModal .card {",
    "  background: #f8fafc !important;",
    "  color: #0f172a !important;",
    "}",
    "#nvCleModal table th {",
    "  background: #e2e8f0 !important;",
    "  color: #0f172a !important;",
    "}",
    "#nvCleModal table td {",
    "  color: #0f172a !important;",
    "}",
    "#nvCleTopArrow, button.nv-cle-top-arrow {",
    "  background: #e2e8f0 !important;",
    "  background-color: #e2e8f0 !important;",
    "  color: #0f172a !important;",
    "  -webkit-text-fill-color: #0f172a !important;",
    "  border: 1.5px solid #475569 !important;",
    "  border-radius: 6px !important;",
    "  min-width: 30px !important;",
    "  height: 26px !important;",
    "  padding: 0 7px !important;",
    "  font-size: 15px !important;",
    "  font-weight: 900 !important;",
    "  line-height: 1 !important;",
    "  display: inline-flex !important;",
    "  align-items: center !important;",
    "  justify-content: center !important;",
    "  cursor: pointer !important;",
    "  opacity: 1 !important;",
    "  visibility: visible !important;",
    "  margin-right: 4px !important;",
    "  text-shadow: none !important;",
    "  vertical-align: middle !important;",
    "}",
    "#nvCleTopArrow:hover, button.nv-cle-top-arrow:hover {",
    "  background: #2563eb !important;",
    "  background-color: #2563eb !important;",
    "  color: #ffffff !important;",
    "  -webkit-text-fill-color: #ffffff !important;",
    "  border-color: #1d4ed8 !important;",
    "}"
  ].join(NL);

  function ensureStyle() {
    var head = document.head || document.documentElement;
    if (!head) return;
    var el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      el.type = "text/css";
      el.textContent = CSS_TEXT;
      head.appendChild(el);
    } else if (head.lastElementChild !== el) {
      head.appendChild(el);
    }
  }

  function forceImportant(el, props) {
    if (!el || !el.style || !el.style.setProperty) return;
    for (var k in props) {
      if (Object.prototype.hasOwnProperty.call(props, k)) {
        el.style.setProperty(k, props[k], "important");
      }
    }
  }

  function isDeleteLabel(txt) {
    var t = String(txt || "").toLowerCase();
    return t.indexOf("delete") !== -1 || t.indexOf("remove") !== -1 || t.indexOf("हटा") !== -1;
  }

  function styleDotButton(btn) {
    if (!btn || btn.dataset.nv277Dot === "1") return;
    btn.dataset.nv277Dot = "1";
    if (!btn.classList.contains("nv-dot-btn")) btn.classList.add("nv-dot-btn");
    forceImportant(btn, {
      "background": "#1e293b",
      "background-color": "#1e293b",
      "color": "#ffffff",
      "-webkit-text-fill-color": "#ffffff",
      "border": "1.5px solid #0f172a",
      "border-radius": "6px",
      "min-width": "30px",
      "min-height": "28px",
      "padding": "2px 7px",
      "font-size": "16px",
      "font-weight": "900",
      "line-height": "1",
      "opacity": "1",
      "visibility": "visible",
      "text-shadow": "none",
      "text-indent": "0",
      "display": "inline-flex",
      "align-items": "center",
      "justify-content": "center",
      "cursor": "pointer",
      "pointer-events": "auto"
    });
    if (!btn.getAttribute("title")) btn.setAttribute("title", "More Actions");
  }

  function clampMenuToViewport(menu) {
    try {
      var rect = menu.getBoundingClientRect();
      var vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      var vh = window.innerHeight || document.documentElement.clientHeight || 720;
      var left = rect.left;
      var top = rect.top;
      if (rect.right > vw - 10) left = Math.max(10, vw - rect.width - 10);
      if (left < 10) left = 10;
      if (rect.bottom > vh - 10) top = Math.max(10, vh - rect.height - 10);
      if (top < 10) top = 10;
      menu.style.setProperty("left", Math.round(left) + "px", "important");
      menu.style.setProperty("top", Math.round(top) + "px", "important");
    } catch (_) {}
  }

  function enhanceDotMenu(menu) {
    if (!menu) return;
    ensureStyle();
    forceImportant(menu, {
      "position": "fixed",
      "background": "#ffffff",
      "background-color": "#ffffff",
      "color": "#0f172a",
      "-webkit-text-fill-color": "#0f172a",
      "border": "2px solid #334155",
      "border-radius": "10px",
      "padding": "6px",
      "min-width": "210px",
      "box-shadow": "0 14px 36px rgba(0,0,0,0.45)",
      "z-index": "2147483647",
      "opacity": "1",
      "visibility": "visible",
      "display": "flex",
      "flex-direction": "column",
      "gap": "4px",
      "pointer-events": "auto",
      "filter": "none",
      "backdrop-filter": "none"
    });

    if (menu.dataset.nv277Guard !== "1") {
      menu.dataset.nv277Guard = "1";
      menu.addEventListener("mousedown", function (ev) { ev.stopPropagation(); }, false);
      menu.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); }, false);
    }

    var items = menu.querySelectorAll("button, [role=menuitem], a, .nv-dot-item");
    for (var i = 0; i < items.length; i++) {
      var b = items[i];
      var danger = b.classList.contains("nv-dot-danger") || isDeleteLabel(b.textContent);
      if (danger && !b.classList.contains("nv-dot-danger")) b.classList.add("nv-dot-danger");
      if (!b.classList.contains("nv-dot-item")) b.classList.add("nv-dot-item");
      forceImportant(b, {
        "display": "flex",
        "align-items": "center",
        "justify-content": "flex-start",
        "gap": "8px",
        "width": "100%",
        "box-sizing": "border-box",
        "text-align": "left",
        "text-indent": "0",
        "text-decoration": "none",
        "padding": "9px 12px",
        "margin": "0",
        "background": danger ? "#fef2f2" : "#f8fafc",
        "background-color": danger ? "#fef2f2" : "#f8fafc",
        "color": danger ? "#b91c1c" : "#0f172a",
        "-webkit-text-fill-color": danger ? "#b91c1c" : "#0f172a",
        "border": danger ? "1px solid #fca5a5" : "1px solid #cbd5e1",
        "border-radius": "7px",
        "font-family": "Segoe UI, system-ui, -apple-system, sans-serif",
        "font-size": "13px",
        "font-weight": "700",
        "line-height": "1.3",
        "opacity": "1",
        "visibility": "visible",
        "text-shadow": "none",
        "box-shadow": "none",
        "cursor": "pointer",
        "pointer-events": "auto",
        "white-space": "nowrap",
        "filter": "none"
      });
      var kids = b.querySelectorAll("span, b, strong, i, small, label, div");
      for (var j = 0; j < kids.length; j++) {
        forceImportant(kids[j], {
          "color": danger ? "#b91c1c" : "#0f172a",
          "-webkit-text-fill-color": danger ? "#b91c1c" : "#0f172a",
          "opacity": "1",
          "visibility": "visible",
          "text-shadow": "none",
          "background": "transparent"
        });
      }
      if (b.dataset.nv277Click !== "1") {
        b.dataset.nv277Click = "1";
        (function (btnEl, isDanger) {
          btnEl.addEventListener("mouseenter", function () {
            forceImportant(btnEl, {
              "background": isDanger ? "#fee2e2" : "#dbeafe",
              "background-color": isDanger ? "#fee2e2" : "#dbeafe",
              "border-color": isDanger ? "#ef4444" : "#3b82f6",
              "color": isDanger ? "#991b1b" : "#0f172a",
              "-webkit-text-fill-color": isDanger ? "#991b1b" : "#0f172a"
            });
          });
          btnEl.addEventListener("mouseleave", function () {
            forceImportant(btnEl, {
              "background": isDanger ? "#fef2f2" : "#f8fafc",
              "background-color": isDanger ? "#fef2f2" : "#f8fafc",
              "border-color": isDanger ? "#fca5a5" : "#cbd5e1",
              "color": isDanger ? "#b91c1c" : "#0f172a",
              "-webkit-text-fill-color": isDanger ? "#b91c1c" : "#0f172a"
            });
          });
          btnEl.addEventListener("click", function () {
            setTimeout(function () {
              var m = document.getElementById("nvDotMenu");
              if (m && m.parentNode) m.parentNode.removeChild(m);
            }, 150);
          }, false);
        })(b, danger);
      }
    }

    setTimeout(function () { clampMenuToViewport(menu); }, 0);
  }

  function closeCleModal(modal) {
    var openMenu = document.getElementById("nvDotMenu");
    if (openMenu && openMenu.parentNode) openMenu.parentNode.removeChild(openMenu);
    if (!modal) modal = document.getElementById("nvCleModal");
    if (!modal) return;
    var btns = modal.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var bt = (btns[i].textContent || "").trim();
      var title = (btns[i].getAttribute("title") || "").toLowerCase();
      if (btns[i].id === "nvCleTopArrow") continue;
      if (bt === "×" || bt === "✕" || title === "close" || title === "back" || bt === "← Back") {
        btns[i].click();
        return;
      }
    }
    if (modal.classList && modal.classList.contains("active")) {
      modal.classList.remove("active");
    }
    modal.style.display = "none";
  }

  function findMinimizeButton(modal) {
    var all = modal.querySelectorAll("button");
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || "").trim();
      var ttl = (all[i].getAttribute("title") || "").toLowerCase();
      var aria = (all[i].getAttribute("aria-label") || "").toLowerCase();
      if (t === "−" || t === "–" || t === "-" || t === "_" || ttl.indexOf("minim") !== -1 || aria.indexOf("minim") !== -1) {
        return all[i];
      }
    }
    return null;
  }

  function placeCleTopArrow() {
    var modal = document.getElementById("nvCleModal");
    if (!modal) return;
    var minBtn = findMinimizeButton(modal);
    var arrow = document.getElementById("nvCleTopArrow");

    if (!arrow) {
      arrow = document.createElement("button");
      arrow.type = "button";
      arrow.id = "nvCleTopArrow";
      arrow.className = "nv-cle-top-arrow";
      arrow.title = "Back";
      arrow.setAttribute("aria-label", "Back");
      arrow.textContent = "←";
      arrow.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        closeCleModal(modal);
      });
    }

    if (minBtn && minBtn.parentNode) {
      if (arrow.parentNode !== minBtn.parentNode || arrow.nextSibling !== minBtn) {
        minBtn.parentNode.insertBefore(arrow, minBtn);
      }
    } else {
      var head = modal.querySelector(".section-head, .modal-head, .modal-header, header");
      if (head && arrow.parentNode !== head) {
        head.appendChild(arrow);
      }
    }
  }

  function scanAndFix() {
    ensureStyle();
    var dots = document.querySelectorAll(".nv-dot-btn");
    for (var i = 0; i < dots.length; i++) {
      styleDotButton(dots[i]);
    }
    var cle = document.getElementById("nvCleModal");
    if (cle) {
      var cleBtns = cle.querySelectorAll("button");
      for (var k = 0; k < cleBtns.length; k++) {
        var txt = (cleBtns[k].textContent || "").trim();
        if (txt === "⋮" || txt === "⋯" || txt === "...") {
          styleDotButton(cleBtns[k]);
        }
      }
      placeCleTopArrow();
    }
    var menu = document.getElementById("nvDotMenu");
    if (menu) enhanceDotMenu(menu);
    var otherMenus = document.querySelectorAll(".nv-dot-menu");
    for (var m = 0; m < otherMenus.length; m++) {
      enhanceDotMenu(otherMenus[m]);
    }
  }

  var scanTimer = null;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(function () {
      scanTimer = null;
      scanAndFix();
    }, 30);
  }

  function init() {
    ensureStyle();
    scanAndFix();
    try {
      var obs = new MutationObserver(function () {
        scheduleScan();
      });
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
      } else {
        document.addEventListener("DOMContentLoaded", function () {
          ensureStyle();
          scanAndFix();
          obs.observe(document.body, { childList: true, subtree: true });
        });
      }
    } catch (_) {}

    document.addEventListener("click", function () {
      setTimeout(scanAndFix, 60);
    }, true);
    document.addEventListener("change", function () {
      setTimeout(scanAndFix, 60);
    }, true);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        var m = document.getElementById("nvDotMenu");
        if (m && m.parentNode) m.parentNode.removeChild(m);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* === NV_V27_7_UI_FIX_END === */
