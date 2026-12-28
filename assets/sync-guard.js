/**
 * ============================================================================
 * FMMS ENTERPRISE - SYNC REMINDER, OFFLINE QUEUE & VERSION SOFT REFRESH
 * Compliant with [SYNC-REMINDER-POPUP], [OFFLINE-QUEUE-SYNC], [SEMVER-COMPARE],
 * and [GAS-ACCESS-ANYONE] (Master Standard v2.2.4)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const QUEUE_KEY = 'FMMS_OFFLINE_QUEUE_V3';
  const LAST_SYNC_KEY = 'FMMS_LAST_SYNC_ISO_V3';
  const OVERDUE_MS = 5 * 60 * 1000; // 5 minutes

  let isSyncing = false;
  let isDirty = false;
  let lastFailMessage = '';
  let lastOverduePopupAt = 0;

  function loadQueue() {
    try {
      const raw = localStorage.getItem(QUEUE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn('[SyncGuard] queue read error:', err);
      return [];
    }
  }

  function saveQueue(items) {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(items || []));
    } catch (err) {
      console.warn('[SyncGuard] queue write error:', err);
    }
    updateSyncPill();
  }

  function getPendingCount() {
    return loadQueue().length;
  }

  function enqueueMutation(action, payloadObj, errorMsg) {
    const queue = loadQueue();
    const requestId = (payloadObj && payloadObj.requestId) || ('REQ-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7));
    const exists = queue.some(function(item) { return item.requestId === requestId; });
    if (!exists) {
      queue.push({
        requestId: requestId,
        action: action,
        payload: payloadObj || {},
        queuedAt: new Date().toISOString()
      });
    }
    isDirty = true;
    lastFailMessage = errorMsg || 'ข้อมูลถูกสำรองไว้ในเครื่องชั่วคราว ยังไม่เข้าสู่ระบบกลาง';
    saveQueue(queue);
    openSyncReminderModal('failed', lastFailMessage);
  }

  function markSyncedNow() {
    isDirty = false;
    lastFailMessage = '';
    try {
      localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
    } catch (err) {
      console.warn('[SyncGuard] lastSync write error:', err);
    }
    updateSyncPill();
  }

  function formatTimeShort(iso) {
    if (!iso) return '--:--';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '--:--';
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function updateSyncPill() {
    const pill = document.getElementById('fmmsSyncStatusPill');
    if (!pill) return;
    const count = getPendingCount();
    const lastIso = localStorage.getItem(LAST_SYNC_KEY);

    if (isSyncing) {
      pill.style.background = '#FFEEDB';
      pill.style.color = '#442B00';
      pill.style.borderColor = '#E0B87A';
      pill.textContent = '⏳ กำลังซิงค์ข้อมูล...';
      pill.disabled = true;
      return;
    }

    pill.disabled = false;
    if (lastFailMessage && count > 0) {
      pill.style.background = '#FFDAD6';
      pill.style.color = '#93000A';
      pill.style.borderColor = '#BA1A1A';
      pill.textContent = '🔴 ซิงค์ไม่สำเร็จ (' + count + ') — คลิกเพื่อลองใหม่';
    } else if (count > 0 || isDirty) {
      pill.style.background = '#FFEEDB';
      pill.style.color = '#442B00';
      pill.style.borderColor = '#E0B87A';
      pill.textContent = '🟠 รอซิงค์ ' + Math.max(count, 1) + ' รายการ';
    } else {
      pill.style.background = '#D7F8E6';
      pill.style.color = '#193629';
      pill.style.borderColor = '#9EDAB9';
      pill.textContent = '🟢 ซิงค์ล่าสุด ' + formatTimeShort(lastIso);
    }
  }

  function ensureSyncModal() {
    if (document.getElementById('fmmsSyncReminderModal')) return;
    const modal = document.createElement('div');
    modal.id = 'fmmsSyncReminderModal';
    modal.className = 'hidden fixed inset-0 z-[115] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'fmmsSyncModalTitle');

    modal.innerHTML = [
      '<div class="rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border" style="background:var(--nd-card,#FFFFFF);color:var(--nd-text,#193629);border-color:var(--nd-outline,#C2C8C2);">',
      '  <div class="px-5 py-4 flex items-center justify-between border-b" style="background:var(--nd-butter,#FFEEDB);color:#442B00;border-color:var(--nd-outline,#C2C8C2);">',
      '    <h2 id="fmmsSyncModalTitle" class="text-base font-bold">🔄 แจ้งเตือนการซิงค์ข้อมูลเข้าสู่ระบบกลาง</h2>',
      '    <button type="button" id="fmmsSyncModalCloseX" aria-label="ปิดหน้าต่างแจ้งเตือนการซิงค์" class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center cursor-pointer">✕</button>',
      '  </div>',
      '  <div class="p-5 space-y-3 text-sm">',
      '    <p id="fmmsSyncModalBody" class="leading-relaxed">มีข้อมูลค้างรอส่งเข้าสู่ฐานข้อมูลกลาง ข้อมูลถูกสำรองไว้ในเครื่องชั่วคราวแล้ว</p>',
      '    <div class="p-3 rounded-xl text-xs font-mono-code border" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '      <div>รายการรอซิงค์: <strong id="fmmsSyncPendingNum">0</strong> รายการ</div>',
      '      <div>ซิงค์ล่าสุดเมื่อ: <strong id="fmmsSyncLastTime">--:--</strong></div>',
      '    </div>',
      '  </div>',
      '  <div class="px-5 py-3 border-t flex flex-wrap items-center justify-end gap-2" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '    <button type="button" id="fmmsSyncLaterBtn" class="px-4 min-h-[44px] rounded-lg text-xs font-semibold border cursor-pointer" style="background:var(--nd-card,#FFFFFF);color:var(--nd-text,#193629);border-color:var(--nd-outline,#C2C8C2);">ซิงค์ภายหลัง</button>',
      '    <button type="button" id="fmmsSyncNowBtn" class="px-4 min-h-[44px] rounded-lg text-xs font-bold text-white cursor-pointer" style="background:var(--nd-primary,#264336);">ซิงค์ข้อมูลเข้าสู่ระบบตอนนี้</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(modal);
    document.getElementById('fmmsSyncModalCloseX').addEventListener('click', closeSyncReminderModal);
    document.getElementById('fmmsSyncLaterBtn').addEventListener('click', closeSyncReminderModal);
    document.getElementById('fmmsSyncNowBtn').addEventListener('click', function() { flushOfflineQueue(true); });
  }

  function openSyncReminderModal(reason, customMessage, onSyncedCallback) {
    const count = getPendingCount();
    // Anti-Nagging Rule: Zero Popups When Synced
    if (count === 0 && !isDirty) return;
    ensureSyncModal();

    const modal = document.getElementById('fmmsSyncReminderModal');
    const bodyEl = document.getElementById('fmmsSyncModalBody');
    const numEl = document.getElementById('fmmsSyncPendingNum');
    const timeEl = document.getElementById('fmmsSyncLastTime');
    const ctaBtn = document.getElementById('fmmsSyncNowBtn');

    if (numEl) numEl.textContent = String(Math.max(count, 1));
    if (timeEl) timeEl.textContent = formatTimeShort(localStorage.getItem(LAST_SYNC_KEY));
    if (bodyEl) {
      bodyEl.textContent = customMessage || (reason === 'logout'
        ? 'คุณมีข้อมูลที่ยังไม่ได้ซิงค์ขึ้น Google Sheets แนะนำให้บันทึกและซิงค์ก่อนออกจากระบบ'
        : 'ข้อมูลถูกสำรองไว้ในเครื่องชั่วคราว ยังไม่เข้าสู่ระบบกลาง กรุณากดซิงค์ข้อมูลตอนนี้');
    }
    if (ctaBtn) {
      ctaBtn.textContent = reason === 'logout' ? 'บันทึกและซิงค์ก่อนออก' : (reason === 'failed' ? 'ลองซิงค์ใหม่' : 'ซิงค์ข้อมูลเข้าสู่ระบบตอนนี้');
      ctaBtn.onclick = async function() {
        const ok = await flushOfflineQueue(true);
        if (ok && typeof onSyncedCallback === 'function') onSyncedCallback();
      };
    }

    if (modal) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    }
  }

  function closeSyncReminderModal() {
    const modal = document.getElementById('fmmsSyncReminderModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }
  }

  async function flushOfflineQueue(userTriggered) {
    if (isSyncing) return false;
    const queue = loadQueue();
    if (queue.length === 0) {
      if (userTriggered && globalScope.FMMS && typeof globalScope.FMMS.manualSyncCloud === 'function') {
        await globalScope.FMMS.manualSyncCloud();
      }
      markSyncedNow();
      closeSyncReminderModal();
      return true;
    }

    isSyncing = true;
    updateSyncPill();
    const remaining = [];

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      try {
        if (globalScope.FMMS && typeof globalScope.FMMS.postToGasBackend === 'function') {
          const res = await globalScope.FMMS.postToGasBackend(item.action, Object.assign({ requestId: item.requestId, _fromQueue: true }, item.payload));
          if (!res || res.ok === false) {
            remaining.push(item);
            lastFailMessage = (res && (res.message || res.error)) || 'ไม่สามารถซิงค์กับเซิร์ฟเวอร์ได้';
          }
        } else {
          remaining.push(item);
        }
      } catch (err) {
        remaining.push(item);
        lastFailMessage = err.message || 'Network Timeout';
      }
    }

    isSyncing = false;
    saveQueue(remaining);

    if (remaining.length === 0) {
      markSyncedNow();
      closeSyncReminderModal();
      if (globalScope.FMMS && typeof globalScope.FMMS.showToast === 'function') {
        globalScope.FMMS.showToast('ซิงค์ข้อมูลสำเร็จ', 'ส่งข้อมูลค้างทั้งหมดเข้าสู่ระบบกลางเรียบร้อยแล้ว', 'success');
      }
      return true;
    }
    if (userTriggered) {
      openSyncReminderModal('failed', 'ยังมีรายการค้างซิงค์ ' + remaining.length + ' รายการ (' + lastFailMessage + ')');
    }
    return false;
  }

  /**
   * [GAS-ACCESS-ANYONE] Detect Google Sign-In HTML redirect as ERR_GAS_ACCESS_DENIED
   */
  async function parseGasResponseSafe(res) {
    const contentType = (res && res.headers && res.headers.get('content-type')) || '';
    const text = await res.text();
    if (text.indexOf('accounts.google.com') !== -1 || (!contentType.includes('json') && text.trim().startsWith('<'))) {
      return {
        ok: false,
        code: 'ERR_GAS_ACCESS_DENIED',
        error: 'ERR_GAS_ACCESS_DENIED',
        message: 'ERR_GAS_ACCESS_DENIED: Google Apps Script ยังไม่ได้ตั้งค่า Who has access: Anyone'
      };
    }
    try {
      const json = JSON.parse(text);
      if (json && json.meta && json.meta.appVersion) {
        checkRemoteVersion(json.meta.appVersion);
      } else if (json && json.version) {
        checkRemoteVersion(json.version);
      }
      return json;
    } catch (err) {
      return { ok: false, code: 'ERR_INVALID_JSON', message: 'ข้อมูลตอบกลับจากเซิร์ฟเวอร์ไม่ใช่ JSON: ' + err.message };
    }
  }

  /**
   * [SEMVER-COMPARE] Show Soft Refresh Banner only when remote > local numerically
   */
  function checkRemoteVersion(remoteVer) {
    if (!globalScope.FMMS_CONFIG || !globalScope.FMMS_CONFIG.isRemoteNewer(remoteVer)) return;
    if (document.getElementById('fmmsVersionRefreshBanner')) return;
    const bar = document.createElement('div');
    bar.id = 'fmmsVersionRefreshBanner';
    bar.className = 'no-print fixed bottom-4 right-4 z-[130] max-w-sm rounded-xl shadow-2xl border p-3.5 text-xs flex items-center justify-between gap-3';
    bar.style.cssText = 'background:#264336;color:#FFFFFF;border-color:#A8E0C0;';
    bar.innerHTML = [
      '<div><strong>พบเวอร์ชันใหม่ (' + remoteVer + ')</strong><div class="opacity-85">พร้อมอัปเดตและรีเฟรชหน้าจอ</div></div>',
      '<button type="button" id="fmmsRefreshNowBtn" class="px-3 min-h-[44px] rounded-lg font-bold whitespace-nowrap cursor-pointer" style="background:#D7F8E6;color:#193629;">อัปเดตและรีเฟรชทันที</button>'
    ].join('');
    document.body.appendChild(bar);
    document.getElementById('fmmsRefreshNowBtn').addEventListener('click', function() {
      window.location.reload();
    });
  }

  function initSyncGuard() {
    ensureSyncModal();
    updateSyncPill();

    // Trigger 1: Startup with unsynced items
    if (getPendingCount() > 0) {
      setTimeout(function() { openSyncReminderModal('startup'); }, 1500);
    }

    // Trigger 1b: Reconnect online
    window.addEventListener('online', function() {
      if (getPendingCount() > 0) {
        openSyncReminderModal('online', 'กลับมาเชื่อมต่ออินเทอร์เน็ตแล้ว พบรายการรอซิงค์ค้างอยู่');
      }
    });

    // Trigger 3: Abrupt close / beforeunload guard
    window.addEventListener('beforeunload', function(e) {
      if (getPendingCount() > 0 || isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    // Trigger 4: Overdue unsynced threshold check (every 60s)
    setInterval(function() {
      const queue = loadQueue();
      if (queue.length === 0) return;
      const oldest = new Date(queue[0].queuedAt || 0).getTime();
      const now = Date.now();
      if (now - oldest >= OVERDUE_MS && now - lastOverduePopupAt >= OVERDUE_MS) {
        lastOverduePopupAt = now;
        openSyncReminderModal('overdue', 'มีรายการที่ค้างรอซิงค์เกิน 5 นาทีแล้ว กรุณากดซิงค์ข้อมูลเข้าสู่ระบบกลาง');
      }
    }, 60000);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initSyncGuard);
  }

  globalScope.FMMS_SYNC_GUARD = {
    enqueueMutation: enqueueMutation,
    flushOfflineQueue: flushOfflineQueue,
    markSyncedNow: markSyncedNow,
    getPendingCount: getPendingCount,
    hasUnsynced: function() { return getPendingCount() > 0 || isDirty; },
    openReminder: openSyncReminderModal,
    closeReminder: closeSyncReminderModal,
    parseGasResponseSafe: parseGasResponseSafe,
    checkRemoteVersion: checkRemoteVersion,
    updateSyncPill: updateSyncPill
  };
})(typeof window !== 'undefined' ? window : globalThis);
