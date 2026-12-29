/**
 * ============================================================================
 * FMMS ENTERPRISE - FORMAL THAI A4 SEMANTIC TABLE TEMPLATES (assets/a4-templates.js)
 * Compliant with [A4-DOC-TABLE-SARABUN] & thai-a4-document-export Skill:
 * - Semantic HTML <table> ONLY (ZERO CSS flex/grid inside A4 paper)
 * - Single Font Family: TH Sarabun New / Sarabun ONLY (ZERO monospace/serif)
 * - Comma-formatted right-aligned numbers & await document.fonts.ready PDF export
 * ============================================================================
 */
(function(globalScope) {
  'use strict';

  const FONT_STACK = "'TH Sarabun New', 'Sarabun', sans-serif";
  const VER = (globalScope.FMMS_CONFIG && globalScope.FMMS_CONFIG.VERSION_DISPLAY) || 'v3.0.0-ENT (2026-12-24)';

  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  function renderPhotoRows(urls, labelPrefix, emptyText) {
    if (!urls || urls.length === 0) {
      return '<div style="padding:8px;text-align:center;color:#64748b;font-size:11pt;">' + esc(emptyText) + '</div>';
    }
    const count = urls.length;
    const cols = count <= 4 ? 2 : 3;
    const maxH = count <= 2 ? 190 : (count <= 4 ? 165 : 145);
    const colWidth = (100 / cols).toFixed(2) + '%';
    const rows = [];

    for (let r = 0; r < count; r += cols) {
      const cells = [];
      for (let c = 0; c < cols; c++) {
        const idx = r + c;
        if (idx < count) {
          const safeUrl = esc(urls[idx]);
          const caption = esc(labelPrefix) + ' #' + (idx + 1);
          cells.push(
            '<td style="width:' + colWidth + ';border:1px solid #cbd5e1;padding:6px;text-align:center;vertical-align:middle;background:#ffffff;">' +
            '  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:3px;padding:4px;text-align:center;">' +
            '    <img src="' + safeUrl + '" alt="' + caption + '" onclick="window.FMMS && FMMS.openImagePreviewModal && FMMS.openImagePreviewModal(this.src, \'' + caption + '\')" style="width:auto;max-width:100%;max-height:' + maxH + 'px;height:auto;object-fit:contain;display:block;margin:0 auto;border-radius:2px;cursor:pointer;">' +
            '  </div>' +
            '  <div style="font-size:9.5pt;color:#475569;margin-top:4px;font-weight:600;">' + caption + '</div>' +
            '</td>'
          );
        } else {
          cells.push('<td style="width:' + colWidth + ';border:1px solid #cbd5e1;background:#f8fafc;"></td>');
        }
      }
      rows.push('<tr style="break-inside:avoid;page-break-inside:avoid;">' + cells.join('') + '</tr>');
    }
    return '<table style="width:100%;border-collapse:collapse;table-layout:fixed;">' + rows.join('') + '</table>';
  }

  function renderHeaderTable(subtitle, docTitle, orgName, metaLines) {
    return [
      '<table style="width:100%;border-collapse:collapse;border-bottom:2px solid #000000;margin-bottom:8px;font-family:' + FONT_STACK + ';">',
      '  <tr>',
      '    <td style="width:62px;vertical-align:middle;padding:0 8px 6px 0;">',
      '      <img src="logo-cropped.png" alt="TWPP Logo" style="width:54px;height:48px;object-fit:contain;border:1px solid #cbd5e1;padding:2px;background:#ffffff;">',
      '    </td>',
      '    <td style="vertical-align:middle;padding:0 8px 6px 0;">',
      '      <div style="font-size:9.5pt;color:#475569;">' + esc(subtitle) + '</div>',
      '      <div style="font-size:15pt;font-weight:700;color:#000000;line-height:1.25;">' + esc(docTitle) + '</div>',
      '      <div style="font-size:12pt;font-weight:700;color:#1e293b;">' + esc(orgName) + '</div>',
      '    </td>',
      '    <td style="width:195px;vertical-align:top;padding:4px 8px;border:1px solid #475569;background:#f8fafc;font-size:10.5pt;line-height:1.35;text-align:right;">',
      metaLines.join(''),
      '    </td>',
      '  </tr>',
      '</table>'
    ].join('\n');
  }

  function renderMemoA4Table(params) {
    const task = params.task || {};
    const memo = params.memo || null;
    const orgName = params.orgName || 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)';
    const fmtCur = params.formatCurrency;
    const fmtDate = params.formatThaiDateOnly;
    const fmtDt = params.formatThaiDateTime;
    const isClosed = task.Status === 'Closed';
    const isApproved = isClosed || (memo && memo.ApprovalStatus === 'Approved') || task.Status === 'Approved' || task.Status === 'In Progress' || task.Status === 'Completed';
    const estCost = Number(task.EstCost || (memo ? memo.EstimatedBudget : 0) || 0);
    const actualCost = Number(task.ActualCost || 0);
    const costDiff = estCost - actualCost;

    const header = renderHeaderTable(
      'FACILITY MAINTENANCE MANAGEMENT SYSTEM • ' + VER,
      isClosed ? 'ใบรายงานตรวจรับและปิดงานซ่อมแซมสมบูรณ์แบบ (MAINTENANCE COMPLETION REPORT)' : 'บันทึกข้อความขออนุมัติซ่อมและเบิกงบประมาณ (INTERNAL APPROVAL MEMORANDUM)',
      orgName,
      [
        '<div><strong>รหัสใบงาน:</strong> ' + esc(task.TaskID || '-') + '</div>',
        '<div><strong>เลขที่เอกสาร:</strong> ' + esc(memo ? memo.MemoID : (task.TaskID || '-')) + '</div>',
        '<div><strong>วันที่ออกเอกสาร:</strong> ' + esc(fmtDate(task.CreatedAt || new Date().toISOString())) + '</div>',
        '<div style="font-weight:700;color:' + (isClosed ? '#047857' : '#0f766e') + ';">สถานะ: ' + (isClosed ? 'ปิดงานสมบูรณ์ 100%' : 'อยู่ระหว่างดำเนินการ') + '</div>'
      ]
    );

    const metaTable = [
      '<table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;background:#f8fafc;margin-bottom:8px;font-size:11.5pt;">',
      '  <tr><td style="width:18%;padding:4px 6px;font-weight:700;">เรื่อง / ชื่องาน:</td><td colspan="3" style="padding:4px 6px;font-weight:700;">' + esc(task.Title || (memo ? memo.Subject : '-')) + '</td></tr>',
      '  <tr><td style="padding:4px 6px;font-weight:700;">พิกัดสถานที่:</td><td style="width:32%;padding:4px 6px;">' + esc(task.Location || 'ไม่ระบุสถานที่') + '</td><td style="width:18%;padding:4px 6px;font-weight:700;">ระบบอาคาร:</td><td style="padding:4px 6px;">' + esc(task.Category || 'ทั่วไป') + '</td></tr>',
      '  <tr><td style="padding:4px 6px;font-weight:700;">ผู้รับผิดชอบ:</td><td style="padding:4px 6px;">' + esc(task.AssignedContractorName || 'ช่างประจำโครงการ') + '</td><td style="padding:4px 6px;font-weight:700;">ความเร่งด่วน:</td><td style="padding:4px 6px;">' + esc(task.Priority || task.Urgency || 'ปกติ') + '</td></tr>',
      '</table>'
    ].join('\n');

    const detailsTable = [
      '<table style="width:100%;border-collapse:collapse;border:1px solid #94a3b8;margin-bottom:8px;font-size:11.5pt;">',
      '  <tr><td style="padding:6px 8px;line-height:1.45;">',
      '    <div><strong>1. รายละเอียดปัญหา / อาการชำรุด:</strong> ' + esc(task.Description || '-') + '</div>',
      '    <div><strong>2. การวิเคราะห์สาเหตุและวิธีแก้ไข:</strong> ' + esc(task.InitialAnalysis || 'เข้าดำเนินการตรวจซ่อม เปลี่ยนอะไหล่ และทดสอบระบบตามมาตรฐานวิศวกรรม') + '</div>',
      task.TestResult ? '    <div><strong>3. ผลการทดสอบหลังซ่อมเสร็จ:</strong> <span style="font-weight:700;color:#047857;">' + esc(task.TestResult) + '</span></div>' : '',
      '  </td></tr>',
      '</table>'
    ].join('\n');

    const costTable = [
      '<div style="font-size:12.5pt;font-weight:700;margin-bottom:3px;">ตารางเปรียบเทียบงบประมาณและค่าใช้จ่ายจริง (Cost Breakdown)</div>',
      '<table style="width:100%;border-collapse:collapse;margin-bottom:8px;font-size:11.5pt;">',
      '  <thead><tr style="background:#f1f5f9;">',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:left;">รายการ</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;width:20%;">งบประมาณขออนุมัติ</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;width:20%;">ค่าใช้จ่ายจริง</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;width:22%;">ผลต่างงบประมาณ</th>',
      '  </tr></thead>',
      '  <tbody><tr>',
      '    <td style="border:1px solid #334155;padding:4px 6px;">ค่าแรงและอะไหล่ซ่อมบำรุงตามมาตรฐานวิศวกรรม</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;font-weight:700;">฿' + esc(fmtCur(estCost)) + '</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;font-weight:700;">฿' + esc(fmtCur(actualCost > 0 ? actualCost : estCost)) + '</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;font-weight:700;color:' + (costDiff >= 0 ? '#047857' : '#b91c1c') + ';">' + (actualCost > 0 ? (costDiff >= 0 ? 'ประหยัด +฿' + esc(fmtCur(costDiff)) : 'เกินงบ ฿' + esc(fmtCur(Math.abs(costDiff)))) : '฿0.00') + '</td>',
      '  </tr></tbody>',
      '</table>'
    ].join('\n');

    const photosSection = [
      '<div style="font-size:12.5pt;font-weight:700;margin-bottom:3px;">หลักฐานภาพถ่ายหน้างาน (Field Photo Evidence)</div>',
      '<table style="width:100%;border-collapse:collapse;border:1px solid #94a3b8;margin-bottom:6px;background:#f8fafc;">',
      '  <tr><td style="padding:4px 6px;font-weight:700;font-size:11pt;border-bottom:1px solid #cbd5e1;">ภาพถ่ายก่อนดำเนินการซ่อมแซม (BEFORE: ' + (params.beforeImages || []).length + ' ภาพ)</td></tr>',
      '  <tr><td style="padding:4px;">' + renderPhotoRows(params.beforeImages, 'ก่อนซ่อม', 'ไม่มีภาพถ่ายก่อนเริ่มงาน') + '</td></tr>',
      '</table>',
      '<table style="width:100%;border-collapse:collapse;border:1px solid #94a3b8;margin-bottom:8px;background:#f8fafc;">',
      '  <tr><td style="padding:4px 6px;font-weight:700;font-size:11pt;border-bottom:1px solid #cbd5e1;">ภาพถ่ายหลังดำเนินการแล้วเสร็จ (AFTER: ' + (params.afterImages || []).length + ' ภาพ)</td></tr>',
      '  <tr><td style="padding:4px;">' + renderPhotoRows(params.afterImages, 'หลังซ่อม', 'รอส่งมอบภาพถ่ายหลังซ่อม') + '</td></tr>',
      '</table>'
    ].join('\n');

    const sigTable = [
      '<table class="signature-block" style="width:100%;border-collapse:collapse;margin-top:8px;table-layout:fixed;font-size:11pt;break-inside:avoid;">',
      '  <tr>',
      '    <td style="border:1px solid #475569;padding:6px;text-align:center;vertical-align:top;">',
      '      <div style="font-weight:700;margin-bottom:18px;">1. ผู้เสนอ / ช่างปฏิบัติการ (ระดับ 1)</div>',
      '      <div style="font-weight:700;">' + esc(task.AssignedContractorName || 'ช่างประจำโครงการ') + '</div>',
      '      <div style="font-size:10pt;color:#475569;">วันที่: ' + esc(fmtDate(task.CreatedAt || new Date().toISOString())) + '</div>',
      '    </td>',
      '    <td style="border:1px solid #475569;padding:6px;text-align:center;vertical-align:top;">',
      '      <div style="font-weight:700;margin-bottom:18px;">2. ผู้ตรวจสอบ / วิศวกรควบคุม (ระดับ 2)</div>',
      '      <div style="font-weight:700;">' + esc(task.SupervisorName || 'วิศวกรผู้ควบคุมงาน') + '</div>',
      '      <div style="font-size:10pt;color:#475569;">' + esc(task.UpdatedAt ? fmtDt(task.UpdatedAt) : '-') + '</div>',
      '    </td>',
      '    <td style="border:1px solid #475569;padding:6px;text-align:center;vertical-align:top;background:' + (isApproved ? '#f0fdf4' : '#ffffff') + ';">',
      '      <div style="font-weight:700;margin-bottom:18px;">3. ผู้อนุมัติ / ผู้บริหาร (ระดับ 3)</div>',
      '      <div style="font-weight:700;color:' + (isApproved ? '#047857' : '#64748b') + ';">' + esc(memo && memo.ApproverName ? memo.ApproverName : (isApproved ? 'อนุมัติแล้ว' : '(รอการลงนามอนุมัติ)')) + '</div>',
      '      <div style="font-size:10pt;color:#475569;">' + esc(memo && memo.ApprovalDate ? fmtDt(memo.ApprovalDate) : '-') + '</div>',
      '    </td>',
      '  </tr>',
      '</table>'
    ].join('\n');

    return '<div style="font-family:' + FONT_STACK + ';color:#000000;line-height:1.45;">' + header + metaTable + detailsTable + costTable + photosSection + sigTable + '</div>';
  }

  function renderExecutiveReportA4Table(params) {
    const tasks = params.tasks || [];
    const memos = params.memos || [];
    const orgName = params.orgName || 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)';
    const fmtCur = params.formatCurrency;
    const fmtDate = params.formatThaiDateOnly;
    const fmtDt = params.formatThaiDateTime;
    const ym = params.ym || '';

    const totalRequested = memos.reduce(function(acc, m) { return acc + Number(m.EstimatedBudget || 0); }, 0);
    const approvedMemos = memos.filter(function(m) { return m.ApprovalStatus === 'Approved'; });
    const totalApproved = approvedMemos.reduce(function(acc, m) { return acc + Number(m.EstimatedBudget || 0); }, 0);
    const totalActual = tasks.reduce(function(acc, t) { return acc + Number(t.ActualCost || 0); }, 0);
    const savings = totalApproved > totalActual ? totalApproved - totalActual : 0;
    const savingsPct = totalApproved > 0 ? Math.round((savings / totalApproved) * 100) : 0;

    const disciplines = [
      { label: '1. ระบบปรับอากาศและระบายอากาศ (HVAC)', key: 'แอร์/เครื่องกล' },
      { label: '2. ระบบไฟฟ้าและสื่อสาร (Electrical)', key: 'ไฟฟ้า' },
      { label: '3. ระบบประปาและสุขาภิบาล (Plumbing)', key: 'ประปา/สุขาภิบาล' },
      { label: '4. ระบบดับเพลิงและความปลอดภัย (Fire & Safety)', key: 'ความปลอดภัย/ดับเพลิง' }
    ];

    const header = renderHeaderTable(
      'FACILITY MAINTENANCE MANAGEMENT SYSTEM • ENT-TWP • ' + VER,
      'รายงานสรุปผลการบริหารงานซ่อมบำรุงและควบคุมต้นทุนวิศวกรรมอาคาร',
      orgName,
      [
        '<div><strong>รหัสเอกสาร:</strong> REP-' + esc(ym) + '-01</div>',
        '<div><strong>วันที่พิมพ์:</strong> ' + esc(fmtDate(new Date().toISOString())) + '</div>',
        '<div style="font-weight:700;">' + esc(VER) + '</div>'
      ]
    );

    const discRows = disciplines.map(function(d) {
      const catTasks = tasks.filter(function(t) { return t.Category === d.key; });
      const est = catTasks.reduce(function(a, t) { return a + Number(t.EstCost || 0); }, 0);
      const act = catTasks.reduce(function(a, t) { return a + Number(t.ActualCost || 0); }, 0);
      const diff = est - act;
      return '<tr>' +
        '<td style="border:1px solid #333;padding:5px 7px;font-weight:600;">' + esc(d.label) + '</td>' +
        '<td style="border:1px solid #333;padding:5px 7px;text-align:center;">' + catTasks.length + '</td>' +
        '<td style="border:1px solid #333;padding:5px 7px;text-align:right;">฿' + esc(fmtCur(est)) + '</td>' +
        '<td style="border:1px solid #333;padding:5px 7px;text-align:right;">฿' + esc(fmtCur(act)) + '</td>' +
        '<td style="border:1px solid #333;padding:5px 7px;text-align:right;font-weight:700;color:' + (diff >= 0 ? '#047857' : '#b91c1c') + ';">' + (diff >= 0 ? '+฿' : '-฿') + esc(fmtCur(Math.abs(diff))) + '</td>' +
      '</tr>';
    }).join('');

    const taskRows = tasks.slice(0, 10).map(function(t) {
      return '<tr>' +
        '<td style="border:1px solid #333;padding:4px 6px;font-weight:700;">' + esc(t.TaskID) + '</td>' +
        '<td style="border:1px solid #333;padding:4px 6px;"><strong>' + esc(t.Title) + '</strong><div style="font-size:10.5pt;color:#475569;">' + esc(t.Location || '-') + '</div></td>' +
        '<td style="border:1px solid #333;padding:4px 6px;">' + esc(t.AssignedContractorName || '-') + '</td>' +
        '<td style="border:1px solid #333;padding:4px 6px;text-align:right;font-weight:600;">฿' + esc(fmtCur(t.EstCost)) + '</td>' +
        '<td style="border:1px solid #333;padding:4px 6px;text-align:center;">' + esc(t.Status) + '</td>' +
      '</tr>';
    }).join('');

    return [
      '<div style="font-family:' + FONT_STACK + ';font-size:12pt;color:#000000;line-height:1.45;">',
      header,
      '<div style="font-size:13.5pt;font-weight:700;margin:6px 0 4px;">1. สรุปภาพรวมงบประมาณและการควบคุมต้นทุน</div>',
      '<table style="width:100%;border-collapse:collapse;margin-bottom:10px;font-size:11.5pt;">',
      '  <thead><tr style="background:#f1f5f9;"><th style="border:1px solid #333;padding:5px 7px;text-align:left;">หมวดงบประมาณ</th><th style="border:1px solid #333;padding:5px 7px;text-align:right;width:24%;">จำนวนเงิน (บาท)</th><th style="border:1px solid #333;padding:5px 7px;text-align:left;">คำอธิบาย</th></tr></thead>',
      '  <tbody>',
      '    <tr><td style="border:1px solid #333;padding:5px 7px;">งบประมาณขออนุมัติรวมทั้งหมด</td><td style="border:1px solid #333;padding:5px 7px;text-align:right;font-weight:700;">฿' + esc(fmtCur(totalRequested)) + '</td><td style="border:1px solid #333;padding:5px 7px;">จากบันทึกข้อความทั้งหมด ' + memos.length + ' ฉบับ</td></tr>',
      '    <tr><td style="border:1px solid #333;padding:5px 7px;">งบประมาณที่ผู้บริหารอนุมัติแล้ว</td><td style="border:1px solid #333;padding:5px 7px;text-align:right;font-weight:700;color:#047857;">฿' + esc(fmtCur(totalApproved)) + '</td><td style="border:1px solid #333;padding:5px 7px;">อนุมัติแล้ว ' + approvedMemos.length + ' ฉบับ</td></tr>',
      '    <tr><td style="border:1px solid #333;padding:5px 7px;">ค่าใช้จ่ายเกิดขึ้นจริง</td><td style="border:1px solid #333;padding:5px 7px;text-align:right;font-weight:700;">฿' + esc(fmtCur(totalActual)) + '</td><td style="border:1px solid #333;padding:5px 7px;">จากใบงานที่ดำเนินการแล้วเสร็จ</td></tr>',
      '    <tr style="background:#f0fdf4;"><td style="border:1px solid #333;padding:5px 7px;font-weight:700;">ผลประหยัดงบประมาณสุทธิ</td><td style="border:1px solid #333;padding:5px 7px;text-align:right;font-weight:700;color:#047857;">฿' + esc(fmtCur(savings)) + '</td><td style="border:1px solid #333;padding:5px 7px;font-weight:700;color:#047857;">ประหยัดได้ ' + savingsPct + '% จากงบที่ได้รับอนุมัติ</td></tr>',
      '  </tbody>',
      '</table>',
      '<div style="font-size:13.5pt;font-weight:700;margin:6px 0 4px;">2. การวิเคราะห์ปริมาณงานและต้นทุนแยกตาม 4 หมวดวิศวกรรมหลัก</div>',
      '<table style="width:100%;border-collapse:collapse;margin-bottom:10px;font-size:11.5pt;">',
      '  <thead><tr style="background:#f1f5f9;"><th style="border:1px solid #333;padding:5px 7px;text-align:left;">ระบบวิศวกรรม</th><th style="border:1px solid #333;padding:5px 7px;text-align:center;">จำนวนงาน</th><th style="border:1px solid #333;padding:5px 7px;text-align:right;">งบประเมิน (฿)</th><th style="border:1px solid #333;padding:5px 7px;text-align:right;">ใช้จริง (฿)</th><th style="border:1px solid #333;padding:5px 7px;text-align:right;">ส่วนต่าง (฿)</th></tr></thead>',
      '  <tbody>' + discRows + '</tbody>',
      '</table>',
      '<div style="font-size:13.5pt;font-weight:700;margin:6px 0 4px;">3. บัญชีรายการใบงานซ่อมบำรุงและสถานะปัจจุบัน</div>',
      '<table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:11pt;">',
      '  <thead><tr style="background:#f1f5f9;"><th style="border:1px solid #333;padding:4px 6px;text-align:left;">รหัสใบงาน</th><th style="border:1px solid #333;padding:4px 6px;text-align:left;">รายการ / สถานที่</th><th style="border:1px solid #333;padding:4px 6px;text-align:left;">ผู้รับผิดชอบ</th><th style="border:1px solid #333;padding:4px 6px;text-align:right;">งบประเมิน (฿)</th><th style="border:1px solid #333;padding:4px 6px;text-align:center;">สถานะ</th></tr></thead>',
      '  <tbody>' + (taskRows || '<tr><td colspan="5" style="border:1px solid #333;padding:8px;text-align:center;">ไม่มีรายการใบงาน</td></tr>') + '</tbody>',
      '</table>',
      '<table class="signature-block" style="width:100%;border-collapse:collapse;table-layout:fixed;margin-top:10px;break-inside:avoid;">',
      '  <tr>',
      '    <td style="border:1px solid #475569;padding:8px;text-align:center;"><div style="font-weight:700;margin-bottom:22px;">ผู้จัดทำรายงาน / ผู้ควบคุมงาน (ระดับ 2)</div><div style="font-weight:700;">วิศวกร พรเทพ ใจดี</div><div style="font-size:10.5pt;color:#475569;">' + esc(fmtDt(new Date().toISOString())) + '</div></td>',
      '    <td style="border:1px solid #475569;padding:8px;text-align:center;"><div style="font-weight:700;margin-bottom:22px;">ผู้รับรองรายงาน / ผู้บริหารระดับสูง (ระดับ 3)</div><div style="font-weight:700;">คุณนิพนธ์ (Executive &amp; System Admin)</div><div style="font-size:10.5pt;color:#475569;">' + esc(fmtDt(new Date().toISOString())) + '</div></td>',
      '  </tr>',
      '</table>',
      '</div>'
    ].join('\n');
  }

  function renderMilestoneA4Table(params) {
    const m = params.milestone || {};
    const p = params.project || {};
    const orgName = params.orgName || 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)';
    const fmtCur = params.formatCurrency;
    const fmtDate = params.formatThaiDateOnly;
    const fmtDt = params.formatThaiDateTime;
    const isInspected = m.WorkStatus === 'Inspected & Approved';
    const isPaid = m.PaymentStatus === 'Paid';
    const photos = Array.isArray(m.InspectionPhotos) ? m.InspectionPhotos : [];

    const header = renderHeaderTable(
      'FMMS ENTERPRISE • PILOT PROJECT IPC • ' + VER,
      'ใบรับรองการตรวจรับงานจ้างและอนุมัติเบิกจ่ายประจำงวด (INTERIM PAYMENT CERTIFICATE - IPC)',
      orgName,
      [
        '<div><strong>งวดงาน:</strong> ' + esc(m.MilestoneID || '-') + '</div>',
        '<div><strong>เลขที่สัญญา:</strong> ' + esc(p.ContractNo || '-') + '</div>',
        '<div><strong>วันที่ตรวจรับ:</strong> ' + esc(m.InspectionDate ? fmtDate(m.InspectionDate) : '-') + '</div>',
        '<div style="font-weight:700;color:' + (isPaid ? '#047857' : '#0f766e') + ';">สถานะ: ' + (isPaid ? 'เบิกจ่ายแล้ว' : isInspected ? 'ผ่านตรวจรับ' : 'รอตรวจรับ') + '</div>'
      ]
    );

    return [
      '<div style="font-family:' + FONT_STACK + ';font-size:11.5pt;color:#000000;line-height:1.45;">',
      header,
      '<table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;background:#f8fafc;margin-bottom:8px;">',
      '  <tr><td style="width:20%;padding:4px 6px;font-weight:700;">โครงการ / สัญญา:</td><td colspan="3" style="padding:4px 6px;font-weight:700;">' + esc(p.ContractTitle || '-') + '</td></tr>',
      '  <tr><td style="padding:4px 6px;font-weight:700;">ชื่องวดงานที่ ' + esc(m.MilestoneNo) + ':</td><td colspan="3" style="padding:4px 6px;font-weight:700;">' + esc(m.MilestoneTitle || '-') + '</td></tr>',
      '  <tr><td style="padding:4px 6px;font-weight:700;">ผู้รับเหมาคู่สัญญา:</td><td style="width:30%;padding:4px 6px;">' + esc(p.ContractorName || '-') + '</td><td style="width:18%;padding:4px 6px;font-weight:700;">เบอร์ติดต่อ:</td><td style="padding:4px 6px;">' + esc(p.ContractorPhone || '-') + '</td></tr>',
      '</table>',
      '<div style="font-size:12.5pt;font-weight:700;margin-bottom:3px;">สรุปการคำนวณค่างวดงานและการหักเงินประกันผลงาน</div>',
      '<table style="width:100%;border-collapse:collapse;margin-bottom:8px;">',
      '  <thead><tr style="background:#f1f5f9;">',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:left;">รายการเบิกจ่ายงวดงาน</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;">สัดส่วน (%)</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;">ยอดค่างวดเต็ม</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;">หักประกัน (' + Number(p.RetentionPercent || 5) + '%)</th>',
      '    <th style="border:1px solid #334155;padding:4px 6px;text-align:right;">ยอดสั่งจ่ายสุทธิ</th>',
      '  </tr></thead>',
      '  <tbody><tr>',
      '    <td style="border:1px solid #334155;padding:4px 6px;">ค่างวดที่ ' + esc(m.MilestoneNo) + ': ' + esc(m.MilestoneTitle) + '</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;">' + Number(m.Percentage || 0) + '%</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;font-weight:700;">฿' + esc(fmtCur(m.Amount)) + '</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;font-weight:700;color:#b45309;">-฿' + esc(fmtCur(m.RetentionDeducted)) + '</td>',
      '    <td style="border:1px solid #334155;padding:4px 6px;text-align:right;font-weight:700;color:#047857;">฿' + esc(fmtCur(m.NetPayable)) + '</td>',
      '  </tr></tbody>',
      '</table>',
      '<table style="width:100%;border-collapse:collapse;border:1px solid #94a3b8;margin-bottom:8px;"><tr><td style="padding:6px 8px;">',
      '  <div><strong>ความเห็นวิศวกรผู้ควบคุมงาน:</strong> ' + esc(m.InspectorNotes || 'งานแล้วเสร็จถูกต้องตามแบบรูปรายการและมาตรฐานวิศวกรรมอาคาร') + '</div>',
      isPaid ? '  <div><strong>การจ่ายเงินโดยฝ่ายบัญชี:</strong> เลขที่ใบสำคัญจ่าย <strong>' + esc(m.PaymentVoucherNo || '-') + '</strong> โอนเมื่อ ' + esc(fmtDate(m.PaymentDate)) + ' โดย ' + esc(m.PaidBy || '-') + '</div>' : '',
      '</td></tr></table>',
      '<div style="font-size:12.5pt;font-weight:700;margin-bottom:3px;">หลักฐานภาพถ่ายการตรวจรับงานงวดนี้</div>',
      '<table style="width:100%;border-collapse:collapse;border:1px solid #94a3b8;margin-bottom:8px;background:#f8fafc;"><tr><td style="padding:4px;">' + renderPhotoRows(photos, 'ภาพงวด', 'ไม่มีภาพถ่ายตรวจรับ') + '</td></tr></table>',
      '<table class="signature-block" style="width:100%;border-collapse:collapse;table-layout:fixed;break-inside:avoid;">',
      '  <tr>',
      '    <td style="border:1px solid #475569;padding:6px;text-align:center;"><div style="font-weight:700;margin-bottom:16px;">1. ผู้ส่งมอบงาน / ผู้รับเหมา</div><div style="font-weight:700;">' + esc(p.ContractorName || '-') + '</div><div style="font-size:10pt;color:#475569;">' + esc(m.DueDate ? fmtDate(m.DueDate) : '-') + '</div></td>',
      '    <td style="border:1px solid #475569;padding:6px;text-align:center;"><div style="font-weight:700;margin-bottom:16px;">2. ผู้ตรวจรับงาน / วิศวกรควบคุม</div><div style="font-weight:700;">' + esc(m.InspectorName || 'วิศวกรผู้ควบคุมงาน') + '</div><div style="font-size:10pt;color:#475569;">' + esc(isInspected ? fmtDt(m.InspectionDate) : '(รอการตรวจรับ)') + '</div></td>',
      '    <td style="border:1px solid #475569;padding:6px;text-align:center;background:' + (isPaid ? '#f0fdf4' : '#ffffff') + ';"><div style="font-weight:700;margin-bottom:16px;">3. ผู้สั่งจ่าย / ฝ่ายบัญชี &amp; บริหาร</div><div style="font-weight:700;color:' + (isPaid ? '#047857' : '#64748b') + ';">' + esc(isPaid ? (m.PaidBy || 'ฝ่ายบัญชีและการเงิน') : '(รออนุมัติจ่าย)') + '</div><div style="font-size:10pt;color:#475569;">' + esc(isPaid ? fmtDt(m.PaymentDate) : '-') + '</div></td>',
      '  </tr>',
      '</table>',
      '</div>'
    ].join('\n');
  }

  async function printA4AfterFontsReady() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    window.print();
  }

  globalScope.FMMS_A4_TEMPLATES = {
    renderMemoA4Table: renderMemoA4Table,
    renderExecutiveReportA4Table: renderExecutiveReportA4Table,
    renderMilestoneA4Table: renderMilestoneA4Table,
    printA4AfterFontsReady: printA4AfterFontsReady
  };
})(typeof window !== 'undefined' ? window : globalThis);
