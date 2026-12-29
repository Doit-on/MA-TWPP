/**
 * ============================================================================
 * FMMS ENTERPRISE — FORMAL THAI A4 CONTRACTOR EVALUATION REPORTS
 * Module: assets/contractor-eval-a4.js (<= 260 lines)
 * Standards: [A4-DOC-TABLE-SARABUN] Pure Semantic <table> (ZERO flex/grid),
 *            Single-Family Sarabun/TH Sarabun New, Comma Numbers, Print Ready
 * ============================================================================
 */
(function(global) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtMoney(n) {
    return Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtNum(n, dec) {
    return Number(n || 0).toLocaleString('th-TH', {
      minimumFractionDigits: dec || 0,
      maximumFractionDigits: dec != null ? dec : 2
    });
  }

  function fmtThaiDate(iso) {
    if (!iso) return '-';
    const s = String(iso).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return esc(iso);
    const p = s.split('-');
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    return Number(p[2]) + ' ' + months[Number(p[1]) - 1] + ' ' + (Number(p[0]) + 543);
  }

  function getDelayLabel(delayDays) {
    const d = Number(delayDays || 0);
    if (d < 0) return 'เร็วกว่าแผน ' + Math.abs(d) + ' วัน';
    if (d === 0) return 'ตรงตามแผน (0 วัน)';
    return 'ล่าช้ากว่าแผน ' + d + ' วัน';
  }

  function buildPrintShell(title, bodyHtml) {
    const ver = (global.FMMS_CONFIG && global.FMMS_CONFIG.APP_VERSION) || 'v3.2.0-ENT';
    return '<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8"><title>' + esc(title) + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">' +
      '<style>' +
      '@page { size: A4 portrait; margin: 14mm 12mm; }' +
      '* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
      'body { font-family: "Sarabun", "TH Sarabun New", sans-serif !important; font-size: 11.5pt; line-height: 1.5; color: #111827; margin: 0; padding: 14px; background: #fff; }' +
      'table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }' +
      'th, td { border: 1px solid #475569; padding: 6px 8px; vertical-align: top; font-family: "Sarabun", "TH Sarabun New", sans-serif !important; }' +
      'th { background: #eef3f0; color: #193629; font-weight: 700; text-align: left; }' +
      '.no-border td, .no-border th { border: none; padding: 3px 4px; }' +
      '.num { text-align: right; white-space: nowrap; }' +
      '.ctr { text-align: center; }' +
      '.hdr-bar { background: #193629; color: #fff; padding: 10px 14px; }' +
      '.grade-box { font-size: 20pt; font-weight: 700; color: #193629; text-align: center; background: #eef3f0; }' +
      '.sig-row { break-inside: avoid; page-break-inside: avoid; margin-top: 18px; }' +
      '.footer-note { font-size: 9pt; color: #64748b; text-align: right; margin-top: 10px; }' +
      '@media print { body { padding: 0; } .no-print { display: none !important; } tr, .sig-row { break-inside: avoid; } }' +
      '</style></head><body>' +
      '<div class="no-print" style="margin-bottom:12px;text-align:right;">' +
      '<button onclick="window.print()" style="background:#193629;color:#fff;border:none;padding:8px 18px;border-radius:6px;font-family:Sarabun,sans-serif;font-size:11pt;font-weight:700;cursor:pointer;">🖨️ สั่งพิมพ์ / บันทึกเป็น PDF (A4)</button>' +
      '</div>' +
      bodyHtml +
      '<div class="footer-note">เอกสารออกจากระบบ FMMS Enterprise • Data MA TWPP (' + esc(ver) + ') • พิมพ์เมื่อ ' + esc(fmtThaiDate(new Date().toISOString())) + '</div>' +
      '</body></html>';
  }

  function openPrintPopup(htmlContent) {
    const win = global.open('', '_blank', 'width=900,height=1100');
    if (!win) {
      if (global.FMMS && global.FMMS.showToast) {
        global.FMMS.showToast('เบราว์เซอร์บล็อกหน้าต่างพิมพ์', 'กรุณาอนุญาต Pop-up เพื่อพิมพ์รายงาน A4', 'warning');
      }
      return;
    }
    win.document.open();
    win.document.write(htmlContent);
    win.document.close();
    win.onload = function() {
      if (win.document.fonts && win.document.fonts.ready) {
        win.document.fonts.ready.then(function() { win.focus(); });
      } else {
        win.focus();
      }
    };
  }

  function printEvaluationA4(ev, orgName) {
    if (!ev) return;
    const est = Number(ev.EstCost || 0);
    const act = Number(ev.ActualCost || 0);
    const diffCost = act - est;
    const diffPct = est > 0 ? ((diffCost / est) * 100) : 0;
    const budgetSummary = est <= 0 ? '-' : (diffCost <= 0
      ? 'ประหยัดงบ ' + fmtMoney(Math.abs(diffCost)) + ' บาท (' + fmtNum(Math.abs(diffPct), 1) + '%)'
      : 'เกินงบประมาณ ' + fmtMoney(diffCost) + ' บาท (+' + fmtNum(diffPct, 1) + '%)');
    const unit = ev.WorkUnit || 'ตร.ม.';
    const srcLabel = ev.SourceType === 'PROJECT' ? 'โครงการปรับปรุง/ก่อสร้าง (Pilot Project)' : 'ใบงานซ่อมบำรุง (Maintenance Task)';

    const body =
      '<table><tr><td class="hdr-bar" colspan="4">' +
      '<div style="font-size:15pt;font-weight:700;">แบบรายงานประเมินผลงานผู้รับเหมาและความคุ้มค่าหลังแล้วเสร็จ</div>' +
      '<div style="font-size:10.5pt;">' + esc(orgName || 'ฝ่ายบริหารอาคารและวิศวกรรม • Data MA TWPP') + ' | เลขที่ใบประเมิน: ' + esc(ev.EvalID || '-') + '</div>' +
      '</td></tr>' +
      '<tr><th style="width:20%;">ชื่อผู้รับเหมา</th><td style="width:30%;font-weight:700;">' + esc(ev.ContractorName) + '</td>' +
      '<th style="width:20%;">รหัสอ้างอิง</th><td style="width:30%;">' + esc(ev.RefID) + ' (' + esc(srcLabel) + ')</td></tr>' +
      '<tr><th>ชื่องาน / โครงการ</th><td colspan="3">' + esc(ev.RefTitle) + '</td></tr>' +
      '<tr><th>หมวดงาน</th><td>' + esc(ev.Category || '-') + '</td><th>วันที่ประเมิน</th><td>' + fmtThaiDate(ev.EvaluatedAt) + '</td></tr>' +
      '</table>' +

      '<div style="font-weight:700;margin:8px 0 4px;">1. การประเมินระยะเวลาปฏิบัติงาน (Schedule Performance)</div>' +
      '<table><tr><th class="ctr">วันเริ่มงาน</th><th class="ctr">กำหนดแล้วเสร็จ (แผน)</th><th class="ctr">วันแล้วเสร็จจริง</th><th class="num">แผน (วัน)</th><th class="num">ทำจริง (วัน)</th><th class="ctr">สรุปเวลา</th></tr>' +
      '<tr><td class="ctr">' + fmtThaiDate(ev.StartDate) + '</td><td class="ctr">' + fmtThaiDate(ev.PlannedEndDate) + '</td><td class="ctr">' + fmtThaiDate(ev.ActualEndDate) + '</td>' +
      '<td class="num">' + fmtNum(ev.PlannedDays, 0) + '</td><td class="num" style="font-weight:700;">' + fmtNum(ev.ActualDays, 0) + '</td><td class="ctr" style="font-weight:700;">' + esc(getDelayLabel(ev.DelayDays)) + '</td></tr></table>' +

      '<div style="font-weight:700;margin:8px 0 4px;">2. การวิเคราะห์ความคุ้มค่าต่อปริมาณงานและราคา (Cost-per-Unit Analysis)</div>' +
      '<table><tr><th class="num">ปริมาณงาน (' + esc(unit) + ')</th><th class="num">งบประเมิน (บาท)</th><th class="num">ราคาจ่ายจริง (บาท)</th><th class="num">งบประเมิน / ' + esc(unit) + '</th><th class="num">ราคาจริง / ' + esc(unit) + '</th></tr>' +
      '<tr><td class="num" style="font-weight:700;">' + fmtNum(ev.WorkQty, 2) + ' ' + esc(unit) + '</td><td class="num">' + fmtMoney(est) + '</td><td class="num" style="font-weight:700;">' + fmtMoney(act) + '</td>' +
      '<td class="num">' + fmtMoney(ev.EstCostPerUnit) + '</td><td class="num" style="font-weight:700;color:#193629;">' + fmtMoney(ev.CostPerUnit) + '</td></tr>' +
      '<tr><th colspan="2">สรุปผลต่างงบประมาณ</th><td colspan="3" style="font-weight:700;">' + esc(budgetSummary) + '</td></tr></table>' +

      '<div style="font-weight:700;margin:8px 0 4px;">3. ผลการให้คะแนนประเมินผู้รับเหมา (Weighted Performance Scorecard)</div>' +
      '<table><tr><th style="width:45%;">หัวข้อเกณฑ์การประเมิน</th><th class="ctr" style="width:15%;">น้ำหนัก</th><th class="ctr" style="width:15%;">คะแนน (เต็ม 5)</th><th class="ctr" style="width:25%;">ผลสรุปเกรดรวม</th></tr>' +
      '<tr><td>3.1 คุณภาพงานซ่อมและความเรียบร้อยตามมาตรฐานวิศวกรรม</td><td class="ctr">35%</td><td class="ctr">' + esc(ev.ScoreQuality) + ' / 5</td>' +
      '<td class="grade-box" rowspan="4">เกรด ' + esc(ev.Grade) + '<div style="font-size:12pt;font-weight:700;">' + fmtNum(ev.TotalScore, 0) + ' / 100 คะแนน</div><div style="font-size:10.5pt;margin-top:4px;">' + esc(ev.Recommendation) + '</div></td></tr>' +
      '<tr><td>3.2 ความคุ้มค่าต่อราคาและปริมาณงาน (บาท/' + esc(unit) + ')</td><td class="ctr">25%</td><td class="ctr">' + esc(ev.ScoreValue) + ' / 5</td></tr>' +
      '<tr><td>3.3 ความตรงต่อเวลาและระยะเวลาการส่งมอบงาน</td><td class="ctr">25%</td><td class="ctr">' + esc(ev.ScoreTimeliness) + ' / 5</td></tr>' +
      '<tr><td>3.4 ความสะอาดหน้างาน การแต่งกาย และความปลอดภัย</td><td class="ctr">15%</td><td class="ctr">' + esc(ev.ScoreSafety) + ' / 5</td></tr>' +
      '<tr><th>ข้อเสนอแนะ / หมายเหตุผู้ประเมิน</th><td colspan="3">' + esc(ev.EvaluatorNotes || '-') + '</td></tr></table>' +

      '<table class="sig-row"><tr>' +
      '<td class="ctr" style="width:33.3%;padding:14px 8px;"><div>ลงชื่อ ..................................................</div><div style="margin-top:4px;font-weight:700;">(' + esc(ev.EvaluatedBy || 'ผู้ควบคุมงาน') + ')</div><div>ผู้ประเมินผลงาน / วิศวกรควบคุมงาน</div><div>วันที่ ' + fmtThaiDate(ev.EvaluatedAt) + '</div></td>' +
      '<td class="ctr" style="width:33.3%;padding:14px 8px;"><div>ลงชื่อ ..................................................</div><div style="margin-top:4px;font-weight:700;">(..................................................)</div><div>ผู้ตรวจสอบ / ฝ่ายบัญชีและการเงิน</div><div>วันที่ ......../......../............</div></td>' +
      '<td class="ctr" style="width:33.3%;padding:14px 8px;"><div>ลงชื่อ ..................................................</div><div style="margin-top:4px;font-weight:700;">(..................................................)</div><div>ผู้บริหารอนุมัติรับทราบผลประเมิน</div><div>วันที่ ......../......../............</div></td>' +
      '</tr></table>';

    openPrintPopup(buildPrintShell('ใบประเมินผลงานผู้รับเหมา - ' + (ev.RefID || ''), body));
  }

  function printBenchmarkA4(benchmarkRows, unitFilter, orgName) {
    const rowsHtml = (!benchmarkRows || !benchmarkRows.length)
      ? '<tr><td colspan="8" class="ctr">ยังไม่มีข้อมูลการประเมินผู้รับเหมาในเงื่อนไขที่เลือก</td></tr>'
      : benchmarkRows.map(function(r, idx) {
          return '<tr>' +
            '<td class="ctr">' + (idx + 1) + '</td>' +
            '<td style="font-weight:700;">' + esc(r.contractor) + '</td>' +
            '<td class="ctr">' + fmtNum(r.jobCount, 0) + '</td>' +
            '<td class="num">' + fmtNum(r.avgDays, 1) + ' วัน</td>' +
            '<td class="ctr">' + fmtNum(r.onTimePct, 0) + '%</td>' +
            '<td class="num">' + fmtMoney(r.totalCost) + '</td>' +
            '<td class="num" style="font-weight:700;">' + (r.avgCostPerUnit > 0 ? (fmtMoney(r.avgCostPerUnit) + ' / ' + esc(r.unitLabel)) : '-') + '</td>' +
            '<td class="ctr" style="font-weight:700;">' + esc(r.grade) + ' (' + fmtNum(r.avgScore, 0) + ')</td>' +
          '</tr>';
        }).join('');

    const body =
      '<table><tr><td class="hdr-bar">' +
      '<div style="font-size:15pt;font-weight:700;">รายงานสรุปเปรียบเทียบผลงานและความคุ้มค่าผู้รับเหมา (Contractor Benchmark)</div>' +
      '<div style="font-size:10.5pt;">' + esc(orgName || 'ฝ่ายบริหารอาคารและวิศวกรรม • Data MA TWPP') + ' | ตัวกรองหน่วยวัด: ' + esc(unitFilter === 'ALL' ? 'ทุกหน่วยวัด' : unitFilter) + '</div>' +
      '</td></tr></table>' +
      '<table><thead><tr>' +
      '<th class="ctr" style="width:6%;">อันดับ</th><th style="width:24%;">ชื่อผู้รับเหมา</th><th class="ctr" style="width:8%;">จำนวนงาน</th>' +
      '<th class="num" style="width:11%;">วันเฉลี่ย</th><th class="ctr" style="width:10%;">ตรงเวลา</th><th class="num" style="width:15%;">ยอดรวม (บาท)</th>' +
      '<th class="num" style="width:16%;">ต้นทุนเฉลี่ย/หน่วย</th><th class="ctr" style="width:10%;">เกรดเฉลี่ย</th>' +
      '</tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<table class="sig-row"><tr>' +
      '<td class="ctr" style="width:50%;padding:14px 8px;"><div>ลงชื่อ ..................................................</div><div style="margin-top:4px;font-weight:700;">ผู้จัดทำรายงาน / ผู้ควบคุมงาน</div><div>วันที่ ......../......../............</div></td>' +
      '<td class="ctr" style="width:50%;padding:14px 8px;"><div>ลงชื่อ ..................................................</div><div style="margin-top:4px;font-weight:700;">ผู้บริหารรับทราบและพิจารณา</div><div>วันที่ ......../......../............</div></td>' +
      '</tr></table>';

    openPrintPopup(buildPrintShell('รายงานเปรียบเทียบผู้รับเหมา A4', body));
  }

  global.FMMS_CONTRACTOR_EVAL_A4 = {
    printEvaluationA4: printEvaluationA4,
    printBenchmarkA4: printBenchmarkA4
  };
})(window);
