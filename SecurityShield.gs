/**
 * FMMS ENTERPRISE - 3-STEP CYBER SECURITY SHIELD (SecurityShield.gs)
 * Master Standard v2.2.7 ([SEC-API-SHIELD] & [SEC-ALERT-RECOVER])
 */
const SEC_CONFIG = {
  TOKEN_TTL_SEC: 36000,
  WRITE_RATE_LIMIT_MAX: 30,
  WRITE_RATE_LIMIT_WIN: 60,
  ALERT_THROTTLE_SEC: 300,
  MAX_UPLOAD_BYTES: 10 * 1024 * 1024,
  ALLOWED_MIMES: [
    'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf', 'text/csv',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ],
  ALLOWED_EXTS: ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.xlsx', '.xls', '.csv'],
  BLOCKED_EXTS: ['.html', '.htm', '.svg', '.js', '.mjs', '.exe', '.bat', '.cmd', '.ps1', '.sh']
};

// STEP 1: PREVENT
function isSystemLocked() {
  try { return PropertiesService.getScriptProperties().getProperty('SYSTEM_LOCKDOWN') === 'true'; }
  catch (err) { Logger.log('isSystemLocked error: ' + err); return false; }
}

function getSessionSecret() {
  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty('SESSION_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('SESSION_SECRET', secret);
  }
  return secret;
}

function signHmacBase64(dataStr, secret) {
  const rawSig = Utilities.computeHmacSha256Signature(dataStr, secret, Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(rawSig);
}

function issueSignedSessionToken(user) {
  const nowSec = Math.floor(Date.now() / 1000);
  const jti = Utilities.getUuid();
  const payloadObj = {
    jti: jti,
    uid: String(user.UserID || ''),
    usr: String(user.Username || ''),
    name: String(user.FullName || user.Username || ''),
    role: Number(user.RoleLevel || 1),
    ent: CONFIG.ENTITY_ID || 'ENT-TWP',
    iat: nowSec,
    exp: nowSec + SEC_CONFIG.TOKEN_TTL_SEC
  };
  const payloadB64 = Utilities.base64EncodeWebSafe(JSON.stringify(payloadObj), Utilities.Charset.UTF_8);
  const sig = signHmacBase64(payloadB64, getSessionSecret());
  const token = payloadB64 + '.' + sig;

  try {
    CacheService.getScriptCache().put('AUTH_JTI_' + jti, '1', Math.min(SEC_CONFIG.TOKEN_TTL_SEC, 21600));
  } catch (err) {
    Logger.log('JTI cache put warning: ' + err);
  }
  return token;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || token.indexOf('.') === -1) {
    return { valid: false, code: 'ERR_TOKEN_MISSING' };
  }
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false, code: 'ERR_TOKEN_MALFORMED' };

  const payloadB64 = parts[0];
  const providedSig = parts[1];
  const expectedSig = signHmacBase64(payloadB64, getSessionSecret());
  if (providedSig !== expectedSig) {
    return { valid: false, code: 'ERR_TOKEN_INVALID_SIG' };
  }

  let parsed;
  try {
    const jsonStr = Utilities.newBlob(Utilities.base64DecodeWebSafe(payloadB64)).getDataAsString('UTF-8');
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    return { valid: false, code: 'ERR_TOKEN_PARSE' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!parsed || !parsed.exp || nowSec > Number(parsed.exp)) {
    return { valid: false, code: 'ERR_TOKEN_EXPIRED' };
  }

  // Check instant revocation list (revoked tokens set AUTH_REVOKED_<jti>)
  try {
    const cache = CacheService.getScriptCache();
    if (cache.get('AUTH_REVOKED_' + parsed.jti) === '1') {
      return { valid: false, code: 'ERR_TOKEN_REVOKED' };
    }
  } catch (err) {
    Logger.log('Token revoke check warning: ' + err);
  }

  return {
    valid: true,
    actor: {
      userId: parsed.uid,
      username: parsed.usr,
      fullName: parsed.name,
      roleLevel: Number(parsed.role || 1),
      entityId: parsed.ent || CONFIG.ENTITY_ID,
      jti: parsed.jti
    }
  };
}

function revokeSessionToken(token) {
  const check = verifySessionToken(token);
  if (check.valid && check.actor && check.actor.jti) {
    try {
      const cache = CacheService.getScriptCache();
      cache.remove('AUTH_JTI_' + check.actor.jti);
      cache.put('AUTH_REVOKED_' + check.actor.jti, '1', 21600);
    } catch (err) {
      Logger.log('revokeSessionToken warning: ' + err);
    }
  }
}

function checkRateLimit(bucketKey, maxHits, windowSec) {
  try {
    const cache = CacheService.getScriptCache();
    const key = 'RL_' + String(bucketKey || 'ANON').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
    const hits = Number(cache.get(key) || '0') + 1;
    cache.put(key, String(hits), windowSec || SEC_CONFIG.WRITE_RATE_LIMIT_WIN);
    return hits <= (maxHits || SEC_CONFIG.WRITE_RATE_LIMIT_MAX);
  } catch (err) {
    Logger.log('checkRateLimit fallback: ' + err);
    return true;
  }
}

function sanitizeSheetCell(value) {
  if (typeof value !== 'string') return value;
  const trimmed = value.replace(/\r/g, '');
  return /^[=+\-@\t]/.test(trimmed) ? "'" + trimmed : trimmed;
}

function sanitizeRowValues(row) {
  if (!Array.isArray(row)) return row;
  return row.map(function(cell) { return sanitizeSheetCell(cell); });
}

function validateUploadFile(base64DataUrl, fileName) {
  if (!base64DataUrl || typeof base64DataUrl !== 'string') {
    throw new Error('ERR_UPLOAD_EMPTY: ไม่พบข้อมูลไฟล์ที่อัปโหลด');
  }

  let mimeType = 'image/jpeg';
  let base64Body = base64DataUrl;
  const headerMatch = base64DataUrl.match(/^data:([^;]+);base64,/i);
  if (headerMatch) {
    mimeType = headerMatch[1].toLowerCase().trim();
    base64Body = base64DataUrl.slice(headerMatch[0].length);
  }

  const approxBytes = Math.floor((base64Body.length * 3) / 4);
  if (approxBytes > SEC_CONFIG.MAX_UPLOAD_BYTES) {
    throw new Error('ERR_UPLOAD_TOO_LARGE: ขนาดไฟล์เกิน 10 MB');
  }

  if (SEC_CONFIG.ALLOWED_MIMES.indexOf(mimeType) === -1) {
    throw new Error('ERR_UPLOAD_MIME_DENIED: ไม่อนุญาตชนิดไฟล์ ' + mimeType);
  }

  const lowerName = String(fileName || '').toLowerCase();
  for (let i = 0; i < SEC_CONFIG.BLOCKED_EXTS.length; i++) {
    if (lowerName.endsWith(SEC_CONFIG.BLOCKED_EXTS[i])) {
      throw new Error('ERR_UPLOAD_EXT_DENIED: ไม่อนุญาตนามสกุลไฟล์อันตราย');
    }
  }

  return { mimeType: mimeType, base64Body: base64Body };
}

function verifyFileInRootFolder(fileId) {
  try {
    const rootId = getRootDriveFolder().getId();
    const file = DriveApp.getFileById(fileId);
    const parents = file.getParents();
    while (parents.hasNext()) {
      let folder = parents.next();
      let depth = 0;
      while (folder && depth < 6) {
        if (folder.getId() === rootId) return true;
        const p = folder.getParents();
        folder = p.hasNext() ? p.next() : null;
        depth++;
      }
    }
    return false;
  } catch (err) {
    Logger.log('verifyFileInRootFolder error: ' + err);
    return false;
  }
}

// STEP 2: DETECT & ALERT
function maskActorForSecurityLog(actor) {
  if (!actor) return 'ANON';
  const uid = String(actor.userId || actor.username || 'ANON');
  return uid.length > 4 ? uid.slice(0, 4) + '***' + uid.slice(-2) : uid;
}

function writeSecurityAuditLog(eventType, actor, action, status, detail) {
  try {
    const ss = getSpreadsheet();
    let sheet = ss.getSheetByName('Security_Audit_Log');
    if (!sheet) {
      sheet = ss.insertSheet('Security_Audit_Log');
      sheet.getRange(1, 1, 1, 7).setValues([['timestamp', 'event_type', 'actor_masked', 'entity_id', 'action', 'status', 'detail']]);
    }
    const row = sanitizeRowValues([
      formatISO(new Date()),
      String(eventType || 'SECURITY_EVENT'),
      maskActorForSecurityLog(actor),
      CONFIG.ENTITY_ID || 'ENT-TWP',
      String(action || '-'),
      String(status || 'INFO'),
      String(detail || '').slice(0, 240)
    ]);
    sheet.appendRow(row);
  } catch (err) {
    Logger.log('writeSecurityAuditLog error: ' + err);
  }
}

function notifyAdminSecurityAlert(eventType, summary) {
  try {
    const cache = CacheService.getScriptCache();
    const throttleKey = 'SEC_ALERT_' + String(eventType || 'GEN');
    if (cache.get(throttleKey) === '1') return;
    cache.put(throttleKey, '1', SEC_CONFIG.ALERT_THROTTLE_SEC);

    const msg = '🚨 [FMMS SECURITY ALERT - ' + (CONFIG.ENTITY_ID || 'ENT-TWP') + ']\n' +
      'เหตุการณ์: ' + eventType + '\n' +
      'รายละเอียด: ' + summary + '\n' +
      'เวลา: ' + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'dd/MM/yyyy HH:mm:ss');

    if (typeof sendLineNotification === 'function') {
      sendLineNotification(msg);
    }

    const adminEmail = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL');
    if (adminEmail && adminEmail.indexOf('@') !== -1) {
      MailApp.sendEmail(adminEmail, '[FMMS Security Alert] ' + eventType, msg);
    }
  } catch (err) {
    Logger.log('notifyAdminSecurityAlert error: ' + err);
  }
}

function nightlySecurityWatchdog() {
  const findings = [];
  try {
    const ssFile = DriveApp.getFileById(CONFIG.SPREADSHEET_ID);
    if (ssFile.getSharingAccess() !== DriveApp.Access.PRIVATE) {
      ssFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      findings.push('Reverted Spreadsheet sharing back to PRIVATE');
      writeSecurityAuditLog('PERMISSION_DRIFT', { userId: 'WATCHDOG' }, 'nightlySecurityWatchdog', 'REMEDIATED', 'Spreadsheet reverted to PRIVATE');
    }

    const rootFolder = getRootDriveFolder();
    if (rootFolder.getSharingAccess() !== DriveApp.Access.PRIVATE) {
      rootFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      findings.push('Reverted Drive Root Folder sharing back to PRIVATE');
      writeSecurityAuditLog('PERMISSION_DRIFT', { userId: 'WATCHDOG' }, 'nightlySecurityWatchdog', 'REMEDIATED', 'Drive folder reverted to PRIVATE');
    }

    // Row-drop anomaly check
    const ss = getSpreadsheet();
    const props = PropertiesService.getScriptProperties();
    const prevMap = JSON.parse(props.getProperty('WATCHDOG_ROW_COUNTS') || '{}');
    const nextMap = {};
    ['Tasks', 'Approval_Memos', 'Pilot_Projects', 'Project_Milestones', 'Users'].forEach(function(tab) {
      const sh = ss.getSheetByName(tab);
      if (!sh) return;
      const count = Math.max(0, sh.getLastRow() - 1);
      nextMap[tab] = count;
      const prev = Number(prevMap[tab] || 0);
      if (prev > 20 && (prev - count > 20 || (prev - count) / prev > 0.1)) {
        const alertText = 'Tab ' + tab + ' dropped from ' + prev + ' to ' + count + ' rows';
        findings.push(alertText);
        writeSecurityAuditLog('ROW_DROP_ANOMALY', { userId: 'WATCHDOG' }, 'nightlySecurityWatchdog', 'CRITICAL', alertText);
      }
    });
    props.setProperty('WATCHDOG_ROW_COUNTS', JSON.stringify(nextMap));

    if (findings.length > 0) {
      notifyAdminSecurityAlert('WATCHDOG_CRITICAL', findings.join(' | '));
    }
  } catch (err) {
    Logger.log('nightlySecurityWatchdog error: ' + err);
  }
  return { ok: true, findings: findings, checkedAt: formatISO(new Date()) };
}

// STEP 3: RESPOND & RECOVER
function activateEmergencyLockdown(reason, actor) {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SYSTEM_LOCKDOWN', 'true');
  props.setProperty('SESSION_SECRET', Utilities.getUuid() + '-' + Utilities.getUuid());
  const msg = String(reason || 'Manual emergency lockdown');
  writeSecurityAuditLog('SYSTEM_LOCKDOWN', actor || { userId: 'ADMIN' }, 'activateEmergencyLockdown', 'LOCKED', msg);
  notifyAdminSecurityAlert('SYSTEM_LOCKDOWN', 'ระบบเข้าสู่โหมดล็อกดาวน์ฉุกเฉิน และยกเลิกทุก Session แล้ว: ' + msg);
  return { ok: true, lockdown: true, message: 'เปิดโหมด SYSTEM_LOCKDOWN และรีเซ็ต Session ทั้งหมดแล้ว' };
}

function deactivateEmergencyLockdown(actor) {
  PropertiesService.getScriptProperties().setProperty('SYSTEM_LOCKDOWN', 'false');
  writeSecurityAuditLog('SYSTEM_LOCKDOWN_RELEASED', actor || { userId: 'ADMIN' }, 'deactivateEmergencyLockdown', 'UNLOCKED', 'System restored');
  return { ok: true, lockdown: false, message: 'ปลดล็อกโหมด SYSTEM_LOCKDOWN เรียบร้อยแล้ว' };
}

function nightlyBackupSheets() {
  const rootFolder = getRootDriveFolder();
  const backupRoot = getOrCreateSubfolder(rootFolder, '99_System_Backups');
  try { backupRoot.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) { Logger.log('Backup perm info: ' + e); }
  const ymStr = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM');
  const ymFolder = getOrCreateSubfolder(backupRoot, ymStr);
  const stamp = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyyMMdd_HHmm');
  const copyName = 'Data_MA_TWPP_BAK_' + stamp;

  const newCopy = DriveApp.getFileById(CONFIG.SPREADSHEET_ID).makeCopy(copyName, ymFolder);
  if (!newCopy || !newCopy.getId()) {
    throw new Error('ERR_BACKUP_FAILED: ไม่สามารถสร้างไฟล์สำรองได้');
  }

  // Retention: keep 7 daily copies in current month folder (prune only AFTER verifying newCopy)
  const files = [];
  const iter = ymFolder.getFiles();
  while (iter.hasNext()) {
    const f = iter.next();
    if (f.getName().indexOf('Data_MA_TWPP_BAK_') === 0) files.push(f);
  }
  files.sort(function(a, b) { return b.getDateCreated().getTime() - a.getDateCreated().getTime(); });
  for (let i = 11; i < files.length; i++) {
    try { files[i].setTrashed(true); } catch (ePrune) { Logger.log('Prune skip: ' + ePrune); }
  }

  writeSecurityAuditLog('NIGHTLY_BACKUP', { userId: 'SCHEDULER' }, 'nightlyBackupSheets', 'SUCCESS', copyName);
  return { ok: true, backupFileId: newCopy.getId(), backupName: copyName };
}
