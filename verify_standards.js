/**
 * ============================================================================
 * ANTIGRAVITY WEBAPP MASTER STANDARD v2.2.7 QUALITY GATE (verify_standards.js)
 * Automated audit: Syntax, 3-Step Cyber Security Shield, Dual User Manual,
 * PDPA, Soft-Delete, Zero-Destruction, A4 Semantic Table, UI Craft & Version Sync
 * ============================================================================
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, 'assets');

console.log('==========================================================');
console.log(' 🛡️  ANTIGRAVITY MASTER STANDARD v2.2.7 QUALITY GATE');
console.log('==========================================================\n');

const failures = [];
const warnings = [];

function pass(msg) { console.log('  ✅ ' + msg); }
function fail(msg) { console.log('  ❌ ' + msg); failures.push(msg); }

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const gas = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8');
const secGas = fs.readFileSync(path.join(ROOT, 'SecurityShield.gs'), 'utf8');
const envJs = fs.readFileSync(path.join(ROOT, 'env.js'), 'utf8');
const themeCss = fs.readFileSync(path.join(ASSETS_DIR, 'theme-pastel.css'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const verJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));

// 1. Syntax & Modular Budget Gate
console.log('1. Syntax & Modular Budget Gate');
const jsFiles = ['env.js', 'app.js', 'Code.gs', 'SecurityShield.gs', 'ContractorEval.gs'];
fs.readdirSync(ASSETS_DIR).filter(f => f.endsWith('.js')).forEach(f => jsFiles.push(path.join('assets', f)));

jsFiles.forEach(rel => {
  const full = path.join(ROOT, rel);
  const content = fs.readFileSync(full, 'utf8');
  try {
    new vm.Script(content);
    const lines = content.split('\n').length;
    if ((rel.startsWith('assets') || rel === 'SecurityShield.gs') && lines > 360) {
      fail(`Modular file ${rel} exceeds 360 lines (${lines} lines)`);
    } else {
      pass(`${rel}: valid syntax (${lines} lines)`);
    }
  } catch (err) {
    fail(`Syntax error in ${rel}: ${err.message}`);
  }
});

// 2. Cyber Security Shield Gate ([SEC-API-SHIELD] & [SEC-ALERT-RECOVER])
console.log('\n2. Cyber Security Shield 3-Step Gate (v2.2.7)');
const emptyCatches = (app.match(/catch\s*\([^)]*\)\s*\{\s*\}/g) || []).length +
                     (gas.match(/catch\s*\([^)]*\)\s*\{\s*\}/g) || []).length +
                     (secGas.match(/catch\s*\([^)]*\)\s*\{\s*\}/g) || []).length;
emptyCatches === 0 ? pass('Zero empty catch blocks across JS & GAS') : fail(`Found ${emptyCatches} empty catch blocks`);

(app.match(/PasswordPlain\s*:/g) || []).length === 0 ? pass('Zero hardcoded PasswordPlain in client app.js') : fail('Found PasswordPlain in app.js');
[app, html, envJs].reduce((a, s) => a + (s.match(/1o3NRnjg4Rd-Yo8OdwE9A1_G56aEUi18VY_3esqyUGjQ|1zOFWOfPT5L1XuLjaXlt-RQ5-zUlkoEpx/g) || []).length, 0) === 0
  ? pass('Zero hardcoded Cloud Sheet/Drive IDs in client code') : fail('Hardcoded Cloud IDs found');
/Content-Security-Policy/i.test(html) ? pass('CSP meta tag present in index.html') : fail('Missing CSP meta tag');
fs.existsSync(path.join(ROOT, '.gitignore')) ? pass('.gitignore present (protects .env)') : fail('Missing .gitignore');

/computeHmacSha256Signature/.test(secGas) && /verifySessionToken\(payload\.token\)/.test(gas)
  ? pass('HMAC-SHA256 Signed Token + Server RBAC enforced in doPost') : fail('Missing HMAC token verification in doPost');
/checkRateLimit/.test(gas) && /checkRateLimit/.test(secGas) ? pass('Per-user Write API Rate Limiting enforced') : fail('Missing Rate Limiting');
/sanitizeSheetCell/.test(secGas) && /sanitizeRowValues/.test(gas) ? pass('Sheet Formula Injection Shield active') : fail('Missing Sheet Formula Shield');
/sanitizeCsvCell/.test(app) ? pass('CSV Export Formula Injection Shield active') : fail('Missing CSV Formula Shield');
/validateUploadFile/.test(gas) && /ALLOWED_MIMES/.test(secGas) ? pass('Strict Upload MIME/Extension/Size Allowlist active') : fail('Missing Upload Allowlist');
!/stack:\s*err\.stack/.test(gas) ? pass('Zero Stack Trace leak in GAS responses') : fail('Stack trace leaked in Code.gs');
/isSystemLocked/.test(gas) && /activateEmergencyLockdown/.test(secGas) ? pass('SYSTEM_LOCKDOWN Kill-Switch active') : fail('Missing SYSTEM_LOCKDOWN');
/Security_Audit_Log/.test(secGas) && /nightlySecurityWatchdog/.test(secGas) && /nightlyBackupSheets/.test(secGas)
  ? pass('Security_Audit_Log + Nightly Watchdog + 3-2-1 Backup implemented') : fail('Missing Step 2/3 Detect & Recover');
/escapeHtml\(item\.title\)/.test(app) ? pass('XSS escapeHtml applied in Welcome Modal') : fail('Missing escapeHtml in Welcome Modal');

// 3. PDPA & Dual User Manual Gate ([PDPA-UI-MINIMIZE], [USER-MANUAL-REQUIRED])
console.log('\n3. PDPA & Dual User Manual Gate');
const pdpaJs = fs.readFileSync(path.join(ASSETS_DIR, 'pdpa-guard.js'), 'utf8');
/มาตรฐานคุ้มครองข้อมูลส่วนบุคคล \(PDPA\)/.test(pdpaJs) && /ไม่มีนโยบายขอเลขประจำตัวประชาชน/.test(pdpaJs)
  ? pass('PDPA Notice Badge + Modal + Anti-Phishing Notice present') : fail('Missing PDPA Notice');
fs.existsSync(path.join(ROOT, 'USER_MANUAL.md')) ? pass('USER_MANUAL.md exists at project root') : fail('Missing USER_MANUAL.md');
const manualMd = fs.readFileSync(path.join(ROOT, 'USER_MANUAL.md'), 'utf8');
manualMd.includes(verJson.appVersion) ? pass(`USER_MANUAL.md synced to ${verJson.appVersion}`) : fail('USER_MANUAL.md version mismatch');
/id="headerHelpBtn"/.test(html) && fs.existsSync(path.join(ASSETS_DIR, 'user-manual.js'))
  ? pass('In-App Help (❓ คู่มือการใช้งาน) + A4 Print module present') : fail('Missing In-App Help');

// 4. GAS Backend & Soft-Delete Gate
console.log('\n4. GAS Backend Architecture Gate');
(gas.match(/\.deleteRow\(/g) || []).length === 0 ? pass('Zero physical deleteRow() calls ([DATA-SOFT-DELETE])') : fail('Physical deleteRow found');
(gas.match(/\.deleteSheet\(/g) || []).length === 0 ? pass('Zero destructive deleteSheet() calls') : fail('deleteSheet found');
(gas.match(/\.setValue\(/g) || []).length === 0 ? pass('Zero per-cell setValue() — Batch setValues() only') : fail('Per-cell setValue found');
/function handlePingHealth/.test(gas) && /function migrateSchema/.test(gas) && /function resetAuthLockout/.test(gas)
  ? pass('pingHealth, migrateSchema & resetAuthLockout implemented') : fail('Missing standard GAS helpers');

// 5. UI Visual Craft, A4 Semantic Table, Sync Guard & Version Sync Gate
console.log('\n5. UI Visual Craft, A4 Export & Version Sync Gate');
const a4Js = fs.readFileSync(path.join(ASSETS_DIR, 'a4-templates.js'), 'utf8');
!/class="[^"]*(?:flex|grid)/.test(a4Js) && !/font-mono-code/.test(a4Js) && /document\.fonts\.ready/.test(a4Js)
  ? pass('A4 templates: pure Semantic <table> + single Sarabun + fonts.ready') : fail('A4 template violation');
/viewport-fit=cover/.test(html) && /fmmsSyncStatusPill/.test(html) && /fmmsThemeToggleBtn/.test(html)
  ? pass('Cross-OS viewport-fit=cover, Sync Pill & Dark Mode toggle present') : fail('Missing UI chrome controls');
/\.nd-skeleton/.test(themeCss) && /\.bento-grid/.test(themeCss) && /btnToggleLoginPassword/.test(html) && /animation:\s*none\s*!important/.test(themeCss)
  ? pass('Visual Craft: Skeleton loading + Functional Motion Only + 1px clean tables') : fail('Missing Visual Craft CSS');

const expectedVer = verJson.appVersion;
const expectedVerBare = expectedVer.replace(/^v/, '');
const expectedDate = verJson.updatedAt;
const verSynced =
  gas.includes(`VERSION: '${verJson.gasMinVersion || expectedVerBare}'`) &&
  gas.includes(`RELEASE_DATE: '${expectedDate}'`) &&
  html.includes(`${expectedVer} (${expectedDate})`) &&
  html.includes(`app.js?v=${expectedVerBare}`) &&
  app.includes(expectedVer) &&
  pkg.version === expectedVerBare.split('-')[0] &&
  fs.readFileSync(path.join(ROOT, 'PROJECT_STATUS.md'), 'utf8').includes(`${expectedVer} (${expectedDate})`);

verSynced
  ? pass(`Version synced across all targets: ${expectedVer} (${expectedDate})`)
  : fail(`Version mismatch detected (expected ${expectedVer} / ${expectedDate})`);

const onclickFns = [...new Set([...html.matchAll(/FMMS\.([a-zA-Z0-9_]+)\s*\(/g)].map(m => m[1]))];
const missingExports = onclickFns.filter(fn => !new RegExp(`\\b${fn}\\s*:`).test(app));
missingExports.length === 0
  ? pass(`Cross-File Contract verified: all ${onclickFns.length} HTML FMMS.* calls exported in app.js`)
  : fail(`Missing FMMS exports: ${missingExports.join(', ')}`);

console.log('\n==========================================================');
console.log(` RESULT: ${failures.length} FAIL | ${warnings.length} WARN`);
console.log('==========================================================\n');

process.exit(failures.length === 0 ? 0 : 1);
