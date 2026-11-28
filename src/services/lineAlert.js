/**
 * LINE Messaging API Push Alert Engine (< 60 lines)
 */
import { state } from '../core/config.js';
import { getVal, showToast } from '../utils/dom.js';

export async function testLineAlert(postToGasBackend) {
  const token = String(getVal('cfgLineToken') || state.config.lineToken || '').trim();
  const targetId = String(getVal('cfgLineTargetId') || state.config.lineTargetId || '').trim();

  if (!token || !targetId) {
    showToast('กรุณาระบุข้อมูล LINE ให้ครบ', 'โปรดระบุ LINE Channel Access Token และ LINE Target ID', 'warning');
    return;
  }

  const testBtn = document.getElementById('btnTestLineAlert');
  if (testBtn) {
    testBtn.disabled = true;
    testBtn.innerHTML = '<span>⏳</span> กำลังส่งทดสอบ...';
  }

  showToast('กำลังส่งทดสอบ LINE...', 'กำลังเชื่อมต่อไปยัง LINE Messaging API Push Gateway', 'info');

  try {
    const res = await postToGasBackend('testLineNotification', {
      token: token,
      targetId: targetId
    });

    if (res && res.ok) {
      showToast('ส่งแจ้งเตือน LINE สำเร็จ!', 'ระบบได้รับสัญญาณตอบรับจาก LINE เรียบร้อยแล้ว (200 OK)', 'success');
    } else {
      showToast('ส่งแจ้งเตือน LINE ไม่สำเร็จ', (res && res.message) || 'กรุณาตรวจสอบ Channel Access Token และ Target ID', 'error');
    }
  } catch (err) {
    showToast('เกิดข้อผิดพลาดในการเชื่อมต่อ LINE', err.message || String(err), 'error');
  } finally {
    if (testBtn) {
      testBtn.disabled = false;
      testBtn.innerHTML = '<span>🔔</span> ทดสอบส่งแจ้งเตือน LINE';
    }
  }
}
