# PROJECT_STATUS.md — FMMS Enterprise (Data MA TWPP)

- **App Name:** Facility Maintenance Management System (FMMS Enterprise)
- **Entity ID:** `ENT-TWP`
- **Profile:** Profile A — Zero-Build WebApp (HTML5 + Vanilla ES6+ + Tailwind CDN) + Google Apps Script (GAS)
- **Current Release:** `v3.2.1-ENT (2026-12-29)`
- **Master Standard Alignment:** Antigravity WebApp Master Standard `v2.2.7`
- **Lifecycle Stage:** `Staging` (Ready for GAS New Version Deploy & GitHub Pages Push → `Production`)

---

## [ROLLBACK PLAYBOOK] (< 2-Minute Recovery Checkpoint)
- **Previous Stable Git Commit:** `6f2d510` (`v3.1.6-ENT`) | Prior Baseline: `737bafe` (`v3.1.5-ENT`)
- **Previous Stable GAS Deployment URL:** `https://script.google.com/macros/s/AKfycbwfBDxHrVGtMuWjz1FkP0B8eL83jAp66E-JYFvB7EvQs_QjZnXnteLKUspE4dAEGpFM/exec`
- **How to Rollback (< 2 min):**
  1. **GAS Backend:** Open Apps Script → **Deploy > Manage deployments > Edit (✏️) > Version:** select prior known-good version → **Deploy**.
  2. **Frontend:** Run `git revert HEAD` (or `git checkout 5c76d66`) and `git push origin main`.
- **Important Deploy Reminder:** Every `.gs` update requires **Deploy > Manage deployments > Edit > Version: New version > Deploy** (`Execute as: Me`, `Who has access: Anyone`).

---

## [SCHEMA LOCK] Google Sheets (`Data MA TWPP` — 10 Tabs)
> **Rule:** Never alter existing column order or delete existing columns. Append new columns on the right only (`is_deleted`, `deleted_at`, `deleted_by`) via idempotent `migrateSchema(dryRun)`.

1. `Users` — `UserID, Username, PasswordHash, FullName, RoleLevel, Department, Phone, Status, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy, LastLoginAt` (+ Soft-Delete cols on right)
2. `Tasks` — `TaskID, DocVersion, Type, Category, Title, Location, Description, InitialAnalysis, MaterialsRequired, CostRefIDs, Priority, Status, AssignedContractorID, AssignedContractorName, SupervisorID, SupervisorName, EstCost, ActualCost, BeforeImgURL, AfterImgURL, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy, IdempotencyKey` (+ Soft-Delete cols on right)
3. `Preventive_Schedules` — `ScheduleID, DocVersion, EquipmentCode, EquipmentName, Category, Location, Frequency, NextDueDate, AssignedTeam, ChecklistItems, Status, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy`
4. `Approval_Memos` — `MemoID, DocVersion, TaskID, DocReference, Subject, EstimatedBudget, ReasonRationale, CostBreakdownJSON, VendorName, VendorQuotationURL, SupervisorRemark, RequestedBy, RequestedAt, ApprovedBy, ApproverName, ApprovalDate, ApprovalStatus, ExecutiveComment, UpdatedAt, UpdatedBy` (+ Soft-Delete cols on right)
5. `Cost_References` — `CostRefID, RefVersion, Category, ItemCode, ItemName, Specification, Unit, StandardUnitPrice, LaborRate, TotalStandardCost, PreferredVendor, EffectiveDate, Status, UpdatedAt, UpdatedBy`
6. `Document_Revisions` — `RevisionID, DocumentID, DocumentType, VersionNumber, ChangeReason, ChangedByUserID, ChangedByName, ChangedByRole, Timestamp, BeforeSnapshotJSON, AfterSnapshotJSON`
7. `System_Logs` — `LogID, Timestamp, UserID, OperatorName, RoleLevel, Action, TargetID, DocVersion, Details, BeforeState, AfterState, ClientInfo, Status`
8. `System_Settings` — `SettingKey, SettingValue, Description, UpdatedAt, UpdatedBy, OperatorName`
9. `Pilot_Projects` — `ProjectID, DocVersion, ContractNo, ContractTitle, Category, Location, ContractorName, ContractorPhone, TotalBudget, RetentionPercent, RetentionAmount, PaymentMode, StartDate, EndDate, WarrantyMonths, ContractFileURL, Status, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy` (+ Soft-Delete cols on right)
10. `Project_Milestones` — `MilestoneID, ProjectID, MilestoneNo, MilestoneTitle, Description, Percentage, Amount, RetentionDeducted, NetPayable, DueDate, WorkStatus, PaymentStatus, InspectionDate, InspectorName, InspectorNotes, InspectionPhotosJSON, PaymentDate, PaidBy, PaymentSlipURL, PaymentVoucherNo, UpdatedAt, UpdatedBy` (+ Soft-Delete cols on right)
11. `Security_Audit_Log` — `timestamp, event_type, actor_masked, entity_id, action, status, detail` (Append-Only, Zero PII)
12. `Contractor_Evaluations` — `EvalID, SourceType, RefID, RefTitle, ContractorName, Category, StartDate, PlannedEndDate, ActualEndDate, PlannedDays, ActualDays, DelayDays, WorkQty, WorkUnit, EstCost, ActualCost, CostPerUnit, EstCostPerUnit, ScoreQuality, ScoreTimeliness, ScoreValue, ScoreSafety, TotalScore, Grade, Recommendation, EvaluatorNotes, EvaluatedBy, EvaluatedAt, UpdatedAt, UpdatedBy` (+ Soft-Delete cols)

---

## [DONE]
- **`v3.2.1-ENT (2026-12-29)` — Uncropped A4 Field Photo Evidence Fix (Frontend-Only Patch, Zero GAS Redeploy):**
  - Updated `renderPhotoRows()` in `assets/a4-templates.js` from cramped `height:54px; object-fit:cover` to full uncropped `object-fit:contain` in balanced 2–3 column Semantic `<table>` rows (`max-height: 145–190px`, `break-inside: avoid`) with click-to-zoom preview.
- **`v3.2.1-ENT (2026-12-29)` — Contractor Performance Evaluation & Cost-per-Unit Benchmark Report (GAS + Frontend Full Release):**
  - **Backend (`ContractorEval.gs` + `Code.gs`):** Added append-only `Contractor_Evaluations` sheet schema, `saveContractorEvaluation` (Role >= 2 RBAC, LockService < 1s, Formula-Injection Shield, server-side KPI/grade calculation) and `deleteContractorEvaluation` (Role >= 3 Soft-Delete).
  - **Frontend (`assets/contractor-eval.js` + `assets/contractor-eval-a4.js`):** Added Executive Sub-Tab `⭐ ประเมินผลงานผู้รับเหมา` + quick evaluation buttons on Completed Tasks & Pilot Projects; supports flexible units (`ตร.ม.`, `เมตร`, `จุด`, `ชุด`, `เครื่อง`, `รายการ`), live Actual vs Planned Days, `฿/หน่วย` comparison, 4-dimension weighted Grade (`A/B/C/D`), Contractor Benchmark comparison table, Formal Thai A4 Reports (TH Sarabun Semantic `<table>`), and UTF-8 BOM CSV export.
- **`v3.2.1-ENT (2026-12-29)` — Zero-Trust Security Hardening (GAS + Frontend Full Sync):**
  - **Backend (`Code.gs`):** Blocked unauthenticated `GET ?action=bootstrap`, removed `bootstrap` from `publicActions` (now strictly requires HMAC-SHA256 Session Token via `doPost`), removed `spreadsheetId`/`driveFolderId` from public `doGet`/`pingHealth`, and stripped secret keys from `System_Settings` for non-Admin users.
  - **Frontend (`index.html`, `app.js`):** Removed public "สแกน QR ตั้งค่าเครื่องใหม่" and API URL inputs from Landing Page & Login overlay (restricted strictly to Admin Role 3 post-login), blocked public `?gas=`/`?g=`/`?provision=` Phishing overrides, enforced strict `https://script.google.com/macros/s/<ID>/exec` domain whitelist, and switched `syncFromGasBackend()` to authenticated `POST bootstrap` post-login only.
- **`v3.2.1-ENT (2026-12-29)` — Pastel Minimal × Bento Grid UI & Show/Hide Password Toggle (Frontend-Only Release, Zero GAS Redeploy Needed):**
  - Added accessible `44x44px` Show/Hide eye toggle buttons (`FMMS_THEME.togglePassword`) on `#loginPassword`, `#cfgLineToken`, and auto-enhanced password inputs.
  - Upgraded `assets/theme-pastel.css` to Pastel Minimal × Bento Grid High-Contrast Flat Widgets (`24px` rounded cards, Deep Forest `#264336` hero KPI card, warm canvas `#F3ECE6`, zero heavy borders/shadows, Light & Dark mode).
- **`v3.1.0-ENT (2026-12-29)` — Master Standard v2.2.7 Upgrade (3-Step Security Shield, Dual User Manual & UI Visual Craft):**
  - **Group 1 (`[SEC-API-SHIELD]` & `[SEC-ALERT-RECOVER]`):** Created modular `SecurityShield.gs` (`<= 340` lines) + wired `Code.gs` with HMAC-SHA256 signed tokens (`issueSignedSessionToken`/`verifySessionToken`), server-side RBAC on every `doPost`, per-user rate limit (`30 req/min`), Sheet & CSV formula-injection sanitizer, strict upload MIME/extension/size allowlist (`<= 10 MB`, blocks `.html/.svg/.js/.exe`), Zero Stack Trace leak, `Security_Audit_Log` + throttled Admin alerts, `nightlySecurityWatchdog()`, `SYSTEM_LOCKDOWN` kill-switch (`activateEmergencyLockdown`), and `nightlyBackupSheets()` (`99_System_Backups`). Added XSS escaping in `showUserTaskWelcomePopup` and 30-min Idle Auto-Logout (`assets/security-hygiene.js`).
  - **Group 2 (`[USER-MANUAL-REQUIRED]`):** Created full 7-part Thai `USER_MANUAL.md` at project root + In-App Help Modal (`❓ คู่มือการใช้งาน` + A4 print) in `assets/user-manual.js` written in clear human Thai (`humanizer`).
  - **Group 3 (`nipon-devhub-ui` v2.2.6):** Enhanced `assets/theme-pastel.css` & `assets/ui-states.js` with Functional Motion Only (removed idle pulses), clean 1px horizontal table dividers, `tabular-nums`, uniform 44px form inputs, zero pure `#000000` on screen UI, and Skeleton loading bars.
- **`v3.0.0-ENT (2026-12-24)` — Full Master Standard v2.2.4 Upgrade (Phases 1–4):**
  - **Phase 1 (P0 Security & PDPA):** Removed conflicting `src/main.js` override, removed all 12 client-side plaintext passwords, enforced Server-Side Auth via GAS `handleLogin` + `CacheService` Brute-Force Lockout (5 tries / 300s) + `resetAuthLockout()`, masked PII in `localStorage`, added CSP meta tag, `.gitignore`, PDPA Privacy Notice badge + 4-point modal (`assets/pdpa-guard.js`), and anti-National-ID input guard.
  - **Phase 2 (P1 GAS Backend & Multi-User):** Upgraded `Code.gs` with Soft-Delete (`is_deleted`, `deleted_at`, `deleted_by` — 0 `deleteRow` / 0 `deleteSheet`), moved Drive image uploads outside `LockService` (`tryLock(10000)` < 1s hold), converted all per-cell `setValue` calls to Batch `setValues()`, added `pingHealth` + uniform `{ ok, code, message, data, meta }` envelope, added `CacheService` multi-user `heartbeatPresence` / `acquireLock` / `releaseLock`, and added idempotent `migrateSchema(dryRun)` with auto-backup.
  - **Phase 3 (P2 Pastel Minimal UI, A4 Tables, Sync Guard & A11y):** Applied **Nipon DevHub Pastel Minimal** (`#FFF8F5`, `#FCF2EB`, `#264336`, Pastel Sage/Peach/Butter) + **Dark Mode** (`#17130F`), switched fonts to whitelisted `Sarabun` + `Source Code Pro` (kept approved `qrcodejs`/`html5-qrcode`), added `viewport-fit=cover` + `safe-area-inset-*` + `aria-label` enhancer (`assets/a11y-theme.js`), rebuilt all 3 A4 Print Templates into **Semantic HTML `<table>` + single-family `Sarabun`** (`assets/a4-templates.js`) with `await document.fonts.ready`, and added Persistent Sync Status Pill + 4-trigger Sync Reminder Popup + Offline Queue + numeric SemVer Soft Refresh Banner (`assets/sync-guard.js`).
  - **Phase 4 (P3 Governance & QA):** Synchronized `v3.0.0-ENT (2026-12-24)` across `version.json`, `package.json`, `env.js`, `assets/config.js`, `index.html`, `app.js`, `Code.gs`, and `PROJECT_STATUS.md`; upgraded `verify_standards.js` to Master Standard v2.2.4.
- **`v2.9.4-ENT (2026-11-14)`:** Personal Task Welcome Modal & LINE Messaging API Push Alert integration.

---

## [KNOWN ISSUES]
- Legacy monolith files (`app.js`, `index.html`, `Code.gs`) remain above 500 lines; new capabilities are extracted under `assets/` (`<= 300` lines each) following the **Strangler Rule** to guarantee zero regressions while migrating incrementally.
- `.env` is ignored via `.gitignore`; `SPREADSHEET_ID` and `DRIVE_FOLDER_ID` should be confirmed in Google Apps Script **Project Settings > Script Properties** (or bound spreadsheet auto-detection).

---

## [NEXT STEP]
1. Deploy updated `Code.gs` in Google Apps Script (**Manage deployments > Edit > New version > Deploy**).
2. Run `migrateSchema(false)` once from GAS Editor (auto-backs up Sheet to Drive, then appends `is_deleted`, `deleted_at`, `deleted_by` columns on the right).
3. Push repository changes (`git add . && git commit -m "feat(release): v3.0.0-ENT Master Standard v2.2.4 upgrade" && git push origin main`) to publish on GitHub Pages.
4. Probe live `?action=pingHealth` and verify Login + PDPA Modal + Sync Pill + A4 Print on production URL.
