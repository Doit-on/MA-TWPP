/**
 * Client-Side Image Auto-Compression & Gallery Service (< 200 lines)
 */
import { showOverlay, setText } from '../utils/dom.js';

export function normalizeImageUrl(url) {
  if (!url) return '';
  const s = String(url).trim();
  if (!s || s === '-' || s === 'undefined' || s === 'null') return '';
  if (s.startsWith('data:image')) return s;
  if (s.startsWith('http://') || s.startsWith('https://')) {
    if (s.includes('drive.google.com')) {
      const match = s.match(/id=([a-zA-Z0-9_-]+)/) || s.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return `https://lh3.googleusercontent.com/d/${match[1]}=s1600`;
      }
    }
    return s;
  }
  return s;
}

export function compressImageClientSide(file, maxWidth = 1600, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('ไฟล์ที่เลือกไม่ใช่รูปภาพ'));
    }

    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          dataUrl: dataUrl,
          width: width,
          height: height,
          originalSize: file.size,
          compressedSize: Math.round((dataUrl.length * 3) / 4)
        });
      };
      img.onerror = () => reject(new Error('ไม่สามารถโหลดภาพเพื่อบีบอัดได้'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('เกิดข้อผิดพลาดในการอ่านไฟล์'));
    reader.readAsDataURL(file);
  });
}

export function openImagePreviewModal(url, title = 'พรีวิวรูปภาพ', caption = '') {
  const modal = document.getElementById('imagePreviewModal');
  const imgEl = document.getElementById('previewModalImg');
  const titleEl = document.getElementById('previewModalTitle');
  const captionEl = document.getElementById('previewModalCaption');

  if (!modal || !imgEl) return;
  imgEl.src = normalizeImageUrl(url);
  if (titleEl) titleEl.textContent = title;
  if (captionEl) captionEl.textContent = caption;

  showOverlay('imagePreviewModal');
}

export function closeImagePreviewModal() {
  const modal = document.getElementById('imagePreviewModal');
  if (modal) modal.classList.add('hidden');
}
