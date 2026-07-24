/* =====================================================================
   EMPLOYER RECEIPT — DIME HR PAYROLL
   Vanilla JS (ES6). Modular, no globals leaked beyond IIFE scope.
===================================================================== */
(() => {
  'use strict';

  /* ===================================================================
     CONSTANTS
  =================================================================== */
  const THEME_STORAGE_KEY = 'dime-receipt-theme';

  const RECEIPT_DATA = {
    receiptNo: 'RCP-2024-001847',
    date: '24th July, 2026',
    period: 'July 2026',
    amount: 20505700.00,
    verificationHash: '0x7f3a9b2c8d1e4f6a5b8c3d9e7a2f5b8c1d4e6f9a3b7c2d5e8f1a4b7c9d2e5f8a',
    employer: {
      code: 'EMP-7829-KE',
      name: 'Safaricom PLC',
      postalAddress: 'P.O. Box 72743, Nairobi, Kenya',
      physicalAddress: 'Wing A, Ground Floor, Karen Office Park, Nairobi',
      phone: '+254 20 200 0000',
      email: 'payroll@safaricom.co.ke',
      contactPerson: 'Jane Mwangi',
    },
  };

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  /* ===================================================================
     UTILITIES
  =================================================================== */
  function showToast(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  function formatKES(value) {
    const abs = Math.abs(value);
    const formatted = abs.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `KES ${value < 0 ? '-' : ''}${formatted}`;
  }

  /* ===================================================================
     THEME (DARK MODE)
  =================================================================== */
  function initTheme() {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(stored || (prefersDark ? 'dark' : 'light'));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('btnTheme');
    if (btn) btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
    showToast(`${next === 'dark' ? 'Dark' : 'Light'} mode enabled`);
  }

  /* ===================================================================
     RENDER: RECEIPT CONTENT
  =================================================================== */
  function renderReceipt() {
    const receiptNoDisplay = document.getElementById('receiptNoDisplay');
    if (receiptNoDisplay) receiptNoDisplay.textContent = RECEIPT_DATA.receiptNo;

    const receiptNoEl = document.getElementById('receiptNo');
    if (receiptNoEl) receiptNoEl.textContent = RECEIPT_DATA.receiptNo;

    const hashEl = document.getElementById('hashValue');
    if (hashEl) hashEl.textContent = RECEIPT_DATA.verificationHash;

    const sigDateEl = document.getElementById('sigDate');
    if (sigDateEl) sigDateEl.textContent = RECEIPT_DATA.date;

    const sigTimeEl = document.getElementById('sigTime');
    if (sigTimeEl) {
      const now = new Date();
      const options = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Africa/Nairobi' };
      sigTimeEl.textContent = now.toLocaleTimeString('en-US', options) + ' EAT';
    }

    const { employer } = RECEIPT_DATA;
    const employerFields = {
      employerCode: employer.code,
      employerName: employer.name,
      postalAddress: employer.postalAddress,
      physicalAddress: employer.physicalAddress,
      employerPhone: employer.phone,
      employerEmail: employer.email,
      contactPerson: employer.contactPerson,
      period: RECEIPT_DATA.period,
    };

    Object.entries(employerFields).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  }

  /* ===================================================================
     ANIMATED COUNTER
  =================================================================== */
  function animateCounter(el, targetValue) {
    if (!el) return;
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = targetValue * eased;
      el.textContent = formatKES(current);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ===================================================================
     RIPPLE EFFECT
  =================================================================== */
  function initRippleEffect() {
    document.querySelectorAll('.ripple').forEach((btn) => {
      btn.addEventListener('click', function(e) {
        this.classList.remove('is-rippling');
        void this.offsetWidth;
        this.classList.add('is-rippling');
      });
    });
  }

  /* ===================================================================
     CLIPBOARD COPY
  =================================================================== */
  function initCopyButtons() {
    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const targetId = btn.getAttribute('data-copy-target');
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;
        try {
          await navigator.clipboard.writeText(targetEl.textContent.trim());
          showToast('Copied to clipboard');
        } catch (err) {
          showToast('Unable to copy — please copy manually');
        }
      });
    });
  }

  /* ===================================================================
     PRINT
  =================================================================== */
  function initPrint() {
    const btn = document.getElementById('btnPrint');
    if (!btn) return;
    btn.addEventListener('click', () => window.print());
  }

  /* ===================================================================
     DOWNLOAD PDF (html2pdf.js)
  =================================================================== */
  function initPdfDownload() {
    const btn = document.getElementById('btnPdf');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      if (typeof html2pdf === 'undefined') {
        showToast('PDF library failed to load');
        return;
      }

      const receiptEl = document.getElementById('receipt');
      const toolbar = document.getElementById('toolbar');
      const originalDisplay = toolbar.style.display;
      toolbar.style.display = 'none';

      showToast('Preparing PDF…');

      const options = {
        margin: [10, 10, 10, 10],
        filename: `Employer-Receipt-${RECEIPT_DATA.receiptNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      try {
        await html2pdf().set(options).from(receiptEl).save();
        showToast('PDF downloaded');
      } catch (err) {
        showToast('PDF generation failed');
      } finally {
        toolbar.style.display = originalDisplay;
      }
    });
  }

  /* ===================================================================
     DOWNLOAD PNG (html2canvas)
  =================================================================== */
  function initPngDownload() {
    const btn = document.getElementById('btnPng');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      if (typeof html2canvas === 'undefined') {
        showToast('Image library failed to load');
        return;
      }

      const receiptEl = document.getElementById('receipt');
      showToast('Preparing image…');

      try {
        const canvas = await html2canvas(receiptEl, {
          scale: 2,
          useCORS: true,
          backgroundColor: getComputedStyle(document.body).backgroundColor,
        });

        const link = document.createElement('a');
        link.download = `Employer-Receipt-${RECEIPT_DATA.receiptNo}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('PNG downloaded');
      } catch (err) {
        showToast('Image generation failed');
      }
    });
  }

  /* ===================================================================
     SHARE
  =================================================================== */
  function initShare() {
    const btn = document.getElementById('btnShare');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      const shareData = {
        title: 'Employer Receipt — Dime HR Payroll',
        text: `Employer receipt ${RECEIPT_DATA.receiptNo} from Dime HR Payroll`,
        url: window.location.href,
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch (err) {
          // user cancelled share
        }
        return;
      }

      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Link copied to clipboard');
      } catch (err) {
        showToast('Unable to share on this device');
      }
    });
  }

  /* ===================================================================
     QR CODE
  =================================================================== */
  function initQR() {
    const container = document.getElementById('qrcode');
    if (!container || typeof QRCode === 'undefined') return;
    container.innerHTML = '';
    new QRCode(container, {
      text: `https://verify.dimeapp.co.ke/rcp/${RECEIPT_DATA.receiptNo}?hash=${RECEIPT_DATA.verificationHash}`,
      width: 100,
      height: 100,
      colorDark: '#0f172a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H,
    });
  }

  /* ===================================================================
     INIT
  =================================================================== */
  function init() {
    initTheme();
    renderReceipt();
    initRippleEffect();
    initCopyButtons();
    initPrint();
    initPdfDownload();
    initPngDownload();
    initShare();
    initQR();

    setTimeout(() => {
      document.querySelectorAll('[data-count]').forEach((el) => {
        const target = parseFloat(el.getAttribute('data-count'));
        if (!isNaN(target)) animateCounter(el, target);
      });
    }, 600);

    const themeBtn = document.getElementById('btnTheme');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
