/**
 * ============================================================================
 * FMMS ENTERPRISE - IN-APP USER MANUAL MODAL + A4 PRINT (assets/user-manual.js)
 * Compliant with [USER-MANUAL-REQUIRED] & user-manual-writer + humanizer Skills
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const VER = (globalScope.FMMS_CONFIG && globalScope.FMMS_CONFIG.VERSION_DISPLAY) || 'v3.2.1-ENT (2026-12-29)';

  const SECTIONS = [
    {
      id: 'overview',
      tab: '1. ภาพรวม & สิทธิ์',
      title: '1. ภาพรวมระบบและสิทธิ์ผู้ใช้งาน (Overview & Roles)',
      html: [
        '<p class="mb-3">ระบบ <strong>FMMS Enterprise (Data MA TWPP)</strong> ใช้สำหรับเปิดใบแจ้งซ่อม ตรวจสอบราคากลาง ขออนุมัติงบประมาณ ตรวจรับงวดงานโครงการ และพิมพ์เอกสารทางการขนาด A4 โดยมีข้อมูลเชื่อมตรงกับ Google Sheets และ Google Drive ของหน่วยงาน</p>',
        '<div class="overflow-x-auto"><table class="w-full text-sm border-collapse"><thead><tr>',
        '<th class="text-left py-2 px-3">ระดับสิทธิ์</th><th class="text-left py-2 px-3">ผู้ใช้งาน</th><th class="text-left py-2 px-3">สิ่งที่ทำได้ในระบบ</th>',
        '</tr></thead><tbody>',
        '<tr><td class="py-2 px-3 font-semibold">ระดับ 1</td><td class="py-2 px-3">ช่างหน้างาน</td><td class="py-2 px-3">เปิดใบแจ้งซ่อม บันทึกผลการซ่อม และแนบภาพก่อน-หลังซ่อม (สูงสุด 5 ภาพ)</td></tr>',
        '<tr><td class="py-2 px-3 font-semibold">ระดับ 2</td><td class="py-2 px-3">วิศวกรผู้ควบคุมงาน</td><td class="py-2 px-3">ตรวจสอบใบงาน คุมราคากลาง สร้างบันทึกขออนุมัติ วางแผน PM และตรวจรับงวดงาน</td></tr>',
        '<tr><td class="py-2 px-3 font-semibold">ระดับ 2.5</td><td class="py-2 px-3">ฝ่ายบัญชีและการเงิน</td><td class="py-2 px-3">ตรวจสอบงวดงานที่ผ่านตรวจรับ สั่งจ่ายเงินงวด แนบสลิป และคุมเงินประกันผลงาน 5%</td></tr>',
        '<tr><td class="py-2 px-3 font-semibold">ระดับ 3</td><td class="py-2 px-3">ผู้บริหารระดับสูง</td><td class="py-2 px-3">อนุมัติงบประมาณในคลิกเดียว ปิดงานสมบูรณ์ และดูรายงานเปรียบเทียบต้นทุน</td></tr>',
        '<tr><td class="py-2 px-3 font-semibold">ระดับ 3 (Admin)</td><td class="py-2 px-3">ผู้ดูแลระบบ</td><td class="py-2 px-3">จัดการบัญชีผู้ใช้ ตั้งค่า LINE แจ้งเตือน สำรองข้อมูล และปลดล็อกบัญชี</td></tr>',
        '</tbody></table></div>'
      ].join('')
    },
    {
      id: 'login',
      tab: '2. เข้าสู่ระบบ',
      title: '2. การเริ่มต้นใช้งานและเข้าสู่ระบบ',
      html: [
        '<ol class="list-decimal pl-5 space-y-2">',
        '  <li>เปิดเว็บแอปผ่านเบราว์เซอร์บนคอมพิวเตอร์หรือมือถือ จากนั้นกดปุ่ม <strong>[เข้าสู่ระบบตามสิทธิ์ (Sign In)]</strong> หรือเลือกปุ่มระดับสิทธิ์ด้านล่างหน้าแรก</li>',
        '  <li>กรอก <strong>ชื่อผู้ใช้งาน (Username)</strong> และ <strong>รหัสผ่าน (Password)</strong> ที่ได้รับจากผู้ดูแลระบบ แล้วกด <strong>[เข้าสู่ระบบ (Sign In)]</strong></li>',
        '  <li>เมื่อเข้าสู่ระบบสำเร็จ หน้าต่าง <strong>สรุปงานค้างรายบุคคล</strong> จะเปิดขึ้นมาทันทีเพื่อให้กดเข้าไปจัดการงานที่รออยู่ได้ในคลิกเดียว</li>',
        '  <li>ผู้ใช้งานเครื่องใหม่หรือมือถือเพียงเปิดลิงก์เว็บหลัก ระบบจะเชื่อมต่อ Cloud มาตรฐานให้อัตโนมัติพร้อมเข้าสู่ระบบทันที <em>(การตั้งค่าปลายทาง API/QR สงวนสิทธิ์เฉพาะ Admin ระดับ 3 หลังล็อกอิน)</em></li>',
        '</ol>',
        '<div class="mt-3 p-3 rounded-lg border text-xs space-y-1" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
        '  <div><strong>ความหมายของป้ายสถานะด้านบน:</strong></div>',
        '  <div>🟢 <strong>ซิงค์ล่าสุด HH:mm</strong> — ข้อมูลในเครื่องตรงกับฐานข้อมูลกลางเรียบร้อยแล้ว</div>',
        '  <div>🟠 <strong>รอซิงค์ N รายการ</strong> — มีข้อมูลค้างรอส่ง กดที่ป้ายเพื่อส่งขึ้นระบบกลางได้ทันที</div>',
        '  <div>🔴 <strong>ซิงค์ไม่สำเร็จ</strong> — ข้อมูลยังถูกเก็บสำรองไว้ในเครื่อง ไม่สูญหาย กดเพื่อลองส่งใหม่</div>',
        '</div>'
      ].join('')
    },
    {
      id: 'workflow',
      tab: '3. ขั้นตอนใช้งาน',
      title: '3. ขั้นตอนการทำงานหลักทีละขั้น (Step-by-Step)',
      html: [
        '<div class="space-y-3">',
        '  <div><strong>ก. แจ้งซ่อมและส่งงาน (ช่างหน้างาน ระดับ 1):</strong><br>1) เลือกแท็บ <strong>1: ช่างหน้างาน</strong> → กรอกหัวข้อ สถานที่ หมวดงาน และแนบภาพก่อนซ่อม<br>2) กดปุ่ม <strong>[บันทึกและส่งใบงาน]</strong> → ระบบออกรหัสใบงาน (เช่น CM-202612-0001) และแจ้งเตือน LINE อัตโนมัติ<br>3) เมื่อซ่อมเสร็จ เปิดใบงานเดิม แนบภาพหลังซ่อม และกดบันทึกส่งตรวจรับ</div>',
        '  <div><strong>ข. ตรวจงานและขออนุมัติงบ (ผค.งาน ระดับ 2):</strong><br>1) เปิดแท็บ <strong>2: ผู้ควบคุมงาน</strong> → เลือกใบงานจากตาราง ตรวจสอบราคากลางและรายละเอียด<br>2) กด <strong>[สร้างบันทึกข้อความขออนุมัติ]</strong> → เอกสารจะส่งต่อเข้าคิวผู้บริหารทันทีพร้อมเลข Version (v1.0 → v1.1)</div>',
        '  <div><strong>ค. อนุมัติงบและพิมพ์ A4 (ผู้บริหาร ระดับ 3):</strong><br>1) เปิดแท็บ <strong>3: ผู้บริหาร</strong> → ตรวจรายการรออนุมัติ กด <strong>[ดูบันทึก A4]</strong> หรือกดอนุมัติได้ทันที<br>2) ในหน้าพรีวิว A4 กด <strong>[พิมพ์เอกสาร]</strong> เพื่อสั่งพิมพ์หรือบันทึกเป็น PDF ด้วยฟอนต์ TH Sarabun New ที่จัดหน้าเรียบร้อย</div>',
        '  <div><strong>ง. ตรวจรับงวดงานและจ่ายเงินโครงการนำร่อง (ระดับ 2 และ 2.5):</strong><br>1) เปิดแท็บ <strong>โครงการนำร่อง (Pilot)</strong> → วิศวกรตรวจรับงวดงานพร้อมภาพหลักฐาน<br>2) ฝ่ายบัญชี (ระดับ 2.5) กด <strong>[สั่งจ่ายเงินงวด]</strong> แนบสลิปและเลขใบสำคัญจ่าย ระบบหักเงินประกันผลงาน 5% อัตโนมัติ</div>',
        '</div>'
      ].join('')
    },
    {
      id: 'sync',
      tab: '4. ซิงค์ & ออฟไลน์',
      title: '4. การซิงค์ข้อมูลและการทำงานเมื่ออินเทอร์เน็ตขัดข้อง',
      html: [
        '<ul class="list-disc pl-5 space-y-2">',
        '  <li>หากอินเทอร์เน็ตหลุดระหว่างบันทึกงาน ระบบจะเก็บข้อมูลค้างไว้ในเครื่องชั่วคราวโดยไม่ทำข้อมูลหาย และเปลี่ยนป้ายด้านบนเป็นสีส้ม <strong>🟠 รอซิงค์</strong></li>',
        '  <li>เมื่อเน็ตกลับมาใช้งานได้ หน้าต่างแจ้งเตือนการซิงค์จะเด้งขึ้นมาอัตโนมัติ ให้กดปุ่ม <strong>[ซิงค์ข้อมูลเข้าสู่ระบบตอนนี้]</strong></li>',
        '  <li>ก่อนปิดหน้าต่างหรือกด <strong>[ออกจากระบบ]</strong> ให้สังเกตป้ายด้านบนเป็น <strong>🟢 ซิงค์ล่าสุด</strong> เสมอ หากมีงานค้างระบบจะเตือนให้กด <strong>[บันทึกและซิงค์ก่อนออก]</strong></li>',
        '  <li>หากต้องการดึงข้อมูลล่าสุดจากเพื่อนร่วมทีม กดปุ่ม <strong>[🔄 ซิงค์ Cloud]</strong> ที่แถบด้านบนได้ทุกเมื่อ</li>',
        '</ul>'
      ].join('')
    },
    {
      id: 'faq',
      tab: '5. แก้ปัญหา & FAQ',
      title: '5. คำถามที่พบบ่อยและการแก้ปัญหาเบื้องต้น',
      html: [
        '<div class="overflow-x-auto"><table class="w-full text-sm border-collapse"><thead><tr>',
        '<th class="text-left py-2 px-3">อาการที่พบ</th><th class="text-left py-2 px-3">สาเหตุที่เป็นไปได้</th><th class="text-left py-2 px-3">วิธีแก้ไขด้วยตนเอง</th>',
        '</tr></thead><tbody>',
        '<tr><td class="py-2 px-3">ล็อกอินไม่ได้ / ขึ้นว่าถูกล็อก 5 นาที</td><td class="py-2 px-3">กรอกรหัสผ่านผิดติดต่อกัน 5 ครั้ง</td><td class="py-2 px-3">รอครบ 5 นาทีแล้วลองใหม่ หรือแจ้ง Admin ปลดล็อกบัญชี</td></tr>',
        '<tr><td class="py-2 px-3">ขึ้น ERR_GAS_ACCESS_DENIED</td><td class="py-2 px-3">สิทธิ์ Web App บน Apps Script ยังไม่เปิดเป็น Anyone</td><td class="py-2 px-3">แจ้งผู้ดูแลระบบตั้งค่า Deploy เป็น Who has access: Anyone</td></tr>',
        '<tr><td class="py-2 px-3">ขึ้น ERR_TIMEOUT หรือโหลดช้า</td><td class="py-2 px-3">อินเทอร์เน็ตช้าหรือระบบเริ่มทำงานครั้งแรกของวัน</td><td class="py-2 px-3">กดปุ่ม <strong>[ลองซิงค์ใหม่]</strong> อีกครั้ง ข้อมูลในเครื่องยังอยู่ครบ</td></tr>',
        '<tr><td class="py-2 px-3">อัปโหลดรูปไม่ได้</td><td class="py-2 px-3">ขนาดไฟล์เกิน 10 MB หรือไม่ใช่ไฟล์ภาพ/PDF</td><td class="py-2 px-3">ใช้ไฟล์ .jpg, .png, .webp หรือ .pdf ขนาดไม่เกิน 10 MB</td></tr>',
        '<tr><td class="py-2 px-3">เปิดไฟล์ CSV ใน Excel แล้วตัวอักษรเพี้ยน</td><td class="py-2 px-3">โปรแกรมเปิดไฟล์ไม่รองรับ UTF-8</td><td class="py-2 px-3">ไฟล์ที่ระบบส่งออกใส่รหัส UTF-8 BOM แล้ว ให้ดับเบิลคลิกเปิดด้วย Excel เวอร์ชันปัจจุบัน</td></tr>',
        '</tbody></table></div>'
      ].join('')
    },
    {
      id: 'pdpa',
      tab: '6. PDPA & ติดต่อ',
      title: '6. ความปลอดภัย ข้อมูลส่วนบุคคล (PDPA) และช่องทางติดต่อ',
      html: [
        '<ul class="list-disc pl-5 space-y-2">',
        '  <li>ห้ามบอกรหัสผ่านแก่ผู้อื่น และควรกด <strong>[ออกจากระบบ]</strong> ทุกครั้งเมื่อใช้เครื่องคอมพิวเตอร์ส่วนกลาง (ระบบจะออกจากระบบอัตโนมัติหากไม่ใช้งานเกิน 30 นาที)</li>',
        '  <li><strong>นโยบาย PDPA:</strong> ระบบเก็บเฉพาะข้อมูลที่จำเป็นต่อการซ่อมบำรุงและอนุมัติงานใน Google Workspace แบบจำกัดสิทธิ์ และ <strong>ไม่มีนโยบายขอเลขประจำตัวประชาชนหรือเลขที่บัญชีธนาคาร</strong></li>',
        '  <li>หากพบข้อความแจ้งเตือนรหัสข้อผิดพลาด (เช่น ERR_TIMEOUT, ERR_SYSTEM_LOCKDOWN) ให้จดรหัสและเวลาที่เกิดเหตุแล้วแจ้ง <strong>ผู้ดูแลระบบฝ่ายบริหารงานวิศวกรรมอาคาร (Admin)</strong></li>',
        '</ul>'
      ].join('')
    },
    {
      id: 'version',
      tab: '7. เวอร์ชัน',
      title: '7. เวอร์ชันและประวัติการอัปเดตสำหรับผู้ใช้งาน',
      html: [
        '<div class="p-3 rounded-lg border mb-3 font-mono-code text-xs" style="background:var(--nd-sage,#D7F8E6);color:#193629;border-color:#9EDAB9;">เวอร์ชันปัจจุบัน: <strong>' + VER + '</strong> • หน่วยงาน: ENT-TWP</div>',
        '<ul class="list-disc pl-5 space-y-1.5 text-sm">',
        '  <li><strong>v3.2.1-ENT (2026-12-29):</strong> ปรับโฉม UI สไตล์ Pastel Minimal × Bento Grid การ์ดเรียบคมคอนทราสต์สูง และเพิ่มปุ่ม 👁️ แสดง/ซ่อนรหัสผ่าน</li>' +
        '  <li><strong>v3.1.0-ENT (2026-12-29):</strong> เพิ่มปุ่มคู่มือการใช้งานในแอปพร้อมพิมพ์ A4, ยกระดับความปลอดภัยยืนยันตัวตนด้วยลายเซ็นดิจิทัล, ระบบออกจากระบบอัตโนมัติเมื่อไม่ใช้งาน 30 นาที และปรับปรุงความสบายตาของตารางและสถานะโหลดข้อมูล</li>',
        '  <li><strong>v3.0.0-ENT (2026-12-24):</strong> ปรับโฉมธีม Pastel Minimal + โหมดมืด, เพิ่มนโยบาย PDPA, แถบสถานะซิงค์และคิวออฟไลน์, ปรับเอกสาร A4 เป็นตารางมาตรฐาน Sarabun ล้วน และเก็บประวัติการลบแบบ Soft-Delete</li>',
        '  <li><strong>v2.9.4-ENT (2026-11-14):</strong> เพิ่มหน้าต่างต้อนรับสรุปงานค้างรายบุคคลและแจ้งเตือนผ่าน LINE Messaging API</li>',
        '</ul>'
      ].join('')
    }
  ];

  function buildModal() {
    if (document.getElementById('fmmsUserManualModal')) return;
    const modal = document.createElement('div');
    modal.id = 'fmmsUserManualModal';
    modal.className = 'hidden fixed inset-0 z-[125] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'fmmsManualTitle');

    const tabsHtml = SECTIONS.map(function(s, idx) {
      return '<button type="button" data-manual-tab="' + s.id + '" class="px-3 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap border cursor-pointer transition" style="background:' + (idx === 0 ? 'var(--nd-primary,#264336)' : 'var(--nd-card,#FFFFFF)') + ';color:' + (idx === 0 ? '#FFFFFF' : 'var(--nd-text,#193629)') + ';border-color:var(--nd-outline,#C2C8C2);">' + s.tab + '</button>';
    }).join('');

    const panelsHtml = SECTIONS.map(function(s, idx) {
      return '<section data-manual-panel="' + s.id + '" class="' + (idx === 0 ? '' : 'hidden') + ' space-y-2"><h3 class="text-base font-bold pb-2 border-b" style="border-color:var(--nd-outline,#C2C8C2);">' + s.title + '</h3><div class="text-sm leading-relaxed">' + s.html + '</div></section>';
    }).join('');

    modal.innerHTML = [
      '<div class="rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border" style="background:var(--nd-card,#FFFFFF);color:var(--nd-text,#193629);border-color:var(--nd-outline,#C2C8C2);">',
      '  <div class="px-5 py-4 flex items-center justify-between border-b" style="background:var(--nd-primary,#264336);color:#FFFFFF;border-color:var(--nd-outline,#C2C8C2);">',
      '    <div><h2 id="fmmsManualTitle" class="text-base font-bold">❓ คู่มือการใช้งานระบบ FMMS Enterprise</h2><div class="text-xs opacity-85 font-mono-code">' + VER + '</div></div>',
      '    <button type="button" id="fmmsManualCloseX" aria-label="ปิดหน้าต่างคู่มือการใช้งาน" class="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-white hover:bg-white/10 cursor-pointer">✕</button>',
      '  </div>',
      '  <div class="px-4 py-2.5 border-b flex items-center gap-2 overflow-x-auto no-scrollbar" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);" id="fmmsManualTabs">' + tabsHtml + '</div>',
      '  <div class="p-5 overflow-y-auto flex-1 space-y-4" id="fmmsManualBody">' + panelsHtml + '</div>',
      '  <div class="px-5 py-3 border-t flex flex-wrap items-center justify-between gap-2" style="background:var(--nd-sidebar,#FCF2EB);border-color:var(--nd-outline,#C2C8C2);">',
      '    <button type="button" id="fmmsManualPrintBtn" class="px-4 min-h-[44px] rounded-lg text-xs font-bold border cursor-pointer" style="background:var(--nd-sage,#D7F8E6);color:#193629;border-color:#9EDAB9;">🖨️ พิมพ์ / บันทึกคู่มือ (A4)</button>',
      '    <button type="button" id="fmmsManualDoneBtn" class="px-5 min-h-[44px] rounded-lg text-xs font-bold text-white cursor-pointer" style="background:var(--nd-primary,#264336);">ปิดคู่มือ</button>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(modal);
    document.getElementById('fmmsManualCloseX').addEventListener('click', closeManual);
    document.getElementById('fmmsManualDoneBtn').addEventListener('click', closeManual);
    document.getElementById('fmmsManualPrintBtn').addEventListener('click', printFullManualA4);
    modal.addEventListener('click', function(ev) { if (ev.target === modal) closeManual(); });

    modal.querySelectorAll('[data-manual-tab]').forEach(function(btn) {
      btn.addEventListener('click', function() { selectTab(btn.getAttribute('data-manual-tab')); });
    });
  }

  function selectTab(tabId) {
    const modal = document.getElementById('fmmsUserManualModal');
    if (!modal) return;
    modal.querySelectorAll('[data-manual-tab]').forEach(function(btn) {
      const active = btn.getAttribute('data-manual-tab') === tabId;
      btn.style.background = active ? 'var(--nd-primary,#264336)' : 'var(--nd-card,#FFFFFF)';
      btn.style.color = active ? '#FFFFFF' : 'var(--nd-text,#193629)';
    });
    modal.querySelectorAll('[data-manual-panel]').forEach(function(panel) {
      if (panel.getAttribute('data-manual-panel') === tabId) panel.classList.remove('hidden');
      else panel.classList.add('hidden');
    });
  }

  async function printFullManualA4() {
    const paper = document.getElementById('a4PaperContainer');
    const printModal = document.getElementById('memoPrintModal');
    if (paper && printModal) {
      const combined = SECTIONS.map(function(s) {
        return '<div style="margin-bottom:12px;break-inside:avoid;"><div style="font-size:13.5pt;font-weight:700;border-bottom:1px solid #334155;padding-bottom:2px;margin-bottom:4px;">' + s.title + '</div><div style="font-size:11.5pt;line-height:1.5;">' + s.html + '</div></div>';
      }).join('');
      paper.innerHTML = '<div style="font-family:\'TH Sarabun New\',\'Sarabun\',sans-serif;color:#000000;"><div style="border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:10px;"><div style="font-size:16pt;font-weight:700;">คู่มือการใช้งานระบบ FMMS Enterprise (Data MA TWPP)</div><div style="font-size:11pt;">เวอร์ชัน ' + VER + ' • หน่วยงาน ENT-TWP</div></div>' + combined + '</div>';
      closeManual();
      printModal.classList.remove('hidden');
      printModal.style.display = 'flex';
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      window.print();
    }
  }

  function openManual(defaultTab) {
    buildModal();
    if (defaultTab) selectTab(defaultTab);
    const modal = document.getElementById('fmmsUserManualModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    }
  }

  function closeManual() {
    const modal = document.getElementById('fmmsUserManualModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }
  }

  function injectManualButtons() {
    // 1. Landing Gate top bar
    const landingSignIn = document.querySelector('#landingOverlay button[onclick*="enterLoginFromLanding"]');
    if (landingSignIn && landingSignIn.parentElement && !document.getElementById('landingHelpBtn')) {
      const btn = document.createElement('button');
      btn.id = 'landingHelpBtn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'เปิดคู่มือการใช้งานระบบ');
      btn.className = 'bg-white/10 hover:bg-white/20 border border-white/25 text-white px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer';
      btn.textContent = '❓ คู่มือการใช้งาน';
      btn.addEventListener('click', function() { openManual('login'); });
      landingSignIn.parentElement.insertBefore(btn, landingSignIn);
    }

    // 2. Global Footer alongside PDPA button
    const footer = document.getElementById('fmmsGlobalPdpaFooter');
    if (footer && !document.getElementById('footerHelpBtn')) {
      const wrap = footer.querySelector('.flex');
      if (wrap) {
        const btn = document.createElement('button');
        btn.id = 'footerHelpBtn';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'เปิดคู่มือการใช้งานระบบ');
        btn.className = 'inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg font-semibold border cursor-pointer';
        btn.style.cssText = 'background:var(--nd-card,#FFFFFF);color:var(--nd-text,#193629);border-color:var(--nd-outline,#C2C8C2);';
        btn.textContent = '❓ คู่มือการใช้งาน';
        btn.addEventListener('click', function() { openManual('overview'); });
        wrap.appendChild(btn);
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
      buildModal();
      setTimeout(injectManualButtons, 60);
      document.addEventListener('keydown', function(ev) {
        if (ev.key === 'Escape') closeManual();
      });
    });
  }

  globalScope.FMMS_MANUAL = {
    open: openManual,
    close: closeManual,
    printA4: printFullManualA4
  };
})(typeof window !== 'undefined' ? window : globalThis);
