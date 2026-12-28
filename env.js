/**
 * ============================================================================
 * FMMS ENTERPRISE - CLIENT ENVIRONMENT RUNTIME LOADER (v3.1.4-ENT)
 * ============================================================================
 * Zero-Secret Policy: Never hardcode Sheet IDs, Drive Folder IDs, API keys,
 * or Passcodes in client JS. Cloud resource metadata is fetched via pingHealth.
 */
(function(globalScope) {
  'use strict';

  const host = (typeof window !== 'undefined' && window.location && window.location.hostname) || '';
  const isDevHost = host === 'localhost' || host === '127.0.0.1' || (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:');

  const runtimeEnv = {
    GAS_WEBAPP_URL: 'https://script.google.com/macros/s/AKfycbwfBDxHrVGtMuWjz1FkP0B8eL83jAp66E-JYFvB7EvQs_QjZnXnteLKUspE4dAEGpFM/exec',
    ENTITY_ID: 'ENT-TWP',
    ORG_NAME: 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)',
    SYSTEM_NAME: 'FMMS - Data MA TWPP',
    SYSTEM_VERSION: 'v3.1.4-ENT',
    RELEASE_DATE: '2026-12-29',
    IS_DEV: isDevHost
  };

  globalScope.__ENV__ = Object.freeze(runtimeEnv);
})(typeof window !== 'undefined' ? window : globalThis);
