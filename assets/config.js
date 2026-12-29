/**
 * ============================================================================
 * FMMS ENTERPRISE - SSOT CONFIG, SEMVER & PII SANITIZER (assets/config.js)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const env = globalScope.__ENV__ || {};
  const APP_VERSION = env.SYSTEM_VERSION || 'v3.2.0-ENT';
  const APP_UPDATED = env.RELEASE_DATE || '2026-12-29';
  const ENTITY_ID = env.ENTITY_ID || 'ENT-TWP';
  const IS_DEV = Boolean(env.IS_DEV);

  function parseSemver(verStr) {
    const clean = String(verStr || '').replace(/^v/i, '').split('-')[0];
    const parts = clean.split('.').map(function(n) {
      const parsed = parseInt(n, 10);
      return isNaN(parsed) ? 0 : parsed;
    });
    return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
  }

  /**
   * [SEMVER-COMPARE] Numeric SemVer comparison: returns 1 if remote > local,
   * -1 if remote < local, 0 if equal. Never use !== to avoid false refresh banners.
   */
  function compareSemver(remoteVer, localVer) {
    const r = parseSemver(remoteVer);
    const l = parseSemver(localVer || APP_VERSION);
    for (let i = 0; i < 3; i++) {
      if (r[i] > l[i]) return 1;
      if (r[i] < l[i]) return -1;
    }
    return 0;
  }

  function isRemoteNewer(remoteVer) {
    if (!remoteVer) return false;
    return compareSemver(remoteVer, APP_VERSION) > 0;
  }

  /**
   * [PDPA-DATA-GUARD] Mask phone numbers & strip secrets before caching in localStorage
   */
  function maskPhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length < 7) return phone ? '***' : '-';
    return digits.slice(0, 3) + '-xxx-' + digits.slice(-4);
  }

  function sanitizeUsersForStorage(users) {
    if (!Array.isArray(users)) return [];
    return users.map(function(u) {
      const clean = Object.assign({}, u);
      delete clean.PasswordPlain;
      delete clean.PasswordHash;
      if (clean.Phone && !String(clean.Phone).includes('xxx')) {
        clean.Phone = maskPhone(clean.Phone);
      }
      return clean;
    });
  }

  function renderDevModeBanner() {
    if (!IS_DEV || typeof document === 'undefined') return;
    if (document.getElementById('fmmsDevModeBanner')) return;
    const banner = document.createElement('div');
    banner.id = 'fmmsDevModeBanner';
    banner.className = 'no-print';
    banner.setAttribute('role', 'status');
    banner.style.cssText = 'background:#FFEEDB;color:#442B00;border-bottom:1px solid #C2C8C2;padding:4px 12px;font-size:12px;font-weight:700;text-align:center;font-family:"Source Code Pro",monospace;position:relative;z-index:90;';
    banner.textContent = '[DEV MODE] ' + ENTITY_ID + ' • ' + APP_VERSION + ' (' + APP_UPDATED + ') — Local Preview Environment';
    if (document.body) {
      document.body.insertBefore(banner, document.body.firstChild);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', renderDevModeBanner);
  }

  globalScope.FMMS_CONFIG = {
    APP_VERSION: APP_VERSION,
    APP_UPDATED: APP_UPDATED,
    VERSION_DISPLAY: APP_VERSION + ' (' + APP_UPDATED + ')',
    ENTITY_ID: ENTITY_ID,
    IS_DEV: IS_DEV,
    GAS_WEBAPP_URL: env.GAS_WEBAPP_URL || '',
    ORG_NAME: env.ORG_NAME || 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)',
    parseSemver: parseSemver,
    compareSemver: compareSemver,
    isRemoteNewer: isRemoteNewer,
    maskPhone: maskPhone,
    sanitizeUsersForStorage: sanitizeUsersForStorage
  };
})(typeof window !== 'undefined' ? window : globalThis);
