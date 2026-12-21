/* NV_V25_MEGA_FIX - Clean Preview, Real PDF, Share, Fast Boot, Stable Buttons, Nepali Calendar, Cheque Calc, Android Bridge */
(function () {
  if (window.__NV_V25_LOADED) return;
  window.__NV_V25_LOADED = true;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const getS = () => { try { return typeof state !== 'undefined' ? state : (window.state = window.state || {}); } catch (e) { return window.state || {}; } };
  const doSave = () => { try { if (typeof save === 'function') save(); else if (typeof window.save === 'function') window.save(); } catch (e) {} };
  const isAndroid = () => !!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || ''));

  /* 1. FAST BOOT SPLASH (<450ms) + SESSION KEEP ALIVE */
  setTimeout(() => {
    const sp = document.getElementById('apoBootSplash');
    if (sp) { sp.style.opacity = '0'; setTimeout(() => sp.remove(), 300); }
  }, 1450);

  /* 2. RESPONSIVE & CLEAN PREVIEW / MOBILE / ROTATION CSS */
  document.getElementById('nv-v25-style')?.remove();
  const st = document.createElement('style');
  st.id = 'nv-v25-style';
  st.textContent = `
    #apoFullPreviewModal{position:fixed;inset:0;z-index:289000;background:#0f172a;display:flex;flex-direction:column;color:#f8fafc}
    #apoFullPreviewModal .nv-fp-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:#020617;border-bottom:1px solid #334155;flex-wrap:wrap}
    #apoFullPreviewModal .nv-fp-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
    #apoFullPreviewModal .nv-fp-wrap{flex:1;min-height:0;overflow:auto;background:#1e293b;padding:6px;display:block!important}
    #apoFullPreviewModal .nv-fp-paper{width:100%;max-width:100%;height:100%;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.45);display:flex;flex-direction:column}
    #apoFullPreviewModal iframe{width:100%;flex:1;border:0;background:#fff;min-height:70vh}
    #nvShareModal{position:fixed;inset:0;z-index:295000;background:rgba(2,6,23,.75);display:flex;align-items:center;justify-content:center;padding:14px}
    #nvShareModal .nv-sh-card{background:#fff;color:#0f172a;border-radius:16px;padding:18px;width:min(460px,96vw);box-shadow:0 24px 60px rgba(0,0,0,.45)}
    .dark-mode #nvShareModal .nv-sh-card{background:#1e293b;color:#f8fafc}
    @media (max-width: 960px), (hover: none) and (pointer: coarse) {
      html,body,.app{height:100dvh!important;min-height:100dvh!important}
      .shell{width:100vw!important;margin-left:0!important;padding:6px!important}
      .top{flex-wrap:wrap!important;gap:6px!important;padding:6px 8px!important}
      .top #liveClock{position:static!important;margin:0!important;min-width:120px!important;font-size:13px!important}
      .modalbox,.apo-card,.apo-card.wide{width:98vw!important;max-width:98vw!important;max-height:94dvh!important}
      .tablewrap{overflow-x:auto!important;-webkit-overflow-scrolling:touch}
      .grid{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))!important}
      #apoPrintStudio > div{grid-template-columns:1fr!important;height:96dvh!important;overflow:auto!important}
    }
    @media (orientation: landscape) and (max-height: 620px) {
      .modalbox,.apo-card,.apo-card.wide{max-height:96dvh!important}
      .quick-access-grid{grid-template-columns:repeat(auto-fill,minmax(145px,1fr))!important}
    }
  `;
  document.head.appendChild(st);

  /* 3. REMOVE DUPLICATE LOOSE & DAMAGE + LOCK MAIL ICON WITHOUT LOOPING */
  function fixDashboardQaOnce() {
    const qa = document.getElementById('quickAccessGrid');
    if (!qa) return;
    let seenLoose = false;
    Array.from(qa.querySelectorAll('.quick-access-item')).forEach(card => {
      const dqa = card.getAttribute('data-qa') || '';
      const txt = (card.textContent || '').trim();
      if (dqa === 'gmailBtn' || /mail|gmail/i.test(dqa)) {
        card.setAttribute('data-qa', 'gmailBtn');
        card.innerHTML = '<span class="qa-icon">\u2709\uFE0F</span><span class="qa-label">Mail</span>';
        card.onclick = () => document.getElementById('gmailBtn')?.click();
        return;
      }
      if (dqa === 'looseDamageBtn' || /loose\s*&?\s*damage/i.test(txt)) {
        if (!seenLoose) {
          seenLoose = true;
          card.setAttribute('data-qa', 'looseDamageBtn');
          card.innerHTML = '<span class="qa-icon">\uD83D\uDCC9</span><span class="qa-label">Loose &amp; Damage</span>';
          card.onclick = () => window.openLooseDamage?.();
        } else {
          card.remove();
        }
      }
    });
  }
  window.replaceMailQaWithLooseDamage = fixDashboardQaOnce;
  window.syncLooseDamageQaIcon = fixDashboardQaOnce;
  const origSyncV20 = window.syncStableIconsV20;
  if (typeof origSyncV20 === 'function') {
    window.syncStableIconsV20 = function () {
      const qa = document.getElementById('quickAccessGrid');
      const roleKey = (window._apoCurrentRole || 'm') + ':' + (Array.isArray(window._apoAllowedModules) ? window._apoAllowedModules.length : 'all');
      if (qa && qa.dataset.nv25QaKey === roleKey && qa.children.length >= 10) {
        fixDashboardQaOnce();
        return;
      }
      const r = origSyncV20.apply(this, arguments);
      if (qa) qa.dataset.nv25QaKey = roleKey;
      fixDashboardQaOnce();
      return r;
    };
  }
  setTimeout(fixDashboardQaOnce, 120);

  /* 4. UNIVERSAL PDF, PRINT & SHARE HELPERS (DESKTOP + ANDROID) */
  function buildCleanHtml(rawHtml, opts) {
    if (typeof window.buildPrintHtmlWithOptions === 'function' && opts && (opts.paper || opts.layout || opts.margins || opts.scale || opts.color)) {
      return window.buildPrintHtmlWithOptions(rawHtml, opts);
    }
    let html = String(rawHtml || '');
    const css = '<style id="nv-preview-fit-css">html,body{background:#fff!important;color:#111!important;margin:0;padding:8px;box-sizing:border-box}table{max-width:100%;border-collapse:collapse}.no-print,.preview-actions{display:none!important}</style>';
    if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, css + '</head>');
    else html = '<!doctype html><html><head><meta charset="utf-8">' + css + '</head><body>' + html + '</body></html>';
    return html;
  }

  window.nvSavePdfUniversal = async function (rawHtml, title, opts) {
    const clean = buildCleanHtml(rawHtml, opts || {});
    const safeTitle = String(title || 'New_Vision_Document').replace(/[\\/:*?"<>|]+/g, '_');
    if (window.AndroidBridge && typeof window.AndroidBridge.pdfHtml === 'function') {
      window.AndroidBridge.pdfHtml(clean, safeTitle);
      return { ok: true };
    }
    if (window.Native && typeof window.Native.pdfHtml === 'function') {
      window.Native.pdfHtml(clean, safeTitle);
      return { ok: true };
    }
    if (typeof window.nativePdf === 'function') {
      return await window.nativePdf(clean, safeTitle, opts || {});
    }
    window.print();
    return { ok: true };
  };

  window.nvShareUniversal = async function (rawHtml, title, opts) {
    const clean = buildCleanHtml(rawHtml, opts || {});
    const safeTitle = String(title || 'New_Vision_Document').replace(/[\\/:*?"<>|]+/g, '_');
    if (window.AndroidBridge && typeof window.AndroidBridge.sharePdf === 'function') {
      window.AndroidBridge.sharePdf(clean, safeTitle);
      return { ok: true };
    }
    if (typeof window.nativeSharePdf === 'function') {
      const res = await window.nativeSharePdf(clean, safeTitle, opts || {});
      if (!res || !res.ok) {
        alert('Share PDF error: ' + (res?.error || 'Could not prepare PDF'));
        return res;
      }
      document.getElementById('nvShareModal')?.remove();
      const sm = document.createElement('div');
      sm.id = 'nvShareModal';
      sm.innerHTML =
        '<div class="nv-sh-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
            '<h3 style="margin:0">\uD83D\uDCE4 Share PDF Document</h3>' +
            '<button type="button" class="btn secondary small" id="nvShClose">\u2715</button>' +
          '</div>' +
          '<div style="font-size:12px;opacity:.85;word-break:break-all;margin-bottom:12px;padding:8px;border-radius:8px;background:rgba(148,163,184,.16)"><b>PDF Saved:</b><br>' + esc(res.filePath) + '</div>' +
          '<div style="display:grid;gap:8px">' +
            '<button type="button" class="btn green" id="nvShCopy">\uD83D\uDCCB Copy PDF File (Paste in WhatsApp / Email)</button>' +
            '<button type="button" class="btn secondary" id="nvShWa">\uD83D\uDCAC Open WhatsApp</button>' +
            '<button type="button" class="btn secondary" id="nvShMail">\u2709\uFE0F Open Email / Gmail</button>' +
            '<button type="button" class="btn secondary" id="nvShDir">\uD83D\uDCC2 Open PDF Folder</button>' +
          '</div>' +
          '<div id="nvShMsg" style="margin-top:8px;font-size:12px;color:#16a34a;font-weight:700"></div>' +
        '</div>';
      document.body.appendChild(sm);
      document.getElementById('nvShClose').onclick = () => sm.remove();
      document.getElementById('nvShCopy').onclick = async () => {
        await window.copyFileToClipboard?.(res.filePath);
        document.getElementById('nvShMsg').textContent = '\u2705 PDF file copied! Ab WhatsApp ya Email me Ctrl+V karein.';
      };
      document.getElementById('nvShWa').onclick = async () => {
        await window.copyFileToClipboard?.(res.filePath);
        window.openExternal?.('https://wa.me/?text=' + encodeURIComponent(safeTitle + ' PDF'));
        window.showItemInFolder?.(res.filePath);
      };
      document.getElementById('nvShMail').onclick = async () => {
        await window.copyFileToClipboard?.(res.filePath);
        window.openExternal?.('mailto:?subject=' + encodeURIComponent(safeTitle));
        window.showItemInFolder?.(res.filePath);
      };
      document.getElementById('nvShDir').onclick = () => window.showItemInFolder?.(res.filePath);
      return res;
    }
    return await window.nvSavePdfUniversal(rawHtml, title, opts);
  };

  /* 5. FULL-PAGE CLEAN PREVIEW MODAL (WITH PRINT, PDF, SHARE, CLOSE) */
  window.openFullPreview = function (rawHtml, title, defaultOpts) {
    return new Promise((resolve) => {
      document.getElementById('apoFullPreviewModal')?.remove();
      document.getElementById('apoPrintStudio')?.remove();
      const wrap = document.createElement('div');
      wrap.id = 'apoFullPreviewModal';
      const safeTitle = String(title || 'Print Preview');
      wrap.innerHTML =
        '<div class="nv-fp-bar">' +
          '<div style="font-weight:900;font-size:15px">\uD83D\uDC41\uFE0F ' + esc(safeTitle) + '</div>' +
          '<div class="nv-fp-actions">' +
            '<button type="button" class="btn green small" id="nvFpPrintBtn">\uD83D\uDDA8\uFE0F Print</button>' +
            '<button type="button" class="btn secondary small" id="nvFpPdfBtn">\uD83D\uDCC4 Save as PDF</button>' +
            '<button type="button" class="btn yellow small" id="nvFpShareBtn">\uD83D\uDCE4 Share</button>' +
            '<button type="button" class="btn red small" id="nvFpCloseBtn">\u2715 Close</button>' +
          '</div>' +
        '</div>' +
        '<div class="nv-fp-wrap">' +
          '<div class="nv-fp-paper">' +
            '<iframe id="nvFpFrame" title="Preview"></iframe>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);

      const frame = document.getElementById('nvFpFrame');
      let previewCss = '<style id="nv-fp-fit">html,body{background:#fff!important;color:#111!important;margin:0!important;padding:8px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important}body>table,.invoice,.pg,.inv-copy,.card-box{width:100%!important;max-width:100%!important;box-sizing:border-box!important}.no-print,.preview-actions{display:none!important}@media (max-width:760px){html,body{padding:4px!important;font-size:10px!important;overflow-x:auto!important}.card-box{padding:5px!important;margin-bottom:8px!important}.card-hdr{font-size:11px!important;padding:4px 6px!important}table{width:100%!important;font-size:8.8px!important;table-layout:auto!important}th,td{padding:3px 2px!important;word-break:break-word!important}}</style>';
      let html = String(rawHtml || '');
      if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, previewCss + '</head>');
      else html = '<!doctype html><html><head><meta charset="utf-8">' + previewCss + '</head><body>' + html + '</body></html>';
      frame.srcdoc = html;

      let done = false;
      const closePrev = (ok) => {
        if (done) return;
        done = true;
        wrap.remove();
        document.removeEventListener('keydown', onEsc, true);
        resolve(ok);
      };
      const onEsc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePrev(false); } };
      document.addEventListener('keydown', onEsc, true);
      document.getElementById('nvFpCloseBtn').onclick = () => closePrev(false);

      document.getElementById('nvFpPrintBtn').onclick = async () => {
        if (window.AndroidBridge && typeof window.AndroidBridge.printHtml === 'function') {
          window.AndroidBridge.printHtml(buildCleanHtml(rawHtml, defaultOpts), safeTitle);
          return;
        }
        if (typeof window._nvOrigOpenPrintStudio === 'function') {
          await window._nvOrigOpenPrintStudio(rawHtml, safeTitle, Object.assign({}, defaultOpts || {}, { __forceStudio: true }));
        } else {
          frame.contentWindow?.focus();
          frame.contentWindow?.print();
        }
      };

      document.getElementById('nvFpPdfBtn').onclick = async () => {
        const btn = document.getElementById('nvFpPdfBtn');
        const oldTxt = btn.textContent;
        btn.textContent = '\u23F3 Saving...';
        try { await window.nvSavePdfUniversal(rawHtml, safeTitle, defaultOpts || {}); }
        finally { btn.textContent = oldTxt; }
      };

      document.getElementById('nvFpShareBtn').onclick = async () => {
        const btn = document.getElementById('nvFpShareBtn');
        const oldTxt = btn.textContent;
        btn.textContent = '\u23F3 Preparing...';
        try { await window.nvShareUniversal(rawHtml, safeTitle, defaultOpts || {}); }
        finally { btn.textContent = oldTxt; }
      };
    });
  };

  /* 6. CLICK INTENT DETECTOR SO PREVIEW BUTTONS NEVER JUMP STRAIGHT TO PRINT STUDIO */
  window._nvClickIntent = { mode: '', ts: 0 };
  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest('button, a');
    if (!btn) return;
    if (btn.id === 'nvFpPrintBtn' || btn.id === 'nvPsPrintBtn') {
      window._nvClickIntent = { mode: 'print', ts: Date.now() };
      return;
    }
    const id = String(btn.id || '');
    const txt = String(btn.textContent || '');
    if (/prev/i.test(id) || /preview/i.test(txt)) {
      window._nvClickIntent = { mode: 'preview', ts: Date.now() };
    } else if (/print/i.test(id) || /\bprint\b/i.test(txt) || /Pr$/.test(id)) {
      window._nvClickIntent = { mode: 'print', ts: Date.now() };
    }
  }, true);

  /* Wrap openPrintStudio: fix pdf destination trap, add Share button, respect Preview intent */
  if (typeof window.openPrintStudio === 'function' && !window.openPrintStudio._nv25Wrapped) {
    window._nvOrigOpenPrintStudio = function (rawHtml, title, defaultOpts) {
      const s = getS();
      if (s && s.settings && s.settings.printDestination === 'pdf') {
        s.settings.printDestination = 'system';
      }
      const p = window._nvRawStudioFn(rawHtml, title, defaultOpts);
      setTimeout(() => {
        const studio = document.getElementById('apoPrintStudio');
        if (!studio) return;
        const pdfBtn = document.getElementById('nvPsPdfBtn');
        if (pdfBtn && !document.getElementById('nvPsShareBtn')) {
          const shBtn = document.createElement('button');
          shBtn.type = 'button';
          shBtn.id = 'nvPsShareBtn';
          shBtn.className = 'btn yellow';
          shBtn.style.cssText = 'width:100%;padding:9px;font-weight:800';
          shBtn.textContent = '\uD83D\uDCE4 Share PDF';
          shBtn.onclick = () => window.nvShareUniversal(rawHtml, title, defaultOpts || {});
          pdfBtn.parentNode.insertBefore(shBtn, pdfBtn.nextSibling);
        }
      }, 30);
      return p;
    };
    window._nvRawStudioFn = window.openPrintStudio;
    window.openPrintStudio = function (rawHtml, title, defaultOpts) {
      if (window.AndroidBridge) {
        if (window._nvClickIntent.mode === 'print' && (Date.now() - window._nvClickIntent.ts) < 1500 && !(defaultOpts && defaultOpts.__forceStudio)) {
          window.AndroidBridge.printHtml(buildCleanHtml(rawHtml, defaultOpts), title || 'Print');
          return Promise.resolve(true);
        }
        return window.openFullPreview(rawHtml, title, defaultOpts);
      }
      if (!(defaultOpts && defaultOpts.__forceStudio) && window._nvClickIntent.mode === 'preview' && (Date.now() - window._nvClickIntent.ts) < 1500) {
        return window.openFullPreview(rawHtml, title, defaultOpts);
      }
      return window._nvOrigOpenPrintStudio(rawHtml, title, defaultOpts);
    };
    window.openPrintStudio._nv25Wrapped = true;
  }

  /* Route all Preview vs Print helpers cleanly */
  window.apoPrintHtml = (html, title, auto) => (auto ? window.openPrintStudio(html, title, { __forceStudio: true }) : window.openFullPreview(html, title, {}));
  window.preview = () => { if (typeof currentReportHtml === 'function') return window.openFullPreview(currentReportHtml(), 'Preview', {}); };
  window.doPrint = () => { if (typeof currentReportHtml === 'function') return window.openPrintStudio(currentReportHtml(), 'Print', { __forceStudio: true }); };
  window.previewOrderByNoObject = (o) => { if (o && typeof printableOrderHtml === 'function') return window.openFullPreview(printableOrderHtml(o, false), o.billingNo || o.orderNo, { layout: 'landscape', paper: getS().settings?.printPaper || 'A4' }); };
  window.previewOrderByNo = (no) => { const o = (getS().orders || []).find(x => x.orderNo === no); if (o && typeof printableOrderHtml === 'function') return window.openFullPreview(printableOrderHtml(o, false), o.billingNo || o.orderNo, {}); };
  window.previewOldStock = () => { if (typeof oldStockReportHtml === 'function') return window.openFullPreview(oldStockReportHtml(), 'Old_Stock_Report', { layout: 'landscape', paper: 'A4' }); };
  window.partyPreview = (kind) => { const d = typeof partyReportData === 'function' ? partyReportData(kind) : null; if (!d) return alert('Customer select करें।'); return window.openFullPreview(partyReportHtml(d), 'Party_Ledger', {}); };
  window.pendingPreview = () => { if (typeof pendingReportHtml === 'function') return window.openFullPreview(pendingReportHtml(), 'Pending_Items', { layout: 'landscape' }); };
  window.previewVehicleDieselReport = function () {
    const inp = document.getElementById('vdVehicleSearch');
    if (inp && !inp.dataset.vehicleCode && !window._vdReportHtml) return alert('पहले Vehicle Code / Vehicle Number select करें, फिर Preview खोलें।');
    if (typeof window.runVehicleDieselReport === 'function') window.runVehicleDieselReport();
    const h = window._vdReportHtml || '';
    if (!h) return alert('पहले Search / Show करके report तैयार करें।');
    return window.openFullPreview(h, 'Vehicle_Diesel_Report', { layout: 'landscape', paper: 'A4' });
  };

  /* 7. CHEQUE MODULE: PERMANENT 5 BUTTONS + EXCESS/SHORT/Rs.1-5 ADJUST + LIVE DUE DAYS */
  function stabilizeChequeModal() {
    const mod = document.getElementById('apoChequeModal');
    if (!mod) return;
    const allQ = Array.isArray(getS().chequeReceivedBills) ? getS().chequeReceivedBills : [];
    const pCnt = allQ.filter(x => (x.status || 'Pending') === 'Pending').length;
    const clrCnt = allQ.filter(x => x.status === 'Cleared').length;
    const canCnt = allQ.filter(x => x.status === 'Cancelled').length;

    const topbar = mod.querySelector('.nv-cq-topbar');
    if (topbar) {
      let clrBtn = topbar.querySelector('#cqNavClearTab');
      if (!clrBtn) {
        clrBtn = document.createElement('button');
        clrBtn.id = 'cqNavClearTab';
        clrBtn.type = 'button';
        clrBtn.className = 'btn green small';
        const dep = topbar.querySelector('[data-cqnav="deposit"]');
        if (dep && dep.parentNode === topbar) topbar.insertBefore(clrBtn, dep.nextSibling);
        else topbar.appendChild(clrBtn);
      }
      if (clrBtn) {
        clrBtn.textContent = '\u2705 Cleared Cheque (' + clrCnt + ')';
        clrBtn.onclick = () => window.openChequeReceivedWithBill?.('cleared');
      }
      let canNav = topbar.querySelector('#cqNavCanDet') || topbar.querySelector('[data-cqnav="cancelled"]');
      if (!canNav) {
        canNav = document.createElement('button');
        canNav.id = 'cqNavCanDet';
        canNav.type = 'button';
        canNav.className = 'btn red small';
        canNav.onclick = () => window.openChequeReceivedWithBill?.('cancelled');
        const refB = topbar.querySelector('#cqNavClearTab') || topbar.querySelector('[data-cqnav="deposit"]');
        if (refB && refB.parentNode === topbar) topbar.insertBefore(canNav, refB.nextSibling);
        else topbar.appendChild(canNav);
      }
      canNav.textContent = '\u274C Cheque Cancel Detail (' + canCnt + ')';
      const listNav = topbar.querySelector('[data-cqnav="list"]');
      if (listNav) listNav.textContent = '\uD83D\uDCCB Cheque Received According Bill (' + pCnt + ')';
    }

    const homeRow = mod.querySelector('.nv-cq-home-row');
    if (homeRow) {
      let goClr = document.getElementById('cqGoClearTab');
      if (!goClr) {
        goClr = document.createElement('button');
        goClr.id = 'cqGoClearTab';
        goClr.type = 'button';
        goClr.className = 'btn green';
        goClr.style.cssText = 'padding:18px 10px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#15803d,#16a34a);color:#fff';
        const goC = document.getElementById('cqGoC');
        if (goC && goC.parentNode === homeRow) homeRow.insertBefore(goClr, goC.nextSibling);
        else homeRow.appendChild(goClr);
      }
      if (goClr) {
        goClr.textContent = '\u2705 Cleared Cheque (' + clrCnt + ')';
        goClr.onclick = () => window.openChequeReceivedWithBill?.('cleared');
      }
      const goL = document.getElementById('cqGoL');
      if (goL) goL.textContent = '\uD83D\uDCCB Cheque Rec. Bill (' + pCnt + ')';
    }

    /* Cheque Entry Enhancements: Excess / Short / Rs. 1-5 Adjust / Live Due Days */
    const billAmtEl = document.getElementById('cqBillAmt');
    const chqAmtEl = document.getElementById('cqChqAmt');
    if (billAmtEl && chqAmtEl && !billAmtEl.dataset.nv25Diff) {
      billAmtEl.dataset.nv25Diff = '1';
      chqAmtEl.dataset.nv25Diff = '1';
      let diffBox = document.getElementById('cqDiffBox');
      const applyBtn = document.getElementById('cqApplyBtn') || mod.querySelector('button.btn.green[id*="Apply"], button.btn.green[id*="Save"]');
      if (!diffBox && applyBtn) {
        diffBox = document.createElement('div');
        diffBox.id = 'cqDiffBox';
        diffBox.style.cssText = 'display:none;margin:10px 0;padding:10px 12px;border-radius:10px;border:1px solid #f59e0b;background:#fffbeb;color:#78350f;font-size:13px';
        const actWrap = applyBtn.closest('.form-actions') || applyBtn.parentNode;
        actWrap.parentNode.insertBefore(diffBox, actWrap);
      }
      let adjDone = false;
      const evalDiff = () => {
        if (!diffBox) return;
        const bStr = String(billAmtEl.value || '').trim();
        const cStr = String(chqAmtEl.value || '').trim();
        const bVal = Number(bStr || 0);
        const cVal = Number(cStr || 0);
        if (!bStr || !cStr || bVal <= 0 || cVal <= 0) { diffBox.style.display = 'none'; diffBox.innerHTML = ''; return; }
        const diff = +(cVal - bVal).toFixed(2);
        const absD = Math.abs(diff);
        if (absD === 0) { diffBox.style.display = 'none'; diffBox.innerHTML = ''; return; }
        diffBox.style.display = 'block';
        if (absD <= 5) {
          diffBox.innerHTML =
            '<div>\u26A0\uFE0F <b>' + (diff > 0 ? 'Cheque Amount is excess than Bill Amount' : 'Bill Amount is excess than Cheque Amount') + '</b> by <b>Rs. ' + absD.toFixed(2) + '</b></div>' +
            '<div style="margin-top:6px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
              '<label style="cursor:pointer;display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="cqAdjChk"' + (adjDone ? ' checked' : '') + '> <b>\u2705 Adjust Amount (Rs. ' + absD.toFixed(2) + ')</b></label>' +
              (!adjDone ? (diff > 0 ? '<button type="button" class="btn secondary small" id="cqAddBillBtn">\uFF0B Add Bill Number</button>' : '<button type="button" class="btn secondary small" id="cqAddChqBtn">\uFF0B Add Cheque</button>') : '<span style="color:#15803d;font-weight:800">\u2705 Adjusted</span>') +
            '</div>';
          const chk = document.getElementById('cqAdjChk');
          if (chk) chk.onchange = function () { adjDone = this.checked; evalDiff(); };
        } else if (diff > 5) {
          diffBox.innerHTML = '\u26A0\uFE0F <b>Cheque Amount is excess than Bill Amount</b> (Excess: <b>Rs. ' + absD.toFixed(2) + '</b>). Please Add Bill Number! <button type="button" class="btn green small" id="cqAddBillBtn" style="margin-left:8px">\uFF0B Add Bill Number</button>';
        } else {
          diffBox.innerHTML = '\u26A0\uFE0F <b>Bill Amount is excess than Cheque Amount</b> (Remaining: <b>Rs. ' + absD.toFixed(2) + '</b>). Please Add Cheque! <button type="button" class="btn green small" id="cqAddChqBtn" style="margin-left:8px">\uFF0B Add Cheque</button>';
        }

        const addB = document.getElementById('cqAddBillBtn');
        if (addB) addB.onclick = () => {
          const cust = document.getElementById('cqCust')?.value.trim();
          const bNo = document.getElementById('cqBillNo')?.value.trim();
          const cNo = document.getElementById('cqChqNo')?.value.trim();
          if (!cust || !bNo || !cNo) return alert('Customer, Bill Number और Cheque Number भरें।');
          const origChq = cVal, remChq = +(origChq - bVal).toFixed(2);
          const bk = document.getElementById('cqBank')?.value || '';
          const bkS = document.getElementById('cqBankShort')?.value || '';
          chqAmtEl.value = bVal.toFixed(2);
          applyBtn?.click();
          setTimeout(() => {
            if (document.getElementById('cqChqNo')) document.getElementById('cqChqNo').value = cNo;
            if (document.getElementById('cqBank')) document.getElementById('cqBank').value = bk;
            if (document.getElementById('cqBankShort')) document.getElementById('cqBankShort').value = bkS;
            if (document.getElementById('cqChqAmt')) document.getElementById('cqChqAmt').value = remChq > 0 ? remChq.toFixed(2) : '';
            if (document.getElementById('cqBillNo')) { document.getElementById('cqBillNo').value = ''; document.getElementById('cqBillNo').focus(); }
            if (document.getElementById('cqBillAmt')) document.getElementById('cqBillAmt').value = remChq > 0 ? remChq.toFixed(2) : '';
            evalDiff();
          }, 40);
        };

        const addC = document.getElementById('cqAddChqBtn');
        if (addC) addC.onclick = () => {
          const cust = document.getElementById('cqCust')?.value.trim();
          const bNo = document.getElementById('cqBillNo')?.value.trim();
          const cNo = document.getElementById('cqChqNo')?.value.trim();
          if (!cust || !bNo || !cNo) return alert('Customer, Bill Number और Cheque Number भरें।');
          const origBill = bVal, remBill = +(origBill - cVal).toFixed(2);
          billAmtEl.value = cVal.toFixed(2);
          applyBtn?.click();
          setTimeout(() => {
            if (document.getElementById('cqBillNo')) document.getElementById('cqBillNo').value = bNo;
            if (document.getElementById('cqBillAmt')) document.getElementById('cqBillAmt').value = remBill > 0 ? remBill.toFixed(2) : '';
            if (document.getElementById('cqChqNo')) { document.getElementById('cqChqNo').value = ''; document.getElementById('cqChqNo').focus(); }
            if (document.getElementById('cqChqAmt')) document.getElementById('cqChqAmt').value = remBill > 0 ? remBill.toFixed(2) : '';
            evalDiff();
          }, 40);
        };
      };

      ['input', 'change', 'keyup'].forEach(ev => {
        billAmtEl.addEventListener(ev, evalDiff);
        chqAmtEl.addEventListener(ev, evalDiff);
      });
      evalDiff();
    }

    /* Live Due Days between Bill Date and Clear Date */
    const bAd = document.getElementById('cqBillAd') || document.getElementById('cqBillDateAd');
    const bBs = document.getElementById('cqBillBs') || document.getElementById('cqBillDateBs');
    const cAd = document.getElementById('cqClrAd') || document.getElementById('cqClearAd') || document.getElementById('cqClearDateAd');
    const cBs = document.getElementById('cqClrBs') || document.getElementById('cqClearBs') || document.getElementById('cqClearDateBs');
    let dueEl = document.getElementById('cqDueDays') || document.getElementById('cqDays');
    if (!dueEl) {
      mod.querySelectorAll('.field').forEach(fld => {
        const lbl = fld.querySelector('label')?.textContent || '';
        if (/due\s*days/i.test(lbl)) dueEl = fld.querySelector('input');
      });
    }
    if (bAd && cAd && dueEl && !dueEl.dataset.nv25Due) {
      dueEl.dataset.nv25Due = '1';
      const calcDue = () => {
        let sA = String(bAd.value || '').trim();
        let eA = String(cAd.value || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(sA) && bBs && window.bsToAd) sA = window.bsToAd(bBs.value) || '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(eA) && cBs && window.bsToAd) eA = window.bsToAd(cBs.value) || '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(sA) && /^\d{4}-\d{2}-\d{2}$/.test(eA)) {
          const d1 = new Date(sA + 'T00:00:00');
          const d2 = new Date(eA + 'T00:00:00');
          if (!isNaN(d1) && !isNaN(d2)) {
            const days = Math.round((d2 - d1) / 86400000);
            dueEl.value = dueEl.type === 'number' ? String(days) : (days + ' Days');
          }
        }
      };
      [bAd, bBs, cAd, cBs].filter(Boolean).forEach(el => {
        el.addEventListener('input', () => setTimeout(calcDue, 20));
        el.addEventListener('change', () => setTimeout(calcDue, 20));
      });
      calcDue();
    }
  }

  const origOpenCq = window.openChequeReceivedWithBill;
  if (typeof origOpenCq === 'function' && !origOpenCq._nv25Wrapped) {
    window.openChequeReceivedWithBill = function () {
      const r = origOpenCq.apply(this, arguments);
      stabilizeChequeModal();
      setTimeout(stabilizeChequeModal, 20);
      return r;
    };
    window.openChequeReceivedWithBill._nv25Wrapped = true;
  }
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest('#apoChequeModal')) {
      setTimeout(stabilizeChequeModal, 35);
    }
  }, true);

  /* 8. ANDROID BRIDGE HOOKS */
  if (isAndroid() && (window.AndroidBridge || window.Native)) {
    window.nativePdf = (html, title, opts) => window.nvSavePdfUniversal(html, title, opts);
    window.nativePrint = (html, title, opts) => {
      if (window.AndroidBridge?.printHtml) window.AndroidBridge.printHtml(buildCleanHtml(html, opts), title || 'Print');
      else if (window.Native?.printHtml) window.Native.printHtml(buildCleanHtml(html, opts), title || 'Print');
      return Promise.resolve({ ok: true });
    };
  }
})();




;

/* NV_V25_FINAL_LOCK */
(function () {
  const ua = navigator.userAgent || '';
  const hasNativeInsets = ua.indexOf('NewVisionAndroid/') !== -1;
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  if (isAndroid) document.documentElement.classList.add('nv-android-mob');
  if (isAndroid && !hasNativeInsets) document.documentElement.classList.add('nv-android-safe');

  document.getElementById('nv-v25-mobile-css')?.remove();
  const mst = document.createElement('style');
  mst.id = 'nv-v25-mobile-css';
  mst.textContent = `
    html.nv-android-safe, html.nv-android-safe body { background: #0b2545 !important; padding-top: 34px !important; padding-bottom: 14px !important; box-sizing: border-box !important; }
    html.nv-android-mob, html.nv-android-mob body {
      height: auto !important; min-height: 100dvh !important; overflow-x: hidden !important; overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important; touch-action: manipulation pinch-zoom !important; position: static !important;
    }
    html.nv-android-mob .app, html.nv-android-mob .shell, html.nv-android-mob .workspace, html.nv-android-mob .dashboard {
      height: auto !important; min-height: 0 !important; overflow: visible !important;
    }
    html.nv-android-mob body:not(.nv-mob-menu-open) #mainMenu,
    html.nv-android-mob body:not(.nv-mob-menu-open) .menu { display: none !important; }
    html.nv-android-mob body.nv-mob-menu-open #mainMenu,
    html.nv-android-mob body.nv-mob-menu-open .menu {
      display: flex !important; position: fixed !important; left: 0 !important; top: 58px !important; bottom: 0 !important;
      width: 255px !important; max-width: 82vw !important; z-index: 255000 !important; overflow-y: auto !important;
      flex-direction: column !important; padding: 10px !important; box-shadow: 8px 0 32px rgba(0,0,0,.45) !important;
    }
    html.nv-android-mob body.nv-mob-menu-open #mainMenu button:not(.social-icon-btn),
    html.nv-android-mob body.nv-mob-menu-open .menu button:not(.social-icon-btn) {
      width: 100% !important; font-size: 13px !important; height: auto !important; padding: 9px 12px !important; justify-content: flex-start !important;
    }
    html.nv-android-mob .shell, html.nv-android-mob body.sidebar-collapsed .shell {
      width: 100% !important; max-width: 100% !important; margin-left: 0 !important; padding: 6px !important;
    }
    html.nv-android-mob .top {
      flex-wrap: wrap !important; gap: 6px !important; padding: 6px 8px !important;
    }
    html.nv-android-mob .top .brand { flex: 1 1 150px !important; min-width: 0 !important; }
    html.nv-android-mob .top #liveClock { position: static !important; margin: 0 !important; min-width: 105px !important; font-size: 11.5px !important; padding: 4px 8px !important; }
    html.nv-android-mob .stats { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 8px !important; }
    html.nv-android-mob .quick-access-grid, html.nv-android-mob #quickAccessGrid {
      display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 8px !important;
    }
    html.nv-android-mob .quick-access-item {
      min-height: 76px !important; padding: 8px 4px !important; font-size: 11.5px !important;
      display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; text-align: center !important; gap: 4px !important;
    }
    html.nv-android-mob .apo-auth-gate, html.nv-android-mob #apoLoginGate { align-items: flex-start !important; overflow-y: auto !important; padding: 10px !important; }
    html.nv-android-mob .modalbox, html.nv-android-mob .apo-card, html.nv-android-mob .apo-card.wide, html.nv-android-mob #apoLoginGate > div {
      max-height: 92dvh !important; overflow-y: auto !important; width: 97% !important; max-width: 97% !important;
    }
    html.nv-android-mob .tablewrap { overflow-x: auto !important; -webkit-overflow-scrolling: touch !important; }
    html.nv-android-mob .nv-cq-home-row, html.nv-android-mob .nv-cq-home-row6 { grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)) !important; }
    @media (orientation: landscape) {
      html.nv-android-mob .stats { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; gap: 6px !important; }
      html.nv-android-mob .quick-access-grid, html.nv-android-mob #quickAccessGrid { grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)) !important; gap: 7px !important; }
      html.nv-android-mob .quick-access-item { min-height: 64px !important; }
      html.nv-android-mob #apoLoginGate > div, html.nv-android-mob .modalbox, html.nv-android-mob .apo-card { max-height: 95dvh !important; overflow-y: auto !important; padding: 10px !important; }
    }
  `;
  document.head.appendChild(mst);

  function bindMobileDrawer() {
    const sb = document.getElementById('sidebarToggle');
    if (sb && !sb.dataset.nv26Mob) {
      sb.dataset.nv26Mob = '1';
      sb.addEventListener('click', e => {
        if (!isAndroid && window.innerWidth > 960) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        document.body.classList.toggle('nv-mob-menu-open');
      }, true);
    }
    const mm = document.getElementById('mainMenu');
    if (mm && !mm.dataset.nv26Close) {
      mm.dataset.nv26Close = '1';
      mm.addEventListener('click', e => {
        if ((isAndroid || window.innerWidth <= 960) && e.target && e.target.closest('button')) {
          setTimeout(() => document.body.classList.remove('nv-mob-menu-open'), 60);
        }
      });
    }
  }

  function lockMailAndCheque() {
    bindMobileDrawer();
    const qa = document.getElementById('quickAccessGrid');
    if (qa) {
      let seenL = false;
      Array.from(qa.querySelectorAll('.quick-access-item')).forEach(c => {
        const d = c.getAttribute('data-qa') || '', t = (c.textContent || '').trim();
        if (d === 'gmailBtn') {
          c.innerHTML = '<span class="qa-icon">\u2709\uFE0F</span><span class="qa-label">Mail</span>';
          c.onclick = () => document.getElementById('gmailBtn')?.click();
          return;
        }
        if (d === 'looseDamageBtn' || /loose\s*&?\s*damage/i.test(t)) {
          if (!seenL) {
            seenL = true;
            c.setAttribute('data-qa', 'looseDamageBtn');
            c.innerHTML = '<span class="qa-icon">\uD83D\uDCC9</span><span class="qa-label">Loose &amp; Damage</span>';
            c.onclick = () => window.openLooseDamage?.();
          } else c.remove();
        }
      });
    }

    const mod = document.getElementById('apoChequeModal');
    if (!mod) return;
    const s = (typeof state !== 'undefined' ? state : window.state) || {};
    const allQ = Array.isArray(s.chequeReceivedBills) ? s.chequeReceivedBills : [];
    const pCnt = allQ.filter(x => (x.status || 'Pending') === 'Pending').length;
    const clrCnt = allQ.filter(x => x.status === 'Cleared').length;
    const canCnt = allQ.filter(x => x.status === 'Cancelled').length;

    const hr = mod.querySelector('.nv-cq-home-row, .nv-cq-home-row6');
    if (hr) {
      const box = mod.querySelector('.modalbox, .apo-card');
      if (box && !isAndroid && window.innerWidth > 960) box.style.width = 'min(1080px, 96vw)';
      hr.style.display = 'grid';
      hr.style.gridTemplateColumns = 'repeat(auto-fit, minmax(125px, 1fr))';
      hr.style.gap = '10px';

      const goL = document.getElementById('cqGoL');
      if (goL) goL.textContent = '\uD83D\uDCCB Cheque Rec. Bill (' + pCnt + ')';
      const goC = document.getElementById('cqGoC');
      if (goC) goC.textContent = '\uD83E\uDDF9 Clear / Cancel (' + pCnt + ')';

      let bClr = document.getElementById('cqGoClearTab') || document.getElementById('cqGoCleared');
      if (!bClr) {
        bClr = document.createElement('button');
        bClr.id = 'cqGoClearTab';
        bClr.type = 'button';
        bClr.className = 'btn green';
        bClr.style.cssText = 'padding:16px 8px;font-weight:800;border-radius:12px;background:linear-gradient(135deg,#15803d,#16a34a);color:#fff';
        if (goC && goC.parentNode === hr) hr.insertBefore(bClr, goC.nextSibling);
        else hr.appendChild(bClr);
      }
      bClr.textContent = '\u2705 Cleared Cheque (' + clrCnt + ')';
      bClr.onclick = () => window.openChequeReceivedWithBill?.('cleared');

      let bCan = document.getElementById('cqGoCanDet') || document.getElementById('cqGoCan');
      if (!bCan) {
        bCan = document.createElement('button');
        bCan.id = 'cqGoCanDet';
        bCan.type = 'button';
        bCan.className = 'btn red';
        bCan.style.cssText = 'padding:16px 8px;font-weight:800;border-radius:12px;font-size:12.5px';
        hr.appendChild(bCan);
      }
      bCan.textContent = '\u274C Cheque Cancel Detail (' + canCnt + ')';
      bCan.onclick = () => window.openChequeReceivedWithBill?.('cancelled');
    }

    const topbar = mod.querySelector('.nv-cq-topbar');
    if (topbar) {
      topbar.style.display = 'flex';
      topbar.style.flexWrap = 'wrap';
      topbar.style.gap = '6px';
      const listNav = topbar.querySelector('[data-cqnav="list"]');
      if (listNav) listNav.textContent = '\uD83D\uDCCB Cheque Received According Bill (' + pCnt + ')';

      let clrNav = topbar.querySelector('#cqNavClearTab');
      if (!clrNav) {
        clrNav = document.createElement('button');
        clrNav.id = 'cqNavClearTab';
        clrNav.type = 'button';
        clrNav.className = 'btn green small';
        const dep = topbar.querySelector('[data-cqnav="deposit"]');
        if (dep && dep.parentNode === topbar) topbar.insertBefore(clrNav, dep.nextSibling);
        else topbar.appendChild(clrNav);
      }
      clrNav.textContent = '\u2705 Cleared Cheque (' + clrCnt + ')';
      clrNav.onclick = () => window.openChequeReceivedWithBill?.('cleared');

      let canNav = topbar.querySelector('#cqNavCanDet') || topbar.querySelector('[data-cqnav="cancelled"]');
      if (!canNav) {
        canNav = document.createElement('button');
        canNav.id = 'cqNavCanDet';
        canNav.type = 'button';
        canNav.className = 'btn red small';
        topbar.appendChild(canNav);
      }
      canNav.textContent = '\u274C Cheque Cancel Detail (' + canCnt + ')';
      canNav.onclick = () => window.openChequeReceivedWithBill?.('cancelled');
    }
  }

  const oUD = window.updateDashboard;
  if (typeof oUD === 'function' && !oUD._nv25Lock) {
    window.updateDashboard = function () { const r = oUD.apply(this, arguments); lockMailAndCheque(); return r; };
    window.updateDashboard._nv25Lock = true;
  }
  const oCq = window.openChequeReceivedWithBill;
  if (typeof oCq === 'function' && !oCq._nv25Lock) {
    window.openChequeReceivedWithBill = function () {
      const r = oCq.apply(this, arguments);
      lockMailAndCheque();
      setTimeout(lockMailAndCheque, 40);
      return r;
    };
    window.openChequeReceivedWithBill._nv25Lock = true;
  }
  document.addEventListener('click', e => {
    if (e.target && e.target.closest('#apoChequeModal')) {
      setTimeout(lockMailAndCheque, 20);
      setTimeout(lockMailAndCheque, 70);
    }
  }, true);
  setTimeout(lockMailAndCheque, 150);
  setTimeout(lockMailAndCheque, 850);
})();

;

/* NV_V27_ANDROID_UI_POLISH */
(function () {
  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  if (!isAndroid) return;

  document.documentElement.classList.add('nv-android-mob');
  document.getElementById('nv-v27-and-css')?.remove();
  const st = document.createElement('style');
  st.id = 'nv-v27-and-css';
  st.textContent = `
    html.nv-android-mob, html.nv-android-mob body {
      height: 100% !important;
      overflow: hidden !important;
      margin: 0 !important;
      padding: 0 !important;
      touch-action: manipulation pinch-zoom !important;
    }
    html.nv-android-mob .app {
      display: block !important;
      height: 100% !important;
      max-height: 100% !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-x pan-y pinch-zoom !important;
    }
    html.nv-android-mob .shell,
    html.nv-android-mob .workspace,
    html.nv-android-mob .dashboard,
    html.nv-android-mob .panel {
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      overflow: visible !important;
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
    }
    html.nv-android-mob #mainMenu,
    html.nv-android-mob .menu,
    html.nv-android-mob #sidebarToggle {
      display: none !important;
    }
    html.nv-android-mob .top {
      position: sticky !important;
      top: 0 !important;
      z-index: 90 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      padding: 6px 8px !important;
    }
    html.nv-android-mob .top .brand {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      overflow: hidden !important;
    }
    html.nv-android-mob .top #liveClock {
      position: static !important;
      flex: 0 0 auto !important;
      min-width: 96px !important;
      max-width: 135px !important;
      font-size: 10.5px !important;
      padding: 3px 6px !important;
      margin: 0 !important;
    }
    html.nv-android-mob .top .right {
      flex: 0 0 auto !important;
      gap: 4px !important;
    }
    html.nv-android-mob .dashboard-toolbar {
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 6px !important;
    }
    html.nv-android-mob .dashboard-toolbar select,
    html.nv-android-mob .dashboard-toolbar label {
      display: none !important;
    }
    html.nv-android-mob #quickAccessGrid,
    html.nv-android-mob .quick-access-grid {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 8px !important;
    }
    @media (orientation: landscape) {
      html.nv-android-mob #quickAccessGrid,
      html.nv-android-mob .quick-access-grid {
        grid-template-columns: repeat(auto-fill, minmax(126px, 1fr)) !important;
      }
      html.nv-android-mob .apo-auth-gate,
      html.nv-android-mob #apoLoginGate {
        align-items: flex-start !important;
        overflow-y: auto !important;
        padding: 8px !important;
      }
      html.nv-android-mob #apoLoginGate .apo-split-shell,
      html.nv-android-mob #apoLoginGate > div {
        grid-template-columns: 1fr !important;
        height: auto !important;
        max-height: none !important;
        margin: 0 auto 30px auto !important;
      }
      html.nv-android-mob #apoLoginGate .apo-sp-rings,
      html.nv-android-mob #apoLoginGate .apo-split-left {
        display: none !important;
      }
    }
    #nvMobDotBtn {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      border: 1px solid rgba(255,255,255,.3);
      background: rgba(255,255,255,.15);
      color: #fff;
      font-size: 22px;
      font-weight: 900;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex: 0 0 auto;
    }
    #nvMobDrawerBackdrop {
      position: fixed;
      inset: 0;
      z-index: 260000;
      background: rgba(2,6,23,.65);
      display: none;
    }
    #nvMobDrawerBackdrop.open { display: block; }
    #nvMobDrawer {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: min(310px, 86vw);
      background: #0f172a;
      color: #f8fafc;
      z-index: 260001;
      padding: 14px;
      overflow-y: auto;
      box-shadow: 10px 0 36px rgba(0,0,0,.55);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    #nvMobDrawer .nv-dr-sec {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    #nvMobDrawer .nv-dr-sec label {
      font-size: 11px;
      color: #94a3b8;
      font-weight: 700;
    }
    #nvMobDrawer select,
    #nvMobDrawer button {
      width: 100% !important;
      min-height: 38px;
      border-radius: 9px;
    }
  `;
  document.head.appendChild(st);

  function buildAndroidThreeDotDrawer() {
    const top = document.querySelector('.top');
    if (!top) return;

    if (!document.getElementById('nvMobDotBtn')) {
      const btn = document.createElement('button');
      btn.id = 'nvMobDotBtn';
      btn.type = 'button';
      btn.title = 'Menu & Options';
      btn.textContent = '⋮';
      btn.onclick = openMobDrawer;
      top.insertBefore(btn, top.firstChild);
    }

    if (!document.getElementById('nvMobDrawerBackdrop')) {
      const bd = document.createElement('div');
      bd.id = 'nvMobDrawerBackdrop';
      bd.innerHTML =
        '<div id="nvMobDrawer">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<b style="font-size:16px">☰ Options &amp; Controls</b>' +
            '<button type="button" id="nvMobDrClose" class="btn secondary small" style="width:auto!important;padding:6px 12px">✕</button>' +
          '</div>' +
          '<div class="nv-dr-sec" id="nvMobAccSec"><div style="font-weight:800;font-size:12px;color:#93c5fd">ACCOUNT &amp; SESSION</div></div>' +
          '<div class="nv-dr-sec" id="nvMobCtrlSec"><div style="font-weight:800;font-size:12px;color:#93c5fd">COMPANY / FISCAL YEAR / DISPLAY</div></div>' +
          '<div class="nv-dr-sec" id="nvMobNavSec"><div style="font-weight:800;font-size:12px;color:#93c5fd">ALL MODULES</div></div>' +
        '</div>';
      document.body.appendChild(bd);
      bd.onclick = e => { if (e.target === bd) bd.classList.remove('open'); };
      document.getElementById('nvMobDrClose').onclick = () => bd.classList.remove('open');
    }

    const accSec = document.getElementById('nvMobAccSec');
    const ctrlSec = document.getElementById('nvMobCtrlSec');
    const navSec = document.getElementById('nvMobNavSec');

    /* Move top-bar controls cleanly into Drawer (keeping Notification bell in .top) */
    const topRight = top.querySelector('.right');
    if (topRight) {
      Array.from(topRight.children).forEach(el => {
        const id = el.id || '';
        const txt = (el.textContent || '').trim();
        if (/notify|bell/i.test(id) || el.querySelector?.('.notify-bell') || el.classList.contains('notify-bell')) return;
        if (el.tagName === 'SELECT' || el.querySelector?.('select')) {
          ctrlSec.appendChild(el);
        } else if (/login|logout|offline|online|master|user/i.test(id + ' ' + txt)) {
          accSec.appendChild(el);
        } else if (!/clock/i.test(id)) {
          ctrlSec.appendChild(el);
        }
      });
    }

    /* Move dashboard toolbar Display Mode select into Drawer */
    const dispSel = document.querySelector('.dashboard-toolbar select, #dashboardThemeMode');
    if (dispSel && dispSel.parentElement && !ctrlSec.contains(dispSel)) {
      const lbl = document.createElement('label');
      lbl.textContent = 'Display Mode (Light / Dark / System)';
      ctrlSec.appendChild(lbl);
      ctrlSec.appendChild(dispSel);
    }

    /* Add Switch User / Login button if not present */
    if (!document.getElementById('nvMobSwitchUserBtn')) {
      const sw = document.createElement('button');
      sw.id = 'nvMobSwitchUserBtn';
      sw.type = 'button';
      sw.className = 'btn secondary';
      sw.textContent = '🔐 Login / Switch User';
      sw.onclick = () => {
        document.getElementById('nvMobDrawerBackdrop')?.classList.remove('open');
        const lb = document.getElementById('logoutBtn');
        if (lb) lb.click();
        else location.reload();
      };
      accSec.appendChild(sw);
    }

    /* Sync full-label module buttons inside Drawer */
    if (navSec && navSec.querySelectorAll('button').length === 0) {
      const qaItems = Array.from(document.querySelectorAll('#quickAccessGrid .quick-access-item'));
      qaItems.forEach(card => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn secondary';
        b.style.cssText = 'display:flex;align-items:center;justify-content:flex-start;gap:8px;text-align:left;padding:8px 10px';
        b.innerHTML = card.innerHTML;
        b.onclick = () => {
          document.getElementById('nvMobDrawerBackdrop')?.classList.remove('open');
          card.click();
        };
        navSec.appendChild(b);
      });
    }
  }

  function openMobDrawer() {
    buildAndroidThreeDotDrawer();
    document.getElementById('nvMobDrawerBackdrop')?.classList.add('open');
  }

  setTimeout(buildAndroidThreeDotDrawer, 250);
  setTimeout(buildAndroidThreeDotDrawer, 1100);
  const oUD27 = window.updateDashboard;
  if (typeof oUD27 === 'function' && !oUD27._nv27) {
    window.updateDashboard = function () {
      const r = oUD27.apply(this, arguments);
      setTimeout(buildAndroidThreeDotDrawer, 40);
      return r;
    };
    window.updateDashboard._nv27 = true;
  }
})();


;
/* NV_V28_V25_SHELL_AND_BIOMETRIC */
(function () {
  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const getS = () => { try { return typeof state !== 'undefined' ? state : (window.state = window.state || {}); } catch (e) { return window.state || {}; } };

  const origExport = window.exportBackup;
  if (typeof origExport === 'function' && !origExport._nv28Safe) {
    window.exportBackup = function () {
      try { localStorage.setItem('nv_v25_last_backup_at', new Date().toISOString()); } catch (e) {}
      return origExport.apply(this, arguments);
    };
    window.exportBackup._nv28Safe = true;
  }

  window.nvBioIsAvailable = () => {
    try { return !!(window.AndroidBridge && window.AndroidBridge.isBiometricAvailable && window.AndroidBridge.isBiometricAvailable()); }
    catch (e) { return false; }
  };
  window.nvBioIsEnabled = () => {
    try {
      if (window.AndroidBridge && window.AndroidBridge.isBiometricEnabled) return !!window.AndroidBridge.isBiometricEnabled();
      return localStorage.getItem('nv_bio_enabled') === '1';
    } catch (e) { return false; }
  };
  window.nvBioToggle = (want) => {
    try {
      if (window.AndroidBridge && window.AndroidBridge.setBiometricEnabled) {
        window.AndroidBridge.setBiometricEnabled(!!want);
      } else {
        localStorage.setItem('nv_bio_enabled', want ? '1' : '0');
        alert(want ? 'Biometric Android APK me chalega.' : 'Biometric off.');
      }
    } catch (e) {}
  };
  window.__nvBioStateChanged = (enabled) => {
    try { localStorage.setItem('nv_bio_enabled', enabled ? '1' : '0'); } catch (e) {}
    const sw1 = document.getElementById('nvBioProfileChk');
    const sw2 = document.getElementById('nvBioDrawerChk');
    if (sw1) sw1.checked = !!enabled;
    if (sw2) sw2.checked = !!enabled;
  };
  window.__nvOnBioUnlocked = () => {
    try {
      const gate = document.getElementById('apoLoginGate');
      if (gate && localStorage.getItem('nv_bio_enabled') === '1' && localStorage.getItem('nv_bio_auto_auth') === '1') {
        if (!window._apoSessionAuthenticated) {
          window._apoSessionAuthenticated = true;
          window._apoCurrentRole = localStorage.getItem('nv_bio_role') || 'master';
          window._apoCurrentUserName = localStorage.getItem('nv_bio_user') || 'Master';
          document.documentElement.classList.add('apo-authed');
          gate.remove();
          document.getElementById('apoBootSplash')?.remove();
          window.updateDashboard?.();
        }
      }
    } catch (e) {}
  };

  setInterval(() => {
    try {
      if (window._apoSessionAuthenticated && document.documentElement.classList.contains('apo-authed')) {
        localStorage.setItem('nv_bio_auto_auth', '1');
        localStorage.setItem('nv_bio_role', window._apoCurrentRole || 'master');
        localStorage.setItem('nv_bio_user', window._apoCurrentUserName || 'Master');
      }
    } catch (e) {}
  }, 1500);

  if (!isAndroid) return;

  /* 100% FULL-WIDTH ANDROID APP SHELL */
  document.documentElement.classList.add('nv-android-shell');
  document.documentElement.style.setProperty('--sidebar-width', '0px');
  if (!localStorage.getItem('nv_and_theme_init')) {
    try {
      localStorage.setItem('nv_and_theme_init', '1');
      window.applyDashboardTheme?.('dark');
    } catch (e) {}
  }

  document.getElementById('nv-v28-shell-css')?.remove();
  const st = document.createElement('style');
  st.id = 'nv-v28-shell-css';
  st.textContent = `
    html.nv-android-shell, html.nv-android-shell body {
      height: 100% !important; width: 100% !important; overflow: hidden !important;
      margin: 0 !important; padding: 0 !important; background: #0f172a !important;
      touch-action: manipulation pinch-zoom !important;
    }
    html.nv-android-shell .app {
      display: flex !important; flex-direction: column !important;
      width: 100% !important; max-width: 100% !important;
      height: 100% !important; max-height: 100% !important;
      overflow: hidden !important; margin: 0 !important; padding: 0 !important;
      background: #0b1220 !important; color: #f8fafc !important;
    }
    html.nv-android-shell:not(.apo-theme-dark) .app { background: #f1f5f9 !important; color: #0f172a !important; }

    /* Hide desktop topbar & sidebar completely so ZERO 230px empty left gap */
    html.nv-android-shell .top,
    html.nv-android-shell #mainMenu,
    html.nv-android-shell .menu,
    html.nv-android-shell #sidebarToggle,
    html.nv-android-shell #nvMobDotBtn,
    html.nv-android-shell #nvMobDrawerBackdrop,
    html.nv-android-shell .dashboard-toolbar,
    html.nv-android-shell .dashboard > .panel:has(#quickAccessGrid) {
      display: none !important;
    }

    /* Force full 100% width on EVERY wrapper */
    html.nv-android-shell .shell,
    html.nv-android-shell body.sidebar-collapsed .shell,
    html.nv-android-shell .app .shell,
    html.nv-android-shell .workspace,
    html.nv-android-shell body.sidebar-collapsed .workspace,
    html.nv-android-shell .dashboard {
      position: static !important;
      left: 0 !important;
      top: auto !important;
      right: auto !important;
      bottom: auto !important;
      display: block !important;
      grid-template-columns: 1fr !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      left: 0 !important;
      box-sizing: border-box !important;
    }
    html.nv-android-shell .shell {
      flex: 1 1 auto !important; min-height: 0 !important;
      padding: 10px 10px 76px 10px !important;
      overflow-y: auto !important; overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
    }
    html.nv-android-shell .workspace,
    html.nv-android-shell .dashboard,
    html.nv-android-shell .dashboard > .panel {
      height: auto !important; min-height: 0 !important; max-height: none !important;
      overflow: visible !important; padding-left: 0 !important; padding-right: 0 !important;
    }

    /* Clean Full-Width Android Top Header */
    #nvAndTopBar {
      flex: 0 0 auto; width: 100%; height: 54px; box-sizing: border-box;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 0 12px; background: #0f172a; color: #ffffff;
      border-bottom: 1px solid #1e293b; z-index: 60;
    }
    html.nv-android-shell:not(.apo-theme-dark) #nvAndTopBar {
      background: #0b2545; color: #ffffff;
    }
    .nv-hdr-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
    .nv-hdr-title { font-size: 17px; font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .nv-hdr-right { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; }
    .nv-hdr-btn {
      width: 38px; height: 38px; border-radius: 10px; border: 1px solid rgba(255,255,255,.22);
      background: rgba(255,255,255,.1); color: #fff; font-size: 18px; display: inline-flex;
      align-items: center; justify-content: center; cursor: pointer; position: relative;
    }

    /* Full-Width KPI Stats & Cards */
    html.nv-android-shell .stats {
      display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px !important; width: 100% !important; margin: 10px 0 !important;
    }
    @media (orientation: landscape) {
      html.nv-android-shell .stats { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; }
    }

    /* Bottom Navigation Bar */
    #nvAndBottomBar {
      position: fixed; left: 0; right: 0; bottom: 0; height: 62px; z-index: 120000;
      background: #0f172a; border-top: 1px solid #1e293b;
      display: grid; grid-template-columns: repeat(5, 1fr); align-items: center;
      box-shadow: 0 -6px 24px rgba(0,0,0,.35);
    }
    html.nv-android-shell:not(.apo-theme-dark) #nvAndBottomBar { background: #ffffff; border-top: 1px solid #cbd5e1; }
    .nv-ab-tab {
      background: transparent; border: 0; color: #94a3b8; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 3px; font-size: 11px; font-weight: 700;
      padding: 6px 2px; cursor: pointer;
    }
    .nv-ab-tab .nv-ab-ico { font-size: 19px; line-height: 1; }
    .nv-ab-tab.active { color: #22c55e !important; font-weight: 900; }
    html.nv-android-shell:not(.apo-theme-dark) .nv-ab-tab { color: #64748b; }
    html.nv-android-shell:not(.apo-theme-dark) .nv-ab-tab.active { color: #16a34a !important; }

    /* Mobile Pages */
    #nvAndPages { display: flex; flex-direction: column; gap: 10px; width: 100%; }
    .nv-and-card {
      background: #182235; color: #f8fafc; border: 1px solid #26344d; border-radius: 14px;
      padding: 12px; width: 100%; box-sizing: border-box;
    }
    html.nv-android-shell:not(.apo-theme-dark) .nv-and-card { background: #ffffff; color: #0f172a; border-color: #dbe4f0; }
    .nv-and-sec-title {
      font-size: 12px; font-weight: 900; letter-spacing: .5px; text-transform: uppercase;
      color: #4ade80; margin: 10px 2px 6px; display: flex; align-items: center; gap: 6px;
    }
    html.nv-android-shell:not(.apo-theme-dark) .nv-and-sec-title { color: #15803d; }
    .nv-srv-search {
      width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid #334155;
      background: #182235; color: #f8fafc; font-size: 14px; box-sizing: border-box;
    }
    html.nv-android-shell:not(.apo-theme-dark) .nv-srv-search { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }
    .nv-srv-grid {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; width: 100%;
    }
    @media (orientation: landscape) {
      .nv-srv-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    }
    .nv-srv-tile {
      background: #182235; border: 1px solid #27364f; border-radius: 14px; padding: 12px 6px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; gap: 6px; color: #f8fafc; min-height: 84px; cursor: pointer;
    }
    html.nv-android-shell:not(.apo-theme-dark) .nv-srv-tile { background: #ffffff; border-color: #dbe4f0; color: #0f172a; }
    .nv-srv-tile .ico { font-size: 24px; line-height: 1; }
    .nv-srv-tile .lbl { font-size: 11.5px; font-weight: 700; line-height: 1.25; }

    /* Drawer */
    #nvAndDrawerWrap {
      position: fixed; inset: 0; z-index: 265000; background: rgba(2,6,23,.68); display: none;
    }
    #nvAndDrawerWrap.open { display: block; }
    #nvAndDrawer {
      position: fixed; top: 0; left: 0; bottom: 0; width: min(305px, 84vw);
      background: #0f172a; color: #f8fafc; padding: 12px; overflow-y: auto;
      display: flex; flex-direction: column; gap: 8px; box-shadow: 10px 0 36px rgba(0,0,0,.6);
    }
    .nv-dr-item {
      background: #1e293b; border: 1px solid #334155; color: #f8fafc; border-radius: 12px;
      padding: 10px 12px; display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 700;
      width: 100%; text-align: left; cursor: pointer;
    }
    .nv-dr-lbl { font-size: 11px; font-weight: 800; color: #94a3b8; margin: 6px 2px 2px; letter-spacing: .4px; }
    .nv-switch-row {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 12px; border-radius: 12px; background: #1e293b; border: 1px solid #334155; color: #f8fafc;
    }
    html.nv-android-shell:not(.apo-theme-dark) .nv-and-card .nv-switch-row { background: #f8fafc; border-color: #cbd5e1; color: #0f172a; }

    /* Modals Full Width on Android */
    html.nv-android-shell .modalbox,
    html.nv-android-shell .apo-card,
    html.nv-android-shell .apo-card.wide {
      width: 96vw !important; max-width: 96vw !important; max-height: 90dvh !important; overflow-y: auto !important;
    }
  `;
  document.head.appendChild(st);

  let activeTab = 'home';

  function getModuleDefs() {
    return [
      { sec: 'Billing & Orders', items: [
        { id: 'newOrderBtn', ico: '\uD83D\uDCDD', lbl: 'New Order' },
        { id: 'billingTopBtn', ico: '\uD83D\uDCB3', lbl: 'Log Billing' },
        { id: 'postedBillsDesktopBtn', ico: '\uD83D\uDCCC', lbl: 'Posted Bill' },
        { id: 'pendingBillsDesktopBtn', ico: '\u23F3', lbl: 'Pending Items' },
        { id: 'partyCreditMemoDesktopBtn', ico: '\uD83E\uDDFE', lbl: 'Customer Debit/Credit' },
        { id: 'partyConfirmBtn', ico: '\uD83D\uDCDC', lbl: 'Party Confirmation', fn: () => window.openPartyConfirmation?.('main') }
      ]},
      { sec: 'Stock, Cheque & Vehicle', items: [
        { id: 'stockBtn', ico: '\uD83D\uDCE6', lbl: 'Stock' },
        { id: 'chequeBillBtn', ico: '\uD83C\uDFE6', lbl: 'Cheque Received', fn: () => window.openChequeReceivedWithBill?.('home') },
        { id: 'looseDamageBtn', ico: '\uD83D\uDCC9', lbl: 'Loose & Damage', fn: () => window.openLooseDamage?.() },
        { id: 'vehicleOptionBtn', ico: '\uD83D\uDE9B', lbl: 'Vehicle Option', fn: () => window.openVehicleDieselSafe?.() },
        { id: 'vehMechBtn', ico: '\uD83D\uDD27', lbl: 'Vehicle Maintenance', fn: () => window.openVehicleMaintenanceSystem?.('home') }
      ]},
      { sec: 'Master, Admin & Tools', items: [
        { id: 'masterBtn', ico: '\u2630', lbl: 'Master' },
        { id: 'allEntryInOneBtn', ico: '\uD83D\uDCCB', lbl: 'All Entry in One', fn: () => window.openAllEntryInOne?.() },
        { id: 'addUserMenuBtn', ico: '\uD83D\uDC64', lbl: 'Add New User', fn: () => window.openAddNewUser?.() },
        { id: 'masterFiscalYearBtn', ico: '\uD83D\uDCC5', lbl: 'Fiscal Year', fn: () => window.openFiscalYearManager?.() },
        { id: 'passwordsMgrBtn', ico: '\uD83D\uDD11', lbl: 'Passwords & PIN', fn: () => window.openPasswordsManager?.() },
        { id: 'aiCommandBtn', ico: '\u2728', lbl: 'Gemini AI', fn: () => window.openAICommand?.() },
        { id: 'quickBackupBtn', ico: '\uD83D\uDCBE', lbl: 'Quick Backup', fn: () => window.exportBackup?.() },
        { id: 'settingsBtn', ico: '\u2699\uFE0F', lbl: 'Settings' },
        { id: 'updateBtn', ico: '\uD83D\uDD04', lbl: 'Update', fn: () => window.openEnglishUpdateCenter?.() },
        { id: 'systemResetBtn', ico: '\uD83E\uDDF9', lbl: 'System Reset', fn: () => window.openSystemReset?.() },
        { id: 'whatsappBtn', ico: '\uD83D\uDCAC', lbl: 'WhatsApp' },
        { id: 'gmailBtn', ico: '\u2709\uFE0F', lbl: 'Mail' }
      ]}
    ];
  }

  function runItem(it) {
    if (typeof it.fn === 'function') return it.fn();
    const el = document.getElementById(it.id);
    if (el) el.click();
  }

  function renderAndroidShell() {
    document.documentElement.style.setProperty('--sidebar-width', '0px');
    const appEl = document.querySelector('.app');
    const shellEl = document.querySelector('.shell');
    const dash = document.querySelector('.dashboard');
    if (!appEl || !shellEl || !dash) return;

    /* Clean Full-Width Android Top Header */
    if (!document.getElementById('nvAndTopBar')) {
      const bar = document.createElement('div');
      bar.id = 'nvAndTopBar';
      bar.innerHTML =
        '<div class="nv-hdr-left">' +
          '<button type="button" class="nv-hdr-btn" id="nvAndMenuBtn">\u2630</button>' +
          '<div class="nv-hdr-title" id="nvAndHdrTitle">New Vision All in One</div>' +
        '</div>' +
        '<div class="nv-hdr-right">' +
          '<button type="button" class="nv-hdr-btn" id="nvAndThemeHdrBtn">\u2600\uFE0F</button>' +
          '<button type="button" class="nv-hdr-btn" id="nvAndBellBtn">\uD83D\uDD14</button>' +
        '</div>';
      appEl.insertBefore(bar, shellEl);

      document.getElementById('nvAndMenuBtn').onclick = () => { renderDrawer(); document.getElementById('nvAndDrawerWrap')?.classList.add('open'); };
      const tb = document.getElementById('nvAndThemeHdrBtn');
      const updIco = () => { tb.textContent = document.documentElement.classList.contains('apo-theme-dark') ? '\u2600\uFE0F' : '\uD83C\uDF19'; };
      updIco();
      tb.onclick = () => {
        const next = document.documentElement.classList.contains('apo-theme-dark') ? 'light' : 'dark';
        window.applyDashboardTheme?.(next);
        updIco();
      };
      document.getElementById('nvAndBellBtn').onclick = () => {
        const realBell = document.querySelector('.notify-bell, #notificationBellBtn');
        if (realBell) realBell.click();
        else document.getElementById('notificationPanel')?.classList.toggle('open');
      };
    }

    const s = getS();
    const co = (Array.isArray(s.companies) ? s.companies.find(x => x.code === s.companyName) : null) || {};
    const ht = document.getElementById('nvAndHdrTitle');
    if (ht) ht.textContent = co.shortName || co.name || s.companyName || 'New Vision All in One';

    if (!document.getElementById('nvAndDrawerWrap')) {
      const dw = document.createElement('div');
      dw.id = 'nvAndDrawerWrap';
      dw.innerHTML = '<div id="nvAndDrawer"></div>';
      dw.onclick = e => { if (e.target === dw) dw.classList.remove('open'); };
      document.body.appendChild(dw);
    }

    if (!document.getElementById('nvAndBottomBar')) {
      const bb = document.createElement('div');
      bb.id = 'nvAndBottomBar';
      const tabs = [
        { k: 'home', ico: '\uD83C\uDFE0', lbl: 'Home' },
        { k: 'billing', ico: '\uD83E\uDDFE', lbl: 'Billing' },
        { k: 'services', ico: '\uD83C\uDF9B\uFE0F', lbl: 'Services' },
        { k: 'cheque', ico: '\uD83C\uDFE6', lbl: 'Cheque' },
        { k: 'profile', ico: '\uD83D\uDC64', lbl: 'Profile' }
      ];
      bb.innerHTML = tabs.map(t => '<button type="button" class="nv-ab-tab" data-tab="' + t.k + '"><span class="nv-ab-ico">' + t.ico + '</span><span>' + t.lbl + '</span></button>').join('');
      bb.querySelectorAll('.nv-ab-tab').forEach(btn => {
        btn.onclick = () => { activeTab = btn.dataset.tab; renderTabContent(); };
      });
      document.body.appendChild(bb);
    }

    if (!document.getElementById('nvAndPages')) {
      const pg = document.createElement('div');
      pg.id = 'nvAndPages';
      dash.insertBefore(pg, dash.firstChild);
    }

    renderTabContent();
  }

  function renderDrawer() {
    const dr = document.getElementById('nvAndDrawer');
    if (!dr) return;
    const s = getS();
    const groups = getModuleDefs();
    const bioOn = window.nvBioIsEnabled();
    const fy = s.settings?.activeFiscalYear || '2083-84';
    const coList = Array.isArray(s.companies) ? s.companies : [];
    const curCo = s.companyName || (coList[0]?.code || '');

    dr.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 2px">' +
        '<div style="font-weight:900;font-size:15px">\uD83D\uDFE2 New Vision All in One</div>' +
        '<button type="button" id="nvDrCloseBtn" class="btn secondary small">\u2715</button>' +
      '</div>' +
      '<div class="nv-switch-row"><span>\uD83D\uDC46 Biometric Lock</span><input type="checkbox" id="nvBioDrawerChk"' + (bioOn ? ' checked' : '') + ' style="width:20px;height:20px"></div>' +
      '<div class="nv-dr-lbl">COMPANY &amp; FISCAL YEAR</div>' +
      '<div class="nv-dr-item" style="flex-direction:column;align-items:stretch;gap:6px">' +
        '<select id="nvDrCoSel" style="padding:7px;border-radius:8px">' + (coList.map(c => '<option value="' + esc(c.code) + '"' + (c.code === curCo ? ' selected' : '') + '>' + esc(c.name || c.code) + '</option>').join('') || '<option>' + esc(curCo || 'Default Company') + '</option>') + '</select>' +
        '<div style="display:flex;gap:6px">' +
          '<button type="button" class="btn secondary small" id="nvDrFyBtn">\uD83D\uDCC5 FY: ' + esc(fy) + '</button>' +
          '<button type="button" class="btn secondary small" id="nvDrThemeBtn">\uD83C\uDFA8 Theme</button>' +
        '</div>' +
      '</div>' +
      groups.map(g =>
        '<div class="nv-dr-lbl">' + esc(g.sec.toUpperCase()) + '</div>' +
        g.items.map((it, idx) => '<button type="button" class="nv-dr-item" data-g="' + esc(g.sec) + '" data-i="' + idx + '"><span>' + it.ico + '</span><span>' + esc(it.lbl) + '</span></button>').join('')
      ).join('') +
      '<button type="button" class="btn red" id="nvDrLogoutBtn" style="margin-top:6px">\uD83D\uDEAA Log Out / Switch User</button>' +
      '<div style="text-align:center;font-size:11px;color:#94a3b8;padding:8px 0">Version : 2.6.37 (V25)</div>';

    document.getElementById('nvDrCloseBtn').onclick = () => document.getElementById('nvAndDrawerWrap')?.classList.remove('open');
    document.getElementById('nvBioDrawerChk').onchange = function () { window.nvBioToggle(this.checked); };
    document.getElementById('nvDrFyBtn').onclick = () => { document.getElementById('nvAndDrawerWrap')?.classList.remove('open'); window.openFiscalYearManager?.(); };
    document.getElementById('nvDrThemeBtn').onclick = () => {
      const next = document.documentElement.classList.contains('apo-theme-dark') ? 'light' : 'dark';
      window.applyDashboardTheme?.(next);
    };
    const coSel = document.getElementById('nvDrCoSel');
    if (coSel) coSel.onchange = () => {
      const mainCo = document.getElementById('companySelect') || document.querySelector('.top select');
      if (mainCo) { mainCo.value = coSel.value; mainCo.dispatchEvent(new Event('change', { bubbles: true })); }
    };
    document.getElementById('nvDrLogoutBtn').onclick = () => {
      document.getElementById('nvAndDrawerWrap')?.classList.remove('open');
      localStorage.removeItem('nv_bio_auto_auth');
      document.getElementById('logoutBtn')?.click();
    };
    dr.querySelectorAll('.nv-dr-item[data-g]').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('nvAndDrawerWrap')?.classList.remove('open');
        const grp = groups.find(x => x.sec === btn.dataset.g);
        const it = grp && grp.items[Number(btn.dataset.i)];
        if (it) runItem(it);
      };
    });
  }

  function renderTabContent() {
    const pg = document.getElementById('nvAndPages');
    const dash = document.querySelector('.dashboard');
    if (!pg || !dash) return;

    document.querySelectorAll('#nvAndBottomBar .nv-ab-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === activeTab));
    Array.from(dash.children).forEach(ch => {
      if (ch.id === 'nvAndPages' || ch.classList.contains('dashboard-toolbar') || ch.querySelector?.('#quickAccessGrid')) return;
      ch.style.display = (activeTab === 'home') ? '' : 'none';
    });

    const s = getS();
    const groups = getModuleDefs();

    if (activeTab === 'home') {
      const co = (Array.isArray(s.companies) ? s.companies.find(x => x.code === s.companyName) : null) || {};
      const bsStr = window.adToBsApprox ? window.adToBsApprox(new Date().toISOString().slice(0, 10)) : '';
      pg.innerHTML =
        '<div class="nv-and-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<div><div style="font-weight:900;font-size:15px">' + esc(co.name || s.companyName || 'New Vision All in One') + '</div>' +
          '<div style="font-size:11.5px;opacity:.75">FY: <b>' + esc(s.settings?.activeFiscalYear || '2083-84') + '</b>' + (bsStr ? ' \u00B7 BS: <b>' + esc(bsStr) + '</b>' : '') + '</div></div>' +
          '<button type="button" class="btn green small" id="nvHomeQuickSrv">All Services \u2192</button>' +
        '</div>' +
        '<div class="nv-srv-grid">' +
          '<button type="button" class="nv-srv-tile" id="nvHqOrder"><span class="ico">\uD83D\uDCDD</span><span class="lbl">New Order</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvHqBill"><span class="ico">\uD83D\uDCB3</span><span class="lbl">Log Billing</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvHqCheq"><span class="ico">\uD83C\uDFE6</span><span class="lbl">Cheque</span></button>' +
        '</div>';
      document.getElementById('nvHomeQuickSrv').onclick = () => { activeTab = 'services'; renderTabContent(); };
      document.getElementById('nvHqOrder').onclick = () => document.getElementById('newOrderBtn')?.click();
      document.getElementById('nvHqBill').onclick = () => document.getElementById('billingTopBtn')?.click();
      document.getElementById('nvHqCheq').onclick = () => window.openChequeReceivedWithBill?.('home');
      return;
    }

    if (activeTab === 'billing') {
      const bGrp = groups[0].items;
      pg.innerHTML =
        '<div class="nv-and-sec-title">\uD83E\uDDFE Billing &amp; Orders</div>' +
        '<div class="nv-srv-grid">' +
          bGrp.map((it, i) => '<button type="button" class="nv-srv-tile" data-bi="' + i + '"><span class="ico">' + it.ico + '</span><span class="lbl">' + esc(it.lbl) + '</span></button>').join('') +
        '</div>';
      pg.querySelectorAll('[data-bi]').forEach(el => el.onclick = () => runItem(bGrp[Number(el.dataset.bi)]));
      return;
    }

    if (activeTab === 'services') {
      pg.innerHTML =
        '<input id="nvSrvSearchInp" class="nv-srv-search" placeholder="\uD83D\uDD0D Search services... (Order, Stock, Cheque, Vehicle...)">' +
        '<div id="nvSrvBody"></div>';
      const drawSrv = (q) => {
        const ql = String(q || '').trim().toLowerCase();
        const body = document.getElementById('nvSrvBody');
        if (!body) return;
        body.innerHTML = groups.map(g => {
          const hits = g.items.filter(it => !ql || it.lbl.toLowerCase().includes(ql));
          if (!hits.length) return '';
          return '<div class="nv-and-sec-title">' + esc(g.sec) + '</div><div class="nv-srv-grid">' +
            hits.map(it => '<button type="button" class="nv-srv-tile" data-sid="' + esc(it.id) + '"><span class="ico">' + it.ico + '</span><span class="lbl">' + esc(it.lbl) + '</span></button>').join('') +
          '</div>';
        }).join('') || '<div class="nv-and-card">No matching service found.</div>';
        const flat = groups.flatMap(g => g.items);
        body.querySelectorAll('[data-sid]').forEach(el => el.onclick = () => {
          const hit = flat.find(x => x.id === el.dataset.sid);
          if (hit) runItem(hit);
        });
      };
      drawSrv('');
      document.getElementById('nvSrvSearchInp').oninput = e => drawSrv(e.target.value);
      return;
    }

    if (activeTab === 'cheque') {
      const allQ = Array.isArray(s.chequeReceivedBills) ? s.chequeReceivedBills : [];
      const pCnt = allQ.filter(x => (x.status || 'Pending') === 'Pending').length;
      const dCnt = allQ.filter(x => x.status === 'Deposited').length;
      const cCnt = allQ.filter(x => x.status === 'Cleared').length;
      const xCnt = allQ.filter(x => x.status === 'Cancelled').length;
      pg.innerHTML =
        '<div class="nv-and-sec-title">\uD83C\uDFE6 Cheque Management</div>' +
        '<div class="nv-srv-grid">' +
          '<button type="button" class="nv-srv-tile" id="nvCqNew"><span class="ico">\u2795</span><span class="lbl">New Cheque Entry</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvCqList"><span class="ico">\uD83D\uDCCB</span><span class="lbl">Cheque Rec. (' + pCnt + ')</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvCqDep"><span class="ico">\uD83C\uDFE6</span><span class="lbl">Bank Deposit (' + dCnt + ')</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvCqClr"><span class="ico">\u2705</span><span class="lbl">Cleared (' + cCnt + ')</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvCqCan"><span class="ico">\u274C</span><span class="lbl">Cancel Detail (' + xCnt + ')</span></button>' +
          '<button type="button" class="nv-srv-tile" id="nvCqAll"><span class="ico">\uD83D\uDCC5</span><span class="lbl">Full Cheque Home</span></button>' +
        '</div>';
      document.getElementById('nvCqNew').onclick = () => window.openChequeReceivedWithBill?.('entry');
      document.getElementById('nvCqList').onclick = () => window.openChequeReceivedWithBill?.('list');
      document.getElementById('nvCqDep').onclick = () => window.openChequeReceivedWithBill?.('deposit');
      document.getElementById('nvCqClr').onclick = () => window.openChequeReceivedWithBill?.('cleared');
      document.getElementById('nvCqCan').onclick = () => window.openChequeReceivedWithBill?.('cancelled');
      document.getElementById('nvCqAll').onclick = () => window.openChequeReceivedWithBill?.('home');
      return;
    }

    if (activeTab === 'profile') {
      const user = window._apoCurrentUserName || 'Master';
      const role = String(window._apoCurrentRole || 'master').toUpperCase();
      const bioOn = window.nvBioIsEnabled();
      const curMode = document.documentElement.classList.contains('apo-theme-dark') ? 'dark' : 'light';
      pg.innerHTML =
        '<div class="nv-and-card" style="text-align:center;padding:18px 12px">' +
          '<div style="width:62px;height:62px;border-radius:50%;margin:0 auto 10px;background:#2563eb;color:#fff;display:grid;place-items:center;font-size:26px;font-weight:900">' + esc(user.slice(0, 1).toUpperCase()) + '</div>' +
          '<div style="font-size:18px;font-weight:900">' + esc(user) + '</div>' +
          '<div style="font-size:12px;opacity:.75;margin-bottom:12px">' + esc(role) + ' \u00B7 FY ' + esc(s.settings?.activeFiscalYear || '2083-84') + '</div>' +
          '<button type="button" class="btn red" id="nvProfLogoutBtn" style="min-width:160px">\uD83D\uDEAA Log Out</button>' +
        '</div>' +
        '<div class="nv-and-card" style="display:flex;flex-direction:column;gap:8px">' +
          '<div class="nv-switch-row"><span><b>\uD83D\uDC46 Biometric Lock (Fingerprint / Face)</b><div style="font-size:11px;opacity:.75">App kholte hi fingerprint maangega</div></span><input type="checkbox" id="nvBioProfileChk"' + (bioOn ? ' checked' : '') + ' style="width:22px;height:22px"></div>' +
          '<div class="nv-switch-row"><span><b>\uD83C\uDFA8 Display Mode</b></span><select id="nvProfThemeSel" style="padding:6px 10px;border-radius:8px"><option value="dark"' + (curMode === 'dark' ? ' selected' : '') + '>Dark</option><option value="light"' + (curMode === 'light' ? ' selected' : '') + '>Light</option><option value="system">System</option></select></div>' +
          '<button type="button" class="btn secondary" id="nvProfCoBtn">\uD83D\uDCC5 Manage Fiscal Year</button>' +
          '<button type="button" class="btn secondary" id="nvProfBakBtn">\uD83D\uDCBE Quick Backup / Restore</button>' +
          '<button type="button" class="btn secondary" id="nvProfUpdBtn">\uD83D\uDD04 App Update Center</button>' +
        '</div>';
      document.getElementById('nvProfLogoutBtn').onclick = () => {
        localStorage.removeItem('nv_bio_auto_auth');
        document.getElementById('logoutBtn')?.click();
      };
      document.getElementById('nvBioProfileChk').onchange = function () { window.nvBioToggle(this.checked); };
      document.getElementById('nvProfThemeSel').onchange = e => window.applyDashboardTheme?.(e.target.value);
      document.getElementById('nvProfCoBtn').onclick = () => window.openFiscalYearManager?.();
      document.getElementById('nvProfBakBtn').onclick = () => window.exportBackup?.();
      document.getElementById('nvProfUpdBtn').onclick = () => window.openEnglishUpdateCenter?.();
    }
  }

  function injectLoginBioBtn() {
    const gate = document.getElementById('apoLoginGate');
    if (!gate || document.getElementById('nvLoginBioBtn')) return;
    if (!window.nvBioIsAvailable()) return;
    const targetBtn = gate.querySelector('#apoLoginBtn, button[type="submit"], button.btn.green');
    if (!targetBtn) return;
    const b = document.createElement('button');
    b.id = 'nvLoginBioBtn';
    b.type = 'button';
    b.className = 'btn secondary';
    b.style.cssText = 'width:100%;margin-top:8px;font-weight:800';
    b.textContent = '\uD83D\uDC46 Unlock with Fingerprint / Biometric';
    b.onclick = () => window.AndroidBridge?.triggerBiometricUnlock?.();
    targetBtn.parentNode.insertBefore(b, targetBtn.nextSibling);
  }

  setTimeout(renderAndroidShell, 200);
  setTimeout(renderAndroidShell, 800);
  setTimeout(injectLoginBioBtn, 300);
  setTimeout(injectLoginBioBtn, 1000);
  const oUD28 = window.updateDashboard;
  if (typeof oUD28 === 'function' && !oUD28._nv28) {
    window.updateDashboard = function () {
      const r = oUD28.apply(this, arguments);
      setTimeout(renderAndroidShell, 30);
      return r;
    };
    window.updateDashboard._nv28 = true;
  }
})();


;

/* NV_V29_SAFE_DASH_AND_SYNC */
(function () {
  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));

  window.openDesktopModify = function () { return; };
  window.openDashboardStylePanel = function () { return; };

  function safeHideDesktopModify() {
    /* Force dashboard visible on Android */
    if ((!!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || "")))) {
      document.querySelectorAll('.dashboard, #nvAndPages, .shell, .workspace').forEach(el => {
        if (el.style.display === 'none') el.style.display = '';
      });
    }
    document.querySelectorAll('.dashboard-style-panel, #dashboardStylePanel, #desktopModifyModal, #desktopCustomizeModal, #desktopModifyBtn').forEach(el => {
      el.classList.remove('open');
      el.classList.add('hidden');
      el.style.setProperty('display', 'none', 'important');
    });
    const dl = document.getElementById('desktopLayoutList');
    if (dl) {
      const box = dl.closest('.modal, .dashboard-style-panel, #dashboardStylePanel, #desktopModifyModal, #desktopCustomizeModal');
      if (box && !box.classList.contains('dashboard') && !box.classList.contains('workspace') && !box.classList.contains('shell')) {
        box.classList.remove('open');
        box.style.setProperty('display', 'none', 'important');
      }
    }
  }
  setTimeout(safeHideDesktopModify, 80);
  setTimeout(safeHideDesktopModify, 500);
  setTimeout(safeHideDesktopModify, 1200);

  /* Tag registeredUsers with PC vs Android device so Master sees who is using Android vs PC */
  function stampCurrentUserDevice() {
    try {
      const s = (typeof state !== 'undefined' ? state : window.state) || {};
      const list = Array.isArray(s.registeredUsers) ? s.registeredUsers : [];
      const curId = String(s.currentUser || '').trim();
      const devLabel = (!!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || ""))) ? 'Android Mobile' : 'Windows PC';
      if (curId && list.length) {
        const u = list.find(x => String(x.id || '').trim() === curId);
        if (u && u.device !== devLabel) {
          u.device = devLabel;
          u.lastSeen = Date.now();
          if (typeof save === 'function') save();
        }
      }
      /* Add device badge to Users Live table if open */
      const liveTbl = document.querySelector('.apo-live-users-box table tbody');
      if (liveTbl && !liveTbl.dataset.nvDevTagged) {
        liveTbl.dataset.nvDevTagged = '1';
        const rows = Array.from(liveTbl.querySelectorAll('tr'));
        rows.forEach((tr, i) => {
          const u = list[i];
          if (u && tr.cells[0]) {
            const badge = u.device === 'Android Mobile'
              ? ' <span style="font-size:10px;padding:2px 6px;border-radius:999px;background:#dbeafe;color:#1d4ed8">\uD83D\uDCF1 Android</span>'
              : ' <span style="font-size:10px;padding:2px 6px;border-radius:999px;background:#e2e8f0;color:#334155">\uD83D\uDCBB PC</span>';
            if (!tr.cells[0].innerHTML.includes('Android') && !tr.cells[0].innerHTML.includes('PC')) {
              tr.cells[0].insertAdjacentHTML('beforeend', badge);
            }
          }
        });
      }
    } catch (e) {}
  }
  document.addEventListener("click", e => { if (e.target?.closest?.(".apo-pill-master")) setTimeout(stampCurrentUserDevice, 60); }, true);
  setTimeout(stampCurrentUserDevice, 900);

  /* Upgrade Online Update Check to support BOTH Android (apkUrl / patchUrl) & PC (exeUrl / patchUrl) */
  const origUpdOpen = window.openEnglishUpdateCenter;
  if (typeof origUpdOpen === 'function' && !origUpdOpen._nv29) {
    window.openEnglishUpdateCenter = async function () {
      const r = await origUpdOpen.apply(this, arguments);
      setTimeout(() => {
        const chkBtn = document.getElementById('updCheckOnline');
        if (!chkBtn || chkBtn.dataset.nv29Bound) return;
        chkBtn.dataset.nv29Bound = '1';
        const oldClick = chkBtn.onclick;
        chkBtn.onclick = async function () {
          const url = document.getElementById('updUrl')?.value.trim();
          const msg = document.getElementById('updOnlineMsg');
          const act = document.getElementById('updOnlineAction');
          if (!url) { if (msg) msg.textContent = 'Enter version.json URL first.'; return; }
          if (msg) msg.textContent = 'Checking PC & Android update...';
          if (act) act.innerHTML = '';
          try {
            const info = await (await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now())).json();
            const curVer = window.appVersion || ((typeof state !== 'undefined' ? state : window.state)?.version) || '2.6.38';
            if (info && info.version) {
              if (msg) msg.innerHTML = '\uD83C\uDD95 Latest Online Version: <b>v' + String(info.version) + '</b> (Current: v' + curVer + ')';
              if (info.patchUrl && act) {
                const pb = document.createElement('button');
                pb.className = 'btn yellow';
                pb.textContent = '\u26A1 Install Live JS Update (PC & Android)';
                pb.onclick = async () => {
                  const code = await (await fetch(info.patchUrl + '?t=' + Date.now())).text();
                  new Function(code);
                  let stack = [];
                  try { stack = JSON.parse(localStorage.getItem('apo_patch_stack') || '[]'); } catch (e) {}
                  stack.push({ id: 'ONLINE-' + Date.now(), addedAt: new Date().toLocaleString(), code });
                  localStorage.setItem('apo_patch_stack', JSON.stringify(stack));
                  location.reload();
                };
                act.appendChild(pb);
              }
              if ((!!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || ""))) && info.apkUrl && act) {
                const ab = document.createElement('button');
                ab.className = 'btn green';
                ab.style.marginLeft = '6px';
                ab.textContent = '\uD83D\uDCF1 Download Android APK';
                ab.onclick = () => window.open(info.apkUrl, '_blank');
                act.appendChild(ab);
              } else if (!(!!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || ""))) && info.exeUrl && act) {
                const eb = document.createElement('button');
                eb.className = 'btn green';
                eb.style.marginLeft = '6px';
                eb.textContent = '\uD83D\uDCBB Download & Install PC Setup';
                eb.onclick = () => window.apoBridge?.runUpdate?.({ url: info.exeUrl });
                act.appendChild(eb);
              }
            } else if (oldClick) {
              return oldClick.apply(this, arguments);
            }
          } catch (err) {
            if (msg) msg.textContent = '\u274C ' + err.message;
          }
        };
      }, 40);
      return r;
    };
    window.openEnglishUpdateCenter._nv29 = true;
  }
})();

;

/* NV_V30_BIO_DIRECT_OPEN */
(function () {
  function saveBioSession() {
    try {
      if (window._apoSessionAuthenticated && document.documentElement.classList.contains('apo-authed')) {
        localStorage.removeItem('nv_bio_logged_out');
        localStorage.setItem('nv_bio_auto_auth', '1');
        localStorage.setItem('nv_bio_role', window._apoCurrentRole || 'master');
        localStorage.setItem('nv_bio_user', window._apoCurrentUserName || 'Master');
        if (Array.isArray(window._apoAllowedModules)) {
          localStorage.setItem('nv_bio_mods', JSON.stringify(window._apoAllowedModules));
        } else {
          localStorage.removeItem('nv_bio_mods');
        }
        const s = (typeof state !== 'undefined' ? state : window.state) || {};
        if (s.currentUser) localStorage.setItem('nv_bio_uid', String(s.currentUser));
      }
    } catch (e) {}
  }

  function unlockStraightToDashboard() {
    try {
      if (localStorage.getItem('nv_bio_logged_out') === '1') return;
      localStorage.setItem('nv_bio_auto_auth', '1');
      window._apoSessionAuthenticated = true;
      window._apoCurrentRole = localStorage.getItem('nv_bio_role') || window._apoCurrentRole || 'master';
      window._apoCurrentUserName = localStorage.getItem('nv_bio_user') || window._apoCurrentUserName || 'Master';
      try {
        const ms = localStorage.getItem('nv_bio_mods');
        window._apoAllowedModules = ms ? JSON.parse(ms) : null;
      } catch (e) { window._apoAllowedModules = null; }
      const s = (typeof state !== 'undefined' ? state : window.state) || {};
      const uid = localStorage.getItem('nv_bio_uid');
      if (uid && !s.currentUser) s.currentUser = uid;

      document.documentElement.classList.add('apo-authed');
      document.getElementById('apoLoginGate')?.remove();
      document.getElementById('apoBootSplash')?.remove();
      window.updateDashboard?.();
      setTimeout(() => {
        if (window._apoSessionAuthenticated) {
          document.getElementById('apoLoginGate')?.remove();
          document.getElementById('apoBootSplash')?.remove();
          document.documentElement.classList.add('apo-authed');
        }
      }, 220);
      setTimeout(() => {
        if (window._apoSessionAuthenticated) {
          document.getElementById('apoLoginGate')?.remove();
          document.documentElement.classList.add('apo-authed');
        }
      }, 650);
    } catch (e) {}
  }

  window.__nvOnBioUnlocked = unlockStraightToDashboard;
  window.__nvBioStateChanged = function (enabled) {
    try {
      localStorage.setItem('nv_bio_enabled', enabled ? '1' : '0');
      if (enabled) saveBioSession();
    } catch (e) {}
    const sw1 = document.getElementById('nvBioProfileChk');
    const sw2 = document.getElementById('nvBioDrawerChk');
    if (sw1) sw1.checked = !!enabled;
    if (sw2) sw2.checked = !!enabled;
  };

  /* Watch explicit Logout so switching users works, otherwise auto-unlock after biometric */
  document.addEventListener('click', e => {
    if (e.target && e.target.closest('#logoutBtn, #nvProfLogoutBtn, #nvDrLogoutBtn')) {
      try { localStorage.setItem('nv_bio_logged_out', '1'); } catch (err) {}
    }
  }, true);

  if ((!!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || "")))) setInterval(saveBioSession, 3500);
  setTimeout(saveBioSession, 400);
})();

;
/* NV_V31_COMPLETE_FIX */
(function () {
  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  const getS = () => { try { return typeof state !== 'undefined' ? state : (window.state = window.state || {}); } catch (e) { return window.state || {}; } };
  const doSave = () => { try { if (typeof save === 'function') save(); else if (typeof window.save === 'function') window.save(); } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* 1. Fix Vendor Code giant arrow button & Share modal Desktop WhatsApp link */
  document.getElementById('nv-v31-css')?.remove();
  const st = document.createElement('style');
  st.id = 'nv-v31-css';
  st.textContent = `
    #vehicleDieselBody .field button:not(.btn):not(.date-pick-btn),
    #vehicleDieselBody .field > div > button[style*="position:absolute"],
    #vehicleDieselBody button[id*="Arrow" i],
    #vehicleDieselBody button[id*="Picker" i]:not(.date-pick-btn) {
      height: 34px !important; max-height: 36px !important; min-height: 30px !important;
      width: 34px !important; min-width: 30px !important; max-width: 38px !important;
      padding: 0 !important; top: 50% !important; bottom: auto !important;
      transform: translateY(-50%) !important; border-radius: 8px !important;
      display: inline-flex !important; align-items: center !important; justify-content: center !important;
    }
    #vehicleDieselBody .field > div:has(> input) { position: relative !important; }
  `;
  document.head.appendChild(st);

  function clampGiantDieselArrows() {
    const body = document.getElementById('vehicleDieselBody');
    if (!body) return;
    body.querySelectorAll('.field button').forEach(btn => {
      const txt = (btn.textContent || '').trim();
      if (btn.classList.contains('date-pick-btn') || btn.classList.contains('btn')) {
        if (txt !== '\u25BE' && txt !== '\u25BC' && txt !== '-' && txt !== '\u2022') return;
      }
      if (btn.offsetHeight > 44 && btn.offsetWidth < 60) {
        btn.style.cssText += ';height:34px!important;max-height:36px!important;width:34px!important;padding:0!important;top:50%!important;bottom:auto!important;transform:translateY(-50%)!important';
      }
    });
  }
  document.addEventListener('click', e => {
    if (e.target && e.target.closest('#vehicleOptionBtn, #vehicleDieselModal, #vehicleDieselBody, [data-qa="vehicleOptionBtn"]')) {
      setTimeout(clampGiantDieselArrows, 40);
      setTimeout(clampGiantDieselArrows, 250);
    }
  }, true);

  /* 2. Upgrade Windows Native Share (Opens Windows 11 "Share using" + Desktop WhatsApp fallback) */
  if (!(!!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || "")))) {
    window.nvShareUniversal = async function (rawHtml, title, opts) {
      const clean = typeof window.buildPrintHtmlWithOptions === 'function' ? window.buildPrintHtmlWithOptions(rawHtml, opts || {}) : String(rawHtml || '');
      const safeTitle = String(title || 'New_Vision_Document').replace(/[\\/:*?"<>|]+/g, '_');
      if (typeof window.nativeSharePdf !== 'function') return window.nvSavePdfUniversal?.(rawHtml, title, opts);

      const res = await window.nativeSharePdf(clean, safeTitle, opts || {});
      if (!res || !res.ok) { alert('Share PDF error: ' + (res?.error || 'Failed')); return res; }
      if (res.nativeShareOpened) return res; /* Windows native Share sheet opened! */

      document.getElementById('nvShareModal')?.remove();
      const sm = document.createElement('div');
      sm.id = 'nvShareModal';
      sm.innerHTML =
        '<div class="nv-sh-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
            '<h3 style="margin:0">\uD83D\uDCE4 Share PDF</h3>' +
            '<button type="button" class="btn secondary small" id="nvShClose">\u2715</button>' +
          '</div>' +
          '<div style="font-size:12px;opacity:.85;word-break:break-all;margin-bottom:12px;padding:8px;border-radius:8px;background:rgba(148,163,184,.16)"><b>PDF Ready:</b><br>' + esc(res.filePath) + '</div>' +
          '<div style="display:grid;gap:8px">' +
            '<button type="button" class="btn green" id="nvShWaDesk">\uD83D\uDCAC Open Desktop WhatsApp (PDF Copied — Press Ctrl+V)</button>' +
            '<button type="button" class="btn secondary" id="nvShGmail">\u2709\uFE0F Open Email / Mail</button>' +
            '<button type="button" class="btn secondary" id="nvShCopy">\uD83D\uDCCB Copy PDF File Only</button>' +
            '<button type="button" class="btn secondary" id="nvShDir">\uD83D\uDCC2 Open PDF Folder</button>' +
          '</div>' +
          '<div id="nvShMsg" style="margin-top:8px;font-size:12px;color:#16a34a;font-weight:700"></div>' +
        '</div>';
      document.body.appendChild(sm);
      document.getElementById('nvShClose').onclick = () => sm.remove();
      document.getElementById('nvShCopy').onclick = async () => {
        await window.copyFileToClipboard?.(res.filePath);
        document.getElementById('nvShMsg').textContent = '\u2705 PDF copied! WhatsApp ya Mail me Ctrl+V karein.';
      };
      document.getElementById('nvShWaDesk').onclick = async () => {
        await window.copyFileToClipboard?.(res.filePath);
        window.openExternal?.('whatsapp://send?text=' + encodeURIComponent(safeTitle));
        document.getElementById('nvShMsg').textContent = '\u2705 Desktop WhatsApp khul raha hai — chat me Ctrl+V dabakar Send karein!';
      };
      document.getElementById('nvShGmail').onclick = async () => {
        await window.copyFileToClipboard?.(res.filePath);
        window.openExternal?.('mailto:?subject=' + encodeURIComponent(safeTitle));
        window.showItemInFolder?.(res.filePath);
      };
      document.getElementById('nvShDir').onclick = () => window.showItemInFolder?.(res.filePath);
      return res;
    };
  }

  /* 3. Fix Posted Vendor Check Memo Edit Selected / Delete Selected + Vendor Account Edit/Delete (Replace broken Electron prompt() with In-App Password Box!) */
  function askMasterOrAdminPwd(title, onOk) {
    document.getElementById('nvV31PwdBox')?.remove();
    const s = getS();
    const expectedList = [
      'admin123',
      String(s.settings?.userAdminPassword || '').trim(),
      String(s.settings?.masterLoginOverride?.password || '').trim(),
      String(s.users?.[0]?.password || '').trim()
    ].filter(Boolean);

    const box = document.createElement('div');
    box.id = 'nvV31PwdBox';
    box.className = 'apo-admin-box';
    box.style.zIndex = '296000';
    box.innerHTML =
      '<div class="apo-card" style="width:min(390px,95vw)">' +
        '<div class="section-head"><h3 style="margin:0">\uD83D\uDD10 ' + esc(title) + '</h3><button type="button" class="btn secondary small" id="nvVpX">\u2715</button></div>' +
        '<div class="field"><label>Admin Password डालें (Default: admin123)</label><input id="nvVpInp" type="password" autocomplete="off" placeholder="Password"></div>' +
        '<div id="nvVpErr" style="color:#dc2626;font-weight:800;font-size:12px;min-height:16px"></div>' +
        '<div class="form-actions"><button type="button" class="btn secondary" id="nvVpCan">Cancel</button><button type="button" class="btn green" id="nvVpOk">Verify &amp; Continue</button></div>' +
      '</div>';
    document.body.appendChild(box);
    const inp = document.getElementById('nvVpInp');
    const err = document.getElementById('nvVpErr');
    setTimeout(() => inp?.focus(), 30);
    document.getElementById('nvVpX').onclick = () => box.remove();
    document.getElementById('nvVpCan').onclick = () => box.remove();
    const submit = async () => {
      const val = String(inp.value || '');
      let ok = expectedList.includes(val);
      if (!ok && window.secureAuth?.verify) {
        try { const r = await window.secureAuth.verify('userAdmin', val); if (r?.ok) ok = true; } catch (e) {}
      }
      if (!ok) { err.textContent = '\u274C Password गलत है!'; inp.focus(); return; }
      box.remove();
      onOk();
    };
    document.getElementById('nvVpOk').onclick = submit;
    inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
  }

  function enhanceMasterEditDelete() {
    const mb = document.getElementById('masterBody');
    if (!mb) return;
    /* Fix Posted Vendor Check Memo toolbar: ensure Edit Selected & Delete Selected buttons exist */
    const pvmHead = Array.from(mb.querySelectorAll('h3')).find(h => /Posted Vendor Check Memo/i.test(h.textContent || ''));
    if (pvmHead) {
      const bar = mb.querySelector('.form-actions[style*="justify-content:flex-start"]') || mb.querySelectorAll('.form-actions')[1];
      if (bar && !document.getElementById('pvmEditSelBtn')) {
        const eb = document.createElement('button');
        eb.id = 'pvmEditSelBtn';
        eb.type = 'button';
        eb.className = 'btn yellow';
        eb.textContent = '\u270F\uFE0F Edit Selected';
        eb.onclick = () => window.pvmEditSelected?.();

        const db = document.createElement('button');
        db.id = 'pvmDeleteSelBtn';
        db.type = 'button';
        db.className = 'btn red';
        db.textContent = '\uD83D\uDDD1\uFE0F Delete Selected';
        db.onclick = () => window.pvmDeleteSelected?.();

        bar.appendChild(eb);
        bar.appendChild(db);
      }
    }
  }

  /* Override pvmEditSelected / pvmDeleteSelected / vpaEdit / vpaDelete so NO Electron broken prompt() is used */
  window.pvmEditSelected = function () {
    const ids = [...document.querySelectorAll('.pvm-row')].filter(r => r.querySelector('.pvm-check')?.checked).map(r => Number(r.dataset.index)).filter(Number.isInteger);
    if (ids.length !== 1) return alert('Edit करने के लिए एक ही memo की checkbox चुनें।');
    askMasterOrAdminPwd('Edit Vendor Check Memo', () => {
      const s = getS();
      const idx = ids[0];
      const m = (s.vendorCheckMemos || [])[idx];
      if (!m) return;
      document.getElementById('pvmEditDashboard')?.remove();
      const ov = document.createElement('div');
      ov.id = 'pvmEditDashboard';
      ov.className = 'panel';
      ov.style.cssText = 'position:fixed;z-index:280000;inset:6% max(14px,calc((100vw - 720px)/2));overflow:auto;background:var(--panel,#fff);color:var(--text,#111);padding:20px;border:1px solid #94a3b8;border-radius:16px;box-shadow:0 24px 80px rgba(0,0,0,.45)';
      ov.innerHTML =
        '<div class="section-head"><h3 style="margin:0">\u270F\uFE0F Edit Posted Vendor Check Memo</h3><button type="button" class="btn secondary small" id="pvmEdX">\u2715</button></div>' +
        '<div class="grid">' +
          '<div class="field"><label>Date AD</label><input id="pvmEdAD" value="' + esc(m.ad || '') + '"></div>' +
          '<div class="field"><label>Date BS</label><input id="pvmEdBS" value="' + esc(m.bs || '') + '"></div>' +
          '<div class="field"><label>Vendor Code</label><input id="pvmEdVC" value="' + esc(m.vendorCode || '') + '"></div>' +
          '<div class="field"><label>Vendor Name</label><input id="pvmEdVN" value="' + esc(m.vendorName || '') + '"></div>' +
          '<div class="field"><label>Vehicle</label><input id="pvmEdVeh" value="' + esc(m.vehicle || '') + '"></div>' +
          '<div class="field"><label>Bill No</label><input id="pvmEdBill" value="' + esc(m.bill || '') + '"></div>' +
          '<div class="field"><label>Amount</label><input id="pvmEdAmt" type="number" step="0.01" value="' + esc(m.amount || 0) + '"></div>' +
          '<div class="field"><label>Department</label><input id="pvmEdDept" value="' + esc(m.department || '') + '"></div>' +
          '<div class="field full"><label>Narration / Purpose</label><input id="pvmEdNar" value="' + esc(m.narration || m.purpose || '') + '"></div>' +
        '</div>' +
        '<div class="form-actions"><button type="button" class="btn secondary" id="pvmEdCan">Cancel</button><button type="button" class="btn green" id="pvmEdSave">\uD83D\uDCBE Save Changes</button></div>';
      document.body.appendChild(ov);
      document.getElementById('pvmEdX').onclick = () => ov.remove();
      document.getElementById('pvmEdCan').onclick = () => ov.remove();
      document.getElementById('pvmEdSave').onclick = () => {
        m.ad = document.getElementById('pvmEdAD').value.trim();
        m.bs = document.getElementById('pvmEdBS').value.trim();
        m.vendorCode = document.getElementById('pvmEdVC').value.trim();
        m.vendorName = document.getElementById('pvmEdVN').value.trim();
        m.vehicle = document.getElementById('pvmEdVeh').value.trim();
        m.bill = document.getElementById('pvmEdBill').value.trim();
        m.amount = Number(document.getElementById('pvmEdAmt').value || 0);
        m.department = document.getElementById('pvmEdDept').value.trim();
        m.narration = document.getElementById('pvmEdNar').value.trim();
        doSave();
        ov.remove();
        window.renderMaster?.('postedVendorMemo');
        alert('\u2705 Vendor Check Memo अपडेट हो गया!');
      };
    });
  };

  window.pvmDeleteSelected = function () {
    const ids = [...document.querySelectorAll('.pvm-row')].filter(r => r.querySelector('.pvm-check')?.checked).map(r => Number(r.dataset.index)).filter(Number.isInteger);
    if (!ids.length) return alert('Delete करने के लिए कम से कम 1 checkbox चुनें।');
    askMasterOrAdminPwd('Delete Vendor Check Memo', () => {
      if (!confirm(ids.length + ' selected memo delete करें?')) return;
      const s = getS();
      s.vendorCheckMemos = (s.vendorCheckMemos || []).filter((_, i) => !ids.includes(i));
      doSave();
      window.renderMaster?.('postedVendorMemo');
      alert('\u2705 Selected memo delete हो गया!');
    });
  };

  /* Also fix Vendor Payment Account Edit/Delete in-app password */
  window.vpaEdit = function (i) {
    askMasterOrAdminPwd('Edit Vendor Account', () => {
      const s = getS();
      const v = (s.vendorPaymentAccounts || [])[i];
      if (!v) return;
      window._vpaEditIndex = i;
      if (typeof _vpaEditIndex !== 'undefined') _vpaEditIndex = i;
      if (document.getElementById('vpaCode')) document.getElementById('vpaCode').value = v.code || '';
      if (document.getElementById('vpaName')) document.getElementById('vpaName').value = v.name || '';
      if (document.getElementById('vpaAccount')) document.getElementById('vpaAccount').value = v.account || '';
      if (document.getElementById('vpaBank')) document.getElementById('vpaBank').value = v.bank || '';
      if (document.getElementById('vpaBranch')) document.getElementById('vpaBranch').value = v.branch || '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };
  window.vpaDelete = function (i) {
    askMasterOrAdminPwd('Delete Vendor Account', () => {
      if (!confirm('क्या यह Vendor Account delete करना चाहते हैं?')) return;
      const s = getS();
      s.vendorPaymentAccounts.splice(i, 1);
      doSave();
      window.renderMaster?.('vendorPaymentAccount');
    });
  };

  /* Hook renderMaster to always show Edit Selected & Delete Selected on postedVendorMemo */
  const origRenderMaster = window.renderMaster;
  if (typeof origRenderMaster === 'function' && !origRenderMaster._nv31) {
    window.renderMaster = function () {
      const r = origRenderMaster.apply(this, arguments);
      setTimeout(enhanceMasterEditDelete, 25);
      return r;
    };
    window.renderMaster._nv31 = true;
  }
  setTimeout(enhanceMasterEditDelete, 300);

  /* 4. Android Biometric: Show "Login with Biometric" even after Logout & allow direct entry on tap */
  window.__nvOnBioUnlocked = function (forceLogin) {
    try {
      const wasLoggedOut = localStorage.getItem('nv_bio_logged_out') === '1';
      if (wasLoggedOut && !forceLogin) return;
      localStorage.removeItem('nv_bio_logged_out');
      localStorage.setItem('nv_bio_auto_auth', '1');
      window._apoSessionAuthenticated = true;
      window._apoCurrentRole = localStorage.getItem('nv_bio_role') || window._apoCurrentRole || 'master';
      window._apoCurrentUserName = localStorage.getItem('nv_bio_user') || window._apoCurrentUserName || 'Master';
      try { const ms = localStorage.getItem('nv_bio_mods'); window._apoAllowedModules = ms ? JSON.parse(ms) : null; } catch (e) {}
      const s = getS();
      const uid = localStorage.getItem('nv_bio_uid');
      if (uid && !s.currentUser) s.currentUser = uid;

      document.documentElement.classList.add('apo-authed');
      document.getElementById('apoLoginGate')?.remove();
      document.getElementById('apoBootSplash')?.remove();
      window.updateDashboard?.();
      setTimeout(() => {
        if (window._apoSessionAuthenticated) {
          document.getElementById('apoLoginGate')?.remove();
          document.getElementById('apoBootSplash')?.remove();
          document.documentElement.classList.add('apo-authed');
        }
      }, 250);
    } catch (e) {}
  };

  function ensureBioButtonOnLogin() {
    if (!isAndroid) return;
    const gate = document.getElementById('apoLoginGate');
    if (!gate || document.getElementById('nvLoginBioBtn')) return;
    const bioOn = !!(window.nvBioIsEnabled && window.nvBioIsEnabled());
    const bioAvail = !!(window.nvBioIsAvailable && window.nvBioIsAvailable());
    if (!bioOn && !bioAvail) return;
    const targetBtn = gate.querySelector('#apoLoginBtn, button[type="submit"], button.btn.green');
    if (!targetBtn) return;
    const b = document.createElement('button');
    b.id = 'nvLoginBioBtn';
    b.type = 'button';
    b.className = 'btn secondary';
    b.style.cssText = 'width:100%;margin-top:8px;font-weight:800;padding:11px;border-radius:10px';
    b.textContent = '\uD83D\uDC46 Login with Biometric (Fingerprint / Face)';
    b.onclick = () => window.AndroidBridge?.triggerBiometricUnlock?.();
    targetBtn.parentNode.insertBefore(b, targetBtn.nextSibling);
  }
  if ((window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || "")) && document.getElementById("apoLoginGate")) setTimeout(ensureBioButtonOnLogin, 500);
  setTimeout(ensureBioButtonOnLogin, 350);

  /* 5. Clean any stale duplicate Loose & Damage from localStorage apo_patch_stack */
  try {
    const rawStack = localStorage.getItem('apo_patch_stack');
    if (rawStack) {
      const arr = JSON.parse(rawStack);
      if (Array.isArray(arr)) {
        const cleaned = arr.filter(p => !p || !p.code || (!p.code.includes('looseDamageBtn') || p.code.includes('NV_V25_MEGA_FIX')));
        if (cleaned.length !== arr.length) localStorage.setItem('apo_patch_stack', JSON.stringify(cleaned));
      }
    }
  } catch (e) {}
})();

;
/* NV_V32_COMPLETE_POLISH */
(function () {
  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  const getS = () => { try { return typeof state !== 'undefined' ? state : (window.state = window.state || {}); } catch (e) { return window.state || {}; } };
  const doSave = () => { try { if (typeof save === 'function') save(); else if (typeof window.save === 'function') window.save(); } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* 1. Hide non-working Desktop Minimize/Maximize buttons on Android modals & fix Edit Dashboard contrast */
  document.getElementById('nv-v32-css')?.remove();
  const st = document.createElement('style');
  st.id = 'nv-v32-css';
  st.textContent = `
    #pvmEditDashboard, #pvmEditDashboard input, #pvmEditDashboard select, #pvmEditDashboard textarea {
      background: #ffffff !important; color: #0f172a !important; border-color: #94a3b8 !important;
    }
    #pvmEditDashboard label, #pvmEditDashboard h3 { color: #0f172a !important; }
    html.apo-theme-dark #pvmEditDashboard { background: #1e293b !important; color: #f8fafc !important; }
    html.apo-theme-dark #pvmEditDashboard label, html.apo-theme-dark #pvmEditDashboard h3 { color: #f8fafc !important; }
    html.apo-theme-dark #pvmEditDashboard input, html.apo-theme-dark #pvmEditDashboard select, html.apo-theme-dark #pvmEditDashboard textarea {
      background: #0f172a !important; color: #f8fafc !important; border-color: #475569 !important;
    }
    html.nv-android-shell .nv-win-min, html.nv-android-shell .nv-win-max,
    html.nv-android-shell .apo-win-min, html.nv-android-shell .apo-win-max,
    html.nv-android-shell button[title*="Minimize" i], html.nv-android-shell button[title*="Maximize" i] {
      display: none !important;
    }
  `;
  document.head.appendChild(st);

  function tidyAndroidAndDieselUi() {
    /* A. Hide Minimize/Maximize buttons on Android */
    if (isAndroid) {
      document.querySelectorAll('.modal-head button, .section-head button').forEach(b => {
        const t = (b.textContent || '').trim();
        if (t === '\u2014' || t === '\u2212' || t === '-' || t === '\u25A1' || t === '\u25A2' || t === '\u25FD' || t === '\u2750') {
          b.style.setProperty('display', 'none', 'important');
        }
      });
    }
    /* B. Fix Vendor Code dot/arrow button inside Vehicle Diesel New Entry & Service Form so it stays neatly inside input box */
    ['vdVendorSearch', 'srvVendorCode'].forEach(inpId => {
      const inp = document.getElementById(inpId);
      if (!inp) return;
      const fld = inp.closest('.field');
      if (!fld) return;
      const strayBtns = Array.from(fld.querySelectorAll('button')).filter(b => {
        if (b.closest('#nvVdVendorToggle') || b.classList.contains('date-pick-btn')) return false;
        const txt = (b.textContent || '').trim();
        return txt.length <= 2 || /\u25BE|\u25BC|\u2022|\u25CF|\./.test(txt);
      });
      if (!strayBtns.length) return;
      let box = inp.parentElement;
      if (!box || !box.classList.contains('nv-inp-combo')) {
        box = document.createElement('div');
        box.className = 'nv-inp-combo';
        box.style.cssText = 'position:relative;display:flex;align-items:center;width:100%';
        inp.parentNode.insertBefore(box, inp);
        box.appendChild(inp);
      }
      inp.style.width = '100%';
      inp.style.paddingRight = '38px';
      strayBtns.forEach(btn => {
        if (btn.parentNode !== box) box.appendChild(btn);
        btn.style.cssText = 'position:absolute!important;right:4px!important;top:50%!important;transform:translateY(-50%)!important;width:30px!important;min-width:30px!important;max-width:30px!important;height:30px!important;min-height:30px!important;max-height:30px!important;padding:0!important;margin:0!important;border-radius:7px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:1!important';
      });
    });
  }
  document.addEventListener('click', () => { setTimeout(tidyAndroidAndDieselUi, 45); setTimeout(tidyAndroidAndDieselUi, 160); }, true);
  setTimeout(tidyAndroidAndDieselUi, 300);

  /* 2. Full Vendor Payment Check Memo Edit Form (Matches Vendor Payment Check Memo 100%) */
  function askPwdV32(title, onOk) {
    document.getElementById('nvV31PwdBox')?.remove();
    const s = getS();
    const expectedList = [
      'admin123',
      String(s.settings?.userAdminPassword || '').trim(),
      String(s.settings?.masterLoginOverride?.password || '').trim(),
      String(s.users?.[0]?.password || '').trim()
    ].filter(Boolean);
    const box = document.createElement('div');
    box.id = 'nvV31PwdBox';
    box.className = 'apo-admin-box';
    box.style.zIndex = '296000';
    box.innerHTML =
      '<div class="apo-card" style="width:min(390px,95vw)">' +
        '<div class="section-head"><h3 style="margin:0">\uD83D\uDD10 ' + esc(title) + '</h3><button type="button" class="btn secondary small" id="nvVpX">\u2715</button></div>' +
        '<div class="field"><label>Admin Password डालें (Default: admin123)</label><input id="nvVpInp" type="password" autocomplete="off" placeholder="Password"></div>' +
        '<div id="nvVpErr" style="color:#dc2626;font-weight:800;font-size:12px;min-height:16px"></div>' +
        '<div class="form-actions"><button type="button" class="btn secondary" id="nvVpCan">Cancel</button><button type="button" class="btn green" id="nvVpOk">Verify &amp; Continue</button></div>' +
      '</div>';
    document.body.appendChild(box);
    const inp = document.getElementById('nvVpInp'), err = document.getElementById('nvVpErr');
    setTimeout(() => inp?.focus(), 30);
    document.getElementById('nvVpX').onclick = () => box.remove();
    document.getElementById('nvVpCan').onclick = () => box.remove();
    const submit = async () => {
      const val = String(inp.value || '');
      let ok = expectedList.includes(val);
      if (!ok && window.secureAuth?.verify) { try { const r = await window.secureAuth.verify('userAdmin', val); if (r?.ok) ok = true; } catch (e) {} }
      if (!ok) { err.textContent = '\u274C Password गलत है!'; inp.focus(); return; }
      box.remove();
      onOk();
    };
    document.getElementById('nvVpOk').onclick = submit;
    inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
  }

  window.pvmEditSelected = function () {
    const ids = [...document.querySelectorAll('.pvm-row')].filter(r => r.querySelector('.pvm-check')?.checked).map(r => Number(r.dataset.index)).filter(Number.isInteger);
    if (ids.length !== 1) return alert('Edit करने के लिए एक ही memo की checkbox चुनें।');
    askPwdV32('Edit Posted Vendor Check Memo', () => {
      const s = getS();
      const idx = ids[0];
      const m = (s.vendorCheckMemos || [])[idx];
      if (!m) return;
      const vs = Array.isArray(s.vendorPaymentAccounts) ? s.vendorPaymentAccounts : [];
      const cs = Array.isArray(s.companies) ? s.companies : [];
      const purposes = ['Vehicle Repairing and Maintenance', 'Diesel and Petrol', 'Office and Godown Rent', 'Godown Rent', 'House Rent'];
      if (m.purpose && !purposes.includes(m.purpose)) purposes.unshift(m.purpose);
      const bills = (Array.isArray(m.bills) && m.bills.length) ? m.bills : [{ bill: m.bill || '', amount: m.amount || 0, narration: m.narration || '' }];

      document.getElementById('pvmEditDashboard')?.remove();
      const ov = document.createElement('div');
      ov.id = 'pvmEditDashboard';
      ov.className = 'panel';
      ov.style.cssText = 'position:fixed;z-index:285000;inset:4% max(12px,calc((100vw - 860px)/2));overflow:auto;background:#fff;color:#0f172a;padding:18px;border:1px solid #94a3b8;border-radius:16px;box-shadow:0 24px 80px rgba(0,0,0,.5)';
      ov.innerHTML =
        '<div class="section-head"><h3 style="margin:0">\u270F\uFE0F Edit Vendor Payment Check Memo</h3><button type="button" class="btn secondary small" id="pvmEdX">\u2715</button></div>' +
        '<div class="grid">' +
          '<div class="field"><label>Date AD</label><div class="date-box"><input id="pvmEdAD" value="' + esc(m.ad || '') + '"><button type="button" class="date-pick-btn" id="pvmEdPkAD">\uD83D\uDCC5</button></div></div>' +
          '<div class="field"><label>Date BS</label><div class="date-box"><input id="pvmEdBS" value="' + esc(m.bs || '') + '"><button type="button" class="date-pick-btn" id="pvmEdPkBS">\uD83C\uDDF3\uD83C\uDDF5</button></div></div>' +
          '<div class="field"><label>Vendor Code / Account *</label><select id="pvmEdVenSel"><option value="">-- Custom / Keep Current --</option>' + vs.map(v => '<option value="' + esc(v.code) + '"' + (String(v.code) === String(m.vendorCode) ? ' selected' : '') + '>' + esc(v.code + ' \u2014 ' + v.name) + '</option>').join('') + '</select></div>' +
          '<div class="field"><label>Vendor Code</label><input id="pvmEdVC" value="' + esc(m.vendorCode || '') + '"></div>' +
          '<div class="field"><label>Vendor Name</label><input id="pvmEdVN" value="' + esc(m.vendorName || '') + '"></div>' +
          '<div class="field"><label>Bank Account</label><input id="pvmEdAcc" value="' + esc(m.account || '') + '"></div>' +
          '<div class="field"><label>Bank Name</label><input id="pvmEdBank" value="' + esc(m.bank || '') + '"></div>' +
          '<div class="field"><label>Branch</label><input id="pvmEdBr" value="' + esc(m.branch || '') + '"></div>' +
          '<div class="field"><label>Payment Purpose *</label><select id="pvmEdPur">' + purposes.map(p => '<option value="' + esc(p) + '"' + (p === m.purpose ? ' selected' : '') + '>' + esc(p) + '</option>').join('') + '</select></div>' +
          '<div class="field"><label>Vehicle Number</label><input id="pvmEdVeh" value="' + esc(m.vehicle || '') + '"></div>' +
          '<div class="field"><label>Company</label><select id="pvmEdCo">' + (cs.map(c => '<option value="' + esc(c.code) + '"' + (String(c.code) === String(m.companyCode) || c.name === m.companyName ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') || '<option value="">' + esc(m.companyName || '') + '</option>') + '</select></div>' +
          '<div class="field"><label>Department</label><input id="pvmEdDept" value="' + esc(m.department || '') + '"></div>' +
          '<div class="field full"><label>Bill Number / Amount / Narration</label><div id="pvmEdBills" style="display:flex;flex-direction:column;gap:6px">' +
            bills.map(b => '<div class="grid pvm-ed-row" style="grid-template-columns:1fr 1fr 2fr auto;gap:6px;align-items:center"><input class="pvm-eb" placeholder="Bill No." value="' + esc(b.bill || '') + '"><input class="pvm-ea" type="number" step="0.01" placeholder="Amount" value="' + Number(b.amount || 0) + '"><input class="pvm-en" placeholder="Narration" value="' + esc(b.narration || '') + '"><button type="button" class="btn red small pvm-erem">\u2715</button></div>').join('') +
          '</div><div style="margin-top:6px"><button type="button" class="btn secondary small" id="pvmEdAddBill">\uFF0B Add Bill / Amount</button></div></div>' +
          '<div class="field full"><label>Overall Narration / Remarks</label><textarea id="pvmEdNar" rows="2">' + esc(m.narration || '') + '</textarea></div>' +
        '</div>' +
        '<div class="form-actions"><button type="button" class="btn secondary" id="pvmEdCan">Cancel</button><button type="button" class="btn green" id="pvmEdSave">\uD83D\uDCBE Save Changes</button></div>';
      document.body.appendChild(ov);

      const adI = document.getElementById('pvmEdAD'), bsI = document.getElementById('pvmEdBS');
      adI.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(adI.value) && window.adToBsApprox) bsI.value = window.adToBsApprox(adI.value); };
      bsI.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(bsI.value) && window.bsToAd) { const v = window.bsToAd(bsI.value); if (v) adI.value = v; } };
      document.getElementById('pvmEdPkBS').onclick = () => window.openNepaliDatePicker?.('pvmEdBS', 'pvmEdAD');

      document.getElementById('pvmEdVenSel').onchange = function () {
        const hit = vs.find(v => String(v.code) === String(this.value));
        if (hit) {
          document.getElementById('pvmEdVC').value = hit.code || '';
          document.getElementById('pvmEdVN').value = hit.name || '';
          document.getElementById('pvmEdAcc').value = hit.account || '';
          document.getElementById('pvmEdBank').value = hit.bank || '';
          document.getElementById('pvmEdBr').value = hit.branch || '';
        }
      };

      const wireRowDel = () => { ov.querySelectorAll('.pvm-erem').forEach(b => { b.onclick = () => { if (ov.querySelectorAll('.pvm-ed-row').length > 1) b.closest('.pvm-ed-row').remove(); }; }); };
      wireRowDel();
      document.getElementById('pvmEdAddBill').onclick = () => {
        const row = document.createElement('div');
        row.className = 'grid pvm-ed-row';
        row.style.cssText = 'grid-template-columns:1fr 1fr 2fr auto;gap:6px;align-items:center';
        row.innerHTML = '<input class="pvm-eb" placeholder="Bill No."><input class="pvm-ea" type="number" step="0.01" placeholder="Amount"><input class="pvm-en" placeholder="Narration"><button type="button" class="btn red small pvm-erem">\u2715</button>';
        document.getElementById('pvmEdBills').appendChild(row);
        wireRowDel();
      };

      document.getElementById('pvmEdX').onclick = () => ov.remove();
      document.getElementById('pvmEdCan').onclick = () => ov.remove();
      document.getElementById('pvmEdSave').onclick = () => {
        const coSel = document.getElementById('pvmEdCo');
        const coObj = cs.find(c => String(c.code) === String(coSel.value));
        m.ad = adI.value.trim();
        m.bs = bsI.value.trim();
        m.vendorCode = document.getElementById('pvmEdVC').value.trim();
        m.vendorName = document.getElementById('pvmEdVN').value.trim();
        m.account = document.getElementById('pvmEdAcc').value.trim();
        m.bank = document.getElementById('pvmEdBank').value.trim();
        m.branch = document.getElementById('pvmEdBr').value.trim();
        m.purpose = document.getElementById('pvmEdPur').value.trim();
        m.vehicle = document.getElementById('pvmEdVeh').value.trim();
        m.companyCode = coObj ? coObj.code : coSel.value;
        m.companyName = coObj ? coObj.name : (coSel.selectedOptions?.[0]?.textContent || m.companyName || '');
        m.department = document.getElementById('pvmEdDept').value.trim();
        m.narration = document.getElementById('pvmEdNar').value.trim();
        m.bills = [...ov.querySelectorAll('.pvm-ed-row')].map(r => ({
          bill: r.querySelector('.pvm-eb').value.trim(),
          amount: Number(r.querySelector('.pvm-ea').value || 0),
          narration: r.querySelector('.pvm-en').value.trim()
        })).filter(b => b.bill || b.amount || b.narration);
        m.bill = m.bills.map(b => b.bill).filter(Boolean).join(', ');
        m.amount = m.bills.reduce((a, b) => a + b.amount, 0);
        doSave();
        ov.remove();
        window.renderMaster?.('postedVendorMemo');
        alert('\u2705 Vendor Check Memo अपडेट हो गया!');
      };
    });
  };
})();

;
/* NV_V33_FINAL_POLISH */
(function () {
  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* 1. Android Home: remove the 3 extra quick tiles (New Order | Log Billing | Cheque) at top of Home */
  function cleanHomeExtraTiles() {
    if (!isAndroid) return;
    ['nvHqOrder', 'nvHqBill', 'nvHqCheq'].forEach(id => {
      const el = document.getElementById(id);
      const grid = el && el.closest('.nv-srv-grid');
      if (grid) grid.remove();
    });
  }
  setTimeout(cleanHomeExtraTiles, 250);
  setTimeout(cleanHomeExtraTiles, 900);
  document.addEventListener('click', () => setTimeout(cleanHomeExtraTiles, 30), true);

  /* 2. Android Force Lock to Welcome Back on leaving app + Fingerprint Icon Button inside Welcome Back */
  window.__nvForceLoginLock = function () {
    try {
      window._apoSessionAuthenticated = false;
      document.documentElement.classList.remove('apo-authed');
      try { sessionStorage.removeItem('nv_keep_auth_session_v22'); } catch (e) {}
      if (!document.getElementById('apoLoginGate') && typeof window.showLoginGate === 'function') {
        window.showLoginGate();
      } else if (!document.getElementById('apoLoginGate')) {
        location.reload();
        return;
      }
      setTimeout(injectFingerprintOnLogin, 60);
    } catch (e) { location.reload(); }
  };

  function injectFingerprintOnLogin() {
    if (!isAndroid) return;
    const gate = document.getElementById('apoLoginGate');
    if (!gate) return;
    const bioOn = !!(window.nvBioIsEnabled && window.nvBioIsEnabled());
    const bioAvail = !!(window.nvBioIsAvailable && window.nvBioIsAvailable());
    if (!bioOn && !bioAvail) return;

    const oldBtn = document.getElementById('nvLoginBioBtn');
    if (oldBtn && oldBtn.dataset.nv33) return;
    if (oldBtn) oldBtn.remove();

    const targetBtn = gate.querySelector('#apoLoginBtn, button[type="submit"], button.btn.green');
    if (!targetBtn) return;

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;gap:8px;align-items:stretch;width:100%;margin-top:8px';
    targetBtn.parentNode.insertBefore(wrap, targetBtn);
    targetBtn.style.flex = '1';
    wrap.appendChild(targetBtn);

    const fp = document.createElement('button');
    fp.id = 'nvLoginBioBtn';
    fp.dataset.nv33 = '1';
    fp.type = 'button';
    fp.className = 'btn secondary';
    fp.title = 'Login with Fingerprint';
    fp.style.cssText = 'flex:0 0 54px;min-width:54px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:#0f172a;color:#38bdf8;border:1px solid #38bdf8';
    fp.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/></svg>';
    fp.onclick = () => window.AndroidBridge?.triggerBiometricUnlock?.();
    wrap.appendChild(fp);
  }
  if ((window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || "")) && document.getElementById("apoLoginGate")) setTimeout(injectFingerprintOnLogin, 400);
  setTimeout(injectFingerprintOnLogin, 200);

  /* 3. Desktop Clean App-Icon Share Picker (Instant: WhatsApp, Gmail, Mail App, Word, PDF Folder) */
  if (!isAndroid) {
    window.nvShareUniversal = async function (rawHtml, title, opts) {
      const clean = typeof window.buildPrintHtmlWithOptions === 'function' ? window.buildPrintHtmlWithOptions(rawHtml, opts || {}) : String(rawHtml || '');
      const safeTitle = String(title || 'New_Vision_Document').replace(/[\\/:*?"<>|]+/g, '_');
      if (typeof window.nativeSharePdf !== 'function') return window.nvSavePdfUniversal?.(rawHtml, title, opts);

      const res = await window.nativeSharePdf(clean, safeTitle, opts || {});
      if (!res || !res.ok) { alert('Share PDF error: ' + (res?.error || 'Failed')); return res; }

      document.getElementById('nvShareModal')?.remove();
      const sm = document.createElement('div');
      sm.id = 'nvShareModal';
      const hasWaDesk = !!res.hasDesktopWhatsApp;
      sm.innerHTML =
        '<div class="nv-sh-card" style="width:min(460px,95vw)">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
            '<h3 style="margin:0">\uD83D\uDCE4 Share Document</h3>' +
            '<button type="button" class="btn secondary small" id="nvShClose">\u2715</button>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center">' +
            '<button type="button" id="nvShWaBtn" style="padding:12px 6px;border-radius:12px;border:1px solid #86efac;background:#ecfdf5;color:#065f46;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-weight:800">' +
              '<span style="font-size:26px">\uD83D\uDCAC</span><span>' + (hasWaDesk ? 'WhatsApp' : 'WhatsApp Web') + '</span>' +
            '</button>' +
            '<button type="button" id="nvShGmBtn" style="padding:12px 6px;border-radius:12px;border:1px solid #fca5a5;background:#fef2f2;color:#991b1b;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-weight:800">' +
              '<span style="font-size:26px">\u2709\uFE0F</span><span>Gmail</span>' +
            '</button>' +
            '<button type="button" id="nvShMailBtn" style="padding:12px 6px;border-radius:12px;border:1px solid #93c5fd;background:#eff6ff;color:#1e40af;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-weight:800">' +
              '<span style="font-size:26px">\uD83D\uDCE7</span><span>Mail App</span>' +
            '</button>' +
            '<button type="button" id="nvShWordBtn" style="padding:12px 6px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#1e3a8a;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-weight:800">' +
              '<span style="font-size:26px">\uD83D\uDCC3</span><span>Word (.doc)</span>' +
            '</button>' +
            '<button type="button" id="nvShPdfOpenBtn" style="padding:12px 6px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#b91c1c;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-weight:800">' +
              '<span style="font-size:26px">\uD83D\uDCC4</span><span>Open PDF</span>' +
            '</button>' +
            '<button type="button" id="nvShDir" style="padding:12px 6px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-weight:800">' +
              '<span style="font-size:26px">\uD83D\uDCC2</span><span>Folder</span>' +
            '</button>' +
          '</div>' +
          '<div style="margin-top:10px;font-size:11px;opacity:.75;word-break:break-all">PDF Ready (Copied for Ctrl+V): ' + esc(res.filePath) + '</div>' +
        '</div>';
      document.body.appendChild(sm);
      document.getElementById('nvShClose').onclick = () => sm.remove();
      document.getElementById('nvShWaBtn').onclick = () => { sm.remove(); window.openExternal?.(hasWaDesk ? ('whatsapp://send?text=' + encodeURIComponent(safeTitle)) : ('https://wa.me/?text=' + encodeURIComponent(safeTitle))); };
      document.getElementById('nvShGmBtn').onclick = () => { sm.remove(); window.openExternal?.('https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(safeTitle)); window.showItemInFolder?.(res.filePath); };
      document.getElementById('nvShMailBtn').onclick = () => { sm.remove(); window.openExternal?.('mailto:?subject=' + encodeURIComponent(safeTitle)); window.showItemInFolder?.(res.filePath); };
      document.getElementById('nvShWordBtn').onclick = () => { sm.remove(); if (res.docPath) window.showItemInFolder?.(res.docPath); };
      document.getElementById('nvShPdfOpenBtn').onclick = () => { sm.remove(); window.showItemInFolder?.(res.filePath); };
      document.getElementById('nvShDir').onclick = () => window.showItemInFolder?.(res.filePath);
      return res;
    };
  }
})();


;
/* NV_V34_MEGA_SUITE */
(function () {
  if (window.__NV_V34_VER === '2.6.52') return;
  window.__NV_V34_VER = '2.6.52';
  try { localStorage.removeItem('apo_live_patch'); const st = JSON.parse(localStorage.getItem('apo_patch_stack') || '[]'); if (Array.isArray(st)) { const cl = st.filter(p => p && p.code && !p.code.includes('NV_V25_MEGA_FIX') && !p.code.includes('NV_V34_MEGA_SUITE')); if (cl.length !== st.length) localStorage.setItem('apo_patch_stack', JSON.stringify(cl)); } } catch (e) {}

  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  const getS = () => { try { return typeof state !== 'undefined' ? state : (window.state = window.state || {}); } catch (e) { return window.state || {}; } };
  const doSave = () => { try { if (typeof save === 'function') save(); else if (typeof window.save === 'function') window.save(); } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const todayAd = () => (typeof window.appToday === 'function' ? window.appToday() : new Date().toISOString().slice(0, 10));
  const toBs = ad => (typeof window.adToBsApprox === 'function' ? window.adToBsApprox(ad) : '');
  const toAd = bs => (typeof window.bsToAd === 'function' ? window.bsToAd(bs) : '');

  /* 1. FIX TYPING FREEZE AFTER DELETE / CONFIRM ON DESKTOP & ANDROID */
  function restoreTypingFocus() {
    try {
      document.body.style.pointerEvents = 'auto';
      document.querySelectorAll('.apo-inapp-alert').forEach(x => { if (!x.innerText.trim()) x.remove(); });
      window.focus();
      window.apoBridge?.focusWin?.();
      window.nvFocusWin?.();
      const activeMod = document.querySelector('.apo-admin-box:last-of-type input:not([readonly]):not([type="hidden"]), .modal.open input:not([readonly]):not([type="hidden"])');
      if (activeMod) activeMod.focus();
    } catch (e) {}
  }
  const origCfm34 = window.confirm;
  window.confirm = function () {
    const r = typeof origCfm34 === 'function' ? origCfm34.apply(this, arguments) : true;
    setTimeout(restoreTypingFocus, 25);
    setTimeout(restoreTypingFocus, 130);
    return r;
  };
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest('button');
    if (b && /delete|del|remove|cancel/i.test(String(b.textContent || '') + ' ' + String(b.id || ''))) {
      setTimeout(restoreTypingFocus, 80);
      setTimeout(restoreTypingFocus, 260);
    }
  }, true);

  /* 2. SHARED IN-APP PASSWORD PROMPT */
  function askV34Pwd(title, expectedOverride, onOk) {
    document.getElementById('nvV34PwdBox')?.remove();
    const s = getS();
    const validList = [
      expectedOverride || '',
      'admin123',
      String(s.settings?.userAdminPassword || '').trim(),
      String(s.settings?.vehicleEditPassword || '').trim(),
      String(s.settings?.masterLoginOverride?.password || '').trim()
    ].filter(Boolean);
    const box = document.createElement('div');
    box.id = 'nvV34PwdBox';
    box.className = 'apo-admin-box';
    box.style.zIndex = '298000';
    box.innerHTML =
      '<div class="apo-card" style="width:min(380px,95vw)">' +
        '<div class="section-head"><h3 style="margin:0">\uD83D\uDD10 ' + esc(title) + '</h3><button type="button" class="btn secondary small" id="nv34Px">\u2715</button></div>' +
        '<div class="field"><label>Password डालें</label><input id="nv34Pi" type="password" autocomplete="off" placeholder="Password"></div>' +
        '<div id="nv34Pe" style="color:#dc2626;font-weight:800;font-size:12px;min-height:16px"></div>' +
        '<div class="form-actions"><button type="button" class="btn secondary" id="nv34Pc">Cancel</button><button type="button" class="btn green" id="nv34Po">Continue</button></div>' +
      '</div>';
    document.body.appendChild(box);
    const inp = document.getElementById('nv34Pi'), err = document.getElementById('nv34Pe');
    setTimeout(() => inp?.focus(), 30);
    document.getElementById('nv34Px').onclick = () => { box.remove(); restoreTypingFocus(); };
    document.getElementById('nv34Pc').onclick = () => { box.remove(); restoreTypingFocus(); };
    const sub = () => {
      const v = String(inp.value || '');
      const ok = expectedOverride ? (v === expectedOverride) : validList.includes(v);
      if (!ok) { err.textContent = '\u274C Password गलत है!'; inp.focus(); return; }
      box.remove();
      onOk();
      setTimeout(restoreTypingFocus, 40);
    };
    document.getElementById('nv34Po').onclick = sub;
    inp.onkeydown = e => { if (e.key === 'Enter') sub(); };
  }

  function exportCsvTable(filename, headers, rows) {
    const csv = [headers.join(',')].concat(rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(','))).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = filename + '_' + todayAd() + '.csv';
    a.click();
  }

  /* 3. CLOUD SYNC FIX (_nvCloudUpdatedAt, PASSWORD LOCK, DEVICE APPROVAL, CLOUD UPDATE SYNC) */
  function getDeviceId() {
    let id = localStorage.getItem('nv_device_uid_v34');
    if (!id) {
      id = (isAndroid ? 'AND-' : 'PC-') + Math.random().toString(36).slice(2, 8).toUpperCase() + '-' + Date.now().toString(36).toUpperCase();
      localStorage.setItem('nv_device_uid_v34', id);
    }
    return id;
  }
  function getDeviceName() {
    return isAndroid ? ('Android (' + (navigator.userAgent.match(/Android\s*[\d.]+/i)?.[0] || 'Mobile') + ')') : 'Windows PC';
  }
  function cloudCfgSafe() {
    const s = getS();
    s.settings = s.settings || {};
    if (!s.settings.firebaseSync) s.settings.firebaseSync = { url: '', room: 'new_vision_main', token: '', auto: false };
    return s.settings.firebaseSync;
  }
  function cloudUrlFor(suffix) {
    const cfg = cloudCfgSafe();
    const u = String(cfg.url || '').trim().replace(/\/+$/, '');
    const rm = String(cfg.room || 'new_vision_main').trim().replace(/[^A-Za-z0-9_-]/g, '_');
    if (!u) return '';
    return u + '/nv_sync/' + rm + (suffix || '') + '.json' + (cfg.token ? ('?auth=' + encodeURIComponent(cfg.token)) : '');
  }
  function stateSizeScore(obj) {
    if (!obj || typeof obj !== 'object') return 0;
    return ['orders', 'billingHistory', 'customers', 'products', 'chequeReceivedBills', 'looseDamageEntries', 'vendorCheckMemos', 'registeredUsers', 'physicalStoreStock']
      .reduce((sum, k) => sum + (Array.isArray(obj[k]) ? obj[k].length : 0), 0);
  }
  function hydrateStateInPlace(remote) {
    if (!remote || typeof remote !== 'object') return;
    const cfgCopy = JSON.parse(JSON.stringify(cloudCfgSafe()));
    const cur = getS();
    Object.keys(cur).forEach(k => { if (!(k in remote)) delete cur[k]; });
    Object.assign(cur, remote);
    cur.settings = cur.settings || {};
    cur.settings.firebaseSync = cfgCopy;
    try { if (typeof state !== 'undefined') Object.assign(state, cur); } catch (e) {}
    window.state = cur;
    window._nvCloudPullingNow = true;
    try { if (typeof window._nvOrigSaveFn === 'function') window._nvOrigSaveFn(); else doSave(); }
    finally { setTimeout(() => { window._nvCloudPullingNow = false; }, 1200); }
    try { window.renderTop?.(); window.updateDashboard?.(); } catch (e) {}
  }

  async function cloudPushSafe(force) {
    const ep = cloudUrlFor('');
    if (!ep || !navigator.onLine || localStorage.getItem('manualOffline') === '1') return { ok: false, reason: 'Offline or no URL' };
    if (!force && window._nvCloudPullingNow) return { ok: false, reason: 'Pulling' };
    const s = getS();
    if (!force && stateSizeScore(s) === 0) {
      try {
        const chk = await fetch(ep);
        if (chk.ok) {
          const rem = await chk.json();
          if (stateSizeScore(rem) > 0) return await cloudPullSafe(true);
        }
      } catch (e) {}
    }
    const snap = JSON.parse(JSON.stringify(s || {}));
    const ts = Date.now();
    snap._nvCloudUpdatedAt = ts;
    s._nvCloudUpdatedAt = ts;
    const r = await fetch(ep, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(snap) });
    if (r.ok && window._apoCurrentRole === 'master') {
      try {
        const upEp = cloudUrlFor('_update');
        const stack = JSON.parse(localStorage.getItem('apo_patch_stack') || '[]');
        if (upEp && Array.isArray(stack) && stack.length) {
          await fetch(upEp, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ updatedAt: ts, stack }) });
        }
      } catch (e) {}
    }
    return { ok: r.ok, status: r.status };
  }

  async function checkCloudRemoteUpdates() {
    try {
      const upEp = cloudUrlFor('_update');
      if (!upEp || window._apoCurrentRole === 'master') return;
      const r = await fetch(upEp + (upEp.includes('?') ? '&' : '?') + 't=' + Date.now());
      if (!r.ok) return;
      const d = await r.json();
      if (!d || !Array.isArray(d.stack) || !d.stack.length) return;
      const appliedAt = Number(localStorage.getItem('nv_cloud_upd_at') || 0);
      if (Number(d.updatedAt || 0) > appliedAt) {
        const latest = d.stack[d.stack.length - 1];
        if (latest && latest.code) {
          new Function(latest.code);
          localStorage.setItem('apo_patch_stack', JSON.stringify(d.stack));
          localStorage.setItem('nv_cloud_upd_at', String(d.updatedAt));
          location.reload();
        }
      }
    } catch (e) {}
  }

  async function registerAndCheckDeviceApproval() {
    const devEp = cloudUrlFor('_devices');
    if (!devEp) return;
    const devId = getDeviceId(), s = getS();
    const r = await fetch(devEp);
    let map = (r.ok ? await r.json() : null) || {};
    if (typeof map !== 'object') map = {};
    const isMasterDevice = window._apoCurrentRole === 'master';
    const curUser = String(s.currentUser || window._apoCurrentUserName || 'User');
    if (!map[devId]) {
      map[devId] = { id: devId, name: getDeviceName(), user: curUser, status: isMasterDevice ? 'approved' : 'pending', requestedAt: Date.now(), lastSeen: Date.now() };
      await fetch(devEp, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(map) });
    } else {
      map[devId].lastSeen = Date.now();
      map[devId].user = curUser;
      if (isMasterDevice && map[devId].status !== 'approved') map[devId].status = 'approved';
      await fetch(devEp, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(map) });
    }
    if (isMasterDevice) {
      const pending = Object.values(map).filter(d => d && d.status === 'pending');
      if (pending.length && !document.getElementById('nvDevApproveBox')) {
        const d = pending[0];
        const bx = document.createElement('div');
        bx.id = 'nvDevApproveBox'; bx.className = 'apo-admin-box'; bx.style.zIndex = '297000';
        bx.innerHTML =
          '<div class="apo-card" style="width:min(430px,95vw)">' +
            '<div class="section-head"><h3 style="margin:0">\uD83D\uDCF1 New Device Approval Request</h3><button type="button" class="btn secondary small" id="nvDaX">\u2715</button></div>' +
            '<p><b>User:</b> ' + esc(d.user) + '<br><b>Device:</b> ' + esc(d.name) + '<br><b>ID:</b> ' + esc(d.id) + '</p>' +
            '<div class="form-actions"><button type="button" class="btn red" id="nvDaDeny">\u274C Deny</button><button type="button" class="btn green" id="nvDaAllow">\u2705 Allow Device</button></div>' +
          '</div>';
        document.body.appendChild(bx);
        document.getElementById('nvDaX').onclick = () => bx.remove();
        document.getElementById('nvDaAllow').onclick = async () => { map[d.id].status = 'approved'; await fetch(devEp, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(map) }); bx.remove(); alert('\u2705 Device Allowed!'); };
        document.getElementById('nvDaDeny').onclick = async () => { map[d.id].status = 'denied'; await fetch(devEp, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(map) }); bx.remove(); };
      }
    } else if (map[devId] && map[devId].status === 'denied') {
      alert('\u26D4 Master ne is device ko block/deny kiya hai.');
    }
  }

  async function cloudPullSafe(forceOverwrite) {
    const ep = cloudUrlFor('');
    if (!ep || !navigator.onLine || localStorage.getItem('manualOffline') === '1') return { ok: false, reason: 'Offline or no URL' };
    const r = await fetch(ep + (ep.includes('?') ? '&' : '?') + 't=' + Date.now());
    if (!r.ok) return { ok: false, status: r.status };
    const remote = await r.json();
    if (!remote || typeof remote !== 'object') return { ok: false, reason: 'Empty' };
    const locTs = Number(getS()._nvCloudUpdatedAt || 0), remTs = Number(remote._nvCloudUpdatedAt || 0);
    if (forceOverwrite || remTs > locTs || (stateSizeScore(getS()) === 0 && stateSizeScore(remote) > 0)) {
      hydrateStateInPlace(remote);
      registerAndCheckDeviceApproval().catch(() => {});
      checkCloudRemoteUpdates().catch(() => {});
      return { ok: true, updated: true };
    }
    registerAndCheckDeviceApproval().catch(() => {});
    checkCloudRemoteUpdates().catch(() => {});
    return { ok: true, updated: false };
  }

  const origSave34 = window.save;
  if (typeof origSave34 === 'function' && !origSave34._nv34Cloud) {
    window._nvOrigSaveFn = origSave34;
    window.save = function () {
      const r = origSave34.apply(this, arguments);
      if (cloudCfgSafe().auto && !window._nvCloudPullingNow && !window._nvCloudBusy34) {
        window._nvCloudBusy34 = true;
        setTimeout(() => { cloudPushSafe(false).finally(() => { window._nvCloudBusy34 = false; }); }, 900);
      }
      return r;
    };
    window.save._nv34Cloud = true;
  }

  window.openCloudSyncModal = function () {
    const s = getS(), csPwd = String(s.settings?.cloudSyncPassword || 'admin123');
    askV34Pwd('Cloud Sync Password', csPwd, () => {
      document.getElementById('nvCloudSyncModal')?.remove();
      const cfg = cloudCfgSafe(), m = document.createElement('div');
      m.id = 'nvCloudSyncModal'; m.className = 'apo-admin-box nv-win-box'; m.style.zIndex = '276000';
      m.innerHTML =
        '<div class="apo-card" style="width:min(580px,95vw)">' +
          '<div class="nv-win-head"><h2 style="margin:0">\u2601\uFE0F Cloud Sync (Firebase Live)</h2><button type="button" class="btn secondary small" id="nvCsClose">\u2715</button></div>' +
          '<div class="nv-win-body">' +
            '<div class="field"><label>Firebase Realtime Database URL</label><input id="csUrl" value="' + esc(cfg.url) + '" placeholder="https://your-project-default-rtdb.firebasedatabase.app"></div>' +
            '<div class="grid"><div class="field"><label>Room Key</label><input id="csRoom" value="' + esc(cfg.room) + '"></div><div class="field"><label>Auth Secret (Optional)</label><input id="csTok" type="password" value="' + esc(cfg.token) + '"></div></div>' +
            '<div class="field" style="margin-top:8px"><label><input type="checkbox" id="csAuto" ' + (cfg.auto ? 'checked' : '') + '> <b>\u26A1 Auto Live Sync when ONLINE</b></label></div>' +
            '<div id="csMsg" class="hint" style="margin:8px 0;font-weight:800"></div>' +
            '<div class="form-actions" style="justify-content:space-between;flex-wrap:wrap;gap:6px">' +
              '<div><button type="button" class="btn secondary small" id="csPush">\u2B06\uFE0F Upload</button> <button type="button" class="btn secondary small" id="csPull">\u2B07\uFE0F Download</button></div>' +
              '<button type="button" class="btn green" id="csSave">\uD83D\uDCBE Save</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(m);
      document.getElementById('nvCsClose').onclick = () => m.remove();
      const saveCfgOnly = () => {
        cfg.url = document.getElementById('csUrl').value.trim();
        cfg.room = document.getElementById('csRoom').value.trim() || 'new_vision_main';
        cfg.token = document.getElementById('csTok').value.trim();
        cfg.auto = !!document.getElementById('csAuto').checked;
        window._nvCloudPullingNow = true;
        try { if (typeof window._nvOrigSaveFn === 'function') window._nvOrigSaveFn(); else doSave(); }
        finally { setTimeout(() => { window._nvCloudPullingNow = false; }, 1000); }
      };
      document.getElementById('csSave').onclick = () => { saveCfgOnly(); document.getElementById('csMsg').textContent = '\u2705 Saved!'; };
      document.getElementById('csPush').onclick = async () => { saveCfgOnly(); window._nvCloudPullingNow = false; window._nvCloudPullingNow = false; document.getElementById('csMsg').textContent = '\u23F3 Uploading...'; const r = await cloudPushSafe(true); document.getElementById('csMsg').textContent = r.ok ? '\u2705 Uploaded!' : ('\u274C ' + (r.reason || r.status)); };
      document.getElementById('csPull').onclick = async () => { saveCfgOnly(); document.getElementById('csMsg').textContent = '\u23F3 Downloading...'; const r = await cloudPullSafe(true); document.getElementById('csMsg').textContent = r.ok ? '\u2705 Synced! All data downloaded.' : ('\u274C ' + (r.reason || r.status)); };
    });
  };
  const csBtn = document.getElementById('nvCloudSyncSetBtn');
  if (csBtn) csBtn.onclick = window.openCloudSyncModal;
  setInterval(() => { if (cloudCfgSafe().auto && window._apoSessionAuthenticated) cloudPullSafe(false).catch(() => {}); }, 15000);

  const origOpenPwdMgr = window.openPasswordsManager;
  if (typeof origOpenPwdMgr === 'function' && !origOpenPwdMgr._nv34) {
    window.openPasswordsManager = function () {
      const res = origOpenPwdMgr.apply(this, arguments);
      const injectField = () => {
        const mod = document.getElementById('nvAllPwdModal'), gmailInp = document.getElementById('pmGmail');
        if (!mod || !gmailInp || document.getElementById('pmCloudSyncPwd')) return;
        const fld = document.createElement('div'); fld.className = 'field';
        fld.innerHTML = '<label>Cloud Sync Access Password (Master Only)</label><input id="pmCloudSyncPwd" value="' + esc(getS().settings?.cloudSyncPassword || 'admin123') + '">';
        gmailInp.closest('.field').parentNode.appendChild(fld);
        const saveAllBtn = document.getElementById('pmSaveAll');
        if (saveAllBtn && !saveAllBtn.dataset.nv34Cs) {
          saveAllBtn.dataset.nv34Cs = '1';
          saveAllBtn.addEventListener('click', () => { const s = getS(); s.settings = s.settings || {}; s.settings.cloudSyncPassword = document.getElementById('pmCloudSyncPwd')?.value.trim() || 'admin123'; doSave(); }, true);
        }
      };
      setTimeout(injectField, 80); setTimeout(injectField, 350);
      return res;
    };
    window.openPasswordsManager._nv34 = true;
  }

  /* 4. SMART NON-DUPLICATING BACKUP MERGE */
  const origRestore = window.restoreFullBackupFile;
  if (typeof origRestore === 'function' && !origRestore._nv34Merge) {
    window.restoreFullBackupFile = async function (file) {
      if (!file) return;
      try {
        const raw = await file.text(), parsed = JSON.parse(raw), incoming = parsed.state || parsed.data || parsed;
        if (!incoming || typeof incoming !== 'object') return origRestore.apply(this, arguments);
        const mergeMode = confirm('OK = Smart Merge (Purana data safe rahega, sirf naya data judega — NO DUPLICATES!)\nCancel = Full Replace (Purane data ki jagah backup dalega)');
        if (!mergeMode) return origRestore.apply(this, arguments);
        const cur = getS();
        const mergeArr = (arrA, arrB, keyFn) => {
          const out = Array.isArray(arrA) ? arrA.slice() : [], seen = new Set(out.map(x => keyFn(x)));
          (Array.isArray(arrB) ? arrB : []).forEach(item => { const k = keyFn(item); if (!seen.has(k)) { seen.add(k); out.push(item); } });
          return out;
        };
        const sig = (x, keys) => keys.map(k => String(x?.[k] ?? '')).join('|') || JSON.stringify(x);
        ['customers', 'partyCashMemoCompanies'].forEach(k => { cur[k] = mergeArr(cur[k], incoming[k], x => sig(x, ['code', 'name', 'customerNo'])); });
        ['products', 'partyCashMemoProducts'].forEach(k => { cur[k] = mergeArr(cur[k], incoming[k], x => sig(x, ['itemNumber', 'code', 'name', 'company'])); });
        ['orders', 'billingHistory'].forEach(k => { cur[k] = mergeArr(cur[k], incoming[k], x => sig(x, ['orderNo', 'billingNo', 'id'])); });
        ['chequeReceivedBills', 'looseDamageEntries', 'vendorCheckMemos', 'partyCashMemoEntries', 'creditMemos', 'stockEntries', 'ledgerEntries', 'collections', 'registeredUsers', 'physicalStoreStock', 'physicalStockHistory', 'physicalStockAdjusts', 'loosePouchEntries'].forEach(k => {
          cur[k] = mergeArr(cur[k], incoming[k], x => x?.id ? String(x.id) : JSON.stringify(x));
        });
        if (incoming.vehicleDiesel) {
          cur.vehicleDiesel = cur.vehicleDiesel || { vendors: [], vehicles: [], entries: [] };
          cur.vehicleDiesel.vendors = mergeArr(cur.vehicleDiesel.vendors, incoming.vehicleDiesel.vendors, x => sig(x, ['code', 'name']));
          cur.vehicleDiesel.vehicles = mergeArr(cur.vehicleDiesel.vehicles, incoming.vehicleDiesel.vehicles, x => sig(x, ['code', 'vehicleNo']));
          cur.vehicleDiesel.entries = mergeArr(cur.vehicleDiesel.entries, incoming.vehicleDiesel.entries, x => x?.id ? String(x.id) : sig(x, ['ad', 'vehicleCode', 'billNo', 'newKm']));
        }
        doSave(); window.updateDashboard?.();
        alert('\u2705 Smart Merge complete! Sirf naya data juda, koi duplicate nahi bana.');
      } catch (e) { return origRestore.apply(this, arguments); }
    };
    window.restoreFullBackupFile._nv34Merge = true;
  }

  /* 5. MASTER FORGOT PASSWORD OTP REDIRECT FIX */
  const oFetch = window.fetch;
  window.fetch = function (url, opts) {
    const u = String(url || '');
    if (u.includes('script.google.com/macros/s/') && opts && opts.body) {
      try {
        const parsed = JSON.parse(String(opts.body));
        if (parsed && parsed.to && parsed.otp) {
          if (typeof window.nvSendOtpWebhook === 'function') {
            return window.nvSendOtpWebhook(u, parsed.to, parsed.otp).then(() => new Response('{"ok":true}'));
          }
          oFetch(u + (u.includes('?') ? '&' : '?') + 'to=' + encodeURIComponent(parsed.to) + '&otp=' + encodeURIComponent(parsed.otp), { mode: 'no-cors' }).catch(() => {});
        }
      } catch (e) {}
    }
    return oFetch.apply(this, arguments);
  };

  /* 6. PACK SIZE ("In 1 Carton/Bag = ?") + EXACT UNIT DETECTION (POUCH/BOTTLE/JAR/PKT/KG) + CONVERSION MATH */
  function psProducts() { const s = getS(); return Array.isArray(s.partyCashMemoProducts) ? s.partyCashMemoProducts : []; }
  function psCurrentList() { const s = getS(); if (!Array.isArray(s.physicalStoreStock)) s.physicalStoreStock = []; return s.physicalStoreStock; }
  function psHistoryList() { const s = getS(); if (!Array.isArray(s.physicalStockHistory)) s.physicalStockHistory = []; return s.physicalStockHistory; }
  function psAdjustList() { const s = getS(); if (!Array.isArray(s.physicalStockAdjusts)) s.physicalStockAdjusts = []; return s.physicalStockAdjusts; }

  function detectPackSize(prodName, explicitSize) {
    const mExp = String(explicitSize || '').match(/\d+/);
    const n = mExp ? Number(mExp[0]) : 0;
    if (n > 1) return n;
    const p = psProducts().find(x => String(x.name || '').toLowerCase() === String(prodName || '').toLowerCase());
    if (p && Number(p.packSize || 0) > 1) return Number(p.packSize);
    const m = String(prodName || '').match(/1\s*[\*xX\u00D7]\s*(\d+)/);
    if (m && Number(m[1]) > 1) return Number(m[1]);
    return 0;
  }

  function detectPackText(prod) {
    const sz = detectPackSize(prod.name, prod.packSize);
    if (!sz) return { txt: '', unit2: '' };
    const nm = String(prod.name || '');
    const afterPack = nm.match(/1\s*[\*xX\u00D7]\s*\d+\s*\)?\s*(POUCH|BOTTLE|JAR|PKT|KG|BAG)\b/i);
    if (afterPack) { const u = afterPack[1].toUpperCase(); return { txt: sz + ' ' + u, unit2: u }; }
    const allUnits = [...nm.matchAll(/\b(POUCH|BOTTLE|JAR|PKT|KG|BAG)\b/gi)];
    if (allUnits.length) { const u = allUnits[allUnits.length - 1][1].toUpperCase(); return { txt: sz + ' ' + u, unit2: u }; }
    const pu = String(prod.unit || '').toUpperCase();
    const u2 = pu === 'BAG' ? 'KG' : ((pu && pu !== 'LTR' && pu !== 'CTN' && pu !== 'CARTON') ? pu : 'POUCH');
    return { txt: sz + ' ' + u2, unit2: u2 };
  }

  function formatDualQty(q1, u1, q2, u2) {
    const parts = [];
    if (Number(q1 || 0) !== 0 || !Number(q2 || 0)) parts.push(Number(q1 || 0) + ' ' + (u1 || 'CTN'));
    if (Number(q2 || 0) !== 0) parts.push(Number(q2 || 0) + ' ' + (u2 || 'POUCH'));
    return parts.join(' + ') || ('0 ' + (u1 || 'CTN'));
  }

  function applySmartStockDelta(prodName, company, u1, q1, u2, q2, sign, explicitPack) {
    const list = psCurrentList();
    let row = list.find(x => String(x.product || '').toLowerCase() === String(prodName || '').toLowerCase());
    if (!row) {
      row = { id: 'PS-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), product: prodName, company: company || '', u1: u1 || 'CTN', q1: 0, u2: u2 || 'POUCH', q2: 0, packSize: detectPackSize(prodName, explicitPack), updatedAt: todayAd(), updatedBs: toBs(todayAd()) };
      list.push(row);
    }
    if (!row.company && company) row.company = company;
    const pack = detectPackSize(prodName, explicitPack || row.packSize);
    if (pack > 1) row.packSize = pack;
    if (pack > 1) {
      const curTotal = Number(row.q1 || 0) * pack + Number(row.q2 || 0);
      const delta = (Number(q1 || 0) * pack + Number(q2 || 0)) * sign;
      const nextTotal = Math.max(0, curTotal + delta);
      row.q1 = Math.floor(nextTotal / pack);
      row.q2 = +(nextTotal % pack).toFixed(3);
    } else {
      row.q1 = Math.max(0, Number(row.q1 || 0) + sign * Number(q1 || 0));
      row.q2 = Math.max(0, Number(row.q2 || 0) + sign * Number(q2 || 0));
    }
    row.updatedAt = todayAd();
    row.updatedBs = toBs(todayAd());
  }

  function enhancePartyCashMemoProductsUi() {
    const mb = document.getElementById('masterBody');
    if (!mb) return;
    const prodUnit = mb.querySelector('#pcmProdUnit, #pcmProductUnit, select[id*="ProdUnit" i]');
    if (prodUnit && !document.getElementById('pcmPackSize')) {
      const fld = document.createElement('div'); fld.className = 'field'; fld.id = 'pcmPackSizeField';
      fld.innerHTML = '<label id="pcmPackSizeLbl">In 1 Carton = ? (Pouch / Bottle / Jar)</label><input id="pcmPackSize" type="number" min="0" step="1" placeholder="Jaise 20 ya 10">';
      prodUnit.closest('.field').parentNode.insertBefore(fld, prodUnit.closest('.field').nextSibling);
      const updLbl = () => {
        const u = String(prodUnit.value || '').toUpperCase(), l = document.getElementById('pcmPackSizeLbl');
        if (u === 'BAG') { fld.style.display = ''; l.textContent = 'In 1 Bag = ? (KG)'; }
        else if (u === 'LTR' || u === 'KG') { fld.style.display = 'none'; }
        else if (u === 'JAR') { fld.style.display = ''; l.textContent = 'In 1 Carton = ? (Jar)'; }
        else { fld.style.display = ''; l.textContent = 'In 1 Carton = ? (Pouch / Bottle / PKT)'; }
      };
      prodUnit.addEventListener('change', updLbl); updLbl();
      if (!window._nv34PcmHooked) {
        window._nv34PcmHooked = true;
        ['pcmAddProductDraft', 'pcmApplyProductEdit', 'pcmSaveProducts'].forEach(fn => {
          const orig = window[fn];
          if (typeof orig === 'function') {
            window[fn] = function () {
              const psVal = Number(document.getElementById('pcmPackSize')?.value || 0);
              const r = orig.apply(this, arguments);
              if (psVal > 0) { const list = psProducts(), last = list[list.length - 1]; if (last && !last.packSize) { last.packSize = psVal; doSave(); } }
              return r;
            };
          }
        });
      }
    }
    const h3 = mb.querySelector('h3');
    if (h3 && /Product Name with Company/i.test(h3.textContent || '') && !mb.dataset.nv34List) {
      mb.dataset.nv34List = '1';
      const tbl = mb.querySelector('table.gridtable');
      if (tbl) {
        const hr = tbl.querySelector('thead tr');
        if (hr && hr.children.length === 4) { const th = document.createElement('th'); th.textContent = 'In 1 CTN/BAG'; hr.insertBefore(th, hr.children[3]); }
        const rows = Array.from(tbl.querySelectorAll('tbody tr')), ps = psProducts();
        rows.forEach((tr, idx) => {
          if (tr.children.length === 4 && ps[idx]) {
            const td = document.createElement('td'), pk = detectPackSize(ps[idx].name, ps[idx].packSize);
            td.innerHTML = '<b>' + (pk > 0 ? pk : '-') + '</b> <button type="button" class="btn secondary small nv-pk-ed" data-i="' + idx + '" style="padding:2px 6px">Set</button>';
            tr.insertBefore(td, tr.children[3]);
          }
        });
        tbl.querySelectorAll('.nv-pk-ed').forEach(btn => {
          btn.onclick = () => {
            const i = Number(btn.dataset.i), p = psProducts()[i]; if (!p) return;
            const bx = document.createElement('div'); bx.className = 'apo-admin-box'; bx.style.zIndex = '297500';
            bx.innerHTML = '<div class="apo-card" style="width:min(360px,94vw)"><div class="section-head"><h3 style="margin:0">In 1 Carton / Bag</h3><button type="button" class="btn secondary small" id="pkX">\u2715</button></div><div style="font-size:12px;margin-bottom:8px"><b>' + esc(p.name) + '</b> (' + esc(p.company) + ')</div><div class="field"><label>1 Carton / Bag me kitna Pouch / Bottle / KG?</label><input id="pkInp" type="number" min="0" value="' + Number(detectPackSize(p.name, p.packSize) || 0) + '"></div><div class="form-actions"><button type="button" class="btn green" id="pkSv">Save</button></div></div>';
            document.body.appendChild(bx);
            document.getElementById('pkX').onclick = () => bx.remove();
            document.getElementById('pkSv').onclick = () => { p.packSize = Number(document.getElementById('pkInp').value || 0); doSave(); bx.remove(); window.renderMaster?.('partyCashMemoProductsList'); };
          };
        });
      }
    }
  }
  const origRM34 = window.renderMaster;
  if (typeof origRM34 === 'function' && !origRM34._nv34Pcm) {
    window.renderMaster = function () { const r = origRM34.apply(this, arguments); setTimeout(enhancePartyCashMemoProductsUi, 35); return r; };
    window.renderMaster._nv34Pcm = true;
  }

  /* 7. LOOSE & DAMAGE GROUPED PREVIEW + NEW FILTER ONLY + PHYSICAL CURRENT STOCK FOR STORE KEEPER */
  function ldList() { const s = getS(); if (!Array.isArray(s.looseDamageEntries)) s.looseDamageEntries = []; return s.looseDamageEntries; }

  function buildGroupedLooseHtml(rows, titleTxt) {
    const s = getS(), co = (Array.isArray(s.companies) ? s.companies.find(x => x.code === s.companyName) : null) || {};
    const groups = [], map = new Map();
    rows.forEach(entry => {
      const key = String(entry.name || '-').trim().toLowerCase() + '||' + String(entry.paymentType || 'Cash');
      if (!map.has(key)) {
        const g = { ldNo: entry.ldNo || ('LD-' + String(groups.length + 1).padStart(2, '0')), refName: entry.partyMode || entry.store || 'Customer', name: entry.name || '-', address: entry.address || '', mode: entry.paymentType || 'Cash', datesAd: [], datesBs: [], items: [], total: 0 };
        map.set(key, g); groups.push(g);
      }
      const g = map.get(key);
      if (entry.ad && !g.datesAd.includes(entry.ad)) g.datesAd.push(entry.ad);
      if (entry.bs && !g.datesBs.includes(entry.bs)) g.datesBs.push(entry.bs);
      if (!g.address && entry.address) g.address = entry.address;
      (entry.lines || []).forEach(ln => {
        g.items.push({ date: (entry.ad || '-') + (entry.bs ? ' / ' + entry.bs : ''), product: ln.product || '', unit: ln.unit || '', mode: entry.paymentType || 'Cash', qty: Number(ln.qty || 0), rate: Number(ln.rate || 0), amount: Number(ln.amount || 0), narration: ln.narration || '' });
      });
      g.total += Number(entry.total || 0);
    });
    const grandAll = groups.reduce((a, g) => a + g.total, 0);
    const blocks = groups.map(g => {
      const hideAmt = g.refName === 'Office Staff' && g.total === 0;
      const trs = g.items.map((it, idx) =>
        '<tr><td>' + (idx + 1) + '</td><td>' + esc(it.date) + '</td><td><b>' + esc(it.product) + '</b></td><td>' + esc(it.unit) + '</td><td><b>' + esc(it.mode) + '</b></td><td class="r">' + it.qty + '</td>' +
        (hideAmt ? '' : '<td class="r">' + it.rate.toFixed(2) + '</td><td class="r">' + it.amount.toFixed(2) + '</td>') + '<td>' + esc(it.narration) + '</td></tr>'
      ).join('');
      return '<div class="card-box">' +
        '<div class="card-hdr"><span class="dot">●</span> <b>' + esc(g.name) + '</b> <span class="sub">(' + esc(g.ldNo) + ' · Ref. Name: ' + esc(g.refName) + (g.address ? ' · ' + esc(g.address) : '') + ' · ' + esc(g.datesAd.join(', ') || '-') + ' · Mode: ' + esc(g.mode) + ')</span></div>' +
        '<table><thead><tr><th>S.N.</th><th>Date (AD / BS)</th><th>Product Name</th><th>Unit</th><th>Mode</th><th class="r">Qty</th>' +
        (hideAmt ? '' : '<th class="r">Rate</th><th class="r">Amount</th>') + '<th>Narration</th></tr></thead><tbody>' + trs + '</tbody>' +
        (hideAmt ? '' : '<tfoot><tr><th colspan="7" class="r">Totals</th><th class="r">Rs. ' + g.total.toFixed(2) + '</th><th></th></tr></tfoot>') +
        '</table></div>';
    }).join('');
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(titleTxt || 'Loose & Damage Report') + '</title><style>@page{size:A4 portrait;margin:10mm}body{font:12px Arial,sans-serif;color:#111;margin:0}h2,h3{text-align:center;margin:2px 0}.card-box{border:1.5px solid #94a3b8;border-radius:10px;padding:8px;margin-bottom:14px;background:#fff;page-break-inside:avoid}.card-hdr{background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:6px 10px;margin-bottom:7px;font-size:13px}.card-hdr .dot{color:#b45309;margin-right:4px}.card-hdr .sub{font-size:11.5px;color:#334155;font-weight:700}table{width:100%;border-collapse:collapse}th,td{border:1px solid #334155;padding:5px;text-align:left}th{background:#f1f5f9}.r{text-align:right}.gt{text-align:right;font-size:14px;font-weight:900;margin-top:8px}</style></head><body><h2>' + esc(co.name || 'New Vision All in One') + '</h2><h3>' + esc(titleTxt || 'LOOSE & DAMAGE REPORT') + '</h3>' + blocks + (grandAll > 0 ? '<div class="gt">Grand Total: Rs. ' + grandAll.toFixed(2) + '</div>' : '') + '</body></html>';
  }

  function openPhysicalCurrentStockModal() {
    document.getElementById('nvPhysStockModal')?.remove();
    const mod = document.createElement('div');
    mod.id = 'nvPhysStockModal'; mod.className = 'apo-admin-box nv-win-box'; mod.style.zIndex = '278000';
    mod.innerHTML =
      '<div class="apo-card wide" style="width:min(1150px,97vw);max-height:94vh;display:flex;flex-direction:column">' +
        '<div class="nv-win-head"><h2 style="margin:0">\uD83D\uDCE6 Physical Current Stock for Store Keeper</h2><div class="window-controls"><button type="button" class="btn secondary small" id="nvPsBack">\u2190</button><button type="button" class="btn secondary small min-btn">\u2014</button><button type="button" class="btn secondary small max-btn">\u25A1</button><button type="button" class="btn secondary small" id="nvPsX">\u2715</button></div></div>' +
        '<div id="nvPhysStockBody" class="nv-win-body" style="flex:1;overflow:auto;padding-top:10px"></div>' +
      '</div>';
    document.body.appendChild(mod);
    try { window.setupModalWindowControls?.(); } catch (e) {}
    try { mod.querySelector('.min-btn')?.addEventListener('click', () => mod.querySelector('.apo-card')?.classList.toggle('nv-win-min')); } catch (e) {}
    try { mod.querySelector('.max-btn')?.addEventListener('click', () => { const c = mod.querySelector('.apo-card'); if (c) { c.style.width = c.dataset.max ? 'min(1150px,97vw)' : '99vw'; c.style.height = c.dataset.max ? '' : '97vh'; c.dataset.max = c.dataset.max ? '' : '1'; } }); } catch (e) {}

    let psTab = 'entry', draftLines = [], adjDraftLines = [], selProdEntry = null, selProdAdj = null;
    const uoms = ['CTN', 'BAG', 'JAR', 'BOTTLE', 'POUCH', 'PKT', 'KG', 'LTR'];

    document.getElementById('nvPsX').onclick = () => mod.remove();
    document.getElementById('nvPsBack').onclick = () => { if (psTab !== 'entry') { psTab = 'entry'; renderPS(); } else mod.remove(); };

    function renderPS() {
      const body = document.getElementById('nvPhysStockBody');
      if (!body) return;
      const navHtml =
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;border-bottom:1px solid #cbd5e1;padding-bottom:8px">' +
          '<button type="button" class="btn ' + (psTab === 'entry' ? 'green' : 'secondary') + ' small" id="psTabEntry">\uFF0B Stock Entry</button>' +
          '<button type="button" class="btn ' + (psTab === 'current' ? 'green' : 'secondary') + ' small" id="psTabCurr">\uD83D\uDCCA Current Stock (' + psCurrentList().length + ')</button>' +
          '<button type="button" class="btn ' + (psTab === 'adjust' ? 'yellow' : 'secondary') + ' small" id="psTabAdj">\u2796 Adjust Stock</button>' +
          '<button type="button" class="btn ' + (psTab === 'adjPosted' ? 'red' : 'secondary') + ' small" id="psTabAdjPost">\uD83D\uDCCB Adjust Stock Entry Posted (' + psAdjustList().length + ')</button>' +
        '</div>';

      if (psTab === 'entry') {
        const td = todayAd(), tb = toBs(td);
        body.innerHTML = navHtml +
          '<div class="panel" style="box-shadow:none"><div class="grid">' +
            '<div class="field"><label>Sec \u25BE (Entry Type)</label><select id="psEntryMode"><option value="New Entry Stock">New Entry Stock</option><option value="Add Stock">Add Stock</option></select></div>' +
            '<div class="field"><label>DATE IN AD</label><div class="date-box"><input id="psAd" value="' + esc(td) + '"><button type="button" class="date-pick-btn" id="psAdB">\uD83D\uDCC5</button><input id="psAdPk" type="date" class="date-picker-hidden" value="' + esc(td) + '"></div></div>' +
            '<div class="field"><label>DATE IN BS</label><div class="date-box"><input id="psBs" value="' + esc(tb) + '"><button type="button" class="date-pick-btn" id="psBsB">\uD83C\uDDF3\uD83C\uDDF5</button></div></div>' +
            '<div class="field full ld-suggest-wrap"><label>Search Product * (Product Name with Company)</label><input id="psProdInp" autocomplete="off" placeholder="Product Name likhein..."><div id="psProdSug" class="ld-suggest hidden"></div></div>' +
            '<div class="field"><label>Company (Auto)</label><input id="psCoInp" readonly placeholder="Auto from Product"></div>' +
            '<div class="field"><label>In 1 Carton/Bag (Auto)</label><input id="psPackInp" type="text" placeholder="e.g. 20 POUCH ya 10 BOTTLE"></div>' +
            '<div class="field"><label>UOM (Box 1 | Box 2)</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
              '<select id="psUom1">' + uoms.map(u => '<option value="' + u + '"' + (u === 'CTN' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select>' +
              '<select id="psUom2">' + uoms.map(u => '<option value="' + u + '"' + (u === 'POUCH' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select>' +
            '</div></div>' +
            '<div class="field"><label>QTY &nbsp; <b id="psQtyLive" style="color:#15803d">= 0 CTN + 0 POUCH</b></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
              '<input id="psQty1" type="number" min="0" step="any" placeholder="CTN">' +
              '<input id="psQty2" type="number" min="0" step="any" placeholder="POUCH">' +
            '</div></div>' +
          '</div>' +
          '<div class="form-actions" style="justify-content:flex-start;gap:8px">' +
            '<button type="button" class="btn secondary" id="psAddLineBtn">\u21B5 Enter / Add Line</button>' +
            '<button type="button" class="btn green" id="psSaveAllBtn">\uD83D\uDCBE Save &amp; Apply to Current Stock</button>' +
          '</div></div><div id="psDraftWrap" style="margin-top:10px"></div>';

        const drawDraft = () => {
          const w = document.getElementById('psDraftWrap');
          w.innerHTML = '<div class="tablewrap"><table class="gridtable"><thead><tr><th>S.N.</th><th>Mode</th><th>Date</th><th>Company</th><th>Product</th><th>Qty</th><th>Action</th></tr></thead><tbody>' +
            (draftLines.map((l, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(l.mode) + '</td><td>' + esc(l.ad) + ' (' + esc(l.bs) + ')</td><td>' + esc(l.company || '-') + '</td><td><b>' + esc(l.product) + '</b></td><td><b>' + esc(formatDualQty(l.q1, l.u1, l.q2, l.u2)) + '</b></td><td><button type="button" class="btn red small ps-rm" data-i="' + i + '">Delete</button></td></tr>').join('') || '<tr><td colspan="7" class="empty">Product chunein aur Enter / Add Line dabayein.</td></tr>') +
            '</tbody></table></div>';
          w.querySelectorAll('.ps-rm').forEach(b => { b.onclick = () => { draftLines.splice(Number(b.dataset.i), 1); drawDraft(); }; });
        };
        drawDraft();

        const u1El = document.getElementById('psUom1'), u2El = document.getElementById('psUom2'), q1El = document.getElementById('psQty1'), q2El = document.getElementById('psQty2'), live = document.getElementById('psQtyLive');
        const syncLabels = () => { q1El.placeholder = u1El.value; q2El.placeholder = u2El.value; live.textContent = '= ' + Number(q1El.value || 0) + ' ' + u1El.value + ' + ' + Number(q2El.value || 0) + ' ' + u2El.value; };
        [u1El, u2El, q1El, q2El].forEach(el => { el.oninput = syncLabels; el.onchange = syncLabels; });
        syncLabels();

        const adI = document.getElementById('psAd'), bsI = document.getElementById('psBs'), pk = document.getElementById('psAdPk');
        adI.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(adI.value)) bsI.value = toBs(adI.value); };
        bsI.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(bsI.value)) { const x = toAd(bsI.value); if (x) adI.value = x; } };
        pk.onchange = () => { adI.value = pk.value; bsI.value = toBs(pk.value); };
        document.getElementById('psAdB').onclick = () => { try { pk.showPicker ? pk.showPicker() : pk.click(); } catch (e) { pk.click(); } };
        document.getElementById('psBsB').onclick = () => window.openNepaliDatePicker?.('psBs', 'psAd');

        const pInp = document.getElementById('psProdInp'), pSug = document.getElementById('psProdSug'), coInp = document.getElementById('psCoInp'), pkInp = document.getElementById('psPackInp');
        let sIdx = -1;
        const showSug = q => {
          const ql = String(q || '').trim().toLowerCase(), all = psProducts();
          const hits = all
            .filter(p => !ql || String(p.name || '').toLowerCase().includes(ql))
            .sort((a, b) => (String(a.name || '').toLowerCase().startsWith(ql) ? 0 : 1) - (String(b.name || '').toLowerCase().startsWith(ql) ? 0 : 1))
            .slice(0, 40);
          sIdx = hits.length ? 0 : -1;
          pSug.innerHTML = hits.length ? hits.map((p, i) => '<div class="ld-suggest-item' + (i === 0 ? ' ld-active' : '') + '" data-pi="' + all.indexOf(p) + '"><b>' + esc(p.name) + '</b> \u2014 ' + esc(p.company || '') + '</div>').join('') : '<div class="ld-suggest-item">No product found</div>';
          pSug.querySelectorAll('[data-pi]').forEach(el => {
            el.onmousedown = e => e.preventDefault();
            el.onclick = () => {
              const p = all[Number(el.dataset.pi)]; if (!p) return;
              selProdEntry = p; pInp.value = p.name; coInp.value = p.company || '';
              const pkInfo = detectPackText(p);
              pkInp.value = pkInfo.txt;
              if (pkInfo.unit2 && [...u2El.options].some(o => o.value === pkInfo.unit2)) { u2El.value = pkInfo.unit2; syncLabels(); }
              pSug.classList.add('hidden'); q1El.focus();
            };
          });
          pSug.classList.remove('hidden');
        };
        pInp.onclick = () => showSug(pInp.value);
        pInp.oninput = () => showSug(pInp.value);
        pInp.onblur = () => setTimeout(() => pSug.classList.add('hidden'), 150);
        pInp.onkeydown = e => {
          const rs = [...pSug.querySelectorAll('[data-pi]')];
          if (!rs.length || pSug.classList.contains('hidden')) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); sIdx = (sIdx + 1) % rs.length; }
          else if (e.key === 'ArrowUp') { e.preventDefault(); sIdx = (sIdx - 1 + rs.length) % rs.length; }
          else if (e.key === 'Enter') { e.preventDefault(); (rs[Math.max(0, sIdx)] || rs[0]).click(); return; }
          else return;
          rs.forEach((r, i) => r.classList.toggle('ld-active', i === sIdx));
        };

        const addLine = () => {
          const name = String(pInp.value || '').trim();
          const n1 = Number(q1El.value || 0), n2 = Number(q2El.value || 0);
          if (!name) return alert('Product select karein.');
          if (n1 <= 0 && n2 <= 0) return alert('Quantity bharein.');
          draftLines.push({
            mode: document.getElementById('psEntryMode').value, ad: adI.value.trim(), bs: bsI.value.trim(),
            product: name, company: coInp.value.trim() || selProdEntry?.company || '',
            packSize: Number((String(pkInp.value || '').match(/\d+/) || [0])[0]),
            u1: u1El.value, q1: n1, u2: u2El.value, q2: n2
          });
          pInp.value = ''; selProdEntry = null; coInp.value = ''; pkInp.value = ''; q1El.value = ''; q2El.value = '';
          syncLabels(); drawDraft(); pSug.classList.add('hidden'); pInp.focus();
        };
        document.getElementById('psAddLineBtn').onclick = addLine;
        q2El.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addLine(); } };
        q1El.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); q2El.focus(); } };

        document.getElementById('psSaveAllBtn').onclick = () => {
          if (!draftLines.length && pInp.value.trim() && (Number(q1El.value || 0) > 0 || Number(q2El.value || 0) > 0)) addLine();
          if (!draftLines.length) return alert('Kam se kam 1 entry jodein.');
          draftLines.forEach(l => {
            applySmartStockDelta(l.product, l.company, l.u1, l.q1, l.u2, l.q2, +1, l.packSize);
            psHistoryList().push({ id: 'PSH-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), ...l });
          });
          draftLines = []; doSave(); psTab = 'current'; renderPS();
          alert('\u2705 Stock Current Stock me add ho gaya!');
        };
      }
      else if (psTab === 'current') {
        const list = psCurrentList(), companies = [...new Set(list.map(x => x.company).filter(Boolean))];
        const currHtml = rows => {
          const trs = rows.map((x, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(x.company || '-') + '</td><td><b>' + esc(x.product) + '</b></td><td>' + (x.packSize > 1 ? ('1*' + x.packSize) : '-') + '</td><td><b>' + esc(formatDualQty(x.q1, x.u1, x.q2, x.u2)) + '</b></td><td>' + esc(x.updatedAt || '-') + ' (' + esc(x.updatedBs || '') + ')</td></tr>').join('');
          return '<!doctype html><html><head><meta charset="utf-8"><title>Physical Current Stock</title><style>body{font:12px Arial}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:5px}th{background:#f1f5f9}</style></head><body><h2 style="text-align:center">Physical Current Stock (Company-Wise)</h2><table><thead><tr><th>S.N.</th><th>Company</th><th>Product</th><th>Pack</th><th>Stock Qty</th><th>Updated</th></tr></thead><tbody>' + trs + '</tbody></table></body></html>';
        };
        body.innerHTML = navHtml +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:space-between;margin-bottom:8px">' +
            '<select id="psCurrCoFilt" style="min-width:170px"><option value="__ALL__">-- All Companies (' + companies.length + ') --</option>' + companies.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('') + '</select>' +
            '<input id="psCurrSearch" placeholder="\uD83D\uDD0D Search Product..." style="min-width:180px;flex:1">' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn secondary small" id="psCPrev">\uD83D\uDC41\uFE0F Preview</button><button type="button" class="btn secondary small" id="psCPr">\uD83D\uDDA8\uFE0F Print</button><button type="button" class="btn secondary small" id="psCPdf">\uD83D\uDCC4 PDF</button><button type="button" class="btn green small" id="psCEx">\uD83D\uDCCA Excel</button><button type="button" class="btn yellow small" id="psCSh">\uD83D\uDCE4 Share</button></div>' +
          '</div><div class="tablewrap"><table class="gridtable"><thead><tr><th>S.N.</th><th>Company</th><th>Product Name</th><th>1 Pack</th><th>Current Stock</th><th>Updated AD / BS</th></tr></thead><tbody id="psCurrTbody"></tbody></table></div>';
        const drawRows = () => {
          const cf = document.getElementById('psCurrCoFilt')?.value || '__ALL__', q = String(document.getElementById('psCurrSearch')?.value || '').trim().toLowerCase();
          const f = list.filter(x => (cf === '__ALL__' || x.company === cf) && (!q || String(x.product || '').toLowerCase().includes(q)));
          document.getElementById('psCurrTbody').innerHTML = f.map((x, i) => '<tr><td>' + (i + 1) + '</td><td><b>' + esc(x.company || '-') + '</b></td><td><b>' + esc(x.product) + '</b></td><td>' + (x.packSize > 1 ? ('1\u00D7' + x.packSize) : '-') + '</td><td><b style="color:#15803d">' + esc(formatDualQty(x.q1, x.u1, x.q2, x.u2)) + '</b></td><td>' + esc(x.updatedAt || '-') + '<div class="hint">' + esc(x.updatedBs || '') + '</div></td></tr>').join('') || '<tr><td colspan="6" class="empty">Koi Physical Stock nahi hai.</td></tr>';
          return f;
        };
        drawRows();
        document.getElementById('psCurrCoFilt').onchange = drawRows; document.getElementById('psCurrSearch').oninput = drawRows;
        document.getElementById('psCPrev').onclick = () => window.openFullPreview?.(currHtml(drawRows()), 'Physical_Current_Stock', {});
        document.getElementById('psCPr').onclick = () => window.openPrintStudio?.(currHtml(drawRows()), 'Physical_Current_Stock', { __forceStudio: true });
        document.getElementById('psCPdf').onclick = () => window.nvSavePdfUniversal?.(currHtml(drawRows()), 'Physical_Current_Stock', {});
        document.getElementById('psCEx').onclick = () => exportCsvTable('Physical_Current_Stock', ['SN', 'Company', 'Product', 'Pack', 'Stock', 'UpdatedAD', 'UpdatedBS'], drawRows().map((x, i) => [i + 1, x.company, x.product, x.packSize || '', formatDualQty(x.q1, x.u1, x.q2, x.u2), x.updatedAt, x.updatedBs]));
        document.getElementById('psCSh').onclick = () => window.nvShareUniversal?.(currHtml(drawRows()), 'Physical_Current_Stock', {});
      }
      else if (psTab === 'adjust') {
        const td = todayAd(), tb = toBs(td);
        body.innerHTML = navHtml +
          '<div class="panel" style="box-shadow:none"><div class="grid">' +
            '<div class="field"><label>DATE IN AD</label><div class="date-box"><input id="psaAd" value="' + esc(td) + '"><button type="button" class="date-pick-btn" id="psaAdB">\uD83D\uDCC5</button><input id="psaAdPk" type="date" class="date-picker-hidden" value="' + esc(td) + '"></div></div>' +
            '<div class="field"><label>DATE IN BS</label><div class="date-box"><input id="psaBs" value="' + esc(tb) + '"><button type="button" class="date-pick-btn" id="psaBsB">\uD83C\uDDF3\uD83C\uDDF5</button></div></div>' +
            '<div class="field full ld-suggest-wrap"><label>Search Product * (Sirf Current Stock me se)</label><input id="psaProdInp" autocomplete="off" placeholder="Current Stock se Product chunein..."><div id="psaProdSug" class="ld-suggest hidden"></div></div>' +
            '<div class="field"><label>Company (Auto)</label><input id="psaCoInp" readonly placeholder="Auto from Product"></div>' +
            '<div class="field"><label>UOM (Box 1 | Box 2)</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
              '<select id="psaUom1">' + uoms.map(u => '<option value="' + u + '"' + (u === 'CTN' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select>' +
              '<select id="psaUom2">' + uoms.map(u => '<option value="' + u + '"' + (u === 'POUCH' ? ' selected' : '') + '>' + u + '</option>').join('') + '</select>' +
            '</div></div>' +
            '<div class="field"><label>QTY (Less) &nbsp; <b id="psaQtyLive" style="color:#dc2626">= 0 CTN + 0 POUCH</b></label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
              '<input id="psaQty1" type="number" min="0" step="any" placeholder="CTN">' +
              '<input id="psaQty2" type="number" min="0" step="any" placeholder="POUCH">' +
            '</div></div>' +
            '<div class="field"><label>Remarks / Reason</label><input id="psaRem" placeholder="Reason"></div>' +
          '</div>' +
          '<div class="form-actions" style="justify-content:flex-start;gap:8px">' +
            '<button type="button" class="btn secondary" id="psaAddBtn">\u21B5 Enter / Add Line</button>' +
            '<button type="button" class="btn red" id="psaSaveBtn">\uD83D\uDCBE Save &amp; Apply (Subtract from Current Stock)</button>' +
          '</div></div><div id="psaDraftWrap" style="margin-top:10px"></div>';

        const drawAdjDraft = () => {
          const w = document.getElementById('psaDraftWrap');
          w.innerHTML = '<div class="tablewrap"><table class="gridtable"><thead><tr><th>S.N.</th><th>Date</th><th>Company</th><th>Product</th><th>Less Qty</th><th>Remarks</th><th>Action</th></tr></thead><tbody>' +
            (adjDraftLines.map((l, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(l.ad) + ' (' + esc(l.bs) + ')</td><td>' + esc(l.company || '-') + '</td><td><b>' + esc(l.product) + '</b></td><td><b>' + esc(formatDualQty(l.q1, l.u1, l.q2, l.u2)) + '</b></td><td>' + esc(l.remarks) + '</td><td><button type="button" class="btn red small psa-rm" data-i="' + i + '">Delete</button></td></tr>').join('') || '<tr><td colspan="7" class="empty">Product chunein aur Enter / Add Line dabayein.</td></tr>') +
            '</tbody></table></div>';
          w.querySelectorAll('.psa-rm').forEach(b => { b.onclick = () => { adjDraftLines.splice(Number(b.dataset.i), 1); drawAdjDraft(); }; });
        };
        drawAdjDraft();

        const u1El = document.getElementById('psaUom1'), u2El = document.getElementById('psaUom2'), q1El = document.getElementById('psaQty1'), q2El = document.getElementById('psaQty2'), live = document.getElementById('psaQtyLive');
        const syncL = () => { q1El.placeholder = u1El.value; q2El.placeholder = u2El.value; live.textContent = '= ' + Number(q1El.value || 0) + ' ' + u1El.value + ' + ' + Number(q2El.value || 0) + ' ' + u2El.value; };
        [u1El, u2El, q1El, q2El].forEach(el => { el.oninput = syncL; el.onchange = syncL; });
        syncL();

        const adI = document.getElementById('psaAd'), bsI = document.getElementById('psaBs'), pk = document.getElementById('psaAdPk');
        adI.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(adI.value)) bsI.value = toBs(adI.value); };
        bsI.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(bsI.value)) { const x = toAd(bsI.value); if (x) adI.value = x; } };
        pk.onchange = () => { adI.value = pk.value; bsI.value = toBs(pk.value); };
        document.getElementById('psaAdB').onclick = () => { try { pk.showPicker ? pk.showPicker() : pk.click(); } catch (e) { pk.click(); } };
        document.getElementById('psaBsB').onclick = () => window.openNepaliDatePicker?.('psaBs', 'psaAd');

        const pInp = document.getElementById('psaProdInp'), pSug = document.getElementById('psaProdSug'), coInp = document.getElementById('psaCoInp');
        let sIdx = -1;
        const showAdjSug = q => {
          const ql = String(q || '').trim().toLowerCase(), all = psCurrentList();
          const hits = all.filter(p => !ql || String(p.product || '').toLowerCase().includes(ql)).sort((a, b) => (String(a.product || '').toLowerCase().startsWith(ql) ? 0 : 1) - (String(b.product || '').toLowerCase().startsWith(ql) ? 0 : 1)).slice(0, 40);
          sIdx = hits.length ? 0 : -1;
          pSug.innerHTML = hits.length ? hits.map((p, i) => '<div class="ld-suggest-item' + (i === 0 ? ' ld-active' : '') + '" data-pi="' + all.indexOf(p) + '"><b>' + esc(p.product) + '</b> \u2014 ' + esc(p.company || '') + ' (Avail: ' + esc(formatDualQty(p.q1, p.u1, p.q2, p.u2)) + ')</div>').join('') : '<div class="ld-suggest-item">Current Stock khali hai</div>';
          pSug.querySelectorAll('[data-pi]').forEach(el => {
            el.onmousedown = e => e.preventDefault();
            el.onclick = () => {
              const p = all[Number(el.dataset.pi)]; if (!p) return;
              selProdAdj = p; pInp.value = p.product; coInp.value = p.company || ''; u1El.value = p.u1 || 'CTN'; u2El.value = p.u2 || 'POUCH'; syncL(); pSug.classList.add('hidden'); q1El.focus();
            };
          });
          pSug.classList.remove('hidden');
        };
        pInp.onclick = () => showAdjSug(pInp.value); pInp.oninput = () => showAdjSug(pInp.value); pInp.onblur = () => setTimeout(() => pSug.classList.add('hidden'), 150);
        pInp.onkeydown = e => {
          const rs = [...pSug.querySelectorAll('[data-pi]')];
          if (!rs.length || pSug.classList.contains('hidden')) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); sIdx = (sIdx + 1) % rs.length; }
          else if (e.key === 'ArrowUp') { e.preventDefault(); sIdx = (sIdx - 1 + rs.length) % rs.length; }
          else if (e.key === 'Enter') { e.preventDefault(); (rs[Math.max(0, sIdx)] || rs[0]).click(); return; }
          else return;
          rs.forEach((r, i) => r.classList.toggle('ld-active', i === sIdx));
        };

        const addAdjLine = () => {
          const name = String(pInp.value || '').trim(), n1 = Number(q1El.value || 0), n2 = Number(q2El.value || 0);
          if (!name) return alert('Current Stock se Product chunein.');
          if (n1 <= 0 && n2 <= 0) return alert('Adjust quantity bharein.');
          adjDraftLines.push({ id: 'PSA-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), ad: adI.value.trim(), bs: bsI.value.trim(), product: name, company: coInp.value.trim() || selProdAdj?.company || '', packSize: selProdAdj?.packSize || 0, u1: u1El.value, q1: n1, u2: u2El.value, q2: n2, remarks: document.getElementById('psaRem').value.trim() });
          pInp.value = ''; selProdAdj = null; coInp.value = ''; q1El.value = ''; q2El.value = ''; document.getElementById('psaRem').value = '';
          syncL(); drawAdjDraft(); pSug.classList.add('hidden'); pInp.focus();
        };
        document.getElementById('psaAddBtn').onclick = addAdjLine;
        q2El.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addAdjLine(); } };
        q1El.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); q2El.focus(); } };

        document.getElementById('psaSaveBtn').onclick = () => {
          if (!adjDraftLines.length && pInp.value.trim() && (Number(q1El.value || 0) > 0 || Number(q2El.value || 0) > 0)) addAdjLine();
          if (!adjDraftLines.length) return alert('Kam se kam 1 line jodein.');
          adjDraftLines.forEach(l => { applySmartStockDelta(l.product, l.company, l.u1, l.q1, l.u2, l.q2, -1, l.packSize); psAdjustList().push(l); });
          adjDraftLines = []; doSave(); psTab = 'adjPosted'; renderPS();
          alert('\u2705 Stock Adjust ho gaya aur Current Stock se ghat gaya!');
        };
      }
      else if (psTab === 'adjPosted') {
        const list = psAdjustList().slice().reverse();
        const adjHtml = rows => {
          const trs = rows.map((x, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(x.ad) + ' (' + esc(x.bs) + ')</td><td>' + esc(x.company || '-') + '</td><td><b>' + esc(x.product) + '</b></td><td>' + esc(formatDualQty(x.q1, x.u1, x.q2, x.u2)) + '</td><td>' + esc(x.remarks || '-') + '</td></tr>').join('');
          return '<!doctype html><html><head><meta charset="utf-8"><title>Adjust Stock Posted</title><style>body{font:12px Arial}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:5px}th{background:#f1f5f9}</style></head><body><h2 style="text-align:center">Adjust Stock Entry Posted</h2><table><thead><tr><th>S.N.</th><th>Date</th><th>Company</th><th>Product</th><th>Adjusted Qty</th><th>Remarks</th></tr></thead><tbody>' + trs + '</tbody></table></body></html>';
        };
        body.innerHTML = navHtml +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;margin-bottom:8px">' +
            '<button type="button" class="btn secondary small" id="psAPrev">\uD83D\uDC41\uFE0F Preview</button><button type="button" class="btn secondary small" id="psAPr">\uD83D\uDDA8\uFE0F Print</button><button type="button" class="btn secondary small" id="psAPdf">\uD83D\uDCC4 PDF</button><button type="button" class="btn green small" id="psAEx">\uD83D\uDCCA Excel</button><button type="button" class="btn yellow small" id="psASh">\uD83D\uDCE4 Share</button>' +
          '</div><div class="tablewrap"><table class="gridtable"><thead><tr><th>S.N.</th><th>Date AD / BS</th><th>Company</th><th>Product Name</th><th>Adjusted Qty</th><th>Remarks</th><th>Action (Password)</th></tr></thead><tbody>' +
          (list.map((x, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(x.ad) + '<div class="hint">' + esc(x.bs) + '</div></td><td>' + esc(x.company || '-') + '</td><td><b>' + esc(x.product) + '</b></td><td><b>' + esc(formatDualQty(x.q1, x.u1, x.q2, x.u2)) + '</b></td><td>' + esc(x.remarks || '-') + '</td><td style="white-space:nowrap"><button type="button" class="btn yellow small psa-ed" data-id="' + esc(x.id) + '">\u270F\uFE0F Edit</button> <button type="button" class="btn red small psa-del" data-id="' + esc(x.id) + '">\uD83D\uDDD1\uFE0F Delete</button> <button type="button" class="btn green small psa-fwd" data-id="' + esc(x.id) + '">\u21A9\uFE0F Forward to Current Stock</button></td></tr>').join('') || '<tr><td colspan="7" class="empty">Koi Adjust Stock entry nahi hai.</td></tr>') +
          '</tbody></table></div>';
        document.getElementById('psAPrev').onclick = () => window.openFullPreview?.(adjHtml(list), 'Adjust_Stock_Posted', {});
        document.getElementById('psAPr').onclick = () => window.openPrintStudio?.(adjHtml(list), 'Adjust_Stock_Posted', { __forceStudio: true });
        document.getElementById('psAPdf').onclick = () => window.nvSavePdfUniversal?.(adjHtml(list), 'Adjust_Stock_Posted', {});
        document.getElementById('psAEx').onclick = () => exportCsvTable('Adjust_Stock_Posted', ['SN', 'DateAD', 'DateBS', 'Company', 'Product', 'Qty', 'Remarks'], list.map((x, i) => [i + 1, x.ad, x.bs, x.company, x.product, formatDualQty(x.q1, x.u1, x.q2, x.u2), x.remarks]));
        document.getElementById('psASh').onclick = () => window.nvShareUniversal?.(adjHtml(list), 'Adjust_Stock_Posted', {});
        body.querySelectorAll('.psa-fwd').forEach(btn => { btn.onclick = () => askV34Pwd('Forward to Current Stock', null, () => { const arr = psAdjustList(), idx = arr.findIndex(x => x.id === btn.dataset.id); if (idx < 0) return; const rec = arr[idx]; applySmartStockDelta(rec.product, rec.company, rec.u1, rec.q1, rec.u2, rec.q2, +1, rec.packSize); arr.splice(idx, 1); doSave(); renderPS(); alert('\u2705 Stock wapas Current Stock me add ho gaya!'); }); });
        body.querySelectorAll('.psa-del').forEach(btn => { btn.onclick = () => askV34Pwd('Delete Adjust Entry', null, () => { if (!confirm('Delete karein?')) return; getS().physicalStockAdjusts = psAdjustList().filter(x => x.id !== btn.dataset.id); doSave(); renderPS(); }); });
        body.querySelectorAll('.psa-ed').forEach(btn => { btn.onclick = () => askV34Pwd('Edit Adjust Entry', null, () => { const rec = psAdjustList().find(x => x.id === btn.dataset.id); if (!rec) return; const bx = document.createElement('div'); bx.className = 'apo-admin-box'; bx.style.zIndex = '297500'; bx.innerHTML = '<div class="apo-card" style="width:min(420px,95vw)"><div class="section-head"><h3 style="margin:0">\u270F\uFE0F Edit Adjust Stock</h3><button type="button" class="btn secondary small" id="peX">\u2715</button></div><div class="field"><label>Product</label><input value="' + esc(rec.product) + '" readonly></div><div class="grid"><div class="field"><label>' + esc(rec.u1) + '</label><input id="peQ1" type="number" step="any" value="' + Number(rec.q1 || 0) + '"></div><div class="field"><label>' + esc(rec.u2) + '</label><input id="peQ2" type="number" step="any" value="' + Number(rec.q2 || 0) + '"></div></div><div class="field"><label>Remarks</label><input id="peRem" value="' + esc(rec.remarks || '') + '"></div><div class="form-actions"><button type="button" class="btn secondary" id="peC">Cancel</button><button type="button" class="btn green" id="peS">Save</button></div></div>'; document.body.appendChild(bx); document.getElementById('peX').onclick = () => bx.remove(); document.getElementById('peC').onclick = () => bx.remove(); document.getElementById('peS').onclick = () => { const nq1 = Number(document.getElementById('peQ1').value || 0), nq2 = Number(document.getElementById('peQ2').value || 0); applySmartStockDelta(rec.product, rec.company, rec.u1, rec.q1, rec.u2, rec.q2, +1, rec.packSize); applySmartStockDelta(rec.product, rec.company, rec.u1, nq1, rec.u2, nq2, -1, rec.packSize); rec.q1 = nq1; rec.q2 = nq2; rec.remarks = document.getElementById('peRem').value.trim(); doSave(); bx.remove(); renderPS(); }; }); });
      }
      document.getElementById('psTabEntry').onclick = () => { psTab = 'entry'; renderPS(); };
      document.getElementById('psTabCurr').onclick = () => { psTab = 'current'; renderPS(); };
      document.getElementById('psTabAdj').onclick = () => { psTab = 'adjust'; renderPS(); };
      document.getElementById('psTabAdjPost').onclick = () => { psTab = 'adjPosted'; renderPS(); };
    }
    renderPS();
  }

  /* Hook Loose Pouch All Product */
  const origOpenLP34 = window.openLoosePouchModule;
  if (typeof origOpenLP34 === 'function' && !origOpenLP34._nv34) {
    window.openLoosePouchModule = function () {
      const r = origOpenLP34.apply(this, arguments);
      const wireLP = () => {
        const mod = document.getElementById('nvLoosePouchModal'); if (!mod) return;
        const ordInp = document.getElementById('lpOrderNo'); if (ordInp && ordInp.closest('.field')) ordInp.closest('.field').style.display = 'none';
        const prodInp = document.getElementById('lpProdSearch'), coInp = document.getElementById('lpCo');
        if (prodInp && coInp && !prodInp.dataset.nv34Co) {
          prodInp.dataset.nv34Co = '1';
          const syncCo = () => { const p = psProducts().find(x => String(x.name || '').toLowerCase() === String(prodInp.value || '').trim().toLowerCase()); if (p && p.company) coInp.value = p.company; };
          prodInp.addEventListener('change', syncCo); prodInp.addEventListener('blur', () => setTimeout(syncCo, 80));
        }
        const saveBtn = document.getElementById('lpSaveBtn');
        if (saveBtn && !saveBtn.dataset.nv34Ded) {
          saveBtn.dataset.nv34Ded = '1';
          saveBtn.addEventListener('click', () => {
            const s = getS(), beforeLen = Array.isArray(s.loosePouchEntries) ? s.loosePouchEntries.length : 0;
            setTimeout(() => {
              const arr = Array.isArray(s.loosePouchEntries) ? s.loosePouchEntries : [];
              if (arr.length > beforeLen) {
                arr.slice(beforeLen).forEach(rec => {
                  const lines = Array.isArray(rec.lines) ? rec.lines : [{ product: rec.product || rec.productName, company: rec.company, unit: rec.unit || 'POUCH', qty: rec.qty }];
                  lines.forEach(ln => {
                    if (!ln.product) return;
                    const u = String(ln.unit || 'POUCH').toUpperCase(), isBase = (u === 'CTN' || u === 'CARTON' || u === 'BAG');
                    applySmartStockDelta(ln.product, ln.company || rec.company || '', isBase ? u : 'CTN', isBase ? Number(ln.qty || 0) : 0, isBase ? 'POUCH' : u, isBase ? 0 : Number(ln.qty || 0), -1, 0);
                  });
                });
                doSave();
              }
            }, 90);
          }, true);
        }
      };
      setTimeout(wireLP, 40); setTimeout(wireLP, 200);
      return r;
    };
    window.openLoosePouchModule._nv34 = true;
  }

  function enhanceLooseDamageModal() {
    const mod = document.getElementById('looseDamageModal'), body = document.getElementById('looseDamageBody');
    if (!mod || !body) return;

    /* 1. Home Grid: Physical Current Stock for Store Keeper */
    const homeGrid = body.querySelector('.ld-home-grid');
    if (homeGrid && !document.getElementById('ldGoPhysStockBtn')) {
      const b = document.createElement('button');
      b.id = 'ldGoPhysStockBtn'; b.type = 'button'; b.className = 'btn green ld-home-btn';
      b.style.cssText = 'background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff';
      b.textContent = '\uD83D\uDCE6 Physical Current Stock for Store Keeper';
      b.onclick = openPhysicalCurrentStockModal;
      homeGrid.appendChild(b);
    }

    /* 2. Also add Physical Current Stock button in top tab-bar of New Entry / Posted Cash / Posted Credit */
    const topTabBar = body.querySelector('.apo-tab-bar');
    if (topTabBar && !document.getElementById('ldSubPhysStockBtn')) {
      const pb = document.createElement('button');
      pb.id = 'ldSubPhysStockBtn'; pb.type = 'button'; pb.className = 'btn secondary small';
      pb.style.cssText = 'background:#0284c7;color:#fff';
      pb.textContent = '\uD83D\uDCE6 Physical Current Stock';
      pb.onclick = openPhysicalCurrentStockModal;
      topTabBar.appendChild(pb);
    }

    /* 3. Add POUCH & BOTTLE to #ldUnit + shorten label to "Ref. Name *" + Name Auto-Suggest */
    const ldUnitSel = document.getElementById('ldUnit');
    if (ldUnitSel && !ldUnitSel.dataset.nv36Units) {
      ldUnitSel.dataset.nv36Units = '1';
      const curU = ldUnitSel.value;
      ['PKT', 'POUCH', 'KG', 'LTR', 'BAG', 'CARTON', 'JAR', 'BOTTLE'].forEach(u => {
        if (![...ldUnitSel.options].some(o => o.value.toUpperCase() === u)) {
          const opt = document.createElement('option'); opt.value = u; opt.textContent = u; ldUnitSel.appendChild(opt);
        }
      });
      if (curU) ldUnitSel.value = curU;
    }

    const pmSel = document.getElementById('ldPartyMode');
    if (pmSel) {
      const lbl = pmSel.closest('.field')?.querySelector('label');
      if (lbl && !lbl.dataset.nv34Ref) { lbl.dataset.nv34Ref = '1'; lbl.textContent = 'Ref. Name *'; }
    }
    const nameInp = document.getElementById('ldName');
    if (nameInp && !nameInp.dataset.nv34Sug) {
      nameInp.dataset.nv34Sug = '1';
      const fld = nameInp.closest('.field'); if (fld) fld.classList.add('ld-suggest-wrap');
      const sug = document.createElement('div'); sug.id = 'ldNameSugBox'; sug.className = 'ld-suggest hidden';
      nameInp.parentNode.appendChild(sug);
      const showNames = () => {
        const q = String(nameInp.value || '').trim().toLowerCase(), seen = new Map();
        ldList().forEach(x => { if (x.name) seen.set(String(x.name).trim().toLowerCase(), { name: x.name, address: x.address || '', ref: x.partyMode || x.store || '' }); });
        (getS().customers || []).forEach(c => { if (c.name && !seen.has(c.name.toLowerCase())) seen.set(c.name.toLowerCase(), { name: c.name, address: c.address || '', ref: 'Customer' }); });
        const hits = Array.from(seen.values()).filter(x => !q || x.name.toLowerCase().includes(q)).slice(0, 30);
        sug.innerHTML = hits.map(x => '<div class="ld-suggest-item" data-nm="' + esc(x.name) + '" data-ad="' + esc(x.address) + '" data-rf="' + esc(x.ref) + '"><b>' + esc(x.name) + '</b>' + (x.address ? ' \u2014 ' + esc(x.address) : '') + '</div>').join('') || '<div class="ld-suggest-item">Naya naam likhein</div>';
        sug.querySelectorAll('[data-nm]').forEach(el => {
          el.onmousedown = e => e.preventDefault();
          el.onclick = () => { nameInp.value = el.dataset.nm; const adI = document.getElementById('ldAddress'); if (adI && el.dataset.ad) adI.value = el.dataset.ad; if (pmSel && el.dataset.rf && [...pmSel.options].some(o => o.value === el.dataset.rf)) { pmSel.value = el.dataset.rf; pmSel.dispatchEvent(new Event('change')); } sug.classList.add('hidden'); };
        });
        sug.classList.remove('hidden');
      };
      nameInp.onclick = showNames; nameInp.oninput = showNames; nameInp.onblur = () => setTimeout(() => sug.classList.add('hidden'), 150);
    }

    /* 4. Posted Cash & Credit: REMOVE legacy apo_p2 filter box completely + toggle ONLY #nvLdFiltPanel via Filter button */
    const prevSelBtn = document.getElementById('ldPrevSel');
    if (prevSelBtn && !prevSelBtn.dataset.nv34Posted) {
      prevSelBtn.dataset.nv34Posted = '1';
      body.querySelectorAll('table.gridtable thead th').forEach(th => { if (th.textContent.trim() === 'Store') th.textContent = 'Ref. Name'; });
      body.querySelectorAll('.panel').forEach(p => {
        if (p.id !== 'nvLdFiltPanel' && !p.querySelector('table') && (p.innerHTML.includes('Apply Filter') || p.innerHTML.includes('mm/dd/yyyy') || p.innerHTML.includes('Name / Store'))) {
          p.remove();
        }
      });

      const isCredit = body.querySelector('.apo-tab-bar .btn.green')?.id === 'ldSubCr' || /Credit/i.test(body.querySelector('.btn.green')?.textContent || '');
      const wantMode = isCredit ? 'Credit' : 'Cash';
      const currentRows = () => {
        const all = ldList().filter(x => (x.paymentType || 'Cash') === wantMode);
        const nf = String(document.getElementById('nvLdNameFilt')?.value || '');
        const fAd = String(document.getElementById('nvLdFromAd')?.value || '').trim();
        const tAd = String(document.getElementById('nvLdToAd')?.value || '').trim();
        return all.filter(x => (!nf || nf === '__ALL__' || String(x.name || '') === nf) && (!fAd || (x.ad || '') >= fAd) && (!tAd || (x.ad || '') <= tAd));
      };
      const bar = prevSelBtn.closest('.apo-tab-bar') || prevSelBtn.parentNode;
      if (bar) {
        prevSelBtn.textContent = '\uD83D\uDC41\uFE0F Preview';
        const prSelBtn = document.getElementById('ldPrintSel');
        if (prSelBtn) prSelBtn.textContent = '\uD83D\uDDA8\uFE0F Print';
        const getTargetRows = () => { const chks = [...body.querySelectorAll('.ld-chk:checked')].map(c => c.value), filtered = currentRows(); return chks.length ? filtered.filter(x => chks.includes(x.id)) : filtered; };
        prevSelBtn.onclick = () => { const r = getTargetRows(); if (!r.length) return alert('Koi entry nahi mili.'); window.openFullPreview?.(buildGroupedLooseHtml(r, 'LOOSE & DAMAGE (' + wantMode.toUpperCase() + ')'), 'Loose_Damage_' + wantMode, {}); };
        if (prSelBtn) prSelBtn.onclick = () => { const r = getTargetRows(); if (!r.length) return alert('Koi entry nahi mili.'); window.openPrintStudio?.(buildGroupedLooseHtml(r, 'LOOSE & DAMAGE (' + wantMode.toUpperCase() + ')'), 'Loose_Damage_' + wantMode, { __forceStudio: true }); };

        if (!document.getElementById('nvLdPdfBtn')) {
          const pBtn = document.createElement('button'); pBtn.id = 'nvLdPdfBtn'; pBtn.type = 'button'; pBtn.className = 'btn secondary small'; pBtn.textContent = '\uD83D\uDCC4 PDF';
          pBtn.onclick = () => { const r = getTargetRows(); if (!r.length) return alert('No data'); window.nvSavePdfUniversal?.(buildGroupedLooseHtml(r, 'LOOSE & DAMAGE (' + wantMode.toUpperCase() + ')'), 'Loose_Damage_' + wantMode, {}); };
          const exBtn = document.createElement('button'); exBtn.id = 'nvLdExBtn'; exBtn.type = 'button'; exBtn.className = 'btn green small'; exBtn.textContent = '\uD83D\uDCCA Excel';
          exBtn.onclick = () => { const r = getTargetRows(); if (!r.length) return alert('No data'); exportCsvTable('Loose_Damage_' + wantMode, ['SN', 'DateAD', 'DateBS', 'RefName', 'Name', 'Address', 'Total'], r.map((x, i) => [i + 1, x.ad, x.bs, x.partyMode || x.store, x.name, x.address, x.total])); };
          const shBtn = document.createElement('button'); shBtn.id = 'nvLdShBtn'; shBtn.type = 'button'; shBtn.className = 'btn yellow small'; shBtn.textContent = '\uD83D\uDCE4 Share';
          shBtn.onclick = () => { const r = getTargetRows(); if (!r.length) return alert('No data'); window.nvShareUniversal?.(buildGroupedLooseHtml(r, 'LOOSE & DAMAGE (' + wantMode.toUpperCase() + ')'), 'Loose_Damage_' + wantMode, {}); };
          bar.appendChild(pBtn); bar.appendChild(exBtn); bar.appendChild(shBtn);
        }

        if (!document.getElementById('nvLdFiltPanel')) {
          const names = [...new Set(ldList().filter(x => (x.paymentType || 'Cash') === wantMode).map(x => x.name).filter(Boolean))];
          const fp = document.createElement('div'); fp.id = 'nvLdFiltPanel'; fp.className = 'panel hidden'; fp.style.cssText = 'box-shadow:none;margin:8px 0;padding:8px';
          fp.innerHTML =
            '<div class="grid">' +
              '<div class="field"><label>Filter by Name / All</label><select id="nvLdNameFilt"><option value="__ALL__">-- All Names (' + names.length + ') --</option>' + names.map(n => '<option value="' + esc(n) + '">' + esc(n) + '</option>').join('') + '</select></div>' +
              '<div class="field"><label>From Date AD</label><div class="date-box"><input id="nvLdFromAd" placeholder="YYYY-MM-DD"><button type="button" class="date-pick-btn" id="nvLdFAdB">\uD83D\uDCC5</button></div></div>' +
              '<div class="field"><label>From Date BS</label><div class="date-box"><input id="nvLdFromBs" placeholder="YYYY-MM-DD"><button type="button" class="date-pick-btn" id="nvLdFBsB">\uD83C\uDDF3\uD83C\uDDF5</button></div></div>' +
              '<div class="field"><label>To Date AD</label><div class="date-box"><input id="nvLdToAd" placeholder="YYYY-MM-DD"><button type="button" class="date-pick-btn" id="nvLdTAdB">\uD83D\uDCC5</button></div></div>' +
              '<div class="field"><label>To Date BS</label><div class="date-box"><input id="nvLdToBs" placeholder="YYYY-MM-DD"><button type="button" class="date-pick-btn" id="nvLdTBsB">\uD83C\uDDF3\uD83C\uDDF5</button></div></div>' +
              '<div class="field" style="display:flex;align-items:flex-end;gap:6px"><button type="button" class="btn green small" id="nvLdFiltApply">Apply</button><button type="button" class="btn secondary small" id="nvLdFiltClr">Clear</button></div>' +
            '</div>';
          bar.parentNode.insertBefore(fp, bar);
          const fAd = document.getElementById('nvLdFromAd'), fBs = document.getElementById('nvLdFromBs'), tAd = document.getElementById('nvLdToAd'), tBs = document.getElementById('nvLdToBs');
          fAd.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(fAd.value)) fBs.value = toBs(fAd.value); };
          fBs.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(fBs.value)) { const x = toAd(fBs.value); if (x) fAd.value = x; } };
          tAd.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(tAd.value)) tBs.value = toBs(tAd.value); };
          tBs.oninput = () => { if (/^\d{4}-\d{2}-\d{2}$/.test(tBs.value)) { const x = toAd(tBs.value); if (x) tAd.value = x; } };
          document.getElementById('nvLdFBsB').onclick = () => window.openNepaliDatePicker?.('nvLdFromBs', 'nvLdFromAd');
          document.getElementById('nvLdTBsB').onclick = () => window.openNepaliDatePicker?.('nvLdToBs', 'nvLdToAd');
          const applyTblFilter = () => {
            const nf = document.getElementById('nvLdNameFilt').value, fa = fAd.value.trim(), ta = tAd.value.trim();
            body.querySelectorAll('table.gridtable tbody tr').forEach(tr => {
              const dt = (tr.cells[1]?.textContent || '').trim().slice(0, 10), nm = (tr.cells[3]?.querySelector('b')?.textContent || tr.cells[3]?.textContent || '').trim();
              let show = true;
              if (nf && nf !== '__ALL__' && nm !== nf) show = false;
              if (fa && dt && dt < fa) show = false;
              if (ta && dt && dt > ta) show = false;
              tr.style.display = show ? '' : 'none';
            });
          };
          document.getElementById('nvLdFiltApply').onclick = applyTblFilter;
          document.getElementById('nvLdFiltClr').onclick = () => { document.getElementById('nvLdNameFilt').value = '__ALL__'; fAd.value = ''; fBs.value = ''; tAd.value = ''; tBs.value = ''; applyTblFilter(); };

          const rawFiltBtn = Array.from(body.querySelectorAll('button')).find(b => /filter/i.test(b.textContent || '') && !/apply/i.test(b.textContent || ''));
          if (rawFiltBtn) {
            const cleanFiltBtn = rawFiltBtn.cloneNode(true);
            rawFiltBtn.replaceWith(cleanFiltBtn);
            cleanFiltBtn.onclick = e => { e.preventDefault(); e.stopPropagation(); fp.classList.toggle('hidden'); };
          }
        }
      }
    }
  }

  const origLD34 = window.openLooseDamage;
  window.openLooseDamage = function () {
    const r = typeof origLD34 === 'function' ? origLD34.apply(this, arguments) : undefined;
    setTimeout(enhanceLooseDamageModal, 25);
    setTimeout(enhanceLooseDamageModal, 120);
    setTimeout(() => {
      const b = document.getElementById('looseDamageBody');
      if (b && !b.dataset.nv37Obs) {
        b.dataset.nv37Obs = '1';
        new MutationObserver(() => {
          clearTimeout(b._nv37T);
          b._nv37T = setTimeout(enhanceLooseDamageModal, 15);
        }).observe(b, { childList: true });
      }
    }, 30);
    return r;
  };
  function rebindLooseBtn() {
    const sb = document.getElementById('looseDamageBtn');
    if (sb) sb.onclick = () => window.openLooseDamage?.();
    document.querySelectorAll('[data-qa="looseDamageBtn"]').forEach(q => { q.onclick = () => window.openLooseDamage?.(); });
  }
  setTimeout(rebindLooseBtn, 200);
  setTimeout(rebindLooseBtn, 900);
  document.addEventListener('click', e => {
    if (e.target && e.target.closest('#looseDamageBtn, [data-qa="looseDamageBtn"], #looseDamageModal')) {
      setTimeout(enhanceLooseDamageModal, 35);
      setTimeout(enhanceLooseDamageModal, 160);
    }
  }, true);
})();

;

/* NV_V38_BIO_AND_LOGIN_ICON */
(function(){
  const isAnd = !!(window.AndroidBridge || window.Native || /Android/i.test(navigator.userAgent || ''));
  if (!isAnd) return;
  function tryInjectFp() {
    const gate = document.getElementById('apoLoginGate');
    if (!gate || document.getElementById('nvLoginBioBtn')) return;
    const bioOn = !!(window.nvBioIsEnabled && window.nvBioIsEnabled());
    const bioAvail = !!(window.nvBioIsAvailable && window.nvBioIsAvailable());
    if (!bioOn && !bioAvail) return;
    const targetBtn = gate.querySelector('#apoLoginBtn, button[type="submit"], button.btn.green');
    if (!targetBtn || !targetBtn.parentNode) return;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;gap:8px;align-items:stretch;width:100%;margin-top:8px';
    targetBtn.parentNode.insertBefore(wrap, targetBtn);
    targetBtn.style.flex = '1';
    wrap.appendChild(targetBtn);
    const fp = document.createElement('button');
    fp.id = 'nvLoginBioBtn'; fp.type = 'button'; fp.className = 'btn secondary'; fp.title = 'Login with Biometric';
    fp.style.cssText = 'flex:0 0 54px;min-width:54px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:#0f172a;color:#38bdf8;border:2px solid #38bdf8';
    fp.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/></svg>';
    fp.onclick = () => window.AndroidBridge?.triggerBiometricUnlock?.();
    wrap.appendChild(fp);
  }
  if (document.body) {
    new MutationObserver(() => {
      if (document.getElementById('apoLoginGate')) {
        if (window.__NV_BIO_PENDING_UNLOCK) {
          window.__NV_BIO_PENDING_UNLOCK = false;
          setTimeout(() => window.__nvOnBioUnlocked?.(true), 20);
          return;
        }
        tryInjectFp();
      }
    }).observe(document.body, { childList: true });
  }
  if (window.__NV_BIO_PENDING_UNLOCK) {
    window.__NV_BIO_PENDING_UNLOCK = false;
    setTimeout(() => window.__nvOnBioUnlocked?.(true), 60);
  }
  setTimeout(tryInjectFp, 250);
  setTimeout(tryInjectFp, 1600);
})();


;
/* NV_V39_REALTIME_SYNC_AND_PERMS */
(function () {
  if (window.__NV_V39_VER === '2.6.52') return;
  window.__NV_V39_VER = '2.6.52';

  const ua = navigator.userAgent || '';
  const isAndroid = !!(window.AndroidBridge || window.Native || /Android/i.test(ua));
  const getS = () => { try { return typeof state !== 'undefined' ? state : (window.state = window.state || {}); } catch (e) { return window.state || {}; } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  /* 1. AUTHORITATIVE MODULE PERMISSIONS (DESKTOP + ANDROID) */
  const ALIASES = {
    'Pending Item': 'Pending Bills',
    'Pending Items': 'Pending Bills',
    'Customer Debit/Credit': 'Party Credit Memo',
    'Customer Debit/Credit Note': 'Party Credit Memo',
    'Vehicle Mechanism': 'Vehicle Maintenance System',
    'Vehicle Maintenance': 'Vehicle Maintenance System',
    'Mail': 'Gmail',
    'Backup': 'Quick Backup',
    'Physical Current Stock': 'Loose & Damage'
  };
  const ALL_MOD_NAMES = [
    'Master', 'New Order', 'Log Billing', 'Posted Bill', 'Pending Bills',
    'Party Credit Memo', 'Party Confirmation', 'Stock',
    'Cheque Received with Bill No', 'Loose & Damage', 'Vehicle Option',
    'Vehicle Maintenance System', 'All Entry in One', 'Add New User',
    'Fiscal Year', 'Passwords & PIN', 'Quick Backup', 'Update',
    'Settings', 'Gemini AI', 'WhatsApp', 'Gmail', 'System Reset'
  ];
  const BTN_TO_MOD = {
    masterBtn: 'Master',
    newOrderBtn: 'New Order',
    billingTopBtn: 'Log Billing',
    dashViewBillsBtn: 'Log Billing',
    postedBillsDesktopBtn: 'Posted Bill',
    pendingBillsDesktopBtn: 'Pending Bills',
    partyCreditMemoDesktopBtn: 'Party Credit Memo',
    partyConfirmBtn: 'Party Confirmation',
    stockBtn: 'Stock',
    dashStockBtn: 'Stock',
    chequeBillBtn: 'Cheque Received with Bill No',
    looseDamageBtn: 'Loose & Damage',
    vehicleOptionBtn: 'Vehicle Option',
    vehMechBtn: 'Vehicle Maintenance System',
    allEntryInOneBtn: 'All Entry in One',
    addUserMenuBtn: 'Add New User',
    masterFiscalYearBtn: 'Fiscal Year',
    passwordsMgrBtn: 'Passwords & PIN',
    backupBtn: 'Quick Backup',
    quickBackupBtn: 'Quick Backup',
    updateBtn: 'Update',
    settingsBtn: 'Settings',
    aiCommandBtn: 'Gemini AI',
    whatsappBtn: 'WhatsApp',
    gmailBtn: 'Gmail',
    systemResetBtn: 'System Reset'
  };

  window.nvIsModAllowed = function (modName) {
    if (window._apoCurrentRole === 'master' || !Array.isArray(window._apoAllowedModules)) return true;
    const norm = ALIASES[modName] || modName;
    const allowed = window._apoAllowedModules.map(x => ALIASES[x] || x);
    return allowed.includes(norm);
  };

  function enforceAllPermissionsUi() {
    const isM = window._apoCurrentRole === 'master' || !Array.isArray(window._apoAllowedModules);
    Object.entries(BTN_TO_MOD).forEach(([btnId, modName]) => {
      const ok = isM || window.nvIsModAllowed(modName);
      document.getElementById(btnId)?.classList.toggle('apo-denied', !ok);
      document.querySelector('#quickAccessGrid [data-qa="' + btnId + '"]')?.classList.toggle('apo-denied', !ok);
      document.querySelectorAll('.nv-srv-tile[data-sid="' + btnId + '"], #nvAndDrawer button[data-id="' + btnId + '"]').forEach(el => {
        el.style.opacity = ok ? '' : '0.45';
      });
    });
  }
  window.applyPerms = enforceAllPermissionsUi;

  /* Intercept ANY button or function call cleanly by exact module name */
  document.addEventListener('click', e => {
    if (window._apoCurrentRole === 'master') return;
    const btn = e.target && e.target.closest('button');
    if (!btn) return;
    const key = btn.dataset?.qa || btn.dataset?.sid || btn.id || '';
    const modName = BTN_TO_MOD[key];
    if (modName && !window.nvIsModAllowed(modName)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      alert('\u26D4 "' + modName + '" आपके लिए Allow नहीं है — Master से संपर्क करें।');
    }
  }, true);

  [
    ['openLooseDamage', 'Loose & Damage'],
    ['openLoosePouchModule', 'Loose & Damage'],
    ['openChequeReceivedWithBill', 'Cheque Received with Bill No'],
    ['openVehicleDieselSafe', 'Vehicle Option'],
    ['openVehicleMaintenanceSystem', 'Vehicle Maintenance System'],
    ['openAllEntryInOne', 'All Entry in One'],
    ['openAddNewUser', 'Add New User'],
    ['openFiscalYearManager', 'Fiscal Year'],
    ['openPasswordsManager', 'Passwords & PIN'],
    ['exportBackup', 'Quick Backup'],
    ['restoreFullBackupFile', 'Quick Backup'],
    ['openEnglishUpdateCenter', 'Update'],
    ['openPartyConfirmation', 'Party Confirmation'],
    ['openSystemReset', 'System Reset'],
    ['openAICommand', 'Gemini AI'],
    ['openSettings', 'Settings']
  ].forEach(([fnName, modName]) => {
    const orig = window[fnName];
    if (typeof orig === 'function' && !orig._nv39Guard) {
      const wrapped = function () {
        if (!window.nvIsModAllowed(modName)) {
          alert('\u26D4 "' + modName + '" आपके लिए Allow नहीं है — Master से संपर्क करें।');
          return;
        }
        return orig.apply(this, arguments);
      };
      wrapped._nv39Guard = true;
      window[fnName] = wrapped;
    }
  });

  /* Upgrade Add New User modal so ALL modules (including Party Confirmation, Add New User, Quick Backup) appear cleanly as checkboxes */
  const origAddUser = window.openAddNewUser;
  if (typeof origAddUser === 'function' && !origAddUser._nv39Mods) {
    window.openAddNewUser = function () {
      const r = origAddUser.apply(this, arguments);
      const injectMissingMods = () => {
        const wrap = document.querySelector('.apo-user-reg-wrap');
        if (!wrap || wrap.dataset.nv39ModUpd) return;
        const firstChk = wrap.querySelector('.reg-mod');
        if (!firstChk) return;
        const grid = firstChk.closest('.grid');
        if (!grid) return;
        wrap.dataset.nv39ModUpd = '1';
        ALL_MOD_NAMES.forEach(m => {
          if (m === 'Desktop Customize') return;
          if (!grid.querySelector('.reg-mod[value="' + m + '"]')) {
            const lbl = document.createElement('label');
            lbl.innerHTML = '<input type="checkbox" class="reg-mod" value="' + esc(m) + '" checked> ' + esc(m);
            grid.appendChild(lbl);
          }
        });
      };
      setTimeout(injectMissingMods, 60);
      setTimeout(injectMissingMods, 260);
      return r;
    };
    window.openAddNewUser._nv39Mods = true;
  }

  /* 2. REAL-TIME 2.5-SECOND CLOUD SYNC (NO MANUAL UPLOAD/DOWNLOAD NEEDED, NO CLOCK SKEW BUG!) */
  function cloudCfg39() {
    const s = getS();
    s.settings = s.settings || {};
    if (!s.settings.firebaseSync) s.settings.firebaseSync = { url: '', room: 'new_vision_main', token: '', auto: false };
    return s.settings.firebaseSync;
  }
  function cloudEp39(suffix) {
    const cfg = cloudCfg39();
    const u = String(cfg.url || '').trim().replace(/\/+$/, '');
    const rm = String(cfg.room || 'new_vision_main').trim().replace(/[^A-Za-z0-9_-]/g, '_');
    if (!u) return '';
    return u + '/nv_sync/' + rm + (suffix || '') + '.json' + (cfg.token ? ('?auth=' + encodeURIComponent(cfg.token)) : '');
  }

  function applyRemoteStateSafely(remote) {
    if (!remote || typeof remote !== 'object') return;
    const cur = getS();
    const localCfg = JSON.parse(JSON.stringify(cloudCfg39()));
    const localUser = cur.currentUser;
    const localCloudPwd = cur.settings?.cloudSyncPassword;

    Object.keys(cur).forEach(k => { if (!(k in remote)) delete cur[k]; });
    Object.assign(cur, remote);
    cur.settings = cur.settings || {};
    cur.settings.firebaseSync = localCfg;
    if (localUser && window._apoSessionAuthenticated) cur.currentUser = localUser;
    if (!cur.settings.cloudSyncPassword && localCloudPwd) cur.settings.cloudSyncPassword = localCloudPwd;

    try { if (typeof state !== 'undefined') Object.assign(state, cur); } catch (e) {}
    window.state = cur;
    window._nvCloudPullingNow = true;
    try { if (typeof window._nvOrigSaveFn === 'function') window._nvOrigSaveFn(); }
    finally { setTimeout(() => { window._nvCloudPullingNow = false; }, 900); }

    try { window.renderTop?.(); window.updateDashboard?.(); enforceAllPermissionsUi(); } catch (e) {}
    /* Live-refresh open Stock / Loose & Damage / Cheque modal if open! */
    try {
      if (document.getElementById('nvPhysStockModal')) {
        document.getElementById('psTabCurr')?.click();
      }
      if (document.getElementById('looseDamageModal')?.classList.contains('open')) {
        document.getElementById('ldSubCa')?.classList.contains('green') && document.getElementById('ldSubCa')?.click();
      }
    } catch (e) {}
  }

  let syncBusy = false;
  async function fastCloudPush() {
    const cfg = cloudCfg39(), ep = cloudEp39('');
    if (!ep || !cfg.auto || !navigator.onLine || localStorage.getItem('manualOffline') === '1') return;
    if (window._nvCloudPullingNow || syncBusy) return;
    syncBusy = true;
    try {
      const s = getS();
      const rev = Date.now() + '_' + (localStorage.getItem('nv_device_uid_v34') || 'DEV');
      s._nvCloudUpdatedAt = Date.now();
      s._nvCloudRev = rev;
      localStorage.setItem('nv_last_cloud_rev', rev);
      const snap = JSON.parse(JSON.stringify(s));
      const r = await fetch(ep, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(snap) });
      if (r.ok) {
        const revEp = cloudEp39('_rev');
        if (revEp) await fetch(revEp, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rev) });
      }
    } catch (e) {}
    finally { syncBusy = false; }
  }

  async function fastCloudPoll() {
    const cfg = cloudCfg39(), revEp = cloudEp39('_rev'), ep = cloudEp39('');
    if (!ep || !cfg.auto || !navigator.onLine || localStorage.getItem('manualOffline') === '1') return;
    if (syncBusy || window._nvCloudPullingNow) return;
    try {
      const rr = await fetch(revEp + (revEp.includes('?') ? '&' : '?') + 't=' + Date.now());
      let remRev = rr.ok ? await rr.json() : null;
      const myRev = localStorage.getItem('nv_last_cloud_rev') || '';
      /* Also fallback check if _rev doesn't exist yet (first time) */
      if (remRev && remRev === myRev) return;

      const r = await fetch(ep + (ep.includes('?') ? '&' : '?') + 't=' + Date.now());
      if (!r.ok) return;
      const remote = await r.json();
      if (!remote || typeof remote !== 'object') return;

      const effectiveRev = remote._nvCloudRev || String(remote._nvCloudUpdatedAt || '');
      if (effectiveRev && effectiveRev !== myRev) {
        localStorage.setItem('nv_last_cloud_rev', effectiveRev);
        applyRemoteStateSafely(remote);
      }
    } catch (e) {}
  }

  /* Hook save() to push within 350ms whenever Auto Live Sync is ON */
  const curSave = window.save;
  if (typeof curSave === 'function' && !curSave._nv39Rt) {
    const prevSave = window._nvOrigSaveFn || curSave;
    window._nvOrigSaveFn = prevSave;
    window.save = function () {
      const r = prevSave.apply(this, arguments);
      if (cloudCfg39().auto && !window._nvCloudPullingNow) {
        clearTimeout(window._nvRtPushT);
        window._nvRtPushT = setTimeout(fastCloudPush, 350);
      }
      return r;
    };
    window.save._nv39Rt = true;
  }

  /* Poll tiny 20-byte _rev every 2.5 seconds for near-instant multi-device sync! */
  setInterval(() => {
    if (cloudCfg39().auto && window._apoSessionAuthenticated) fastCloudPoll();
  }, 2500);

  /* 3. SMART GITHUB ONLINE UPDATE (Handles BOTH version.json URL AND direct .js URL cleanly!) */
  const origUpd39 = window.openEnglishUpdateCenter;
  if (typeof origUpd39 === 'function' && !origUpd39._nv39) {
    window.openEnglishUpdateCenter = async function () {
      const r = await origUpd39.apply(this, arguments);
      setTimeout(() => {
        const chkBtn = document.getElementById('updCheckOnline');
        if (!chkBtn) return;
        chkBtn.onclick = async function () {
          const urlEl = document.getElementById('updUrl');
          const url = String(urlEl?.value || '').trim();
          const msg = document.getElementById('updOnlineMsg');
          const act = document.getElementById('updOnlineAction');
          if (!url) { if (msg) msg.textContent = 'Enter version.json or .js URL first.'; return; }
          const s = getS(); s.settings = s.settings || {}; s.settings.cloudVersionUrl = url;
          window._nvOrigSaveFn ? window._nvOrigSaveFn() : null;
          if (msg) msg.textContent = 'Checking online update...';
          if (act) act.innerHTML = '';
          try {
            const resp = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now());
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const rawTxt = await resp.text();
            const trimmed = rawTxt.replace(/^\uFEFF/, '').trim();

            const applyLiveJsCode = (code) => {
              new Function(code);
              let stack = [];
              try { stack = JSON.parse(localStorage.getItem('apo_patch_stack') || '[]'); if (!Array.isArray(stack)) stack = []; } catch (e) {}
              stack.push({ id: 'ONLINE-' + Date.now(), addedAt: new Date().toLocaleString(), code });
              localStorage.setItem('apo_patch_stack', JSON.stringify(stack));
              location.reload();
            };

            if (/^\.js(\?|$)/i.test(url.slice(-10)) || !trimmed.startsWith('{')) {
              /* User pasted a .js update file directly! Handle smoothly without JSON error! */
              new Function(trimmed);
              if (msg) msg.innerHTML = '\u2705 Live JS Update Ready!';
              const pb = document.createElement('button');
              pb.className = 'btn yellow';
              pb.textContent = '\u26A1 Install Live JS Update (PC & Android)';
              pb.onclick = () => applyLiveJsCode(trimmed);
              act?.appendChild(pb);
              return;
            }

            const info = JSON.parse(trimmed);
            const curVer = window.appVersion || s.version || '2.6.52';
            if (msg) msg.innerHTML = '\uD83C\uDD95 Latest Online Version: <b>v' + esc(info.version || curVer) + '</b> (Current: v' + esc(curVer) + ')';
            if (info.patchUrl && act) {
              const pb = document.createElement('button');
              pb.className = 'btn yellow';
              pb.textContent = '\u26A1 Install Live JS Update (PC & Android)';
              pb.onclick = async () => {
                pb.textContent = '\u23F3 Updating...';
                const jsCode = await (await fetch(info.patchUrl + '?t=' + Date.now())).text();
                applyLiveJsCode(jsCode.replace(/^\uFEFF/, '').trim());
              };
              act.appendChild(pb);
            }
            if (isAndroid && info.apkUrl && act) {
              const ab = document.createElement('button');
              ab.className = 'btn green'; ab.style.marginLeft = '6px';
              ab.textContent = '\uD83D\uDCF1 Download Android APK';
              ab.onclick = () => window.open(info.apkUrl, '_blank');
              act.appendChild(ab);
            } else if (!isAndroid && info.exeUrl && act) {
              const eb = document.createElement('button');
              eb.className = 'btn green'; eb.style.marginLeft = '6px';
              eb.textContent = '\uD83D\uDCBB Download & Install PC Setup';
              eb.onclick = () => window.apoBridge?.runUpdate?.({ url: info.exeUrl });
              act.appendChild(eb);
            }
          } catch (err) {
            if (msg) msg.textContent = '\u274C ' + err.message;
          }
        };
      }, 60);
      return r;
    };
    window.openEnglishUpdateCenter._nv39 = true;
  }

  /* 4. SHOW ALERT IF GMAIL OTP WEBHOOK URL IS EMPTY */
  document.addEventListener('click', e => {
    if (e.target && e.target.id === 'recSend') {
      const s = getS();
      if (!String(s.settings?.otpWebhookUrl || '').trim()) {
        setTimeout(() => alert('\u26A0\uFE0F Auto-OTP URL (script.google.com) save nahi hai! Master → Add New User me jakar naya URL Save karein.'), 150);
      }
    }
  }, true);

  setTimeout(enforceAllPermissionsUi, 400);
  const oUD39 = window.updateDashboard;
  if (typeof oUD39 === 'function' && !oUD39._nv39Perm) {
    window.updateDashboard = function () { const r = oUD39.apply(this, arguments); enforceAllPermissionsUi(); return r; };
    window.updateDashboard._nv39Perm = true;
  }
})();
