/**
 * ============================================================================
 * FMMS ENTERPRISE — CONTRACTOR EVALUATION MODAL & LIVE CALCULATOR
 * Module: assets/contractor-eval-modal.js (<= 220 lines)
 * ============================================================================
 */
(function(global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtMoney(n) {
    return Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function ensureModal(units) {
    if (document.getElementById('contractorEvalModal')) return;
    const div = document.createElement('div');
    div.id = 'contractorEvalModal';
    div.className = 'hidden fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 no-print overflow-y-auto';
    div.innerHTML =
      '<div class="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto border border-slate-200" onclick="event.stopPropagation()">' +
        '<div class="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">' +
          '<div><h3 class="text-sm font-bold">⭐ บันทึกประเมินผลงานผู้รับเหมาและความคุ้มค่า</h3><p class="text-[11px] text-slate-300" id="evalModalSubtitle">-</p></div>' +
          '<button type="button" onclick="FMMS_CONTRACTOR_EVAL.closeModal()" class="text-slate-300 hover:text-white font-bold text-lg px-2 cursor-pointer">✕</button>' +
        '</div>' +
        '<form id="contractorEvalForm" onsubmit="FMMS_CONTRACTOR_EVAL.handleSubmit(event)" class="p-5 space-y-3 text-xs max-h-[82vh] overflow-y-auto">' +
          '<input type="hidden" id="evEvalId"><input type="hidden" id="evSourceType"><input type="hidden" id="evRefId"><input type="hidden" id="evRefTitle"><input type="hidden" id="evCategory">' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
            '<div><label class="block font-semibold text-slate-700 mb-1">ชื่อผู้รับเหมา / ช่าง *</label><input type="text" id="evContractor" required class="w-full border border-slate-300 rounded-md px-3 py-2"></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">สถานะแนะนำการจ้างต่อ</label><select id="evRec" class="w-full border border-slate-300 rounded-md px-3 py-2 bg-white"><option value="แนะนำจ้างต่อ">✅ แนะนำจ้างต่อ</option><option value="เฝ้าระวัง / ปรับปรุง">⚠️ เฝ้าระวัง / ปรับปรุง</option><option value="งดจ้าง">⛔ งดจ้าง</option></select></div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
            '<div><label class="block font-semibold text-slate-700 mb-1">วันเริ่มงาน</label><input type="date" id="evStartDate" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2"></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">กำหนดเสร็จ (แผน)</label><input type="date" id="evPlanEnd" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2"></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">วันแล้วเสร็จจริง</label><input type="date" id="evActEnd" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2"></div>' +
          '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">' +
            '<div><label class="block font-semibold text-slate-700 mb-1">ปริมาณงาน *</label><input type="number" id="evQty" min="0" step="0.01" value="1" oninput="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2 font-mono-code"></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">หน่วยวัด *</label><select id="evUnit" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2 bg-white">' + units.map(function(u) { return '<option value="' + u + '">' + u + '</option>'; }).join('') + '</select></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">งบประเมิน (฿)</label><input type="number" id="evEstCost" min="0" step="1" oninput="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2 font-mono-code"></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">จ่ายจริง (฿) *</label><input type="number" id="evActCost" min="0" step="1" required oninput="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border border-slate-300 rounded-md px-2.5 py-2 font-mono-code font-bold"></div>' +
          '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">' +
            '<div><label class="block font-semibold text-slate-700 mb-1">คุณภาพงาน (35%)</label><select id="evSq" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border rounded px-2 py-1.5 bg-white"><option value="5">5 - ดีเยี่ยม</option><option value="4" selected>4 - ดี</option><option value="3">3 - พอใช้</option><option value="2">2 - ต้องแก้ไข</option><option value="1">1 - ไม่ผ่าน</option></select></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">ความคุ้มค่า (25%)</label><select id="evSv" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border rounded px-2 py-1.5 bg-white"><option value="5">5 - คุ้มค่ามาก</option><option value="4" selected>4 - เหมาะสม</option><option value="3">3 - ปานกลาง</option><option value="2">2 - ค่อนข้างแพง</option><option value="1">1 - ไม่คุ้มค่า</option></select></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">ความตรงเวลา (25%)</label><select id="evSt" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border rounded px-2 py-1.5 bg-white"><option value="5">5 - เร็วกว่าแผน</option><option value="4" selected>4 - ตรงเวลา</option><option value="3">3 - ช้าเล็กน้อย</option><option value="2">2 - ล่าช้า</option><option value="1">1 - ล่าช้ามาก</option></select></div>' +
            '<div><label class="block font-semibold text-slate-700 mb-1">ความปลอดภัย (15%)</label><select id="evSs" onchange="FMMS_CONTRACTOR_EVAL.refreshPreview()" class="w-full border rounded px-2 py-1.5 bg-white"><option value="5">5 - เรียบร้อยมาก</option><option value="4" selected>4 - ดี</option><option value="3">3 - ปกติ</option><option value="2">2 - ต้องปรับปรุง</option><option value="1">1 - ไม่ปลอดภัย</option></select></div>' +
          '</div>' +
          '<div id="evLiveSummary" class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 font-medium text-xs"></div>' +
          '<div><label class="block font-semibold text-slate-700 mb-1">หมายเหตุ / ข้อเสนอแนะเพิ่มเติม</label><textarea id="evNotes" rows="2" placeholder="ระบุรายละเอียดคุณภาพงาน วัสดุที่ใช้ หรือปัญหาที่พบ..." class="w-full border border-slate-300 rounded-md px-3 py-2"></textarea></div>' +
          '<div class="flex justify-end gap-2 pt-2 border-t border-slate-200">' +
            '<button type="button" onclick="FMMS_CONTRACTOR_EVAL.closeModal()" class="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-4 py-2 rounded-md cursor-pointer">ยกเลิก</button>' +
            '<button type="submit" id="evSaveBtn" class="bg-teal-700 hover:bg-teal-600 text-white font-semibold px-5 py-2 rounded-md cursor-pointer">💾 บันทึกผลประเมิน</button>' +
          '</div>' +
        '</form>' +
      '</div>';
    div.onclick = closeModal;
    document.body.appendChild(div);
  }

  function readFormValues() {
    const getV = function(id) { const el = document.getElementById(id); return el ? el.value : ''; };
    return {
      EvalID: getV('evEvalId'),
      SourceType: getV('evSourceType'),
      RefID: getV('evRefId'),
      RefTitle: getV('evRefTitle'),
      ContractorName: getV('evContractor').trim(),
      Category: getV('evCategory'),
      StartDate: getV('evStartDate'),
      PlannedEndDate: getV('evPlanEnd'),
      ActualEndDate: getV('evActEnd'),
      WorkQty: Number(getV('evQty') || 0),
      WorkUnit: getV('evUnit'),
      EstCost: Number(getV('evEstCost') || 0),
      ActualCost: Number(getV('evActCost') || 0),
      ScoreQuality: Number(getV('evSq') || 4),
      ScoreTimeliness: Number(getV('evSt') || 4),
      ScoreValue: Number(getV('evSv') || 4),
      ScoreSafety: Number(getV('evSs') || 4),
      Recommendation: getV('evRec'),
      EvaluatorNotes: getV('evNotes').trim()
    };
  }

  function populateAndShow(cand, units, calcFn) {
    ensureModal(units);
    const ev = cand.evaluation || {};
    const setV = function(id, v) { const el = document.getElementById(id); if (el) el.value = v != null ? v : ''; };
    const today = new Date().toISOString().slice(0, 10);
    setV('evEvalId', ev.EvalID || '');
    setV('evSourceType', cand.sourceType);
    setV('evRefId', cand.refId);
    setV('evRefTitle', cand.title);
    setV('evCategory', cand.category);
    setV('evContractor', cand.contractor);
    setV('evStartDate', cand.startDate || today);
    setV('evPlanEnd', cand.plannedEndDate || cand.startDate || today);
    setV('evActEnd', cand.actualEndDate || today);
    setV('evQty', ev.WorkQty || 1);
    setV('evUnit', ev.WorkUnit || 'ตร.ม.');
    setV('evEstCost', cand.estCost || 0);
    setV('evActCost', cand.actualCost || 0);
    setV('evSq', ev.ScoreQuality || 4);
    setV('evSv', ev.ScoreValue || 4);
    setV('evSt', ev.ScoreTimeliness || 4);
    setV('evSs', ev.ScoreSafety || 4);
    setV('evRec', ev.Recommendation || 'แนะนำจ้างต่อ');
    setV('evNotes', ev.EvaluatorNotes || '');
    const sub = document.getElementById('evalModalSubtitle');
    if (sub) sub.textContent = cand.refId + ' — ' + cand.title;
    if (global.FMMS_DATEPICKER && global.FMMS_DATEPICKER.enhanceAll) global.FMMS_DATEPICKER.enhanceAll();
    updateLivePreview(calcFn);
    const modal = document.getElementById('contractorEvalModal');
    if (modal) { modal.classList.remove('hidden'); modal.style.display = 'flex'; }
  }

  function updateLivePreview(calcFn) {
    const m = calcFn(readFormValues());
    const box = document.getElementById('evLiveSummary');
    if (!box) return;
    const delayTxt = m.delayDays < 0 ? ('เร็วกว่าแผน ' + Math.abs(m.delayDays) + ' วัน') : (m.delayDays === 0 ? 'ตรงเวลา' : ('ล่าช้า +' + m.delayDays + ' วัน'));
    box.innerHTML = '📊 <strong>สรุปอัตโนมัติ:</strong> ใช้เวลาจริง <strong>' + m.actualDays + ' วัน</strong> (' + delayTxt + ') | ต้นทุนจริง <strong>฿' + fmtMoney(m.costPerUnit) + ' / ' + esc(m.unit) + '</strong> (งบประเมิน ฿' + fmtMoney(m.estCostPerUnit) + '/' + esc(m.unit) + ') | คะแนนรวม <strong>' + m.totalScore + '/100 (เกรด ' + m.grade + ')</strong>';
  }

  function closeModal() {
    const modal = document.getElementById('contractorEvalModal');
    if (modal) { modal.classList.add('hidden'); modal.style.display = 'none'; }
  }

  global.FMMS_CONTRACTOR_EVAL_MODAL = {
    populateAndShow: populateAndShow,
    updateLivePreview: updateLivePreview,
    readFormValues: readFormValues,
    closeModal: closeModal
  };
})(window);
