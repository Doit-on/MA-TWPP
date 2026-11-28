/**
 * Personal Task Welcome Popup Engine (v2.9.4-ENT) (< 160 lines)
 */
import { state } from '../core/config.js';
import { formatCurrency } from '../utils/formatters.js';

export function showUserTaskWelcomePopup(user) {
  if (!user) user = state.session;
  if (!user) return;
  const modal = document.getElementById('userTaskWelcomeModal');
  if (!modal) return;

  const roleLevel = Number(user.RoleLevel || (state.session && state.session.roleLevel) || 1);
  const userId = user.UserID || (state.session && state.session.userId) || '';
  const userName = user.FullName || (state.session && state.session.fullName) || user.Username || '';

  const greetingEl = document.getElementById('welcomeUserGreeting');
  if (greetingEl) greetingEl.textContent = 'ยินดีต้อนรับ ' + userName;

  const roleBadgeEl = document.getElementById('welcomeUserRoleBadge');
  const avatarEl = document.getElementById('welcomeUserAvatar');
  let roleTitle = 'ระดับ ' + roleLevel;
  let avatarIcon = '👤';
  let targetView = 'role1';

  if (roleLevel === 1) {
    roleTitle = 'ระดับ 1 - ช่างหน้างาน';
    avatarIcon = '🔧';
    targetView = 'role1';
  } else if (roleLevel === 2) {
    roleTitle = 'ระดับ 2 - วิศวกรผู้ควบคุม';
    avatarIcon = '📐';
    targetView = 'role2';
  } else if (roleLevel === 2.5) {
    roleTitle = 'ระดับ 2.5 - ฝ่ายบัญชีและการเงิน';
    avatarIcon = '💼';
    targetView = 'pilot';
  } else if (roleLevel === 3) {
    roleTitle = (user.Username === 'admin' || userId === 'USR-2026-0001') ? 'ระดับ 3 - ผู้ดูแลระบบ (Admin)' : 'ระดับ 3 - ผู้บริหารระดับสูง';
    avatarIcon = '👑';
    targetView = 'role3';
  }

  if (roleBadgeEl) roleBadgeEl.textContent = roleTitle;
  if (avatarEl) avatarEl.textContent = avatarIcon;

  const tasks = (state.db && state.db.tasks) || [];
  const memos = (state.db && state.db.memos) || [];
  const milestones = (state.db && state.db.milestones) || [];
  const deletedIds = state.deletedTaskIds || [];

  const activeTasks = tasks.filter(t => !deletedIds.includes(t.TaskID));
  let pendingItems = [];

  if (roleLevel === 1) {
    const techTasks = activeTasks.filter(t => {
      if (t.Status === 'Closed') return false;
      return (t.AssignedContractorID === userId) ||
        (t.AssignedContractorName && t.AssignedContractorName.includes(userName)) ||
        (user.Username === 'tech01');
    });
    const listToUse = (techTasks.length > 0) ? techTasks : activeTasks.filter(t => t.Status !== 'Closed');
    listToUse.forEach(t => {
      pendingItems.push({
        type: 'TASK',
        id: t.TaskID,
        title: t.Title || 'ใบงานซ่อมบำรุง',
        subtitle: 'สถานที่: ' + (t.Location || '-') + ' | ความเร่งด่วน: ' + (t.Priority || 'Normal'),
        status: t.Status || 'In Progress',
        actionText: 'ดูใบงาน & บันทึกผล',
        actionFn: "FMMS.closeUserTaskWelcomeModal(); FMMS.openRepairTrackingModal('" + t.TaskID + "')"
      });
    });
  } else if (roleLevel === 2) {
    const supTasks = activeTasks.filter(t => (t.Status === 'Pending Level 2 Approval' || t.Status === 'Completed'));
    supTasks.forEach(t => {
      const isCompl = (t.Status === 'Completed');
      pendingItems.push({
        type: 'TASK',
        id: t.TaskID,
        title: t.Title || 'ใบงานซ่อมบำรุง',
        subtitle: (isCompl ? 'ช่างดำเนินการเสร็จสิ้นแล้ว - รอวิศวกรตรวจรับปิดงาน' : 'งบประมาณ: ฿' + formatCurrency(t.EstCost)) + ' | ' + (t.Location || '-'),
        status: t.Status || 'รอตรวจสอบ',
        actionText: isCompl ? 'ตรวจรับปิดงาน' : 'ตรวจสอบ/แก้ไข',
        actionFn: "FMMS.closeUserTaskWelcomeModal(); FMMS.openRepairTrackingModal('" + t.TaskID + "')"
      });
    });
    milestones.filter(m => m.WorkStatus !== 'Inspected & Approved').forEach(m => {
      pendingItems.push({
        type: 'MILESTONE',
        id: m.MilestoneID,
        title: 'งวดที่ ' + m.MilestoneNo + ': ' + m.MilestoneTitle,
        subtitle: 'โครงการ: ' + m.ProjectID + ' | มูลค่า: ฿' + formatCurrency(m.Amount),
        status: m.WorkStatus || 'รอตรวจรับงวดงาน',
        actionText: 'ตรวจรับงวดงาน',
        actionFn: "FMMS.closeUserTaskWelcomeModal(); FMMS.switchView('pilot'); FMMS.openMilestoneInspectionModal('" + m.MilestoneID + "')"
      });
    });
  } else if (roleLevel === 2.5) {
    milestones.filter(m => m.WorkStatus === 'Inspected & Approved' && m.PaymentStatus !== 'Paid').forEach(m => {
      pendingItems.push({
        type: 'PAYOUT',
        id: m.MilestoneID,
        title: 'เบิกจ่ายงวดที่ ' + m.MilestoneNo + ': ' + m.MilestoneTitle,
        subtitle: 'โครงการ: ' + m.ProjectID + ' | สั่งจ่ายสุทธิ: ฿' + formatCurrency(m.NetPayable || m.Amount),
        status: 'ผ่านการตรวจรับแล้ว (รอเบิกจ่าย)',
        actionText: 'สั่งจ่ายเงินงวด',
        actionFn: "FMMS.closeUserTaskWelcomeModal(); FMMS.switchView('pilot'); FMMS.openMilestonePaymentModal('" + m.MilestoneID + "')"
      });
    });
  } else if (roleLevel === 3) {
    memos.filter(m => m.ApprovalStatus === 'Pending Approval').forEach(m => {
      pendingItems.push({
        type: 'MEMO',
        id: m.MemoID,
        title: m.Subject || ('ขออนุมัติงบ: ' + m.TaskID),
        subtitle: 'เสนอโดย: ' + (m.RequestedBy || '-') + ' | งบประมาณ: ฿' + formatCurrency(m.EstimatedBudget),
        status: 'รอผู้บริหารลงนามอนุมัติ',
        actionText: 'พิจารณาอนุมัติ',
        actionFn: "FMMS.closeUserTaskWelcomeModal(); FMMS.switchView('role3'); FMMS.openMemoPrintModal('" + m.MemoID + "')"
      });
    });
  }

  const badgeEl = document.getElementById('welcomePendingBadge');
  if (badgeEl) {
    badgeEl.textContent = pendingItems.length + ' รายการ';
    badgeEl.className = pendingItems.length > 0 ?
      'px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 font-mono-code' :
      'px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 font-mono-code';
  }

  const container = document.getElementById('welcomeTaskListContainer');
  if (container) {
    if (pendingItems.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8 px-4 bg-emerald-50/60 rounded-xl border border-emerald-200">
          <div class="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-3 shadow-sm">✨</div>
          <h4 class="text-sm font-bold text-emerald-900 mb-1">ยอดเยี่ยม! ไม่มีงานค้างในความรับผิดชอบของคุณในขณะนี้</h4>
          <p class="text-xs text-emerald-700 max-w-md mx-auto">ทุกรายการงานได้รับการประมวลผลเรียบร้อยแล้ว คุณสามารถเข้าสู่หน้าหลักเพื่อเริ่มสร้างงานใหม่หรือตรวจสอบรายงาน</p>
        </div>`;
    } else {
      container.innerHTML = pendingItems.slice(0, 10).map(item => `
        <div class="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            <div class="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-lg flex-shrink-0">
              ${item.type === 'TASK' ? '🔧' : item.type === 'MEMO' ? '📝' : item.type === 'PAYOUT' ? '💰' : '🏗️'}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-mono-code font-bold text-xs text-slate-900">${item.id}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold border bg-slate-100 text-slate-800">${item.status}</span>
              </div>
              <h5 class="text-xs font-bold text-slate-800 truncate mt-0.5">${item.title}</h5>
              <p class="text-[11px] text-slate-500 truncate">${item.subtitle}</p>
            </div>
          </div>
          <button type="button" onclick="${item.actionFn}" class="w-full sm:w-auto px-3 py-1.5 bg-slate-900 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold transition whitespace-nowrap shadow-sm flex items-center justify-center gap-1">
            <span>${item.actionText}</span>
            <span>→</span>
          </button>
        </div>`).join('');
    }
  }

  const footerActions = document.getElementById('welcomeFooterQuickActions');
  if (footerActions) {
    footerActions.innerHTML = `
      <button type="button" onclick="FMMS.closeUserTaskWelcomeModal(); FMMS.switchView('${targetView}')" class="px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow transition flex items-center gap-1.5">
        <span>ไปยังคิวงานทั้งหมด</span>
        <span>🚀</span>
      </button>`;
  }
  modal.classList.remove('hidden');
}

export function closeUserTaskWelcomeModal() {
  const modal = document.getElementById('userTaskWelcomeModal');
  if (modal) modal.classList.add('hidden');
}
