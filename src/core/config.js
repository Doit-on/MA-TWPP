/**
 * Application State and Environment Configuration (< 100 lines)
 */
import { getVal, setVal, setText } from '../utils/dom.js';
import { formatThaiDateTime } from '../utils/formatters.js';

const runtimeEnv = (typeof window !== 'undefined' && window.__ENV__) || {};

export const DEFAULT_CONFIG = {
  gasWebAppUrl: runtimeEnv.GAS_WEBAPP_URL || '',
  spreadsheetId: runtimeEnv.GOOGLE_SHEET_ID || '',
  driveFolderId: runtimeEnv.GOOGLE_DRIVE_FOLDER_ID || '',
  orgName: runtimeEnv.ORG_NAME || 'ฝ่ายบริหารงานวิศวกรรมและซ่อมบำรุงอาคาร (Data MA TWPP)',
  defaultRoleUser: '',
  lineToken: runtimeEnv.LINE_CHANNEL_ACCESS_TOKEN || '',
  lineTargetId: runtimeEnv.LINE_TARGET_ID || '',
  lastSavedBy: 'USR-2026-0001 (คุณนิพนธ์ - System Admin)',
  lastSavedAt: '2026-10-26T22:00:00+07:00'
};

export const STORAGE_KEYS = {
  CONFIG: 'FMMS_ENT_CONFIG_V2',
  DB_STATE: 'FMMS_ENT_DB_STATE_V2',
  SESSION: 'FMMS_ENT_SESSION_V2',
  DEVICE_ID: 'FMMS_ENT_DEVICE_ID',
  DELETED_TASKS: 'FMMS_ENT_DELETED_TASKS_V2'
};

export const state = {
  config: { ...DEFAULT_CONFIG },
  deviceId: 'DEV-0000',
  session: null,
  currentView: 'role1',
  supervisorSubTab: 'all',
  pilotSubTab: 'projects',
  activeProjectId: null,
  activeEditingItem: null,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  lastPingLatency: null,
  lastSyncAt: null,
  deletedTaskIds: [],
  db: {
    users: [],
    tasks: [],
    schedules: [],
    memos: [],
    costRefs: [],
    docRevisions: [],
    logs: [],
    settings: [],
    projects: [],
    milestones: []
  }
};

export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.config = { ...DEFAULT_CONFIG, ...parsed };
      if (!state.config.gasWebAppUrl) state.config.gasWebAppUrl = DEFAULT_CONFIG.gasWebAppUrl;
      if (!state.config.spreadsheetId) state.config.spreadsheetId = DEFAULT_CONFIG.spreadsheetId;
      if (!state.config.driveFolderId) state.config.driveFolderId = DEFAULT_CONFIG.driveFolderId;
    }
  } catch (err) {
    console.warn('[FMMS Non-Fatal Handled]:', err);
  }
  syncConfigInputs();
}

export function saveConfig() {
  localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(state.config));
  syncConfigInputs();
}

export function syncConfigInputs() {
  setVal('cfgGasUrl', state.config.gasWebAppUrl || '');
  setVal('cfgSheetId', state.config.spreadsheetId || DEFAULT_CONFIG.spreadsheetId);
  setVal('cfgDriveId', state.config.driveFolderId || DEFAULT_CONFIG.driveFolderId);
  setVal('cfgOrgName', state.config.orgName || DEFAULT_CONFIG.orgName);
  setVal('cfgDefaultRoleUser', state.config.defaultRoleUser || '');
  setVal('cfgLineToken', state.config.lineToken || '');
  setVal('cfgLineTargetId', state.config.lineTargetId || '');
  setText('cfgLastSavedBy', state.config.lastSavedBy || DEFAULT_CONFIG.lastSavedBy);
  setText('cfgLastSavedAt', formatThaiDateTime(state.config.lastSavedAt));
  setText('loginSheetIdDisplay', state.config.spreadsheetId);
  setText('loginDriveIdDisplay', state.config.driveFolderId);
  setText('landingSheetIdDisplay', state.config.spreadsheetId ? (state.config.spreadsheetId.substring(0, 10) + '...') : '-');
  setText('landingDriveIdDisplay', state.config.driveFolderId ? (state.config.driveFolderId.substring(0, 10) + '...') : '-');
  const navLink = document.getElementById('navSheetLink');
  if (navLink && state.config.spreadsheetId) {
    navLink.href = 'https://docs.google.com/spreadsheets/d/' + state.config.spreadsheetId;
  }
  const syncSheetLnk = document.getElementById('cloudSyncSheetLink');
  if (syncSheetLnk && state.config.spreadsheetId) {
    syncSheetLnk.href = 'https://docs.google.com/spreadsheets/d/' + state.config.spreadsheetId;
  }
  const syncDriveLnk = document.getElementById('cloudSyncDriveLink');
  if (syncDriveLnk && state.config.driveFolderId) {
    syncDriveLnk.href = 'https://drive.google.com/drive/folders/' + state.config.driveFolderId;
  }
}
