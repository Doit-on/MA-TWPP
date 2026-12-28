/**
 * ============================================================================
 * FMMS ENTERPRISE - THAI BUDDHIST-YEAR PASTEL BENTO DATE PICKER
 * Zero external CDN • Preserves ISO YYYY-MM-DD in native <input type="date">
 * Supports Desktop Popover + Mobile Bottom Sheet + Quick Pills + Dark Mode
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const THAI_MONTHS_FULL = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const THAI_MONTHS_SHORT = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  const THAI_DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const SVG_CAL = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>';

  let activeInput = null;
  let viewYear = new Date().getFullYear();
  let viewMonth = new Date().getMonth();

  function toIsoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseIsoDate(iso) {
    const m = String(iso || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? null : d;
  }

  function formatThaiDisplay(iso) {
    const d = parseIsoDate(iso);
    if (!d) return 'เลือกวันที่...';
    return d.getDate() + ' ' + THAI_MONTHS_SHORT[d.getMonth()] + ' ' + (d.getFullYear() + 543);
  }

  function getNativeValueDescriptor() {
    return typeof HTMLInputElement !== 'undefined'
      ? Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      : null;
  }

  function syncTriggerDisplay(input) {
    if (!input || !input._thaiDateBtn) return;
    const labelEl = input._thaiDateBtn.querySelector('.tdp-display-text');
    const val = input.value;
    if (labelEl) {
      labelEl.textContent = formatThaiDisplay(val);
      labelEl.style.opacity = val ? '1' : '0.62';
    }
  }

  function commitDate(isoStr) {
    if (!activeInput) return;
    activeInput.value = isoStr || '';
    syncTriggerDisplay(activeInput);
    try {
      activeInput.dispatchEvent(new Event('input', { bubbles: true }));
      activeInput.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (err) {
      console.warn('[ThaiDatePicker] dispatch warning:', err);
    }
    closePicker();
  }

  function ensureOverlay() {
    let overlay = document.getElementById('fmmsThaiDateOverlay');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'fmmsThaiDateOverlay';
    overlay.className = 'tdp-overlay hidden no-print';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'เลือกวันที่ปฏิทิน พ.ศ.');

    overlay.innerHTML = [
      '<div class="tdp-sheet">',
      '  <div class="tdp-header">',
      '    <button type="button" id="tdpPrevMonth" class="tdp-nav-btn" aria-label="เดือนก่อนหน้า">‹</button>',
      '    <div class="tdp-month-year">',
      '      <select id="tdpMonthSelect" aria-label="เลือกเดือน"></select>',
      '      <select id="tdpYearSelect" aria-label="เลือกปี พ.ศ."></select>',
      '    </div>',
      '    <button type="button" id="tdpNextMonth" class="tdp-nav-btn" aria-label="เดือนถัดไป">›</button>',
      '  </div>',
      '  <div class="tdp-quick-row">',
      '    <button type="button" data-tdp-quick="today" class="tdp-pill">วันนี้</button>',
      '    <button type="button" data-tdp-quick="plus7" class="tdp-pill">+7 วัน</button>',
      '    <button type="button" data-tdp-quick="plus30" class="tdp-pill">+30 วัน</button>',
      '    <button type="button" data-tdp-quick="eom" class="tdp-pill">สิ้นเดือนนี้</button>',
      '  </div>',
      '  <div class="tdp-weekdays">' + THAI_DAYS.map(function(d) { return '<div>' + d + '</div>'; }).join('') + '</div>',
      '  <div id="tdpDaysGrid" class="tdp-days-grid"></div>',
      '  <div class="tdp-footer">',
      '    <button type="button" id="tdpClearBtn" class="tdp-footer-btn">ล้างค่า</button>',
      '    <button type="button" id="tdpCloseBtn" class="tdp-footer-btn tdp-footer-primary">ปิด</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(overlay);

    // Populate Month & Year (พ.ศ.) selects
    const mSel = document.getElementById('tdpMonthSelect');
    THAI_MONTHS_FULL.forEach(function(name, idx) {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = name;
      mSel.appendChild(opt);
    });
    const ySel = document.getElementById('tdpYearSelect');
    const baseYr = new Date().getFullYear();
    for (let y = baseYr - 5; y <= baseYr + 10; y++) {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = 'พ.ศ. ' + (y + 543);
      ySel.appendChild(opt);
    }

    mSel.addEventListener('change', function() { viewMonth = Number(mSel.value); renderCalendar(); });
    ySel.addEventListener('change', function() { viewYear = Number(ySel.value); renderCalendar(); });

    document.getElementById('tdpPrevMonth').addEventListener('click', function() {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderCalendar();
    });
    document.getElementById('tdpNextMonth').addEventListener('click', function() {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderCalendar();
    });
    document.getElementById('tdpClearBtn').addEventListener('click', function() { commitDate(''); });
    document.getElementById('tdpCloseBtn').addEventListener('click', closePicker);
    overlay.addEventListener('click', function(ev) { if (ev.target === overlay) closePicker(); });

    overlay.querySelectorAll('[data-tdp-quick]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const mode = btn.getAttribute('data-tdp-quick');
        const d = new Date();
        if (mode === 'plus7') d.setDate(d.getDate() + 7);
        else if (mode === 'plus30') d.setDate(d.getDate() + 30);
        else if (mode === 'eom') d.setMonth(d.getMonth() + 1, 0);
        commitDate(toIsoDate(d));
      });
    });

    return overlay;
  }

  function renderCalendar() {
    const grid = document.getElementById('tdpDaysGrid');
    const mSel = document.getElementById('tdpMonthSelect');
    const ySel = document.getElementById('tdpYearSelect');
    if (!grid) return;

    if (mSel) mSel.value = String(viewMonth);
    if (ySel) ySel.value = String(viewYear);

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayIso = toIsoDate(new Date());
    const selectedIso = activeInput ? String(activeInput.value || '') : '';

    const cells = [];
    for (let b = 0; b < firstDay; b++) {
      cells.push('<span class="tdp-empty" aria-hidden="true"></span>');
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIsoDate(new Date(viewYear, viewMonth, day));
      const isSelected = iso === selectedIso;
      const isToday = iso === todayIso;
      const cls = 'tdp-day' + (isSelected ? ' is-selected' : '') + (isToday ? ' is-today' : '');
      cells.push('<button type="button" class="' + cls + '" data-tdp-iso="' + iso + '" aria-label="' + formatThaiDisplay(iso) + '">' + day + '</button>');
    }
    grid.innerHTML = cells.join('');

    grid.querySelectorAll('[data-tdp-iso]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        commitDate(btn.getAttribute('data-tdp-iso'));
      });
    });
  }

  function openPicker(input) {
    activeInput = input;
    const overlay = ensureOverlay();
    const parsed = parseIsoDate(input.value) || new Date();
    viewYear = parsed.getFullYear();
    viewMonth = parsed.getMonth();

    const clearBtn = document.getElementById('tdpClearBtn');
    if (clearBtn) clearBtn.style.visibility = input.required ? 'hidden' : 'visible';

    renderCalendar();
    overlay.classList.remove('hidden');
    overlay.style.display = 'flex';
  }

  function closePicker() {
    const overlay = document.getElementById('fmmsThaiDateOverlay');
    if (overlay) {
      overlay.classList.add('hidden');
      overlay.style.display = 'none';
    }
    activeInput = null;
  }

  function enhanceDateInput(input) {
    if (!input || input.dataset.tdpEnhanced === '1') return;
    input.dataset.tdpEnhanced = '1';

    const parent = input.parentElement;
    if (!parent) return;

    // Hide native input visually while keeping form validation & DOM value intact
    input.classList.add('tdp-native-hidden');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tdp-trigger-btn';
    btn.setAttribute('aria-label', 'เลือกวันที่ปฏิทินภาษาไทย');
    btn.innerHTML = '<span class="tdp-display-text"></span><span class="tdp-icon">' + SVG_CAL + '</span>';
    btn.addEventListener('click', function() { openPicker(input); });

    parent.insertBefore(btn, input.nextSibling);
    input._thaiDateBtn = btn;

    // Intercept programmatic input.value = '...' so Thai label stays synced automatically
    const desc = getNativeValueDescriptor();
    if (desc && desc.get && desc.set) {
      Object.defineProperty(input, 'value', {
        configurable: true,
        get: function() { return desc.get.call(this); },
        set: function(v) {
          desc.set.call(this, v);
          syncTriggerDisplay(this);
        }
      });
    }

    input.addEventListener('change', function() { syncTriggerDisplay(input); });
    syncTriggerDisplay(input);
  }

  function enhanceAll(rootEl) {
    const scope = rootEl || document;
    scope.querySelectorAll('input[type="date"]').forEach(enhanceDateInput);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
      enhanceAll(document);
      document.addEventListener('keydown', function(ev) {
        if (ev.key === 'Escape') closePicker();
      });
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(m) {
          m.addedNodes.forEach(function(node) {
            if (node && node.nodeType === 1) enhanceAll(node);
          });
        });
      });
      if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  globalScope.FMMS_DATEPICKER = {
    open: openPicker,
    close: closePicker,
    enhanceAll: enhanceAll,
    formatThaiDisplay: formatThaiDisplay
  };
})(typeof window !== 'undefined' ? window : globalThis);
