/**
 * ============================================================================
 * FMMS ENTERPRISE - MODULAR APPLICATION ENTRY POINT (main.js)
 * ============================================================================
 * Orchestrates all decomposed services, views, and components into window.FMMS
 * with full backwards-compatibility.
 */
import { state, DEFAULT_CONFIG, STORAGE_KEYS, loadConfig, saveConfig, syncConfigInputs } from './core/config.js';
import { getText, setText, getVal, setVal, showOverlay, hideOverlay, showToast } from './utils/dom.js';
import { formatCurrency, formatThaiDateTime, getIsoNow, getYearMonthStr, escapeHtml } from './utils/formatters.js';
import { pingConnection, postToGasBackend, broadcastLocalChange, updateConnectionUI } from './services/gasApi.js';
import { getCurrentActor, selectRoleForLogin, openLoginModal, closeLoginModal, handleLoginSubmit, logout, switchView, showAccessDeniedModal, closeAccessDeniedModal } from './services/auth.js';
import { compressImageClientSide, openImagePreviewModal, closeImagePreviewModal, normalizeImageUrl } from './services/imageService.js';
import { testLineAlert } from './services/lineAlert.js';
import { showUserTaskWelcomePopup, closeUserTaskWelcomeModal } from './components/welcomeModal.js';

console.log('🚀 FMMS Enterprise Modular Kernel Loaded (v2.9.4-ENT)');

// Export as ES Module
export {
  state,
  DEFAULT_CONFIG,
  STORAGE_KEYS,
  loadConfig,
  saveConfig,
  syncConfigInputs,
  pingConnection,
  postToGasBackend,
  broadcastLocalChange,
  updateConnectionUI,
  getCurrentActor,
  selectRoleForLogin,
  openLoginModal,
  closeLoginModal,
  handleLoginSubmit,
  logout,
  switchView,
  showAccessDeniedModal,
  closeAccessDeniedModal,
  compressImageClientSide,
  openImagePreviewModal,
  closeImagePreviewModal,
  normalizeImageUrl,
  testLineAlert,
  showUserTaskWelcomePopup,
  closeUserTaskWelcomeModal,
  showToast,
  formatCurrency,
  formatThaiDateTime,
  getIsoNow,
  getYearMonthStr,
  escapeHtml
};

// Bind to window.FMMS for direct HTML inline event handlers
if (typeof window !== 'undefined') {
  window.FMMS = window.FMMS || {};
  Object.assign(window.FMMS, {
    state,
    DEFAULT_CONFIG,
    STORAGE_KEYS,
    loadConfig,
    saveConfig,
    syncConfigInputs,
    pingConnection,
    postToGasBackend,
    broadcastLocalChange,
    updateConnectionUI,
    getCurrentActor,
    selectRoleForLogin,
    openLoginModal,
    closeLoginModal,
    handleLoginSubmit,
    logout,
    switchView,
    showAccessDeniedModal,
    closeAccessDeniedModal,
    compressImageClientSide,
    openImagePreviewModal,
    closeImagePreviewModal,
    normalizeImageUrl,
    testLineAlert: () => testLineAlert(postToGasBackend),
    showUserTaskWelcomePopup,
    closeUserTaskWelcomeModal,
    showToast,
    formatCurrency,
    formatThaiDateTime,
    getIsoNow,
    getYearMonthStr,
    escapeHtml
  });
}
