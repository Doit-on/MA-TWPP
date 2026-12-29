/**
 * ============================================================================
 * FMMS ENTERPRISE — CONTRACTOR PERFORMANCE & COST-PER-UNIT EVALUATION BACKEND
 * Module: ContractorEval.gs (Modular GAS Companion <= 200 lines)
 * Standards: Master Standard v2.2.7 | [GAS-LOCK-FAST] | [GAS-QUOTA-BATCH]
 *            [INPUT-VALIDATE-BOTH] | [DATA-SOFT-DELETE] | [SEC-API-SHIELD]
 * ============================================================================
 */

const ALLOWED_EVAL_UNITS = ['ตร.ม.', 'เมตร', 'จุด', 'ชุด', 'เครื่อง', 'รายการ'];

function clampEvalScore(val) {
  const n = Number(val);
  if (isNaN(n)) return 3;
  return Math.max(1, Math.min(5, Math.round(n)));
}

function calcDaysDiffIso(startIso, endIso) {
  if (!startIso || !endIso) return 0;
  const d1 = new Date(String(startIso).slice(0, 10) + 'T00:00:00');
  const d2 = new Date(String(endIso).slice(0, 10) + 'T00:00:00');
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 0;
  return Math.round((d2.getTime() - d1.getTime()) / 86400000);
}

function calcEvalMetricsServer(ev) {
  const start = String(ev.StartDate || '').slice(0, 10);
  const plannedEnd = String(ev.PlannedEndDate || '').slice(0, 10);
  const actualEnd = String(ev.ActualEndDate || '').slice(0, 10);
  const plannedDays = Math.max(1, Number(ev.PlannedDays || 0) || Math.max(1, calcDaysDiffIso(start, plannedEnd) + 1));
  const actualDays = Math.max(1, Number(ev.ActualDays || 0) || Math.max(1, calcDaysDiffIso(start, actualEnd) + 1));
  const delayDays = plannedEnd && actualEnd ? calcDaysDiffIso(plannedEnd, actualEnd) : (actualDays - plannedDays);

  const qty = Math.max(0, Number(ev.WorkQty || 0));
  const rawUnit = String(ev.WorkUnit || 'ตร.ม.').trim();
  const unit = ALLOWED_EVAL_UNITS.indexOf(rawUnit) !== -1 ? rawUnit : 'ตร.ม.';
  const estCost = Math.max(0, Number(ev.EstCost || 0));
  const actualCost = Math.max(0, Number(ev.ActualCost || 0));
  const costPerUnit = qty > 0 ? Math.round((actualCost / qty) * 100) / 100 : 0;
  const estCostPerUnit = qty > 0 ? Math.round((estCost / qty) * 100) / 100 : 0;

  const sQuality = clampEvalScore(ev.ScoreQuality);
  const sTime = clampEvalScore(ev.ScoreTimeliness);
  const sValue = clampEvalScore(ev.ScoreValue);
  const sSafety = clampEvalScore(ev.ScoreSafety);
  const totalScore = Math.round(((sQuality * 0.35 + sValue * 0.25 + sTime * 0.25 + sSafety * 0.15) / 5) * 100);

  let grade = 'D';
  if (totalScore >= 85) grade = 'A';
  else if (totalScore >= 70) grade = 'B';
  else if (totalScore >= 55) grade = 'C';

  let recommendation = String(ev.Recommendation || '').trim();
  if (!recommendation) {
    recommendation = totalScore >= 70 ? 'แนะนำจ้างต่อ' : (totalScore >= 55 ? 'เฝ้าระวัง / ปรับปรุง' : 'งดจ้าง');
  }

  return {
    start: start,
    plannedEnd: plannedEnd,
    actualEnd: actualEnd,
    plannedDays: plannedDays,
    actualDays: actualDays,
    delayDays: delayDays,
    qty: qty,
    unit: unit,
    estCost: estCost,
    actualCost: actualCost,
    costPerUnit: costPerUnit,
    estCostPerUnit: estCostPerUnit,
    sQuality: sQuality,
    sTime: sTime,
    sValue: sValue,
    sSafety: sSafety,
    totalScore: totalScore,
    grade: grade,
    recommendation: recommendation
  };
}

function handleSaveContractorEvaluation(payload, actor) {
  if (Number((actor && actor.roleLevel) || 0) < 2) {
    throw new Error('สิทธิ์ไม่เพียงพอ: เฉพาะผู้ควบคุมงาน (ระดับ 2), บัญชี (2.5) หรือผู้บริหาร/Admin (ระดับ 3) เท่านั้นที่ประเมินผลงานได้');
  }

  const ev = payload.evaluation || payload;
  const sourceType = String(ev.SourceType || 'TASK').toUpperCase() === 'PROJECT' ? 'PROJECT' : 'TASK';
  const refId = String(ev.RefID || '').trim();
  if (!refId) throw new Error('กรุณาระบุรหัสอ้างอิงใบงานหรือโครงการ (RefID)');

  const m = calcEvalMetricsServer(ev);
  const now = formatISO(new Date());
  const evaluatorName = (actor && actor.fullName) ? (actor.fullName + ' (' + actor.userId + ')') : 'Supervisor';

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error('ระบบกำลังประมวลผลรายการอื่นอยู่ กรุณาลองใหม่ในอีก 3 วินาที');
  }

  try {
    const ss = getSpreadsheet();
    let sheet = ss.getSheetByName(CONFIG.SHEETS.EVALUATIONS);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.SHEETS.EVALUATIONS);
      sheet.getRange(1, 1, 1, SCHEMAS.Contractor_Evaluations.length).setValues([SCHEMAS.Contractor_Evaluations]);
    }

    const lastRow = sheet.getLastRow();
    const numCols = SCHEMAS.Contractor_Evaluations.length;
    let existingRowIndex = -1;
    let evalId = String(ev.EvalID || '').trim();
    let evaluatedAt = now;

    if (lastRow >= 2) {
      const existingData = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
      for (let i = 0; i < existingData.length; i++) {
        const rowEvalId = String(existingData[i][0] || '').trim();
        const rowSource = String(existingData[i][1] || '').trim().toUpperCase();
        const rowRefId = String(existingData[i][2] || '').trim();
        if ((evalId && rowEvalId === evalId) || (rowSource === sourceType && rowRefId === refId)) {
          existingRowIndex = i + 2;
          evalId = rowEvalId || evalId;
          break;
        }
      }
    }

    if (!evalId) {
      evalId = 'EVAL-' + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyyMM') + '-' + String(Math.max(1, lastRow)).padStart(4, '0');
    }

    const rowValues = [
      evalId,
      sourceType,
      refId,
      String(ev.RefTitle || '').trim(),
      String(ev.ContractorName || 'ไม่ระบุผู้รับเหมา').trim(),
      String(ev.Category || 'งานซ่อมบำรุงทั่วไป').trim(),
      m.start,
      m.plannedEnd,
      m.actualEnd,
      m.plannedDays,
      m.actualDays,
      m.delayDays,
      m.qty,
      m.unit,
      m.estCost,
      m.actualCost,
      m.costPerUnit,
      m.estCostPerUnit,
      m.sQuality,
      m.sTime,
      m.sValue,
      m.sSafety,
      m.totalScore,
      m.grade,
      m.recommendation,
      String(ev.EvaluatorNotes || '').trim(),
      evaluatorName,
      evaluatedAt,
      now,
      evaluatorName
    ];

    const sanitized = sanitizeRowValues(rowValues);
    if (existingRowIndex >= 2) {
      sheet.getRange(existingRowIndex, 1, 1, numCols).setValues([sanitized]);
    } else {
      sheet.getRange(lastRow + 1, 1, 1, numCols).setValues([sanitized]);
    }

    writeAuditLog({
      userId: actor.userId,
      operatorName: actor.fullName,
      roleLevel: actor.roleLevel,
      action: existingRowIndex >= 2 ? 'UPDATE_CONTRACTOR_EVAL' : 'CREATE_CONTRACTOR_EVAL',
      targetId: evalId,
      docVersion: 'v1.0',
      details: 'ประเมินผู้รับเหมา ' + rowValues[4] + ' (' + refId + ') เกรด ' + m.grade + ' (' + m.totalScore + '/100) ต้นทุน ' + m.costPerUnit + ' บาท/' + m.unit,
      beforeState: existingRowIndex >= 2 ? 'Updated' : 'New',
      afterState: 'Grade ' + m.grade + ' | ' + m.recommendation,
      clientInfo: actor.clientInfo,
      status: 'SUCCESS'
    });

    const savedObj = {};
    for (let c = 0; c < numCols; c++) {
      savedObj[SCHEMAS.Contractor_Evaluations[c]] = rowValues[c];
    }
    return { ok: true, evalId: evalId, evaluation: savedObj };
  } finally {
    lock.releaseLock();
  }
}

function handleDeleteContractorEvaluation(payload, actor) {
  if (Number((actor && actor.roleLevel) || 0) < 3) {
    throw new Error('เฉพาะผู้บริหาร/Admin (ระดับ 3) เท่านั้นที่สามารถลบผลการประเมินได้');
  }
  const evalId = String(payload.evalId || '').trim();
  if (!evalId) throw new Error('กรุณาระบุ EvalID');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('ระบบกำลังประมวลผลรายการอื่นอยู่');
  try {
    const ss = getSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEETS.EVALUATIONS);
    if (!sheet || sheet.getLastRow() < 2) return { ok: false, message: 'ไม่พบข้อมูลผลประเมิน' };
    const ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === evalId) {
        softDeleteRow(sheet, i + 2, actor);
        return { ok: true, evalId: evalId };
      }
    }
    return { ok: false, message: 'ไม่พบรายการประเมิน ' + evalId };
  } finally {
    lock.releaseLock();
  }
}
