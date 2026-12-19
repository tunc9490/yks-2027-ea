(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_error_vault_v1';
  const IDB_NAME = 'yks_ea_error_media_v1';
  const IDB_VERSION = 1;
  const IDB_STORE = 'error_photos';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MAX_IMAGE_DIM = 1024;
  const JPEG_QUALITY = 0.8;

  const SUBJECTS = [
    'TYT/AYT Matematik',
    'Geometri',
    'TYT Türkçe',
    'Tarih',
    'Coğrafya',
    'Felsefe/Din',
    'AYT Edebiyat',
    'TYT Fen'
  ];

  // 5 verbal EA subjects eligible for "3 Benzer Özgün Soru Üret & Havuza Ekle"
  const VERBAL_EA_MAP = {
    'AYT Edebiyat': 'AYT Edebiyat',
    'Tarih': 'AYT Tarih-1',
    'Coğrafya': 'AYT Coğrafya-1',
    'TYT Türkçe': 'TYT Dil Bilgisi',
    'Felsefe/Din': 'TYT Sosyal'
  };

  const VERBAL_EA_TARGET_SUBJECTS = Object.values(VERBAL_EA_MAP);

  const FILTER_TABS = [
    { id: 'all', label: 'Tümü' },
    { id: 'mat_geo', label: 'Matematik/Geo' },
    { id: 'turkce', label: 'Türkçe' },
    { id: 'tarih', label: 'Tarih' },
    { id: 'cografya', label: 'Coğrafya' },
    { id: 'edebiyat', label: 'Edebiyat' },
    { id: 'felsefe_din', label: 'Felsefe/Din' },
    { id: 'graduated', label: '🎓 Mezun Olanlar' }
  ];

  const memoryImages = new Map();
  let dbPromise = null;
  let globalListenersBound = false;

  const uiState = {
    activeFilter: 'all',
    draft: null, // { imageDataUrl, width, height, subject, topic, solution, note, aiGenerated, aiBusy, aiError }
    reviewQueue: [], // array of item ids
    reviewIndex: 0,
    reviewRevealed: false,
    reviewActive: false,
    busySimilarId: ''
  };

  let cropperState = {
    open: false,
    callback: null,
    img: null,
    canvas: null,
    ctx: null,
    modal: null,
    drawRect: { x: 0, y: 0, w: 0, h: 0 },
    selection: null, // { x, y, w, h } in canvas CSS coordinates
    dragging: false,
    startX: 0,
    startY: 0,
    keydownHandler: null
  };

  // =========================================================================
  // 1. SAFE HELPERS
  // =========================================================================

  function getGlobalScope() {
    if (typeof window !== 'undefined') return window;
    return globalThis;
  }

  function getLocalStorage() {
    const g = getGlobalScope();
    try {
      if (g && g.localStorage) return g.localStorage;
    } catch (e) {}
    return null;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function notify(message, type) {
    const g = getGlobalScope();
    if (g && typeof g.showToast === 'function') {
      try {
        g.showToast(message, type || 'info');
      } catch (e) {}
    }
  }

  function generateId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${Date.now()}_${rand}`;
  }

  function normalizeSubject(raw) {
    const val = String(raw || '').trim();
    if (SUBJECTS.includes(val)) return val;
    const low = val.toLocaleLowerCase('tr-TR');
    if (low.includes('geometri') || low === 'geo') return 'Geometri';
    if (low.includes('mat')) return 'TYT/AYT Matematik';
    if (low.includes('edebiyat') || low.includes('edb')) return 'AYT Edebiyat';
    if (low.includes('tarih') || low.includes('tar')) return 'Tarih';
    if (low.includes('coğrafya') || low.includes('cografya') || low.includes('coğ')) return 'Coğrafya';
    if (low.includes('felsefe') || low.includes('din') || low.includes('sosyal')) return 'Felsefe/Din';
    if (low.includes('türkçe') || low.includes('turkce') || low.includes('dil bilgisi') || low.includes('paragraf')) return 'TYT Türkçe';
    if (low.includes('fen') || low.includes('fizik') || low.includes('kimya') || low.includes('biyoloji')) return 'TYT Fen';
    return 'TYT/AYT Matematik';
  }

  function stripDataUrlPrefix(dataUrl) {
    const str = String(dataUrl || '');
    const commaIdx = str.indexOf(',');
    return commaIdx >= 0 ? str.slice(commaIdx + 1) : str;
  }

  function formatDateTr(ms) {
    if (!ms || !Number.isFinite(Number(ms))) return '—';
    const d = new Date(Number(ms));
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}.${month}.${d.getFullYear()}`;
  }

  function formatRemainingBadge(item, nowMs) {
    if (!item) return '';
    if (item.status === 'graduated') {
      return {
        text: '🎓 Mezun Oldu',
        cls: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60'
      };
    }
    const next = Number(item.nextReviewAt) || 0;
    const diff = next - nowMs;
    if (diff <= 0) {
      return {
        text: '🔁 Tekrar Zamanı!',
        cls: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60'
      };
    }
    const days = Math.max(1, Math.ceil(diff / DAY_MS));
    const stageLabel = item.reviewStage >= 1 ? '+7 Gün Aşaması' : '+3 Gün Aşaması';
    return {
      text: `⏳ ${days} gün sonra (${stageLabel})`,
      cls: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60'
    };
  }

  function parseJsonLoose(rawText) {
    const cleaned = String(rawText || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      const objStart = cleaned.indexOf('{');
      const objEnd = cleaned.lastIndexOf('}');
      if (objStart >= 0 && objEnd > objStart) {
        try { return JSON.parse(cleaned.slice(objStart, objEnd + 1)); } catch (e2) {}
      }
      const arrStart = cleaned.indexOf('[');
      const arrEnd = cleaned.lastIndexOf(']');
      if (arrStart >= 0 && arrEnd > arrStart) {
        try { return JSON.parse(cleaned.slice(arrStart, arrEnd + 1)); } catch (e3) {}
      }
      return null;
    }
  }

  // =========================================================================
  // 2. INDEXEDDB MEDIA STORE (yks_ea_error_media_v1 / error_photos)
  //    Never touches yks_ea_media_v1.
  // =========================================================================

  function openMediaDb() {
    const g = getGlobalScope();
    if (!g || !g.indexedDB || typeof g.indexedDB.open !== 'function') {
      return Promise.resolve(null);
    }
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = g.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target && ev.target.result;
          if (db && !db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = (ev) => resolve(ev.target.result || null);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  function putImage(key, dataUrl) {
    if (!key) return Promise.resolve(false);
    const strVal = String(dataUrl || '');
    memoryImages.set(key, strVal);
    return openMediaDb().then((db) => {
      if (!db) return true;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(strVal, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function getImage(key) {
    if (!key) return Promise.resolve(null);
    if (memoryImages.has(key)) {
      return Promise.resolve(memoryImages.get(key));
    }
    return openMediaDb().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => {
            const val = req.result || null;
            if (val) memoryImages.set(key, val);
            resolve(val);
          };
          req.onerror = () => resolve(null);
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  function removeImage(key) {
    if (!key) return Promise.resolve(true);
    memoryImages.delete(key);
    return openMediaDb().then((db) => {
      if (!db) return true;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).delete(key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function listImageKeys() {
    const memKeys = Array.from(memoryImages.keys());
    return openMediaDb().then((db) => {
      if (!db) return memKeys;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).getAllKeys();
          req.onsuccess = () => {
            const idbKeys = Array.isArray(req.result) ? req.result.map(String) : [];
            const merged = Array.from(new Set([...idbKeys, ...memKeys]));
            resolve(merged);
          };
          req.onerror = () => resolve(memKeys);
        } catch (e) {
          resolve(memKeys);
        }
      });
    });
  }

  // =========================================================================
  // 3. METADATA CRUD & SPACED REPETITION (yks_ea_error_vault_v1)
  // =========================================================================

  function normalizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || '').trim();
    if (!id) return null;
    const createdAt = Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now();
    const status = raw.status === 'graduated' ? 'graduated' : 'active';
    const reviewStage = Number.isInteger(Number(raw.reviewStage)) ? Math.max(0, Number(raw.reviewStage)) : 0;
    const nextReviewAt = status === 'graduated'
      ? null
      : (Number.isFinite(Number(raw.nextReviewAt)) && Number(raw.nextReviewAt) > 0
          ? Number(raw.nextReviewAt)
          : createdAt + 3 * DAY_MS);

    return {
      id,
      subject: normalizeSubject(raw.subject),
      topic: String(raw.topic || '').trim(),
      note: String(raw.note || '').trim(),
      solution: String(raw.solution || '').trim(),
      imageKey: raw.imageKey ? String(raw.imageKey) : '',
      createdAt,
      reviewStage,
      nextReviewAt,
      status,
      lastReviewedAt: Number.isFinite(Number(raw.lastReviewedAt)) ? Number(raw.lastReviewedAt) : null,
      aiGenerated: !!raw.aiGenerated,
      similarCount: Math.max(0, Number(raw.similarCount) || 0)
    };
  }

  function readRawItems() {
    const ls = getLocalStorage();
    if (!ls) return [];
    try {
      const raw = ls.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeItem).filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function writeRawItems(list) {
    const ls = getLocalStorage();
    if (!ls) return false;
    try {
      const sanitized = (Array.isArray(list) ? list : []).map((it) => {
        const copy = { ...it };
        // Never persist raw base64 images inside localStorage
        delete copy.imageDataUrl;
        return copy;
      });
      ls.setItem(STORAGE_KEY, JSON.stringify(sanitized));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getItems() {
    return readRawItems().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function getDueItems(nowMs) {
    const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    return readRawItems()
      .filter((it) => it.status !== 'graduated' && it.nextReviewAt !== null && Number(it.nextReviewAt) <= now)
      .sort((a, b) => Number(a.nextReviewAt) - Number(b.nextReviewAt));
  }

  function saveItem(data) {
    const input = data && typeof data === 'object' ? data : {};
    const list = readRawItems();
    const id = input.id ? String(input.id).trim() : generateId('err');
    const createdAt = Number.isFinite(Number(input.createdAt)) ? Number(input.createdAt) : Date.now();
    const status = input.status === 'graduated' ? 'graduated' : 'active';
    const reviewStage = Number.isInteger(Number(input.reviewStage)) ? Math.max(0, Number(input.reviewStage)) : 0;
    const nextReviewAt = status === 'graduated'
      ? null
      : (Number.isFinite(Number(input.nextReviewAt)) && Number(input.nextReviewAt) > 0
          ? Number(input.nextReviewAt)
          : createdAt + 3 * DAY_MS);

    let imageKey = input.imageKey ? String(input.imageKey) : '';
    if (input.imageDataUrl) {
      if (!imageKey) imageKey = `ev_img_${id}`;
      putImage(imageKey, input.imageDataUrl);
    }

    const item = normalizeItem({
      id,
      subject: input.subject || 'TYT/AYT Matematik',
      topic: input.topic || '',
      note: input.note || '',
      solution: input.solution || '',
      imageKey,
      createdAt,
      reviewStage,
      nextReviewAt,
      status,
      lastReviewedAt: input.lastReviewedAt || null,
      aiGenerated: !!input.aiGenerated,
      similarCount: Number(input.similarCount) || 0
    });

    const existingIdx = list.findIndex((x) => x.id === item.id);
    if (existingIdx >= 0) {
      list[existingIdx] = item;
    } else {
      list.push(item);
    }
    writeRawItems(list);
    render();
    return item;
  }

  function updateItem(id, patch) {
    const targetId = String(id || '').trim();
    if (!targetId || !patch || typeof patch !== 'object') return null;
    const list = readRawItems();
    const idx = list.findIndex((x) => x.id === targetId);
    if (idx === -1) return null;

    const current = list[idx];
    const nextPatch = { ...patch };
    let imageKey = nextPatch.imageKey !== undefined ? String(nextPatch.imageKey || '') : current.imageKey;

    if (nextPatch.imageDataUrl) {
      if (!imageKey) imageKey = `ev_img_${current.id}`;
      putImage(imageKey, nextPatch.imageDataUrl);
      delete nextPatch.imageDataUrl;
    }

    const merged = normalizeItem({
      ...current,
      ...nextPatch,
      id: current.id,
      imageKey
    });

    list[idx] = merged;
    writeRawItems(list);
    render();
    return merged;
  }

  function deleteItem(id) {
    const targetId = String(id || '').trim();
    if (!targetId) return false;
    const list = readRawItems();
    const idx = list.findIndex((x) => x.id === targetId);
    if (idx === -1) return false;

    const removed = list[idx];
    list.splice(idx, 1);
    writeRawItems(list);
    if (removed && removed.imageKey) {
      removeImage(removed.imageKey);
    }
    if (uiState.reviewActive) {
      uiState.reviewQueue = uiState.reviewQueue.filter((qId) => qId !== targetId);
      if (uiState.reviewQueue.length === 0) {
        uiState.reviewActive = false;
        uiState.reviewIndex = 0;
        uiState.reviewRevealed = false;
      } else if (uiState.reviewIndex >= uiState.reviewQueue.length) {
        uiState.reviewIndex = uiState.reviewQueue.length - 1;
        uiState.reviewRevealed = false;
      }
    }
    render();
    return true;
  }

  function advanceReview(id, solved, nowMs) {
    const targetId = String(id || '').trim();
    if (!targetId) return null;
    const now = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    const list = readRawItems();
    const idx = list.findIndex((x) => x.id === targetId);
    if (idx === -1) return null;

    const item = { ...list[idx] };
    if (solved === true) {
      if (item.reviewStage === 0) {
        item.reviewStage = 1;
        item.status = 'active';
        item.nextReviewAt = now + 7 * DAY_MS;
      } else {
        item.reviewStage = 2;
        item.status = 'graduated';
        item.nextReviewAt = null;
      }
    } else {
      item.reviewStage = 0;
      item.status = 'active';
      item.nextReviewAt = now + 3 * DAY_MS;
    }
    item.lastReviewedAt = now;

    const normalized = normalizeItem(item);
    list[idx] = normalized;
    writeRawItems(list);
    render();
    return normalized;
  }

  // =========================================================================
  // 4. IMAGE COMPRESSION & 1-SECOND FAST CANVAS CROPPER
  // =========================================================================

  function computeScaledSize(srcW, srcH, maxDim) {
    const w = Math.max(1, Math.round(Number(srcW) || 1));
    const h = Math.max(1, Math.round(Number(srcH) || 1));
    const limit = Math.max(1, Number(maxDim) || MAX_IMAGE_DIM);
    if (w <= limit && h <= limit) return { width: w, height: h };
    if (w >= h) {
      return { width: limit, height: Math.max(1, Math.round((h * limit) / w)) };
    }
    return { width: Math.max(1, Math.round((w * limit) / h)), height: limit };
  }

  function compressCanvasRegion(img, sx, sy, sw, sh) {
    const safeSx = Math.max(0, Math.min(img.naturalWidth - 1, Math.round(sx)));
    const safeSy = Math.max(0, Math.min(img.naturalHeight - 1, Math.round(sy)));
    const safeSw = Math.max(1, Math.min(img.naturalWidth - safeSx, Math.round(sw)));
    const safeSh = Math.max(1, Math.min(img.naturalHeight - safeSy, Math.round(sh)));

    const { width: outW, height: outH } = computeScaledSize(safeSw, safeSh, MAX_IMAGE_DIM);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const octx = outCanvas.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, outW, outH);
    octx.drawImage(img, safeSx, safeSy, safeSw, safeSh, 0, 0, outW, outH);
    const dataUrl = outCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
    return { dataUrl, width: outW, height: outH, mimeType: 'image/jpeg' };
  }

  function sourceToDataUrl(source) {
    return new Promise((resolve, reject) => {
      if (!source) {
        reject(new Error('Görsel kaynağı boş.'));
        return;
      }
      if (typeof source === 'string') {
        resolve(source);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Görsel dosyası okunamadı.'));
      reader.readAsDataURL(source);
    });
  }

  function loadImageElement(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
      img.src = dataUrl;
    });
  }

  function closeCropper() {
    if (cropperState.keydownHandler && typeof window !== 'undefined') {
      window.removeEventListener('keydown', cropperState.keydownHandler);
    }
    if (cropperState.modal && cropperState.modal.parentNode) {
      cropperState.modal.parentNode.removeChild(cropperState.modal);
    }
    cropperState = {
      open: false,
      callback: null,
      img: null,
      canvas: null,
      ctx: null,
      modal: null,
      drawRect: { x: 0, y: 0, w: 0, h: 0 },
      selection: null,
      dragging: false,
      startX: 0,
      startY: 0,
      keydownHandler: null
    };
  }

  function drawCropperCanvas() {
    const { canvas, ctx, img, selection } = cropperState;
    if (!canvas || !ctx || !img) return;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cw, ch);

    const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;
    cropperState.drawRect = { x: dx, y: dy, w: dw, h: dh };

    ctx.drawImage(img, dx, dy, dw, dh);

    if (selection && selection.w >= 4 && selection.h >= 4) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
      // Top
      ctx.fillRect(dx, dy, dw, Math.max(0, selection.y - dy));
      // Bottom
      ctx.fillRect(dx, selection.y + selection.h, dw, Math.max(0, dy + dh - (selection.y + selection.h)));
      // Left
      ctx.fillRect(dx, selection.y, Math.max(0, selection.x - dx), selection.h);
      // Right
      ctx.fillRect(selection.x + selection.w, selection.y, Math.max(0, dx + dw - (selection.x + selection.w)), selection.h);

      // Crisp border & corner handles
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 3;
      ctx.strokeRect(selection.x, selection.y, selection.w, selection.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(selection.x, selection.y, selection.w, selection.h);
      ctx.setLineDash([]);

      const corners = [
        [selection.x, selection.y],
        [selection.x + selection.w, selection.y],
        [selection.x, selection.y + selection.h],
        [selection.x + selection.w, selection.y + selection.h]
      ];
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2;
      corners.forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  function showCropperModal(img, callback) {
    closeCropper();

    const modal = document.createElement('div');
    modal.id = 'evCropperModal';
    modal.className = 'fixed inset-0 z-[70] flex flex-col justify-center bg-slate-950/90 p-3 sm:p-5 backdrop-blur-sm';
    modal.innerHTML = `
      <div class="mx-auto flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl max-h-[94vh]">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 sm:px-5">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-extrabold text-white">✂️ 1 Saniyelik Hızlı Kırpma</h3>
            <p class="text-[14px] text-slate-300">Sadece sorunun etrafını sürükleyerek seç veya tek tıkla tamamını kullan.</p>
          </div>
          <button id="evCropCancelTopBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-700 px-3.5 py-2 text-[15px] font-bold text-slate-200 hover:bg-slate-800 transition">✕ Vazgeç</button>
        </div>
        <div class="relative flex flex-1 items-center justify-center bg-slate-950 p-2 sm:p-4 overflow-hidden min-h-[260px]">
          <canvas id="evCropperCanvas" class="max-h-[58vh] w-full max-w-full cursor-crosshair rounded-xl border border-slate-800" style="touch-action:none;"></canvas>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3 sm:px-5">
          <button id="evCropResetBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-700 px-4 py-2.5 text-[15px] font-bold text-slate-200 hover:bg-slate-800 transition">↺ Seçimi Temizle</button>
          <div class="flex flex-wrap items-center gap-2">
            <button id="evCropUseFullBtn" type="button" class="min-h-[48px] rounded-xl bg-slate-700 px-4 py-2.5 text-[15px] font-extrabold text-white hover:bg-slate-600 transition">🖼️ Tamamını Kullan</button>
            <button id="evCropApplyBtn" type="button" class="min-h-[48px] rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow hover:bg-indigo-700 transition">✂️ Seçili Alanı Kırp &amp; Kullan</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const canvas = modal.querySelector('#evCropperCanvas');
    const vw = Math.max(300, Math.min(860, (window.innerWidth || 900) - 48));
    const vh = Math.max(260, Math.min(540, Math.round((window.innerHeight || 700) * 0.56)));
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');

    cropperState = {
      open: true,
      callback,
      img,
      canvas,
      ctx,
      modal,
      drawRect: { x: 0, y: 0, w: 0, h: 0 },
      selection: null,
      dragging: false,
      startX: 0,
      startY: 0,
      keydownHandler: (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCropper();
        }
      }
    };

    window.addEventListener('keydown', cropperState.keydownHandler);
    drawCropperCanvas();

    const toCanvasPoint = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const sx = canvas.width / Math.max(1, rect.width);
      const sy = canvas.height / Math.max(1, rect.height);
      const dr = cropperState.drawRect;
      const x = Math.max(dr.x, Math.min(dr.x + dr.w, (clientX - rect.left) * sx));
      const y = Math.max(dr.y, Math.min(dr.y + dr.h, (clientY - rect.top) * sy));
      return { x, y };
    };

    const startDrag = (clientX, clientY) => {
      const pt = toCanvasPoint(clientX, clientY);
      cropperState.dragging = true;
      cropperState.startX = pt.x;
      cropperState.startY = pt.y;
      cropperState.selection = { x: pt.x, y: pt.y, w: 0, h: 0 };
      drawCropperCanvas();
    };

    const moveDrag = (clientX, clientY) => {
      if (!cropperState.dragging) return;
      const pt = toCanvasPoint(clientX, clientY);
      const x = Math.min(cropperState.startX, pt.x);
      const y = Math.min(cropperState.startY, pt.y);
      const w = Math.abs(pt.x - cropperState.startX);
      const h = Math.abs(pt.y - cropperState.startY);
      cropperState.selection = { x, y, w, h };
      drawCropperCanvas();
    };

    const endDrag = () => {
      cropperState.dragging = false;
    };

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { if (canvas.setPointerCapture && e.pointerId !== undefined) canvas.setPointerCapture(e.pointerId); } catch (err) {}
      startDrag(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!cropperState.dragging) return;
      e.preventDefault();
      moveDrag(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    const finalize = (useFull) => {
      const cb = cropperState.callback;
      const sel = cropperState.selection;
      const dr = cropperState.drawRect;
      const targetImg = cropperState.img;
      let result;
      if (useFull || !sel || sel.w < 12 || sel.h < 12 || dr.w < 1 || dr.h < 1) {
        result = compressCanvasRegion(targetImg, 0, 0, targetImg.naturalWidth, targetImg.naturalHeight);
      } else {
        const scaleX = targetImg.naturalWidth / dr.w;
        const scaleY = targetImg.naturalHeight / dr.h;
        const sx = (sel.x - dr.x) * scaleX;
        const sy = (sel.y - dr.y) * scaleY;
        const sw = sel.w * scaleX;
        const sh = sel.h * scaleY;
        result = compressCanvasRegion(targetImg, sx, sy, sw, sh);
      }
      closeCropper();
      if (typeof cb === 'function') {
        cb(result);
      }
    };

    modal.querySelector('#evCropCancelTopBtn').addEventListener('click', closeCropper);
    modal.querySelector('#evCropResetBtn').addEventListener('click', () => {
      cropperState.selection = null;
      drawCropperCanvas();
    });
    modal.querySelector('#evCropUseFullBtn').addEventListener('click', () => finalize(true));
    modal.querySelector('#evCropApplyBtn').addEventListener('click', () => finalize(false));
  }

  function triggerFilePickerForCallback(callback) {
    if (typeof document === 'undefined') return;
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.style.display = 'none';
    inp.addEventListener('change', () => {
      const file = inp.files && inp.files[0];
      if (inp.parentNode) inp.parentNode.removeChild(inp);
      if (file) openCropperForCallback(file, callback);
    });
    document.body.appendChild(inp);
    inp.click();
  }

  function openCropperForCallback(sourceOrCallback, maybeCallback) {
    if (typeof sourceOrCallback === 'function') {
      triggerFilePickerForCallback(sourceOrCallback);
      return Promise.resolve(null);
    }
    const source = sourceOrCallback;
    const callback = maybeCallback;
    if (typeof document === 'undefined') {
      return Promise.reject(new Error('Kırpıcı yalnızca tarayıcı ortamında çalışır.'));
    }
    return sourceToDataUrl(source)
      .then(loadImageElement)
      .then((img) => {
        showCropperModal(img, callback);
        return true;
      })
      .catch((err) => {
        notify(err && err.message ? err.message : 'Görsel açılamadı.', 'error');
        return false;
      });
  }

  // =========================================================================
  // 5. AI SOLUTION & VERBAL EA SIMILAR QUESTION GENERATION (window.YksAI)
  // =========================================================================

  async function extractSolutionWithAI() {
    if (!uiState.draft || !uiState.draft.imageDataUrl) {
      notify('Önce bir soru fotoğrafı seç veya yapıştır.', 'info');
      return;
    }
    const g = getGlobalScope();
    if (!g.YksAI || typeof g.YksAI.generate !== 'function') {
      uiState.draft.aiError = 'AI motoru (window.YksAI) hazır değil. Fotoğrafı kendi notunla kaydedebilirsin.';
      render();
      return;
    }

    uiState.draft.aiBusy = true;
    uiState.draft.aiError = '';
    render();

    const base64Data = stripDataUrlPrefix(uiState.draft.imageDataUrl);
    const prompt = [
      'Görseldeki YKS (TYT/AYT) sorusunu dikkatlice incele.',
      `Ders alanını ŞU LİSTEDEN tam olarak biri seç: ${SUBJECTS.join(', ')}.`,
      'Yalnızca geçerli bir JSON nesnesi döndür (markdown/ek açıklama yok):',
      '{"ders":"TYT/AYT Matematik","konu":"Kısa ve net konu etiketi","cozum":"Adım adım anlaşılır çözüm mantığı ve doğru cevap"}'
    ].join('\n');

    try {
      const { text } = await g.YksAI.generate({
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
          { text: prompt }
        ],
        feature: 'error_vault_solve',
        temperature: 0.2,
        maxOutputTokens: 1200,
        timeoutMs: 60000
      });

      const parsed = parseJsonLoose(text);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if (parsed.ders) uiState.draft.subject = normalizeSubject(parsed.ders);
        if (parsed.konu) uiState.draft.topic = String(parsed.konu).trim().slice(0, 80);
        if (parsed.cozum) uiState.draft.solution = String(parsed.cozum).trim();
        uiState.draft.aiGenerated = true;
        notify('AI çözüm ve konu etiketi dolduruldu ✓', 'success');
      } else {
        uiState.draft.solution = String(text || '').trim();
        uiState.draft.aiGenerated = true;
        notify('AI çözüm metni eklendi. Ders ve konu etiketini kontrol et.', 'info');
      }
    } catch (err) {
      uiState.draft.aiError = err && err.message ? err.message : 'AI çözümü alınamadı.';
      notify(uiState.draft.aiError, 'error');
    } finally {
      if (uiState.draft) uiState.draft.aiBusy = false;
      render();
    }
  }

  function getGlobalQuestionsPool() {
    const g = getGlobalScope();
    try {
      if (typeof questions !== 'undefined' && Array.isArray(questions)) return questions;
    } catch (e) {}
    const ls = getLocalStorage();
    if (!ls) return [];
    try {
      const parsed = JSON.parse(ls.getItem(QUESTIONS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveGlobalQuestionsPool(list) {
    const ls = getLocalStorage();
    if (ls) {
      try { ls.setItem(QUESTIONS_KEY, JSON.stringify(list)); } catch (e) {}
    }
    const g = getGlobalScope();
    try { if (g && typeof g.renderHome === 'function') g.renderHome(); } catch (e) {}
    try { if (g && typeof g.renderSettings === 'function') g.renderSettings(); } catch (e) {}
  }

  function validateSimilarQuestions(rawText, mappedDers, topic) {
    const parsed = parseJsonLoose(rawText);
    const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.questions) ? parsed.questions : []);
    const sinav = mappedDers.startsWith('TYT') ? 'TYT' : 'AYT';
    const baseTs = Date.now();
    const out = [];

    list.forEach((q, idx) => {
      if (!q || typeof q.soru !== 'string' || !q.soru.trim()) return;
      if (!Array.isArray(q.siklar) || q.siklar.length !== 5) return;
      const ans = Number(q.dogru_cevap);
      if (!Number.isInteger(ans) || ans < 0 || ans > 4) return;
      const ders = VERBAL_EA_TARGET_SUBJECTS.includes(q.ders) ? q.ders : mappedDers;
      const rawExpl = Array.isArray(q.sik_aciklamalari) ? q.sik_aciklamalari : [];
      out.push({
        id: `ai_ev_${baseTs}_${idx}`,
        sinav: ders.startsWith('TYT') ? 'TYT' : 'AYT',
        ders,
        konu: (typeof q.konu === 'string' && q.konu.trim()) ? q.konu.trim() : (topic || `${ders} Tekrar`),
        zorluk: ['kolay', 'orta', 'zor'].includes(q.zorluk) ? q.zorluk : 'orta',
        kaynak: 'ai',
        kaynak_not: 'Hata Defteri Benzer Soru — Gemini AI',
        soru: q.soru.trim(),
        siklar: q.siklar.map((s) => String(s || '').trim()),
        dogru_cevap: ans,
        sik_aciklamalari: q.siklar.map((_, sIdx) => {
          const ex = rawExpl[sIdx];
          return (typeof ex === 'string' && ex.trim())
            ? ex.trim()
            : (sIdx === ans ? 'Doğru cevap.' : 'Bu seçenek sorunun aradığı bilgiyi karşılamıyor.');
        }),
        konu_ozeti: typeof q.konu_ozeti === 'string' ? q.konu_ozeti.trim() : ''
      });
    });

    if (out.length === 0) {
      throw new Error('Üretilen benzer sorular şema doğrulamasından geçemedi.');
    }
    return out;
  }

  async function generateSimilarQuestions(itemId) {
    const item = readRawItems().find((x) => x.id === itemId);
    if (!item) return;
    const mappedDers = VERBAL_EA_MAP[item.subject];
    if (!mappedDers) {
      notify('Benzer soru üretimi 5 sözel EA dersi için destekleniyor.', 'info');
      return;
    }
    const g = getGlobalScope();
    if (!g.YksAI || typeof g.YksAI.generate !== 'function') {
      notify('AI motoru (window.YksAI) hazır değil.', 'error');
      return;
    }

    uiState.busySimilarId = itemId;
    render();

    const sinav = mappedDers.startsWith('TYT') ? 'TYT' : 'AYT';
    const contextText = [
      item.topic ? `Konu: ${item.topic}` : '',
      item.note ? `Öğrenci notu: ${item.note}` : '',
      item.solution ? `Çözüm özeti: ${item.solution.slice(0, 600)}` : ''
    ].filter(Boolean).join('\n');

    const prompt = [
      'Sen 2027 YKS Eşit Ağırlık MEB müfredatına hakim uzman bir ÖSYM soru yazarısın.',
      `Aşağıdaki hata defteri kaydına benzer kazanımda TAM OLARAK 3 adet özgün çoktan seçmeli soru üret.`,
      `Sınav: ${sinav} | Ders: ${mappedDers}`,
      contextText ? contextText : `Konu: ${mappedDers} temel kazanımları`,
      'ÇIKTI KURALI: Yalnızca geçerli bir JSON dizisi ([...]) döndür. Her eleman:',
      `{"id":"ai_ev_1","sinav":"${sinav}","ders":"${mappedDers}","konu":"${item.topic || mappedDers}","zorluk":"orta","kaynak":"ai","kaynak_not":"Hata Defteri Benzer Soru — Gemini AI","soru":"Net soru kökü","siklar":["A","B","C","D","E"],"dogru_cevap":0,"sik_aciklamalari":["A","B","C","D","E"],"konu_ozeti":"Kısa özet"}`
    ].join('\n');

    try {
      const { text } = await g.YksAI.generate({
        prompt,
        feature: 'quiz_gen',
        temperature: 0.7,
        maxOutputTokens: 3000,
        timeoutMs: 60000
      });

      const generated = validateSimilarQuestions(text, mappedDers, item.topic);
      const pool = getGlobalQuestionsPool();
      pool.push(...generated);
      saveGlobalQuestionsPool(pool);
      updateItem(itemId, { similarCount: (item.similarCount || 0) + generated.length });
      notify(`${generated.length} benzer özgün soru soru havuzuna eklendi!`, 'success');
    } catch (err) {
      notify(err && err.message ? err.message : 'Benzer sorular üretilemedi.', 'error');
    } finally {
      uiState.busySimilarId = '';
      render();
    }
  }

  // =========================================================================
  // 6. ZOOM HELPER
  // =========================================================================

  function openZoom(src) {
    if (!src) return;
    const g = getGlobalScope();
    if (g && typeof g.openImageZoom === 'function') {
      g.openImageZoom(src);
      return;
    }
    const modal = document.getElementById('imageZoomModal');
    const target = document.getElementById('imageZoomTarget');
    if (modal && target) {
      target.src = src;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  }

  // =========================================================================
  // 7. FILTERING & UI RENDERING (#v22ErrorVaultSlot)
  // =========================================================================

  function matchesFilter(item, filterId) {
    if (filterId === 'all') return true;
    if (filterId === 'graduated') return item.status === 'graduated';
    if (filterId === 'mat_geo') return item.subject === 'TYT/AYT Matematik' || item.subject === 'Geometri';
    if (filterId === 'turkce') return item.subject === 'TYT Türkçe';
    if (filterId === 'tarih') return item.subject === 'Tarih';
    if (filterId === 'cografya') return item.subject === 'Coğrafya';
    if (filterId === 'edebiyat') return item.subject === 'AYT Edebiyat';
    if (filterId === 'felsefe_din') return item.subject === 'Felsefe/Din';
    return true;
  }

  function hydrateSlotImages(slot) {
    if (!slot) return;
    slot.querySelectorAll('img[data-ev-img-key]').forEach((imgEl) => {
      const key = imgEl.getAttribute('data-ev-img-key');
      if (!key) return;
      getImage(key).then((dataUrl) => {
        if (!imgEl.isConnected) return;
        if (dataUrl) {
          imgEl.src = dataUrl;
          imgEl.classList.remove('hidden');
          const placeholder = imgEl.parentElement && imgEl.parentElement.querySelector('[data-ev-img-placeholder]');
          if (placeholder) placeholder.classList.add('hidden');
        } else {
          imgEl.classList.add('hidden');
          const placeholder = imgEl.parentElement && imgEl.parentElement.querySelector('[data-ev-img-placeholder]');
          if (placeholder) {
            placeholder.textContent = 'Fotoğraf bulunamadı';
            placeholder.classList.remove('hidden');
          }
        }
      });
    });
  }

  function renderDraftHtml(draft) {
    if (!draft) return '';
    return `
      <div id="evDraftCard" class="rounded-2xl border-2 border-indigo-300 bg-indigo-50/40 p-4 sm:p-5 space-y-4 dark:border-indigo-800 dark:bg-indigo-950/20">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">🆕 Yeni Hata Kaydı</h3>
            <p class="text-[14px] text-slate-600 dark:text-slate-300">Görsel 1024px JPEG olarak sıkıştırıldı (${draft.width}×${draft.height} px). İstersen AI kullanmadan 0 token ile hemen kaydet.</p>
          </div>
          <button id="evDraftCancelBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition">✕ İptal</button>
        </div>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div class="min-w-0 space-y-2.5">
            <div class="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
              <img id="evDraftPreviewImg" src="${escapeHtml(draft.imageDataUrl)}" alt="Kırpılmış soru" class="mx-auto max-h-72 w-full cursor-zoom-in rounded-lg object-contain" />
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="evDraftRecropBtn" type="button" class="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition">✂️ Yeniden Kırp</button>
              <button id="evDraftAiSolveBtn" type="button" ${draft.aiBusy ? 'disabled' : ''} class="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-[15px] font-bold text-white shadow-sm hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 transition">
                ${draft.aiBusy ? '⏳ AI Çözüyor...' : '🤖 AI ile Çözüm ve Konu Etiketi Çıkar'}
              </button>
            </div>
            ${draft.aiError ? `<p class="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[14px] font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">${escapeHtml(draft.aiError)}</p>` : ''}
          </div>

          <div class="min-w-0 space-y-3">
            <label class="block">
              <span class="block text-[14px] font-bold text-slate-700 dark:text-slate-200">Ders</span>
              <select id="evDraftSubject" class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                ${SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${draft.subject === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
              </select>
            </label>
            <label class="block">
              <span class="block text-[14px] font-bold text-slate-700 dark:text-slate-200">Konu Etiketi</span>
              <input id="evDraftTopic" type="text" value="${escapeHtml(draft.topic)}" placeholder="Örn: Türev, Üçgende Alan, Servet-i Fünun..." class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </label>
            <label class="block">
              <span class="block text-[14px] font-bold text-slate-700 dark:text-slate-200">Çözüm (Tekrarda gizlenir)</span>
              <textarea id="evDraftSolution" rows="4" placeholder="Çözüm adımlarını yazabilir veya üstteki AI butonunu kullanabilirsin..." class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white">${escapeHtml(draft.solution)}</textarea>
            </label>
            <label class="block">
              <span class="block text-[14px] font-bold text-slate-700 dark:text-slate-200">Kendi Notun (İsteğe Bağlı)</span>
              <input id="evDraftNote" type="text" value="${escapeHtml(draft.note)}" placeholder="Örn: İşaret hatası yaptım, önce kök içini sadeleştir." class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </label>
            <button id="evDraftSaveBtn" type="button" class="min-h-[48px] w-full rounded-xl bg-emerald-600 px-5 py-3 text-base font-extrabold text-white shadow-md hover:bg-emerald-700 transition">
              💾 Hata Defterine Kaydet (+3 Gün Tekrar)
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderReviewHtml(allItems) {
    if (!uiState.reviewActive || uiState.reviewQueue.length === 0) return '';
    const itemId = uiState.reviewQueue[uiState.reviewIndex];
    const item = allItems.find((x) => x.id === itemId);
    if (!item) return '';

    const total = uiState.reviewQueue.length;
    const pos = uiState.reviewIndex + 1;

    return `
      <div id="evReviewPanel" class="rounded-2xl border-2 border-rose-300 bg-white p-4 sm:p-6 shadow-md space-y-4 dark:border-rose-800 dark:bg-slate-900">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-[14px] font-extrabold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">🔁 Çözümü Gizli Tekrar • ${pos} / ${total}</span>
            <h3 class="mt-1.5 break-words text-lg font-extrabold text-slate-900 dark:text-white">${escapeHtml(item.subject)}${item.topic ? ' — ' + escapeHtml(item.topic) : ''}</h3>
          </div>
          <button id="evReviewCloseBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition">✕ Çık</button>
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-50 p-2 sm:p-3 dark:border-slate-700 dark:bg-slate-950">
          ${item.imageKey
            ? `<img data-ev-img-key="${escapeHtml(item.imageKey)}" src="" alt="Tekrar sorusu" class="ev-zoomable mx-auto max-h-[420px] w-full cursor-zoom-in rounded-lg object-contain" />
               <p data-ev-img-placeholder="1" class="py-10 text-center text-[15px] font-semibold text-slate-500 dark:text-slate-400">Fotoğraf yükleniyor...</p>`
            : `<p class="py-10 text-center text-[15px] font-semibold text-slate-500 dark:text-slate-400">Bu kayıtta fotoğraf yok.</p>`
          }
          <p class="mt-1.5 text-center text-[13px] font-semibold text-slate-500 dark:text-slate-400">🔍 Büyütmek için fotoğrafa dokun</p>
        </div>

        ${!uiState.reviewRevealed ? `
          <div id="evReviewHiddenNotice" class="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center dark:border-slate-700 dark:bg-slate-800/50">
            <p class="text-[15px] font-semibold text-slate-600 dark:text-slate-300">Önce soruyu kendin çözmeye çalış. Hazır olduğunda çözümü aç:</p>
            <button id="evRevealSolutionBtn" type="button" class="mt-3 min-h-[48px] w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-3 text-base font-extrabold text-white shadow hover:bg-indigo-700 transition">
              👀 Çözümü Göster
            </button>
          </div>
        ` : `
          <div id="evReviewSolutionBox" class="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div>
              <p class="text-[14px] font-extrabold text-emerald-800 dark:text-emerald-300">💡 Çözüm</p>
              <p class="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-900 dark:text-slate-100">${item.solution ? escapeHtml(item.solution) : 'Bu kayıt için çözüm metni girilmedi.'}</p>
            </div>
            ${item.note ? `
              <div class="border-t border-emerald-200/80 pt-2.5 dark:border-emerald-900/60">
                <p class="text-[14px] font-extrabold text-amber-800 dark:text-amber-300">📝 Notun</p>
                <p class="mt-1 break-words text-[15px] text-slate-800 dark:text-slate-200">${escapeHtml(item.note)}</p>
              </div>
            ` : ''}
          </div>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button id="evReviewFailBtn" type="button" class="min-h-[48px] rounded-xl bg-rose-600 px-5 py-3 text-base font-extrabold text-white shadow hover:bg-rose-700 transition">
              ❌ Hâlâ Takılıyorum (+3 Gün)
            </button>
            <button id="evReviewPassBtn" type="button" class="min-h-[48px] rounded-xl bg-emerald-600 px-5 py-3 text-base font-extrabold text-white shadow hover:bg-emerald-700 transition">
              ✅ Bu Sefer Kendim Çözdüm
            </button>
          </div>
        `}
      </div>
    `;
  }

  function renderItemCardHtml(item, nowMs) {
    const badge = formatRemainingBadge(item, nowMs);
    const isVerbal = !!VERBAL_EA_MAP[item.subject];
    const isBusySimilar = uiState.busySimilarId === item.id;

    return `
      <article data-ev-card-id="${escapeHtml(item.id)}" class="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="min-w-0 space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5 min-w-0">
              <span class="rounded-lg bg-indigo-50 px-2.5 py-1 text-[13px] font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${escapeHtml(item.subject)}</span>
              ${item.topic ? `<span class="break-words text-[15px] font-bold text-slate-800 dark:text-slate-100">${escapeHtml(item.topic)}</span>` : ''}
            </div>
            <span class="shrink-0 rounded-full border px-2.5 py-1 text-[12px] font-extrabold ${badge.cls}">${escapeHtml(badge.text)}</span>
          </div>

          <div class="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-700 dark:bg-slate-950">
            ${item.imageKey
              ? `<img data-ev-img-key="${escapeHtml(item.imageKey)}" src="" alt="Soru fotoğrafı" class="ev-zoomable mx-auto max-h-60 w-full cursor-zoom-in rounded-lg object-contain" />
                 <p data-ev-img-placeholder="1" class="py-8 text-center text-[14px] font-semibold text-slate-500 dark:text-slate-400">Fotoğraf yükleniyor...</p>`
              : `<p class="py-8 text-center text-[14px] font-semibold text-slate-500 dark:text-slate-400">Fotoğraf eklenmedi</p>`
            }
          </div>

          ${item.note ? `<p class="break-words rounded-xl bg-amber-50 px-3 py-2 text-[14px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"><strong>Not:</strong> ${escapeHtml(item.note)}</p>` : ''}

          ${item.solution ? `
            <details class="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/50">
              <summary class="cursor-pointer select-none text-[15px] font-bold text-indigo-700 dark:text-indigo-300">💡 Çözümü Gör</summary>
              <p class="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">${escapeHtml(item.solution)}</p>
            </details>
          ` : ''}

          <p class="text-[13px] font-medium text-slate-500 dark:text-slate-400">
            Eklendi: ${formatDateTr(item.createdAt)}${item.aiGenerated ? ' • 🤖 AI Çözümlü' : ''}${item.similarCount > 0 ? ` • ${item.similarCount} benzer soru üretildi` : ''}
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          ${isVerbal ? `
            <button type="button" data-ev-similar="${escapeHtml(item.id)}" ${isBusySimilar ? 'disabled' : ''} class="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-[14px] font-bold text-white shadow-sm hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 transition">
              ${isBusySimilar ? '⏳ Üretiliyor...' : '✨ 3 Benzer Özgün Soru Üret & Havuza Ekle'}
            </button>
          ` : '<span></span>'}
          <button type="button" data-ev-delete="${escapeHtml(item.id)}" class="min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[14px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70 transition">
            🗑️ Sil
          </button>
        </div>
      </article>
    `;
  }

  function render() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v22ErrorVaultSlot');
    if (!slot) return;

    slot.classList.remove('hidden');

    const nowMs = Date.now();
    const allItems = getItems();
    const dueItems = getDueItems(nowMs);
    const filteredItems = allItems.filter((it) => matchesFilter(it, uiState.activeFilter));

    slot.innerHTML = `
      <div class="min-w-0 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <!-- Header & Upload Action -->
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 space-y-1">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[13px] font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">v22 • 1024px Çevrimdışı Fotoğraf Deposu</span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">📸 Fotoğraflı Dijital Hata Defteri</h2>
            <p class="text-[15px] text-slate-600 dark:text-slate-300">Soru fotoğrafı çek/seç veya PC'de doğrudan <kbd class="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[13px] font-bold dark:border-slate-700 dark:bg-slate-800">Ctrl+V</kbd> ile yapıştır. 1 sn kırp, 3–7 gün sonra gizli çözümle tekrar et.</p>
          </div>
          <div class="flex w-full sm:w-auto flex-wrap gap-2">
            <input id="evPhotoFileInput" type="file" accept="image/*" class="hidden" />
            <button id="evPickPhotoBtn" type="button" class="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-base font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 transition">
              <span>📷 Fotoğraf Çek / Seç</span>
            </button>
          </div>
        </div>

        <!-- Due Review Queue Card -->
        <div id="evDueBanner" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border ${dueItems.length > 0 ? 'border-rose-300 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-950/35' : 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/25'} p-4 sm:p-5">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-extrabold ${dueItems.length > 0 ? 'text-rose-900 dark:text-rose-200' : 'text-emerald-900 dark:text-emerald-200'}">
              🔁 Tekrar Zamanı Gelenler (${dueItems.length})
            </h3>
            <p class="mt-0.5 text-[15px] ${dueItems.length > 0 ? 'text-rose-800/90 dark:text-rose-300' : 'text-emerald-800/90 dark:text-emerald-300'}">
              ${dueItems.length > 0
                ? 'Çözümler gizli kalır; önce kendin çöz, sonra "Çözümü Göster" ile kontrol et.'
                : 'Bugün tekrar zamanı gelen fotoğraflı hata kaydın yok. Harika gidiyorsun!'}
            </p>
          </div>
          <button id="evStartReviewBtn" type="button" ${dueItems.length === 0 ? 'disabled' : ''} class="min-h-[48px] w-full sm:w-auto rounded-xl bg-rose-600 px-5 py-3 text-base font-extrabold text-white shadow hover:bg-rose-700 disabled:opacity-45 disabled:cursor-not-allowed transition">
            ▶ Gizli Çözüm Tekrarını Başlat
          </button>
        </div>

        <!-- Hidden-Solution Review Panel -->
        ${renderReviewHtml(allItems)}

        <!-- Draft Creation Card -->
        ${renderDraftHtml(uiState.draft)}

        <!-- Subject Filter Chips -->
        <div class="flex flex-wrap gap-2">
          ${FILTER_TABS.map((tab) => {
            const active = uiState.activeFilter === tab.id;
            const count = allItems.filter((it) => matchesFilter(it, tab.id)).length;
            return `<button type="button" data-ev-filter="${escapeHtml(tab.id)}" class="min-h-[44px] rounded-xl px-3.5 py-2 text-[14px] font-bold transition ${
              active
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }">${escapeHtml(tab.label)} <span class="opacity-80">(${count})</span></button>`;
          }).join('')}
        </div>

        <!-- Vault Grid -->
        ${filteredItems.length === 0 ? `
          <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <p class="text-base font-bold text-slate-800 dark:text-slate-100">Bu filtrede henüz fotoğraflı hata kaydı yok.</p>
            <p class="mt-1 text-[15px] text-slate-500 dark:text-slate-400">Üstteki <strong>"📷 Fotoğraf Çek / Seç"</strong> butonunu kullan veya PC'de <kbd class="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[13px] font-bold dark:border-slate-600 dark:bg-slate-900">Ctrl+V</kbd> ile ekran görüntüsü yapıştır.</p>
          </div>
        ` : `
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            ${filteredItems.map((it) => renderItemCardHtml(it, nowMs)).join('')}
          </div>
        `}
      </div>
    `;

    bindSlotEvents(slot);
    hydrateSlotImages(slot);
  }

  function handleCroppedResult(res) {
    if (!res || !res.dataUrl) return;
    uiState.draft = {
      imageDataUrl: res.dataUrl,
      width: res.width || 0,
      height: res.height || 0,
      subject: uiState.draft ? uiState.draft.subject : 'TYT/AYT Matematik',
      topic: uiState.draft ? uiState.draft.topic : '',
      solution: uiState.draft ? uiState.draft.solution : '',
      note: uiState.draft ? uiState.draft.note : '',
      aiGenerated: uiState.draft ? uiState.draft.aiGenerated : false,
      aiBusy: false,
      aiError: ''
    };
    uiState.reviewActive = false;
    render();
    const card = document.getElementById('evDraftCard');
    if (card && typeof card.scrollIntoView === 'function') {
      setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
    }
  }

  function syncDraftFieldsFromDom(slot) {
    if (!uiState.draft || !slot) return;
    const subjEl = slot.querySelector('#evDraftSubject');
    const topicEl = slot.querySelector('#evDraftTopic');
    const solEl = slot.querySelector('#evDraftSolution');
    const noteEl = slot.querySelector('#evDraftNote');
    if (subjEl) uiState.draft.subject = normalizeSubject(subjEl.value);
    if (topicEl) uiState.draft.topic = topicEl.value;
    if (solEl) uiState.draft.solution = solEl.value;
    if (noteEl) uiState.draft.note = noteEl.value;
  }

  function bindSlotEvents(slot) {
    const fileInput = slot.querySelector('#evPhotoFileInput');
    const pickBtn = slot.querySelector('#evPickPhotoBtn');
    if (pickBtn && fileInput) {
      pickBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (file) openCropperForCallback(file, handleCroppedResult);
      });
    }

    const startReviewBtn = slot.querySelector('#evStartReviewBtn');
    if (startReviewBtn) {
      startReviewBtn.addEventListener('click', () => {
        const due = getDueItems();
        if (due.length === 0) return;
        uiState.reviewQueue = due.map((x) => x.id);
        uiState.reviewIndex = 0;
        uiState.reviewRevealed = false;
        uiState.reviewActive = true;
        render();
      });
    }

    const reviewCloseBtn = slot.querySelector('#evReviewCloseBtn');
    if (reviewCloseBtn) {
      reviewCloseBtn.addEventListener('click', () => {
        uiState.reviewActive = false;
        uiState.reviewRevealed = false;
        render();
      });
    }

    const revealBtn = slot.querySelector('#evRevealSolutionBtn');
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        uiState.reviewRevealed = true;
        render();
      });
    }

    const advanceCurrentReview = (solved) => {
      const currentId = uiState.reviewQueue[uiState.reviewIndex];
      if (!currentId) return;
      const updated = advanceReview(currentId, solved);
      if (updated) {
        if (solved) {
          notify(
            updated.status === 'graduated'
              ? '🎓 Tebrikler! Bu hata kaydı mezun oldu.'
              : 'Harika! Tekrar +7 güne planlandı.',
            'success'
          );
        } else {
          notify('Tekrar +3 güne sıfırlandı. Pes etmek yok!', 'info');
        }
      }
      if (uiState.reviewIndex < uiState.reviewQueue.length - 1) {
        uiState.reviewIndex += 1;
        uiState.reviewRevealed = false;
      } else {
        uiState.reviewActive = false;
        uiState.reviewQueue = [];
        uiState.reviewIndex = 0;
        uiState.reviewRevealed = false;
        notify('Bugünkü tekrar kuyruğu tamamlandı! 🎉', 'success');
      }
      render();
    };

    const passBtn = slot.querySelector('#evReviewPassBtn');
    if (passBtn) passBtn.addEventListener('click', () => advanceCurrentReview(true));
    const failBtn = slot.querySelector('#evReviewFailBtn');
    if (failBtn) failBtn.addEventListener('click', () => advanceCurrentReview(false));

    // Draft events
    const draftPreview = slot.querySelector('#evDraftPreviewImg');
    if (draftPreview) {
      draftPreview.addEventListener('click', () => openZoom(draftPreview.src));
    }
    const draftCancel = slot.querySelector('#evDraftCancelBtn');
    if (draftCancel) {
      draftCancel.addEventListener('click', () => {
        uiState.draft = null;
        render();
      });
    }
    const draftRecrop = slot.querySelector('#evDraftRecropBtn');
    if (draftRecrop && uiState.draft) {
      draftRecrop.addEventListener('click', () => {
        syncDraftFieldsFromDom(slot);
        openCropperForCallback(uiState.draft.imageDataUrl, handleCroppedResult);
      });
    }
    const draftAiBtn = slot.querySelector('#evDraftAiSolveBtn');
    if (draftAiBtn) {
      draftAiBtn.addEventListener('click', () => {
        syncDraftFieldsFromDom(slot);
        extractSolutionWithAI();
      });
    }
    const draftSaveBtn = slot.querySelector('#evDraftSaveBtn');
    if (draftSaveBtn) {
      draftSaveBtn.addEventListener('click', () => {
        syncDraftFieldsFromDom(slot);
        if (!uiState.draft) return;
        const d = uiState.draft;
        uiState.draft = null;
        saveItem({
          subject: d.subject,
          topic: d.topic,
          solution: d.solution,
          note: d.note,
          imageDataUrl: d.imageDataUrl,
          aiGenerated: d.aiGenerated
        });
        notify('Hata kaydı oluşturuldu! İlk tekrar +3 gün sonra planlandı.', 'success');
      });
    }

    ['#evDraftSubject', '#evDraftTopic', '#evDraftSolution', '#evDraftNote'].forEach((sel) => {
      const el = slot.querySelector(sel);
      if (el) el.addEventListener('input', () => syncDraftFieldsFromDom(slot));
      if (el && el.tagName === 'SELECT') el.addEventListener('change', () => syncDraftFieldsFromDom(slot));
    });

    // Filters
    slot.querySelectorAll('[data-ev-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.activeFilter = btn.getAttribute('data-ev-filter') || 'all';
        render();
      });
    });

    // Similar 3 questions
    slot.querySelectorAll('[data-ev-similar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ev-similar');
        if (id) generateSimilarQuestions(id);
      });
    });

    // Delete
    slot.querySelectorAll('[data-ev-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ev-delete');
        if (!id) return;
        deleteItem(id);
        notify('Hata kaydı ve fotoğrafı silindi.', 'info');
      });
    });

    // Zoom thumbnails
    slot.querySelectorAll('.ev-zoomable').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        if (imgEl.src) openZoom(imgEl.src);
      });
    });
  }

  function bindGlobalListeners() {
    if (globalListenersBound || typeof window === 'undefined') return;
    globalListenersBound = true;

    window.addEventListener('paste', (e) => {
      if (cropperState.open) return;
      const viewErrors = typeof document !== 'undefined' ? document.getElementById('view-errors') : null;
      if (!viewErrors || viewErrors.classList.contains('hidden')) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it && it.type && it.type.indexOf('image/') === 0) {
          const blob = it.getAsFile();
          if (blob) {
            e.preventDefault();
            openCropperForCallback(blob, handleCroppedResult);
            notify('Ekran görüntüsü yapıştırıldı! Kırpma çerçevesi açılıyor...', 'info');
            return;
          }
        }
      }
    });
  }

  // =========================================================================
  // 8. PUBLIC API (window.YksErrorVault) & INIT
  // =========================================================================

  const api = {
    STORAGE_KEY,
    IDB_NAME,
    IDB_STORE,
    getItems,
    getDueItems,
    saveItem,
    updateItem,
    deleteItem,
    getImage,
    listImageKeys,
    advanceReview,
    openCropperForCallback,
    render
  };

  const g = getGlobalScope();
  if (g) g.YksErrorVault = api;

  function init() {
    bindGlobalListeners();
    render();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
