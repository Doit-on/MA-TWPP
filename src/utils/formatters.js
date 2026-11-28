/**
 * Formatters and Date Utilities (< 60 lines)
 */
export function getIsoNow() {
  return new Date().toISOString();
}

export function getYearMonthStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = ('0' + (d.getMonth() + 1)).slice(-2);
  return y + m;
}

export function formatThaiDateTime(isoStr) {
  if (!isoStr || isoStr === '-') return '-';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const day = d.getDate();
    const m = months[d.getMonth()];
    const yr = d.getFullYear() + 543;
    const hr = ('0' + d.getHours()).slice(-2);
    const min = ('0' + d.getMinutes()).slice(-2);
    return `${day} ${m} ${yr} ${hr}:${min} น.`;
  } catch (err) {
    console.warn('[FMMS Non-Fatal Handled]:', err);
    return isoStr;
  }
}

export function formatCurrency(num) {
  const n = Number(num || 0);
  return n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
