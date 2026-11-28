/**
 * ============================================================================
 * FMMS ENTERPRISE - CLIENT ENVIRONMENT RUNTIME LOADER (.env Bridge)
 * ============================================================================
 * This script bridges external .env settings to the browser runtime window.__ENV__
 * keeping secrets and cloud identifiers outside the core application logic.
 */
(function(window) {
  'use strict';

  const runtimeEnv = {
    GAS_WEBAPP_URL: 'https://script.google.com/macros/s/AKfycbwfBDxHrVGtMuWjz1FkP0B8eL83jAp66E-JYFvB7EvQs_QjZnXnteLKUspE4dAEGpFM/exec',
    GOOGLE_SHEET_ID: '1o3NRnjg4Rd-Yo8OdwE9A1_G56aEUi18VY_3esqyUGjQ',
    GOOGLE_DRIVE_FOLDER_ID: '1zOFWOfPT5L1XuLjaXlt-RQ5-zUlkoEpx',
    ORG_NAME: 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)',
    SYSTEM_NAME: 'FMMS - Data MA TWPP',
    SYSTEM_VERSION: 'v2.9.4-ENT'
  };

  // Safely freeze to prevent runtime tampering
  window.__ENV__ = Object.freeze(runtimeEnv);

})(typeof window !== 'undefined' ? window : globalThis);
