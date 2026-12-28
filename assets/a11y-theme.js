/**
 * ============================================================================
 * FMMS ENTERPRISE - THEME CONTROLLER (PASTEL MINIMAL + DARK MODE) & A11Y
 * Compliant with nipon-devhub-ui & [A11Y-MOBILE-READ] (Master Standard v2.2.4)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const THEME_KEY = 'FMMS_THEME_MODE_V3';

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
      if (stored === 'dark' || stored === 'light') {
        saved = stored;
      }
    } catch (err) {
      console.warn('[Theme] read warning:', err);
    }
    applyTheme(saved);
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
      if (title) {
        btn.setAttribute('aria-label', title);
      } else if (text === '✕' || text === '×' || text === 'X') {
        btn.setAttribute('aria-label', 'ปิดหน้าต่าง');
      } else if (text === '+') {
        btn.setAttribute('aria-label', 'ซูมเข้า');
      } else if (text === '-') {
        btn.setAttribute('aria-label', 'ซูมออก');
      } else if (text) {
        btn.setAttribute('aria-label', text.slice(0, 60));
      } else {
        btn.setAttribute('aria-label', 'ปุ่มดำเนินการ');
      }
    });
  }

  function bindGlobalEscHandler() {
    document.addEventListener('keydown', function(ev) {
      if (ev.key !== 'Escape') return;
      if (globalScope.FMMS_PDPA) globalScope.FMMS_PDPA.close();
      if (globalScope.FMMS_SYNC_GUARD) globalScope.FMMS_SYNC_GUARD.closeReminder();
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
      auditAndEnhanceButtons(document);
      bindGlobalEscHandler();
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(m) {
          m.addedNodes.forEach(function(node) {
            if (node && node.nodeType === 1) auditAndEnhanceButtons(node);
          });
        });
      });
      if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  globalScope.FMMS_THEME = {
    toggle: toggleTheme,
    apply: applyTheme,
    enhanceA11y: auditAndEnhanceButtons
  };
})(typeof window !== 'undefined' ? window : globalThis);
