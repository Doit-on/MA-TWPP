/**
 * Google Apps Script Cloud Sync & Network Resiliency (< 220 lines)
 */
import { state, saveConfig } from '../core/config.js';
import { setText, showToast } from '../utils/dom.js';
import { formatThaiDateTime } from '../utils/formatters.js';

let syncChannel = null;
if (typeof BroadcastChannel !== 'undefined') {
  try {
    syncChannel = new BroadcastChannel('FMMS_REALTIME_SYNC_BUS');
  } catch (err) {
    console.warn('[FMMS Non-Fatal Handled]:', err);
  }
}

export function broadcastLocalChange(action, detail) {
  if (syncChannel) {
    try {
      syncChannel.postMessage({ action: action, detail: detail, timestamp: Date.now() });
    } catch (err) {
      console.warn('[FMMS Non-Fatal Handled]:', err);
    }
  }
}

export async function fetchWithTimeout(url, options = {}, timeoutMs = 25000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

export async function pingConnection(isUserTriggered = false) {
  const start = performance.now();
  if (isUserTriggered) {
    showToast('กำลังทดสอบการเชื่อมต่อ...', 'กำลังตรวจสอบการตอบสนองของ Google Apps Script', 'info');
  }

  const endpoint = state.config.gasWebAppUrl;
  if (!endpoint) {
    updateConnectionUI(false, 0, 'ยังไม่ระบุ Endpoint API');
    return false;
  }

  try {
    const url = `${endpoint}${endpoint.includes('?') ? '&' : '?'}action=ping&t=${Date.now()}`;
    const res = await fetchWithTimeout(url, { method: 'GET', mode: 'cors' }, 10000);
    const latency = Math.round(performance.now() - start);

    if (res.ok) {
      state.isOnline = true;
      state.lastPingLatency = latency;
      updateConnectionUI(true, latency, `เชื่อมต่อสมบูรณ์ (${latency} ms)`);
      if (isUserTriggered) {
        showToast('เชื่อมต่อสำเร็จ', `สัญญาณดีเยี่ยม ความเร็ว ${latency} ms`, 'success');
      }
      return true;
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (err) {
    console.warn('[FMMS Network Warning]:', err);
    state.isOnline = false;
    updateConnectionUI(false, 0, 'OFFLINE (เชื่อมต่อไม่ได้)');
    if (isUserTriggered) {
      showToast('การเชื่อมต่อล้มเหลว', 'ไม่สามารถเข้าถึง Google Apps Script โปรดตรวจสอบ URL หรืออินเทอร์เน็ต', 'error');
    }
    return false;
  }
}

export function updateConnectionUI(online, latency, text) {
  const badge = document.getElementById('connHealthBadge');
  const dot = document.getElementById('connHealthDot');
  const txt = document.getElementById('connHealthText');
  const latencyBadge = document.getElementById('connLatencyBadge');

  if (txt) txt.textContent = text;
  if (dot) {
    dot.className = `w-2 h-2 rounded-full ${online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`;
  }
  if (badge) {
    badge.className = `flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
      online ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30' : 'bg-rose-950/40 text-rose-300 border-rose-500/30'
    }`;
  }
  if (latencyBadge) {
    if (online && latency > 0) {
      latencyBadge.textContent = `${latency}ms`;
      latencyBadge.classList.remove('hidden');
    } else {
      latencyBadge.classList.add('hidden');
    }
  }
}

export async function postToGasBackend(action, payload) {
  const endpoint = state.config.gasWebAppUrl;
  if (!endpoint) {
    console.warn('postToGasBackend skipped: No gasWebAppUrl configured');
    return { ok: false, message: 'No endpoint configured' };
  }

  const actor = state.session || { userId: 'ANON', fullName: 'Anonymous', roleLevel: 0 };
  const body = {
    action: action,
    payload: payload,
    actor: actor,
    timestamp: new Date().toISOString()
  };

  try {
    const res = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    }, 30000);

    const json = await res.json();
    return json;
  } catch (err) {
    console.warn(`[GAS API Post Failed] ${action}:`, err);
    return { ok: false, error: err.message || String(err) };
  }
}
