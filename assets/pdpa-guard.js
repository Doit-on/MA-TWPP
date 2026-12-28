/**
 * ============================================================================
 * FMMS ENTERPRISE - PDPA PRIVACY NOTICE & ANTI-PII GUARD (assets/pdpa-guard.js)
 * Compliant with [PDPA-UI-MINIMIZE] & [PDPA-DATA-GUARD] (Master Standard v2.2.4)
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const SAFETY_NOTICE_TEXT = '🛡️ ระบบนี้ไม่มีนโยบายขอเลขประจำตัวประชาชน รหัสผ่าน หรือเลขที่บัญชีธนาคาร โปรดหลีกเลี่ยงการกรอกข้อมูลดังกล่าว';

  function createPdpaModal() {
    if (document.getElementById('fmmsPdpaModal')) return;
    const modal = document.createElement('div');
    modal.id = 'fmmsPdpaModal';
    modal.className = 'hidden fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'fmmsPdpaModalTitle');

    modal.innerHTML = [
      '<div class="pdpa-card rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden border" style="background:var(--nd-card,#FFFFFF);color:var(--nd-text,#193629);border-color:var(--nd-outline,#C2C8C2);">',
      '  <div class="px-5 py-4 flex items-center justify-between border-b" style="background:var(--nd-primary,#264336);color:#FFFFFF;border-color:var(--nd-outline,#C2C8C2);">',
      '    <div class="flex items-center gap-2">',
      '      <span aria-hidden="true">🔒</span>',
      '      <h2 id="fmmsPdpaModalTitle" class="text-base font-bold">มาตรฐานคุ้มครองข้อมูลส่วนบุคคล (PDPA)</h2>',
      '    </div>',
      '    <button type="button" id="fmmsPdpaCloseX" aria-label="ปิดหน้าต่างนโยบายคุ้มครองข้อมูลส่วนบุคคล" class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer">✕</button>',
      '  </div>',
      '  <div class="p-5 space-y-3 text-sm leading-relaxed max-h-[70vh] overflow-y-auto">',
      '    <div class="p-3 rounded-xl border" style="background:var(--nd-sage,#D7F8E6);color:#193629;border-color:#A8E0C0;">',
      '      <strong>1. ข้อมูลที่จัดเก็บ:</strong> ระบบจัดเก็บเฉพาะข้อมูลเท่าที่จำเป็นต่อการปฏิบัติงานซ่อมบำรุงและอนุมัติเอกสาร ได้แก่ ชื่อ-นามสกุล, ตำแหน่ง/แผนก, เบอร์ติดต่อ และภาพถ่ายหน้างาน',
      '    </div>',
      '    <div class="p-3 rounded-xl border" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '      <strong>2. วัตถุประสงค์:</strong> ใช้เพื่อการบริหารงานซ่อมบำรุงอาคาร การออกเอกสารใบงาน/บันทึกข้อความ และประสานงานภายในองค์กรเท่านั้น ไม่จำหน่ายหรือเผยแพร่ต่อบุคคลภายนอก',
      '    </div>',
      '    <div class="p-3 rounded-xl border" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '      <strong>3. ความปลอดภัยในการจัดเก็บ:</strong> จัดเก็บใน Google Workspace แบบจำกัดสิทธิ์ (Restricted) เข้าถึงได้เฉพาะผู้มีหน้าที่รับผิดชอบ ไม่บันทึกข้อมูลอ่อนไหวลง Log หรือพื้นที่สาธารณะ',
      '    </div>',
      '    <div class="p-3 rounded-xl border" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '      <strong>4. สิทธิของเจ้าของข้อมูล:</strong> ผู้ใช้สามารถติดต่อผู้ดูแลระบบ (Admin/DPO) เพื่อขอตรวจสอบ แก้ไข หรือลบข้อมูลส่วนบุคคลได้ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562',
      '    </div>',
      '    <div class="p-3 rounded-xl border text-xs font-semibold" style="background:var(--nd-butter,#FFEEDB);color:#442B00;border-color:#E7C697;">',
      '      ' + SAFETY_NOTICE_TEXT,
      '    </div>',
      '  </div>',
      '  <div class="px-5 py-3 border-t flex justify-end" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '    <button type="button" id="fmmsPdpaAcceptBtn" aria-label="รับทราบและปิดหน้าต่าง PDPA" class="px-5 min-h-[44px] rounded-lg font-bold text-sm text-white cursor-pointer transition" style="background:var(--nd-primary,#264336);">รับทราบ / ปิดหน้าต่าง</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(modal);
    const close = function() { closePdpaModal(); };
    document.getElementById('fmmsPdpaCloseX').addEventListener('click', close);
    document.getElementById('fmmsPdpaAcceptBtn').addEventListener('click', close);
    modal.addEventListener('click', function(ev) {
      if (ev.target === modal) close();
    });
  }

  function openPdpaModal() {
    createPdpaModal();
    const modal = document.getElementById('fmmsPdpaModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    }
  }

  function closePdpaModal() {
    const modal = document.getElementById('fmmsPdpaModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }
  }

  function injectPdpaNotices() {
    // 1. Login form safety notice + PDPA badge
    const loginForm = document.getElementById('loginForm');
    if (loginForm && !document.getElementById('loginPdpaBlock')) {
      const box = document.createElement('div');
      box.id = 'loginPdpaBlock';
      box.className = 'mt-3 pt-3 border-t space-y-2 text-center';
      box.style.borderColor = 'var(--nd-outline, #C2C8C2)';
      box.innerHTML = [
        '<div class="text-xs px-2.5 py-2 rounded-lg" style="background:var(--nd-butter,#FFEEDB);color:#442B00;">' + SAFETY_NOTICE_TEXT + '</div>',
        '<button type="button" onclick="FMMS_PDPA.open()" aria-label="นโยบายคุ้มครองข้อมูลส่วนบุคคล PDPA" class="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition" style="background:var(--nd-sage,#D7F8E6);color:#193629;border-color:#A8E0C0;">',
        '  <span>🔒 มาตรฐานคุ้มครองข้อมูลส่วนบุคคล (PDPA)</span>',
        '</button>'
      ].join('\n');
      loginForm.appendChild(box);
    }

    // 2. Global Footer PDPA bar
    if (!document.getElementById('fmmsGlobalPdpaFooter')) {
      const footer = document.createElement('footer');
      footer.id = 'fmmsGlobalPdpaFooter';
      footer.className = 'no-print w-full border-t px-4 py-3 text-xs mt-auto';
      footer.style.cssText = 'background:var(--nd-sidebar,#FCF2EB);color:var(--nd-muted,#52635B);border-color:var(--nd-outline,#C2C8C2);padding-bottom:calc(0.75rem + env(safe-area-inset-bottom, 0px));';
      const verDisplay = (globalScope.FMMS_CONFIG && globalScope.FMMS_CONFIG.VERSION_DISPLAY) || 'v3.0.0-ENT (2026-12-24)';
      footer.innerHTML = [
        '<div class="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">',
        '  <div class="flex flex-wrap items-center gap-2">',
        '    <button type="button" onclick="FMMS_PDPA.open()" aria-label="นโยบายคุ้มครองข้อมูลส่วนบุคคล PDPA" class="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg font-semibold border cursor-pointer" style="background:var(--nd-sage,#D7F8E6);color:#193629;border-color:#A8E0C0;">🔒 มาตรฐานคุ้มครองข้อมูลส่วนบุคคล (PDPA)</button>',
        '    <span class="text-xs">' + SAFETY_NOTICE_TEXT + '</span>',
        '  </div>',
        '  <div class="font-mono-code font-semibold" id="footerVersionBadge">ENT-TWP • ' + verDisplay + '</div>',
        '</div>'
      ].join('\n');
      document.body.appendChild(footer);
    }
  }

  /**
   * Guard against accidental entry of 13-digit Thai National ID in free-text fields
   */
  function attachSensitiveInputGuard() {
    document.addEventListener('change', function(ev) {
      const el = ev.target;
      if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
      if (el.type === 'password' || el.type === 'file' || el.id === 'cfgLineToken') return;
      const val = String(el.value || '');
      const hasNationalId = /\b\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}\b/.test(val);
      if (hasNationalId) {
        if (globalScope.FMMS && typeof globalScope.FMMS.showToast === 'function') {
          globalScope.FMMS.showToast(
            'คำเตือนด้าน PDPA',
            'ระบบไม่มีนโยบายขอเลขบัตรประชาชนหรือเลขบัญชีธนาคาร กรุณาลบข้อมูลอ่อนไหวออกก่อนบันทึก',
            'warning'
          );
        }
      }
    }, true);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
      createPdpaModal();
      injectPdpaNotices();
      attachSensitiveInputGuard();
    });
  }

  globalScope.FMMS_PDPA = {
    open: openPdpaModal,
    close: closePdpaModal,
    SAFETY_NOTICE_TEXT: SAFETY_NOTICE_TEXT
  };
})(typeof window !== 'undefined' ? window : globalThis);
