/**
 * ============================================================================
 * FMMS ENTERPRISE - THEME CONTROLLER (PASTEL BENTO + DARK MODE),
 * SHOW/HIDE PASSWORD TOGGLE & A11Y ENHANCER (assets/a11y-theme.js)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const THEME_KEY = 'FMMS_THEME_MODE_V3';

  const SVG_EYE = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
  const SVG_EYE_OFF = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>';

  function applyTheme(mode) {
    const isDark = mode === 'dark';
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    const btn = document.getElementById('fmmsThemeToggleBtn');
    if (btn) {
      btn.textContent = isDark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', isDark ? 'สลับเป็นโหมดสว่าง (Light Mode)' : 'สลับเป็นโหมดมืด (Dark Mode)');
      btn.title = isDark ? 'โหมดสว่าง (Light Mode)' : 'โหมดมืด (Dark Mode)';
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      console.warn('[Theme] persist warning:', err);
    }
    applyTheme(next);
  }

  function initTheme() {
    let saved = 'light';
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === 'dark' || stored === 'light') saved = stored;
    } catch (err) {
      console.warn('[Theme] read warning:', err);
    }
    applyTheme(saved);
  }

  /**
   * Toggle Password / Secret Input Visibility (Show / Hide)
   */
  function togglePassword(inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const willShow = input.type === 'password';
    input.type = willShow ? 'text' : 'password';
    if (btnEl) {
      btnEl.innerHTML = willShow ? SVG_EYE_OFF : SVG_EYE;
      btnEl.setAttribute('aria-pressed', String(willShow));
      btnEl.setAttribute('aria-label', willShow ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน');
      btnEl.title = willShow ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน';
    }
    input.focus();
  }

  /**
   * Auto-attach Show/Hide Eye Button to any input[type="password"] not already wrapped
   */
  function enhancePasswordInputs(rootEl) {
    const scope = rootEl || document;
    const pwInputs = scope.querySelectorAll('input[type="password"]');
    pwInputs.forEach(function(input) {
      if (!input.id || input.dataset.pwEnhanced === '1') return;
      input.dataset.pwEnhanced = '1';
      const parent = input.parentElement;
      if (!parent) return;

      let wrap = parent;
      if (!parent.classList.contains('pw-input-wrap')) {
        wrap = document.createElement('div');
        wrap.className = 'pw-input-wrap';
        parent.insertBefore(wrap, input);
        wrap.appendChild(input);
      }

      if (!wrap.querySelector('.pw-toggle-btn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pw-toggle-btn';
        btn.setAttribute('aria-label', 'แสดงรหัสผ่าน');
        btn.setAttribute('aria-pressed', 'false');
        btn.title = 'แสดงรหัสผ่าน';
        btn.innerHTML = SVG_EYE;
        btn.addEventListener('click', function() { togglePassword(input.id, btn); });
        wrap.appendChild(btn);
      }
    });
  }

  /**
   * [A11Y-MOBILE-READ] Ensure every button has an accessible aria-label
   */
  function auditAndEnhanceButtons(rootEl) {
    const scope = rootEl || document;
    const buttons = scope.querySelectorAll('button');
    buttons.forEach(function(btn) {
      if (btn.getAttribute('aria-label')) return;
      const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      const title = (btn.getAttribute('title') || '').trim();
      if (title) btn.setAttribute('aria-label', title);
      else if (text === '✕' || text === '×' || text === 'X') btn.setAttribute('aria-label', 'ปิดหน้าต่าง');
      else if (text === '+') btn.setAttribute('aria-label', 'ซูมเข้า');
      else if (text === '-') btn.setAttribute('aria-label', 'ซูมออก');
      else if (text) btn.setAttribute('aria-label', text.slice(0, 60));
      else btn.setAttribute('aria-label', 'ปุ่มดำเนินการ');
    });
  }

  function bindGlobalEscHandler() {
    document.addEventListener('keydown', function(ev) {
      if (ev.key !== 'Escape') return;
      if (globalScope.FMMS_PDPA) globalScope.FMMS_PDPA.close();
      if (globalScope.FMMS_SYNC_GUARD) globalScope.FMMS_SYNC_GUARD.closeReminder();
      if (globalScope.FMMS_MANUAL) globalScope.FMMS_MANUAL.close();
      const ids = [
        'userTaskWelcomeModal', 'onlineUsersModal', 'itemLockWarningModal',
        'accessDeniedModal', 'imagePreviewModal', 'qrScannerModal', 'memoPrintModal'
      ];
      ids.forEach(function(id) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) {
          el.classList.add('hidden');
          el.style.display = 'none';
        }
      });
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
      initTheme();
      enhancePasswordInputs(document);
      auditAndEnhanceButtons(document);
      bindGlobalEscHandler();
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(m) {
          m.addedNodes.forEach(function(node) {
            if (node && node.nodeType === 1) {
              enhancePasswordInputs(node);
              auditAndEnhanceButtons(node);
            }
          });
        });
      });
      if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  globalScope.FMMS_THEME = {
    toggle: toggleTheme,
    apply: applyTheme,
    togglePassword: togglePassword,
    enhancePasswordInputs: enhancePasswordInputs,
    enhanceA11y: auditAndEnhanceButtons
  };
})(typeof window !== 'undefined' ? window : globalThis);
