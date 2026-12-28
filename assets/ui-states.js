/**
 * ============================================================================
 * FMMS ENTERPRISE - 3 UI STATES (SKELETON / ACTIONABLE EMPTY / ERROR+RETRY)
 * Compliant with nipon-devhub-ui v2.2.6 (assets/ui-states.js)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  function renderTableSkeleton(tbodyId, cols, rowsCount) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    const count = rowsCount || 4;
    const colCount = cols || 5;
    const rows = [];
    for (let r = 0; r < count; r++) {
      const cells = [];
      for (let c = 0; c < colCount; c++) {
        cells.push('<td class="py-3 px-3"><div class="nd-skeleton" style="height:14px;width:' + (c === 0 ? '65%' : '85%') + ';"></div></td>');
      }
      rows.push('<tr>' + cells.join('') + '</tr>');
    }
    tbody.innerHTML = rows.join('');
  }

  function renderActionableEmpty(tbodyId, colSpan, message, ctaLabel, ctaOnClick) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    tbody.innerHTML = [
      '<tr><td colspan="' + (colSpan || 6) + '" class="py-8 px-4 text-center">',
      '  <div class="nd-empty-state inline-block max-w-md mx-auto p-5 rounded-xl border" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '    <div class="text-sm font-semibold mb-2">' + message + '</div>',
      ctaLabel ? ('    <button type="button" onclick="' + ctaOnClick + '" class="px-4 min-h-[44px] rounded-lg text-xs font-bold text-white cursor-pointer" style="background:var(--nd-primary,#264336);">' + ctaLabel + '</button>') : '',
      '  </div>',
      '</td></tr>'
    ].join('');
  }

  function renderErrorRetry(tbodyId, colSpan, message, retryOnClick) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    tbody.innerHTML = [
      '<tr><td colspan="' + (colSpan || 6) + '" class="py-8 px-4 text-center">',
      '  <div class="inline-block max-w-md mx-auto p-5 rounded-xl border" style="background:var(--nd-error-bg,#FFDAD6);color:var(--nd-error-fg,#93000A);border-color:var(--nd-error-border,#BA1A1A);">',
      '    <div class="text-sm font-bold mb-2">' + (message || 'ไม่สามารถโหลดข้อมูลได้') + '</div>',
      '    <button type="button" onclick="' + (retryOnClick || 'FMMS.manualSyncCloud()') + '" class="px-4 min-h-[44px] rounded-lg text-xs font-bold text-white cursor-pointer" style="background:#93000A;">ลองโหลดใหม่อีกครั้ง</button>',
      '  </div>',
      '</td></tr>'
    ].join('');
  }

  globalScope.FMMS_UI_STATES = {
    renderTableSkeleton: renderTableSkeleton,
    renderActionableEmpty: renderActionableEmpty,
    renderErrorRetry: renderErrorRetry
  };
})(typeof window !== 'undefined' ? window : globalThis);
