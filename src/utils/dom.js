/**
 * DOM Helper Utilities (< 100 lines)
 */
export function getText(id) {
  const el = document.getElementById(id);
  return el ? el.textContent : '';
}

export function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text === null || text === undefined ? '' : text;
}

export function getVal(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

export function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val === null || val === undefined ? '' : val;
}

export function showOverlay(id, displayType) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  el.style.display = displayType || 'flex';
}

export function hideOverlay(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('hidden');
  el.style.display = 'none';
}

export function showToast(title, message, type) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  const typeStyles = {
    success: 'bg-emerald-900/90 text-white border-emerald-500',
    error: 'bg-rose-900/90 text-white border-rose-500',
    warning: 'bg-amber-900/90 text-white border-amber-500',
    info: 'bg-slate-900/90 text-white border-teal-500'
  };

  const borderClass = typeStyles[type] || typeStyles.info;
  toast.className = `max-w-sm w-full shadow-2xl rounded-xl border p-4 text-xs backdrop-blur-md transition-all duration-300 transform translate-y-2 opacity-0 flex items-start gap-3 ${borderClass}`;

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };

  toast.innerHTML = `
    <div class="text-base flex-shrink-0 mt-0.5">${icons[type] || 'ℹ️'}</div>
    <div class="flex-1 min-w-0">
      <div class="font-bold text-sm tracking-wide">${title}</div>
      <div class="text-[11px] opacity-90 mt-0.5 break-words">${message}</div>
    </div>
    <button type="button" class="text-white/60 hover:text-white text-sm leading-none ml-1">&times;</button>
  `;

  const closeBtn = toast.querySelector('button');
  if (closeBtn) {
    closeBtn.onclick = () => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    };
  }

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.remove('opacity-0', 'translate-y-2'));

  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4500);
}
