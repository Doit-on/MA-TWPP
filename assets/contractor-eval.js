/**
 * ============================================================================
 * FMMS ENTERPRISE — CONTRACTOR PERFORMANCE & COST-PER-UNIT BENCHMARK ENGINE
 * Module: assets/contractor-eval.js (<= 290 lines)
 * Supports: Maintenance Tasks + Pilot Projects | Flexible Units (ตร.ม./เมตร/จุด/ชุด/เครื่อง/รายการ)
 * ============================================================================
 */
(function(global) {
  'use strict';

  const UNITS = ['ตร.ม.', 'เมตร', 'จุด', 'ชุด', 'เครื่อง', 'รายการ'];
  let bridge = null;
  let filterUnit = 'ALL';
  let filterSource = 'ALL';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtMoney(n) {
    return Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtNum(n, d) {
    return Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: d || 0, maximumFractionDigits: d != null ? d : 1 });
  }

  function daysBetween(startIso, endIso) {
    if (!startIso || !endIso) return 0;
    const d1 = new Date(String(startIso).slice(0, 10) + 'T00:00:00');
    const d2 = new Date(String(endIso).slice(0, 10) + 'T00:00:00');
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 0;
    return Math.round((d2.getTime() - d1.getTime()) / 86400000);
  }

  function calcMetrics(raw) {
    const start = String(raw.StartDate || '').slice(0, 10);
    const planEnd = String(raw.PlannedEndDate || '').slice(0, 10);
    const actEnd = String(raw.ActualEndDate || '').slice(0, 10);
    const plannedDays = Math.max(1, start && planEnd ? daysBetween(start, planEnd) + 1 : Number(raw.PlannedDays || 1));
    const actualDays = Math.max(1, start && actEnd ? daysBetween(start, actEnd) + 1 : Number(raw.ActualDays || 1));
    const delayDays = planEnd && actEnd ? daysBetween(planEnd, actEnd) : (actualDays - plannedDays);
    const qty = Math.max(0, Number(raw.WorkQty || 0));
    const unit = UNITS.indexOf(raw.WorkUnit) !== -1 ? raw.WorkUnit : 'ตร.ม.';
    const estCost = Math.max(0, Number(raw.EstCost || 0));
    const actualCost = Math.max(0, Number(raw.ActualCost || 0));
    const costPerUnit = qty > 0 ? Math.round((actualCost / qty) * 100) / 100 : 0;
    const estCostPerUnit = qty > 0 ? Math.round((estCost / qty) * 100) / 100 : 0;
    const sq = Math.max(1, Math.min(5, Number(raw.ScoreQuality || 4)));
    const st = Math.max(1, Math.min(5, Number(raw.ScoreTimeliness || 4)));
    const sv = Math.max(1, Math.min(5, Number(raw.ScoreValue || 4)));
    const ss = Math.max(1, Math.min(5, Number(raw.ScoreSafety || 4)));
    const totalScore = Math.round(((sq * 0.35 + sv * 0.25 + st * 0.25 + ss * 0.15) / 5) * 100);
    const grade = totalScore >= 85 ? 'A' : (totalScore >= 70 ? 'B' : (totalScore >= 55 ? 'C' : 'D'));
    const rec = raw.Recommendation || (totalScore >= 70 ? 'แนะนำจ้างต่อ' : (totalScore >= 55 ? 'เฝ้าระวัง / ปรับปรุง' : 'งดจ้าง'));
    return { plannedDays, actualDays, delayDays, qty, unit, estCost, actualCost, costPerUnit, estCostPerUnit, totalScore, grade, rec };
  }

  function gradeBadge(grade) {
    const map = {
      A: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      B: 'bg-teal-100 text-teal-900 border-teal-300',
      C: 'bg-amber-100 text-amber-900 border-amber-300',
      D: 'bg-rose-100 text-rose-900 border-rose-300'
    };
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ' + (map[grade] || 'bg-slate-100 text-slate-700') + '">เกรด ' + esc(grade) + '</span>';
  }

  function getEvaluations() {
    if (!bridge) return [];
    const db = bridge.getDb();
    if (!Array.isArray(db.evaluations)) db.evaluations = [];
    return db.evaluations;
  }

  function buildCompletedCandidates() {
    if (!bridge) return [];
    const db = bridge.getDb();
    const evalMap = new Map();
    getEvaluations().forEach(function(e) { evalMap.set(String(e.SourceType || 'TASK') + ':' + String(e.RefID), e); });
    const list = [];

    (db.tasks || []).forEach(function(t) {
      const st = String(t.Status || '').toLowerCase();
      if (st.indexOf('completed') === -1 && st.indexOf('closed') === -1 && st.indexOf('approved') === -1) return;
      const ev = evalMap.get('TASK:' + t.TaskID) || null;
      list.push({
        sourceType: 'TASK', refId: t.TaskID, title: t.Title || t.Description || '-',
        contractor: (ev && ev.ContractorName) || t.AssignedContractorName || 'ทีมช่าง/ผู้รับเหมา',
        category: t.Category || 'งานซ่อมบำรุง',
        startDate: (ev && ev.StartDate) || String(t.CreatedAt || '').slice(0, 10),
        plannedEndDate: (ev && ev.PlannedEndDate) || String(t.UpdatedAt || t.CreatedAt || '').slice(0, 10),
        actualEndDate: (ev && ev.ActualEndDate) || String(t.UpdatedAt || '').slice(0, 10),
        estCost: Number((ev && ev.EstCost) || t.EstCost || 0),
        actualCost: Number((ev && ev.ActualCost) || t.ActualCost || t.EstCost || 0),
        evaluation: ev
      });
    });

    (db.projects || []).forEach(function(p) {
      const ev = evalMap.get('PROJECT:' + p.ProjectID) || null;
      list.push({
        sourceType: 'PROJECT', refId: p.ProjectID, title: p.ContractTitle || p.ContractNo || '-',
        contractor: (ev && ev.ContractorName) || p.ContractorName || 'ผู้รับเหมาโครงการ',
        category: p.Category || 'โครงการปรับปรุง',
        startDate: (ev && ev.StartDate) || String(p.StartDate || p.CreatedAt || '').slice(0, 10),
        plannedEndDate: (ev && ev.PlannedEndDate) || String(p.EndDate || '').slice(0, 10),
        actualEndDate: (ev && ev.ActualEndDate) || String(p.UpdatedAt || p.EndDate || '').slice(0, 10),
        estCost: Number((ev && ev.EstCost) || p.TotalBudget || 0),
        actualCost: Number((ev && ev.ActualCost) || p.TotalBudget || 0),
        evaluation: ev
      });
    });
    return list;
  }

  function buildBenchmarkRows(evals) {
    const filtered = evals.filter(function(e) {
      if (filterSource !== 'ALL' && String(e.SourceType || 'TASK') !== filterSource) return false;
      if (filterUnit !== 'ALL' && String(e.WorkUnit || 'ตร.ม.') !== filterUnit) return false;
      return true;
    });
    const byVendor = new Map();
    filtered.forEach(function(e) {
      const name = String(e.ContractorName || 'ไม่ระบุผู้รับเหมา').trim();
      if (!byVendor.has(name)) {
        byVendor.set(name, { contractor: name, jobCount: 0, totalDays: 0, onTime: 0, totalCost: 0, totalQty: 0, scoreSum: 0, units: new Set() });
      }
      const g = byVendor.get(name);
      g.jobCount += 1;
      g.totalDays += Number(e.ActualDays || 0);
      if (Number(e.DelayDays || 0) <= 0) g.onTime += 1;
      g.totalCost += Number(e.ActualCost || 0);
      g.totalQty += Number(e.WorkQty || 0);
      g.scoreSum += Number(e.TotalScore || 0);
      g.units.add(e.WorkUnit || 'ตร.ม.');
    });

    const rows = [];
    byVendor.forEach(function(g) {
      const avgScore = g.jobCount ? (g.scoreSum / g.jobCount) : 0;
      const grade = avgScore >= 85 ? 'A' : (avgScore >= 70 ? 'B' : (avgScore >= 55 ? 'C' : 'D'));
      const unitLabel = g.units.size === 1 ? Array.from(g.units)[0] : 'หน่วยผสม';
      rows.push({
        contractor: g.contractor, jobCount: g.jobCount,
        avgDays: g.jobCount ? (g.totalDays / g.jobCount) : 0,
        onTimePct: g.jobCount ? ((g.onTime / g.jobCount) * 100) : 0,
        totalCost: g.totalCost,
        avgCostPerUnit: (g.units.size === 1 && g.totalQty > 0) ? (g.totalCost / g.totalQty) : 0,
        unitLabel: unitLabel, avgScore: avgScore, grade: grade
      });
    });
    rows.sort(function(a, b) { return b.avgScore - a.avgScore; });
    return { filtered: filtered, rows: rows };
  }

  function renderView() {
    const container = document.getElementById('execSubViewEval');
    if (!container || !bridge) return;
    const bm = buildBenchmarkRows(getEvaluations());
    const candidates = buildCompletedCandidates();
    const totalEval = bm.filtered.length;
    const avgScore = totalEval ? Math.round(bm.filtered.reduce(function(a, b) { return a + Number(b.TotalScore || 0); }, 0) / totalEval) : 0;
    const onTimeCount = bm.filtered.filter(function(e) { return Number(e.DelayDays || 0) <= 0; }).length;
    const onTimePct = totalEval ? Math.round((onTimeCount / totalEval) * 100) : 0;
    const avgDays = totalEval ? (bm.filtered.reduce(function(a, b) { return a + Number(b.ActualDays || 0); }, 0) / totalEval) : 0;
    const unitPool = bm.filtered.filter(function(e) { return Number(e.WorkQty || 0) > 0 && (filterUnit === 'ALL' ? (e.WorkUnit === 'ตร.ม.') : (e.WorkUnit === filterUnit)); });
    const avgUnitCost = unitPool.length ? (unitPool.reduce(function(a, b) { return a + Number(b.ActualCost || 0); }, 0) / unitPool.reduce(function(a, b) { return a + Number(b.WorkQty || 0); }, 0)) : 0;
    const activeUnitLabel = filterUnit === 'ALL' ? 'ตร.ม.' : filterUnit;

    const unitOpts = ['<option value="ALL"' + (filterUnit === 'ALL' ? ' selected' : '') + '>ทุกหน่วยวัด</option>']
      .concat(UNITS.map(function(u) { return '<option value="' + esc(u) + '"' + (filterUnit === u ? ' selected' : '') + '>' + esc(u) + '</option>'; })).join('');

    const bmHtml = !bm.rows.length
      ? '<tr><td colspan="8" class="py-6 text-center text-slate-400">ยังไม่มีข้อมูลผลประเมิน — กดปุ่ม "⭐ ประเมินผลงาน" ในตารางงานที่แล้วเสร็จด้านล่างเพื่อเริ่มบันทึก</td></tr>'
      : bm.rows.map(function(r, i) {
          return '<tr class="hover:bg-slate-50"><td class="py-2.5 px-3 text-center font-mono-code font-bold">' + (i + 1) + '</td><td class="py-2.5 px-3 font-semibold text-slate-900">' + esc(r.contractor) + '</td><td class="py-2.5 px-3 text-center font-mono-code">' + fmtNum(r.jobCount, 0) + '</td><td class="py-2.5 px-3 text-right font-mono-code">' + fmtNum(r.avgDays, 1) + ' วัน</td><td class="py-2.5 px-3 text-center font-mono-code font-semibold ' + (r.onTimePct >= 80 ? 'text-emerald-700' : 'text-amber-700') + '">' + fmtNum(r.onTimePct, 0) + '%</td><td class="py-2.5 px-3 text-right font-mono-code">฿' + fmtMoney(r.totalCost) + '</td><td class="py-2.5 px-3 text-right font-mono-code font-bold text-teal-800">' + (r.avgCostPerUnit > 0 ? ('฿' + fmtMoney(r.avgCostPerUnit) + ' / ' + esc(r.unitLabel)) : '-') + '</td><td class="py-2.5 px-3 text-center">' + gradeBadge(r.grade) + ' <span class="text-[11px] font-mono-code text-slate-500">(' + fmtNum(r.avgScore, 0) + ')</span></td></tr>';
        }).join('');

    const candHtml = !candidates.length
      ? '<tr><td colspan="6" class="py-6 text-center text-slate-400">ยังไม่มีใบงานซ่อมหรือโครงการที่อนุมัติ/แล้วเสร็จพร้อมประเมิน</td></tr>'
      : candidates.map(function(c) {
          const ev = c.evaluation;
          const typeTag = c.sourceType === 'PROJECT' ? '<span class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 text-[10px] font-semibold">โครงการ</span>' : '<span class="px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 text-[10px] font-semibold">ใบงานซ่อม</span>';
          const durText = ev ? (fmtNum(ev.ActualDays, 0) + ' วัน' + (Number(ev.DelayDays) > 0 ? ' (ช้า +' + ev.DelayDays + ')' : ' (ตรงเวลา)')) : '-';
          const unitCostText = ev && Number(ev.WorkQty) > 0 ? ('฿' + fmtMoney(ev.CostPerUnit) + ' / ' + esc(ev.WorkUnit)) : ('฿' + fmtMoney(c.actualCost));
          const evalStatus = ev ? (gradeBadge(ev.Grade) + ' <span class="text-[10px] text-slate-500">' + esc(ev.Recommendation) + '</span>') : '<span class="text-amber-700 text-[11px] font-semibold">⏳ รอประเมิน</span>';
          return '<tr class="hover:bg-slate-50"><td class="py-2.5 px-3"><div class="flex items-center gap-1.5">' + typeTag + '<span class="font-mono-code font-bold text-slate-800">' + esc(c.refId) + '</span></div><div class="text-slate-600 truncate max-w-xs">' + esc(c.title) + '</div></td><td class="py-2.5 px-3 font-medium text-slate-800">' + esc(c.contractor) + '</td><td class="py-2.5 px-3 text-center font-mono-code text-[11px]">' + esc(durText) + '</td><td class="py-2.5 px-3 text-right font-mono-code font-semibold text-slate-900">' + unitCostText + '</td><td class="py-2.5 px-3 text-center">' + evalStatus + '</td><td class="py-2.5 px-3 text-right whitespace-nowrap space-x-1"><button type="button" onclick="FMMS_CONTRACTOR_EVAL.openModal(\'' + esc(c.sourceType) + '\',\'' + esc(c.refId) + '\')" class="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-md cursor-pointer">⭐ ' + (ev ? 'แก้ไขผล' : 'ประเมินผลงาน') + '</button>' + (ev ? '<button type="button" onclick="FMMS_CONTRACTOR_EVAL.printSingle(\'' + esc(ev.EvalID) + '\')" class="bg-teal-700 hover:bg-teal-600 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-md cursor-pointer">🖨️ A4</button>' : '') + '</td></tr>';
        }).join('');

    container.innerHTML =
      '<div class="bento-grid">' +
        '<div class="bento-card-dark p-5"><div class="text-xs font-semibold uppercase opacity-80">งานที่ประเมินแล้ว / คะแนนเฉลี่ย</div><div class="mt-2 text-2xl font-bold font-mono-code">' + fmtNum(totalEval, 0) + ' งาน • ' + fmtNum(avgScore, 0) + '/100</div><div class="mt-1 text-[11px] opacity-80">ประเมินครบทั้งเวลา ราคา และคุณภาพ</div></div>' +
        '<div class="bento-card p-5"><div class="text-xs font-semibold text-slate-500 uppercase">อัตราความตรงต่อเวลา (On-Time)</div><div class="mt-2 text-2xl font-bold font-mono-code text-emerald-700">' + fmtNum(onTimePct, 0) + '%</div><div class="mt-1 text-[11px] text-slate-500">เสร็จตามแผน ' + onTimeCount + ' / ' + totalEval + ' งาน</div></div>' +
        '<div class="bento-card p-5"><div class="text-xs font-semibold text-slate-500 uppercase">ระยะเวลาทำงานเฉลี่ย</div><div class="mt-2 text-2xl font-bold font-mono-code text-slate-900">' + fmtNum(avgDays, 1) + ' วัน</div><div class="mt-1 text-[11px] text-slate-500">คำนวณจากวันเริ่มถึงวันแล้วเสร็จจริง</div></div>' +
        '<div class="bento-card p-5"><div class="text-xs font-semibold text-slate-500 uppercase">ต้นทุนเฉลี่ยต่อ ' + esc(activeUnitLabel) + '</div><div class="mt-2 text-2xl font-bold font-mono-code text-teal-800">' + (avgUnitCost > 0 ? ('฿' + fmtMoney(avgUnitCost)) : '-') + '</div><div class="mt-1 text-[11px] text-slate-500">อ้างอิงจาก ' + unitPool.length + ' งานที่ระบุปริมาณ</div></div>' +
      '</div>' +
      '<div class="enterprise-card overflow-hidden">' +
        '<div class="enterprise-panel-header px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">' +
          '<div><h4 class="text-sm font-bold text-slate-900">🏆 ตารางเปรียบเทียบผลงานและความคุ้มค่าผู้รับเหมา (Contractor Benchmark)</h4><p class="text-xs text-slate-500">จัดอันดับตามคะแนนรวม ระยะเวลาเฉลี่ย และต้นทุนจริงต่อหน่วย (฿/ตร.ม. หรือหน่วยที่เลือก)</p></div>' +
          '<div class="flex flex-wrap items-center gap-2 text-xs">' +
            '<select onchange="FMMS_CONTRACTOR_EVAL.setFilter(\'source\', this.value)" class="border border-slate-300 rounded-md px-2.5 py-1.5 bg-white"><option value="ALL"' + (filterSource === 'ALL' ? ' selected' : '') + '>ทุกประเภทงาน</option><option value="TASK"' + (filterSource === 'TASK' ? ' selected' : '') + '>ใบงานซ่อม (Tasks)</option><option value="PROJECT"' + (filterSource === 'PROJECT' ? ' selected' : '') + '>โครงการ (Projects)</option></select>' +
            '<select onchange="FMMS_CONTRACTOR_EVAL.setFilter(\'unit\', this.value)" class="border border-slate-300 rounded-md px-2.5 py-1.5 bg-white">' + unitOpts + '</select>' +
            '<button type="button" onclick="FMMS_CONTRACTOR_EVAL.printBenchmark()" class="bg-teal-700 hover:bg-teal-600 text-white font-semibold px-3 py-1.5 rounded-md cursor-pointer">🖨️ พิมพ์เทียบ A4</button>' +
            '<button type="button" onclick="FMMS_CONTRACTOR_EVAL.exportCSV()" class="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-3 py-1.5 rounded-md cursor-pointer">📊 ส่งออก CSV</button>' +
          '</div>' +
        '</div>' +
        '<div class="overflow-x-auto"><table class="w-full text-xs text-left border-collapse"><thead><tr class="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold"><th class="py-2.5 px-3 text-center">อันดับ</th><th class="py-2.5 px-3">ชื่อผู้รับเหมา</th><th class="py-2.5 px-3 text-center">งาน</th><th class="py-2.5 px-3 text-right">วันเฉลี่ย</th><th class="py-2.5 px-3 text-center">ตรงเวลา</th><th class="py-2.5 px-3 text-right">ยอดจ่ายจริงรวม</th><th class="py-2.5 px-3 text-right">ต้นทุนเฉลี่ย / หน่วย</th><th class="py-2.5 px-3 text-center">เกรดเฉลี่ย</th></tr></thead><tbody class="divide-y divide-slate-200">' + bmHtml + '</tbody></table></div>' +
      '</div>' +
      '<div class="enterprise-card overflow-hidden">' +
        '<div class="enterprise-panel-header px-5 py-3.5"><h4 class="text-sm font-bold text-slate-900">📋 รายการงานซ่อมและโครงการที่พร้อมประเมินผลงานหลังแล้วเสร็จ</h4><p class="text-xs text-slate-500">เลือกใบงานหรือโครงการเพื่อบันทึกจำนวนวันทำงาน ปริมาณพื้นที่/หน่วยวัด คะแนนประเมิน และพิมพ์รายงาน A4</p></div>' +
        '<div class="overflow-x-auto"><table class="w-full text-xs text-left border-collapse"><thead><tr class="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold"><th class="py-2.5 px-3">รหัส / ชื่องาน</th><th class="py-2.5 px-3">ผู้รับเหมา</th><th class="py-2.5 px-3 text-center">ระยะเวลาจริง</th><th class="py-2.5 px-3 text-right">ต้นทุน / หน่วย</th><th class="py-2.5 px-3 text-center">ผลประเมิน</th><th class="py-2.5 px-3 text-right">จัดการ</th></tr></thead><tbody class="divide-y divide-slate-200">' + candHtml + '</tbody></table></div>' +
      '</div>';
  }

  function openModal(sourceType, refId) {
    if (!bridge || !global.FMMS_CONTRACTOR_EVAL_MODAL) return;
    const sess = bridge.getSession();
    if (!sess || Number(sess.roleLevel || 0) < 2) {
      bridge.showToast('สิทธิ์ไม่เพียงพอ', 'เฉพาะผู้ควบคุมงาน (ระดับ 2), บัญชี (2.5) หรือผู้บริหาร (ระดับ 3) เท่านั้น', 'warning');
      return;
    }
    const cand = buildCompletedCandidates().find(function(c) { return c.sourceType === sourceType && String(c.refId) === String(refId); });
    if (cand) global.FMMS_CONTRACTOR_EVAL_MODAL.populateAndShow(cand, UNITS, calcMetrics);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!bridge || !global.FMMS_CONTRACTOR_EVAL_MODAL) return;
    const btn = document.getElementById('evSaveBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ กำลังบันทึก...'; }
    try {
      const raw = global.FMMS_CONTRACTOR_EVAL_MODAL.readFormValues();
      const m = calcMetrics(raw);
      const sess = bridge.getSession() || {};
      const fullEv = Object.assign({}, raw, {
        EvalID: raw.EvalID || ('EVAL-' + Date.now().toString().slice(-6)),
        PlannedDays: m.plannedDays, ActualDays: m.actualDays, DelayDays: m.delayDays,
        CostPerUnit: m.costPerUnit, EstCostPerUnit: m.estCostPerUnit,
        TotalScore: m.totalScore, Grade: m.grade, Recommendation: m.rec,
        EvaluatedBy: (sess.fullName || 'Supervisor') + (sess.userId ? ' (' + sess.userId + ')' : ''),
        EvaluatedAt: new Date().toISOString()
      });
      const res = await bridge.post('saveContractorEvaluation', { evaluation: fullEv });
      const saved = (res && res.ok && res.evaluation) ? res.evaluation : fullEv;
      const list = getEvaluations();
      const idx = list.findIndex(function(x) { return (x.EvalID && x.EvalID === saved.EvalID) || (x.SourceType === saved.SourceType && x.RefID === saved.RefID); });
      if (idx >= 0) list[idx] = saved; else list.unshift(saved);
      bridge.persist();
      global.FMMS_CONTRACTOR_EVAL_MODAL.closeModal();
      renderView();
      bridge.showToast('บันทึกผลประเมินสำเร็จ!', saved.ContractorName + ' ได้เกรด ' + saved.Grade + ' (' + saved.TotalScore + '/100) • ฿' + fmtMoney(saved.CostPerUnit) + '/' + saved.WorkUnit, 'success');
    } catch (err) {
      bridge.showToast('บันทึกไม่สำเร็จ', (err && err.message) || 'เกิดข้อผิดพลาดในการบันทึกผลประเมิน', 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '💾 บันทึกผลประเมิน'; }
    }
  }

  function exportCSV() {
    const evals = buildBenchmarkRows(getEvaluations()).filtered;
    const headers = ['EvalID', 'ประเภทงาน', 'รหัสอ้างอิง', 'ชื่องาน', 'ผู้รับเหมา', 'วันเริ่ม', 'แผนเสร็จ', 'เสร็จจริง', 'วันแผน', 'วันจริง', 'ต่างจากแผน(วัน)', 'ปริมาณ', 'หน่วย', 'งบประเมิน', 'จ่ายจริง', 'บาทต่อหน่วย', 'คะแนนรวม', 'เกรด', 'คำแนะนำ', 'หมายเหตุ'];
    const safeCell = function(v) {
      const s = (global.FMMS_SECURITY && global.FMMS_SECURITY.sanitizeCsvCell) ? global.FMMS_SECURITY.sanitizeCsvCell(v) : String(v == null ? '' : v);
      return '"' + String(s).replace(/"/g, '""') + '"';
    };
    const lines = [headers.map(safeCell).join(',')];
    evals.forEach(function(e) {
      lines.push([e.EvalID, e.SourceType, e.RefID, e.RefTitle, e.ContractorName, e.StartDate, e.PlannedEndDate, e.ActualEndDate, e.PlannedDays, e.ActualDays, e.DelayDays, e.WorkQty, e.WorkUnit, e.EstCost, e.ActualCost, e.CostPerUnit, e.TotalScore, e.Grade, e.Recommendation, e.EvaluatorNotes].map(safeCell).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'FMMS_Contractor_Evaluations_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
  }

  global.FMMS_CONTRACTOR_EVAL = {
    init: function(b) { bridge = b; },
    renderView: renderView,
    setFilter: function(type, val) { if (type === 'unit') filterUnit = val; else filterSource = val; renderView(); },
    openModal: openModal,
    closeModal: function() { if (global.FMMS_CONTRACTOR_EVAL_MODAL) global.FMMS_CONTRACTOR_EVAL_MODAL.closeModal(); },
    refreshPreview: function() { if (global.FMMS_CONTRACTOR_EVAL_MODAL) global.FMMS_CONTRACTOR_EVAL_MODAL.updateLivePreview(calcMetrics); },
    handleSubmit: handleSubmit,
    printSingle: function(evalId) {
      const ev = getEvaluations().find(function(x) { return String(x.EvalID) === String(evalId); });
      if (ev && global.FMMS_CONTRACTOR_EVAL_A4) global.FMMS_CONTRACTOR_EVAL_A4.printEvaluationA4(ev, bridge && bridge.getOrgName());
    },
    printBenchmark: function() {
      const bm = buildBenchmarkRows(getEvaluations());
      if (global.FMMS_CONTRACTOR_EVAL_A4) global.FMMS_CONTRACTOR_EVAL_A4.printBenchmarkA4(bm.rows, filterUnit, bridge && bridge.getOrgName());
    },
    exportCSV: exportCSV
  };
})(window);
