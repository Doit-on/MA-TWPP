/**
 * ============================================================================
 * FMMS ENTERPRISE - FRONTEND SECURITY HYGIENE & IDLE AUTO-LOGOUT
 * Compliant with [SEC-API-SHIELD] & cyber-security-shield Skill (v3.1.0-ENT)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const IDLE_LIMIT_MS = 30 * 60 * 1000; // 30 minutes inactivity timeout
  const WARN_BEFORE_MS = 60 * 1000;     // Warn 60 seconds before auto-logout
  let lastActivityAt = Date.now();
  let warnedThisCycle = false;

  function sanitizeCsvCell(value) {
    const str = String(value === null || value === undefined ? '' : value).replace(/\r/g, '');
    const safe = /^[=+\-@\t]/.test(str) ? "'" + str : str;
    return safe.replace(/"/g, '""');
  }

  function clearAllClientSessions() {
    try {
      localStorage.removeItem('FMMS_ENT_SESSION_V2');
      sessionStorage.clear();
    } catch (err) {
      console.warn('[SecurityHygiene] storage cleanup warning:', err);
    }
  }

  function recordUserActivity() {
    lastActivityAt = Date.now();
    warnedThisCycle = false;
  }

  function startIdleLogoutWatcher() {
    ['mousedown', 'keydown', 'touchstart', 'scroll'].forEach(function(evt) {
      window.addEventListener(evt, recordUserActivity, { passive: true });
    });

    setInterval(function() {
      const hasSession = Boolean(localStorage.getItem('FMMS_ENT_SESSION_V2'));
      if (!hasSession) return;
      const idleMs = Date.now() - lastActivityAt;

      if (idleMs >= IDLE_LIMIT_MS) {
        clearAllClientSessions();
        if (globalScope.FMMS && typeof globalScope.FMMS.logout === 'function') {
          globalScope.FMMS.logout();
        }
        if (globalScope.FMMS && typeof globalScope.FMMS.showToast === 'function') {
          globalScope.FMMS.showToast('ออกจากระบบอัตโนมัติ', 'ไม่มีการใช้งานเกิน 30 นาที ระบบล้างเซสชันเพื่อความปลอดภัยแล้ว', 'warning');
        }
      } else if (idleMs >= IDLE_LIMIT_MS - WARN_BEFORE_MS && !warnedThisCycle) {
        warnedThisCycle = true;
        if (globalScope.FMMS && typeof globalScope.FMMS.showToast === 'function') {
          globalScope.FMMS.showToast('แจ้งเตือนหมดเวลาเซสชัน', 'ระบบจะออกจากระบบอัตโนมัติใน 1 นาที กรุณาแตะหน้าจอเพื่อใช้งานต่อ', 'warning');
        }
      }
    }, 15000);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', startIdleLogoutWatcher);
  }

  globalScope.FMMS_SECURITY = {
    sanitizeCsvCell: sanitizeCsvCell,
    clearAllClientSessions: clearAllClientSessions
  };
})(typeof window !== 'undefined' ? window : globalThis);
