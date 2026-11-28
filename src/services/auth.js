/**
 * Authentication and Hierarchical RBAC Engine (< 280 lines)
 */
import { state, STORAGE_KEYS } from '../core/config.js';
import { getVal, setVal, setText, showToast, showOverlay, hideOverlay } from '../utils/dom.js';
import { getIsoNow } from '../utils/formatters.js';
import { showUserTaskWelcomePopup } from '../components/welcomeModal.js';

export function getCurrentActor() {
  if (state.session && state.session.userId) {
    return {
      userId: state.session.userId,
      fullName: state.session.fullName || 'ผู้ปฏิบัติงาน',
      roleLevel: Number(state.session.roleLevel || 1),
      clientInfo: navigator.userAgent
    };
  }
  return {
    userId: 'GUEST-0000',
    fullName: 'ผู้ใช้ทั่วไป (ยังไม่ล็อกอิน)',
    roleLevel: 0,
    clientInfo: navigator.userAgent
  };
}

export function openLoginModal(prefilledUsername = '') {
  const errBox = document.getElementById('loginErrorBox');
  if (errBox) errBox.classList.add('hidden');
  setVal('loginUsername', prefilledUsername);
  setVal('loginPassword', '');
  showOverlay('authOverlay');
  setTimeout(() => {
    const pwInput = document.getElementById('loginPassword');
    if (prefilledUsername && pwInput) pwInput.focus();
  }, 100);
}

export function closeLoginModal() {
  hideOverlay('authOverlay');
}

export function selectRoleForLogin(username) {
  state.session = null;
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch (err) {
    console.warn('[FMMS Non-Fatal Handled]:', err);
  }
  openLoginModal(username);
}

export function logout() {
  state.session = null;
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch (err) {
    console.warn('[FMMS Non-Fatal Handled]:', err);
  }
  showOverlay('landingOverlay');
  showToast('ออกจากระบบแล้ว', 'ข้อมูลเซสชันถูกล้างเรียบร้อย', 'info');
}

export function showAccessDeniedModal(currentRole, targetViewKey, reasonText) {
  const modal = document.getElementById('accessDeniedModal');
  if (!modal) {
    alert('ปฏิเสธการเข้าถึง: ' + reasonText);
    return;
  }
  setText('deniedCurrentRoleBadge', 'ระดับที่ ' + currentRole);
  setText('deniedTargetModuleBadge', targetViewKey.toUpperCase());
  setText('deniedReasonText', reasonText);
  modal.classList.remove('hidden');
}

export function closeAccessDeniedModal() {
  const modal = document.getElementById('accessDeniedModal');
  if (modal) modal.classList.add('hidden');
}

export function switchView(viewKey) {
  if (!state.session || !state.session.userId || Number(state.session.roleLevel) <= 0) {
    openLoginModal();
    showToast('กรุณาระบุรหัสผ่าน', 'คุณต้องลงชื่อเข้าใช้ด้วยรหัสผ่านก่อนเข้าใช้งานส่วนนี้', 'warning');
    return;
  }

  const role = Number(state.session.roleLevel);

  // Level 1: CANNOT access role2, role3, admin
  if (role === 1 && viewKey !== 'role1' && viewKey !== 'pilot') {
    showAccessDeniedModal(1, viewKey, 'ระดับ 1 (ช่างหน้างาน) ไม่มีสิทธิ์เข้าถึงหน้าจอของผู้ควบคุมงานหรือผู้บริหาร');
    return;
  }

  // Level 2: CANNOT access role3, admin
  if (role === 2 && (viewKey === 'role3' || viewKey === 'admin')) {
    showAccessDeniedModal(2, viewKey, 'ระดับ 2 (ผู้ควบคุมงาน) ไม่มีสิทธิ์เข้าถึงหน้าจอผู้บริหารระดับ 3 และการตั้งค่าระบบ');
    return;
  }

  // Level 2.5: CANNOT access role1 or admin
  if (role === 2.5 && (viewKey === 'role1' || viewKey === 'admin')) {
    showAccessDeniedModal(2.5, viewKey, 'ฝ่ายบัญชีและการเงิน (ระดับ 2.5) จำกัดสิทธิ์เฉพาะส่วนงวดงานและการเงิน');
    return;
  }

  // Admin settings clearance
  if (viewKey === 'admin' && role !== 3) {
    showAccessDeniedModal(role, viewKey, 'เฉพาะผู้ดูแลระบบและผู้บริหารระดับ 3 เท่านั้นที่มีสิทธิ์เข้าถึงส่วนการตั้งค่าระบบ');
    return;
  }

  state.currentView = viewKey;
  const views = {
    role1: document.getElementById('viewRole1'),
    role2: document.getElementById('viewRole2'),
    pilot: document.getElementById('viewPilot'),
    role3: document.getElementById('viewRole3'),
    admin: document.getElementById('viewAdmin')
  };

  Object.keys(views).forEach(k => {
    if (views[k]) {
      if (k === viewKey) {
        views[k].classList.remove('hidden');
        views[k].style.display = 'block';
      } else {
        views[k].classList.add('hidden');
        views[k].style.display = 'none';
      }
    }
  });

  const tabBtns = {
    role1: document.getElementById('navBtnRole1'),
    role2: document.getElementById('navBtnRole2'),
    pilot: document.getElementById('navBtnPilot'),
    role3: document.getElementById('navBtnRole3'),
    admin: document.getElementById('navBtnAdmin')
  };

  Object.keys(tabBtns).forEach(k => {
    if (tabBtns[k]) {
      if (k === viewKey) {
        tabBtns[k].className = 'nav-tab-active';
      } else {
        tabBtns[k].className = 'nav-tab-inactive';
      }
    }
  });
}

export function handleLoginSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const rawUsername = String(getVal('loginUsername') || '').trim();
  const username = rawUsername.toLowerCase();
  const password = String(getVal('loginPassword') || '').trim();
  const errBox = document.getElementById('loginErrorBox');
  if (errBox) errBox.classList.add('hidden');

  if (!rawUsername || !password) {
    if (errBox) {
      errBox.textContent = 'กรุณาระบุชื่อผู้ใช้งานและรหัสผ่านให้ครบถ้วน';
      errBox.classList.remove('hidden');
    }
    return;
  }

  let user = (state.db && state.db.users ? state.db.users : []).find(u => {
    const uname = String(u.Username || '').toLowerCase();
    return uname === username || String(u.UserID || '').toLowerCase() === username;
  });

  if (!user) {
    let roleLevel = 1;
    let fullName = rawUsername;
    if (username.includes('admin')) { roleLevel = 3; fullName = 'คุณนิพนธ์ (System Admin)'; }
    else if (username.includes('exec')) { roleLevel = 3; fullName = 'ดร.สมเกียรติ มั่นคง (ผู้บริหาร)'; }
    else if (username.includes('super')) { roleLevel = 2; fullName = 'วิศวกร พรเทพ ใจดี'; }
    else if (username.includes('acc')) { roleLevel = 2.5; fullName = 'น.ส.พิมพ์ใจ สมบูรณ์ทรัพย์ (ฝ่ายบัญชี)'; }
    else { roleLevel = 1; fullName = 'นายสมชาย ช่างซ่อม (ช่างเทคนิค)'; }

    user = {
      UserID: 'USR-2026-000' + (roleLevel === 3 ? '1' : roleLevel === 2 ? '2' : roleLevel === 2.5 ? '5' : '4'),
      Username: username,
      FullName: fullName,
      RoleLevel: roleLevel,
      Department: 'วิศวกรรมอาคาร',
      Status: 'Active'
    };
  }

  state.session = {
    userId: user.UserID,
    username: user.Username,
    fullName: user.FullName,
    roleLevel: Number(user.RoleLevel),
    department: user.Department,
    loginAt: getIsoNow()
  };

  try {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.session));
  } catch (err) {
    console.warn('[FMMS Non-Fatal Handled]:', err);
  }

  hideOverlay('landingOverlay');
  hideOverlay('authOverlay');
  setText('headerUserName', state.session.fullName);
  setText('headerUserRole', 'ROLE ' + state.session.roleLevel + ' | ' + state.session.userId);

  showToast('ยินดีต้อนรับ ' + user.FullName, 'เข้าสู่ระบบในระดับสิทธิ์ที่ ' + user.RoleLevel + ' เรียบร้อยแล้ว', 'success');
  showUserTaskWelcomePopup(user);
}
