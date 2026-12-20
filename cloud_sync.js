(function () {
  'use strict';

  const PAT_KEY = 'yks_ea_gist_pat_v1';
  const GIST_ID_KEY = 'yks_ea_gist_id_v1';
  const AUTO_SYNC_KEY = 'yks_ea_sync_auto_v1';
  const INCLUDE_MEDIA_KEY = 'yks_ea_sync_include_media_v1';
  const SYNC_META_KEY = 'yks_ea_sync_meta_v1';

  const GIST_TAG = '[YKS-2027-EA-SYNC]';
  const GIST_DESCRIPTION = '[YKS-2027-EA-SYNC] YKS 2027 EA Asistanım — Gizli Bulut Senkronizasyonu';
  const CORE_FILENAME = 'yks_ea_sync_core.json';
  const MEDIA_CHUNK_PREFIX = 'yks_ea_media_chunk_';
  const MEDIA_CHUNK_RE = /^yks_ea_media_chunk_(\d+)\.json$/;
  const MAX_MEDIA_CHUNK_BYTES = 680000;
  const MAX_TOTAL_GIST_BYTES = 9200000;
  const FETCH_RETRY_DELAY_MS = 1500;
  const GISTS_API_BASE = 'https://api.github.com/gists';

  const EXACT_BLACKLIST = new Set([
    'yks_ea_gemini_api_key_v1',
    'yks_ea_gist_pat_v1',
    'yks_ea_gist_id_v1'
  ]);
  const BLACKLIST_RE = /(api_?key|pat|token|secret)/i;

  const MEDIA_STORES = [
    { dbName: 'yks_ea_error_media_v1', storeName: 'error_photos', ns: 'error_photos' },
    { dbName: 'yks_ea_media_v1', storeName: 'question_images', ns: 'question_images' }
  ];

  const ID_ARRAY_KEYS = new Set([
    'yks_ea_mock_exams_v1',
    'yks_ea_history_v1',
    'yks_ea_custom_cards_v1',
    'yks_ea_error_vault_v1',
    'yks_ea_formulas_v1',
    'yks_ea_tdk_traps_v1',
    'yks_ea_pinned_notes_v1'
  ]);

  const STATUS_RANK = {
    red: 1,
    yellow: 2,
    green: 3
  };

  let isSyncing = false;
  let patVisible = false;
  let lastTransientNotice = '';
  let lastTransientTone = 'info';

  // =========================================================================
  // 1. SAFE HELPERS
  // =========================================================================

  function getGlobalScope() {
    if (typeof window !== 'undefined') return window;
    if (typeof globalThis !== 'undefined') return globalThis;
    if (typeof self !== 'undefined') return self;
    return null;
  }

  function getStorage() {
    const g = getGlobalScope();
    try {
      if (g && g.localStorage) return g.localStorage;
    } catch (e) {}
    return null;
  }

  function getFetchFn() {
    const g = getGlobalScope();
    if (g && typeof g.fetch === 'function') return g.fetch.bind(g);
    if (typeof fetch === 'function') return fetch;
    return null;
  }

  function isOnline() {
    const g = getGlobalScope();
    const nav = (g && g.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
    if (nav && nav.onLine === false) return false;
    return true;
  }

  function readRaw(key) {
    const ls = getStorage();
    if (!ls) return null;
    try {
      return ls.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeRaw(key, value) {
    const ls = getStorage();
    if (!ls) return false;
    try {
      ls.setItem(key, String(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function removeRaw(key) {
    const ls = getStorage();
    if (!ls) return false;
    try {
      ls.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  function readJson(key, fallback) {
    const raw = readRaw(key);
    if (raw == null || raw === '') return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      return writeRaw(key, JSON.stringify(value));
    } catch (e) {
      return false;
    }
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

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function deepClone(v) {
    if (v === undefined) return undefined;
    try {
      return JSON.parse(JSON.stringify(v));
    } catch (e) {
      return v;
    }
  }

  function byteLength(str) {
    const s = String(str == null ? '' : str);
    if (typeof TextEncoder !== 'undefined') {
      try {
        return new TextEncoder().encode(s).length;
      } catch (e) {}
    }
    return s.length * 2;
  }

  function formatDateTimeTr(ms) {
    if (!ms || !Number.isFinite(Number(ms))) return '—';
    const d = new Date(Number(ms));
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
  }

  // =========================================================================
  // 2. STRICT BLACKLIST & LOCAL PAYLOAD COLLECTION
  // =========================================================================

  function isBlacklistedKey(key) {
    if (typeof key !== 'string') return true;
    const trimmed = key.trim();
    if (!trimmed) return true;
    const lower = trimmed.toLowerCase();
    if (EXACT_BLACKLIST.has(lower)) return true;
    if (BLACKLIST_RE.test(lower)) return true;
    return false;
  }

  function isSyncableLocalKey(key) {
    if (typeof key !== 'string' || !key.startsWith('yks_ea_')) return false;
    if (key === SYNC_META_KEY) return false;
    if (isBlacklistedKey(key)) return false;
    return true;
  }

  function parseStoredValue(raw) {
    if (typeof raw !== 'string') return { value: raw, isRaw: false };
    const trimmed = raw.trim();
    if (!trimmed) return { value: raw, isRaw: true };
    const first = trimmed[0];
    const looksJsonLiteral =
      first === '{' ||
      first === '[' ||
      first === '"' ||
      trimmed === 'true' ||
      trimmed === 'false' ||
      trimmed === 'null' ||
      /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmed);
    if (!looksJsonLiteral) {
      return { value: raw, isRaw: true };
    }
    try {
      return { value: JSON.parse(raw), isRaw: false };
    } catch (e) {
      return { value: raw, isRaw: true };
    }
  }

  function collectLocalPayload() {
    const ls = getStorage();
    const keys = {};
    const rawFlags = {};
    if (ls && typeof ls.length === 'number' && typeof ls.key === 'function') {
      for (let i = 0; i < ls.length; i++) {
        let k = null;
        try {
          k = ls.key(i);
        } catch (e) {
          continue;
        }
        if (!isSyncableLocalKey(k)) continue;
        const raw = readRaw(k);
        if (raw == null) continue;
        const parsed = parseStoredValue(raw);
        keys[k] = parsed.value;
        if (parsed.isRaw) rawFlags[k] = true;
      }
    }
    return {
      schemaVersion: 1,
      appVersion: 'v33',
      updatedAt: Date.now(),
      keys,
      rawFlags
    };
  }

  function applyPayloadToLocal(payload) {
    if (!isPlainObject(payload)) return 0;
    const keys = isPlainObject(payload.keys) ? payload.keys : payload;
    const rawFlags = isPlainObject(payload.rawFlags) ? payload.rawFlags : {};
    let written = 0;

    Object.keys(keys).forEach((k) => {
      if (!isSyncableLocalKey(k)) return;
      const val = keys[k];
      if (val === undefined) return;
      if (rawFlags[k] && typeof val === 'string') {
        if (writeRaw(k, val)) written++;
      } else if (typeof val === 'string' && rawFlags[k] === true) {
        if (writeRaw(k, val)) written++;
      } else {
        if (writeJson(k, val)) written++;
      }
    });
    return written;
  }

  // =========================================================================
  // 3. SMART MERGE (PROGRESS IS NEVER OVERWRITTEN)
  // =========================================================================

  function toTimestamp(val) {
    if (val == null || val === '') return 0;
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string') {
      const asNum = Number(val);
      if (Number.isFinite(asNum) && asNum > 1000000000) return asNum;
      const parsed = Date.parse(val);
      if (Number.isFinite(parsed)) return parsed;
    }
    return 0;
  }

  function getItemTimestamp(obj) {
    if (!isPlainObject(obj)) return 0;
    const fields = ['updatedAt', 'reviewedAt', 'lastReviewed', 'lastReviewedAt', 'timestamp', 'completedAt', 'savedAt', 'createdAt', 'date'];
    let best = 0;
    for (let i = 0; i < fields.length; i++) {
      const t = toTimestamp(obj[fields[i]]);
      if (t > best) best = t;
    }
    return best;
  }

  function getItemKey(item, fallbackPrefix) {
    if (isPlainObject(item)) {
      if (item.id !== undefined && item.id !== null && String(item.id) !== '') {
        return `id:${String(item.id)}`;
      }
      if (item.questionId !== undefined && item.questionId !== null && item.timestamp !== undefined) {
        return `qt:${String(item.questionId)}_${String(item.timestamp)}`;
      }
    }
    try {
      return `${fallbackPrefix || 'sig'}:${JSON.stringify(item)}`;
    } catch (e) {
      return `${fallbackPrefix || 'sig'}:${String(item)}`;
    }
  }

  function mergeObjectsPreserveNonEmpty(primary, secondary) {
    if (!isPlainObject(primary)) return deepClone(secondary);
    if (!isPlainObject(secondary)) return deepClone(primary);
    const out = deepClone(secondary);
    Object.keys(primary).forEach((k) => {
      if (isBlacklistedKey(k)) return;
      const pv = primary[k];
      const sv = secondary[k];
      if (pv === undefined || pv === null || pv === '') {
        if (sv !== undefined) out[k] = deepClone(sv);
      } else {
        out[k] = deepClone(pv);
      }
    });
    return out;
  }

  function mergeIdArray(localArr, remoteArr, options) {
    const opts = options || {};
    const a = Array.isArray(localArr) ? localArr : [];
    const b = Array.isArray(remoteArr) ? remoteArr : [];
    const map = new Map();
    const order = [];

    function upsert(item, isRemote) {
      const k = getItemKey(item, opts.fallbackPrefix);
      if (!map.has(k)) {
        map.set(k, deepClone(item));
        order.push(k);
        return;
      }
      const existing = map.get(k);
      if (isPlainObject(existing) && isPlainObject(item)) {
        const tExisting = getItemTimestamp(existing);
        const tIncoming = getItemTimestamp(item);
        if (tIncoming > tExisting) {
          map.set(k, mergeObjectsPreserveNonEmpty(item, existing));
        } else if (tExisting > tIncoming) {
          map.set(k, mergeObjectsPreserveNonEmpty(existing, item));
        } else {
          // Tie: prefer existing (local) values, filling blanks from incoming
          map.set(k, isRemote ? mergeObjectsPreserveNonEmpty(existing, item) : mergeObjectsPreserveNonEmpty(item, existing));
        }
      }
    }

    a.forEach((item) => upsert(item, false));
    b.forEach((item) => upsert(item, true));

    let result = order.map((k) => map.get(k));
    if (opts.maxItems && result.length > opts.maxItems) {
      result.sort((x, y) => getItemTimestamp(y) - getItemTimestamp(x));
      result = result.slice(0, opts.maxItems);
    }
    return result;
  }

  function normalizeQuestionField(val) {
    return String(val == null ? '' : val)
      .replace(/\s+/g, ' ')
      .trim()
      .toLocaleLowerCase('tr-TR');
  }

  function getQuestionDedupeKey(item) {
    if (isPlainObject(item)) {
      const stem = normalizeQuestionField(item.soru || item.question || item.text || '').slice(0, 80);
      if (stem) {
        const ders = normalizeQuestionField(item.ders || item.subject || '');
        return `q:${ders}::${stem}`;
      }
      if (item.id !== undefined && item.id !== null && String(item.id) !== '') {
        return `id:${String(item.id)}`;
      }
    }
    try {
      return `qsig:${JSON.stringify(item)}`;
    } catch (e) {
      return `qsig:${String(item)}`;
    }
  }

  function mergeQuestionsArray(localArr, remoteArr) {
    const a = Array.isArray(localArr) ? localArr : [];
    const b = Array.isArray(remoteArr) ? remoteArr : [];
    const map = new Map();
    const order = [];

    function upsert(item, isRemote) {
      const k = getQuestionDedupeKey(item);
      if (!map.has(k)) {
        map.set(k, deepClone(item));
        order.push(k);
        return;
      }
      const existing = map.get(k);
      if (isPlainObject(existing) && isPlainObject(item)) {
        const existingHasImg = Boolean(existing.has_gorsel);
        const incomingHasImg = Boolean(item.has_gorsel);
        const tExisting = getItemTimestamp(existing);
        const tIncoming = getItemTimestamp(item);
        let merged;
        if (tIncoming > tExisting) {
          merged = mergeObjectsPreserveNonEmpty(item, existing);
        } else if (tExisting > tIncoming) {
          merged = mergeObjectsPreserveNonEmpty(existing, item);
        } else {
          merged = isRemote ? mergeObjectsPreserveNonEmpty(existing, item) : mergeObjectsPreserveNonEmpty(item, existing);
        }
        if (incomingHasImg && !existingHasImg) {
          if (item.id !== undefined && item.id !== null && String(item.id) !== '') {
            merged.id = item.id;
          }
          merged.has_gorsel = true;
          if (item.gorsel_key) merged.gorsel_key = item.gorsel_key;
          if (item.imageKey) merged.imageKey = item.imageKey;
        } else if (existingHasImg && !incomingHasImg) {
          if (existing.id !== undefined && existing.id !== null && String(existing.id) !== '') {
            merged.id = existing.id;
          }
          merged.has_gorsel = true;
          if (existing.gorsel_key) merged.gorsel_key = existing.gorsel_key;
          if (existing.imageKey) merged.imageKey = existing.imageKey;
        } else if (existingHasImg && incomingHasImg) {
          merged.has_gorsel = true;
        }
        map.set(k, merged);
      }
    }

    a.forEach((item) => upsert(item, false));
    b.forEach((item) => upsert(item, true));
    return order.map((k) => map.get(k));
  }

  function mergeCurriculumMap(localVal, remoteVal) {
    if (typeof localVal === 'boolean' || typeof remoteVal === 'boolean') {
      return Boolean(localVal) || Boolean(remoteVal);
    }
    if (!isPlainObject(localVal) && !isPlainObject(remoteVal)) {
      return localVal !== undefined ? deepClone(localVal) : deepClone(remoteVal);
    }
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = {};
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
    allKeys.forEach((k) => {
      if (isBlacklistedKey(k)) return;
      const va = a[k];
      const vb = b[k];
      if (va === undefined) {
        out[k] = deepClone(vb);
      } else if (vb === undefined) {
        out[k] = deepClone(va);
      } else if (typeof va === 'boolean' || typeof vb === 'boolean') {
        out[k] = Boolean(va) || Boolean(vb);
      } else if (Array.isArray(va) && Array.isArray(vb)) {
        const union = [];
        const seen = new Set();
        va.concat(vb).forEach((item) => {
          const sig = typeof item === 'string' || typeof item === 'number' ? String(item) : JSON.stringify(item);
          if (!seen.has(sig)) {
            seen.add(sig);
            union.push(deepClone(item));
          }
        });
        out[k] = union;
      } else if (isPlainObject(va) && isPlainObject(vb)) {
        const hasDoneFlag = ('done' in va) || ('done' in vb) || ('completed' in va) || ('completed' in vb);
        if (hasDoneFlag) {
          const ta = getItemTimestamp(va);
          const tb = getItemTimestamp(vb);
          const base = tb > ta ? mergeObjectsPreserveNonEmpty(vb, va) : mergeObjectsPreserveNonEmpty(va, vb);
          if (('done' in va) || ('done' in vb)) base.done = Boolean(va.done) || Boolean(vb.done);
          if (('completed' in va) || ('completed' in vb)) base.completed = Boolean(va.completed) || Boolean(vb.completed);
          out[k] = base;
        } else {
          out[k] = mergeCurriculumMap(va, vb);
        }
      } else {
        out[k] = deepClone(va);
      }
    });
    return out;
  }

  function mergeSm2Map(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = {};
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
    allKeys.forEach((qid) => {
      if (isBlacklistedKey(qid)) return;
      const ea = a[qid];
      const eb = b[qid];
      if (ea === undefined) {
        out[qid] = deepClone(eb);
        return;
      }
      if (eb === undefined) {
        out[qid] = deepClone(ea);
        return;
      }
      if (!isPlainObject(ea) || !isPlainObject(eb)) {
        out[qid] = deepClone(ea);
        return;
      }
      const ta = Math.max(getItemTimestamp(ea), toTimestamp(ea.nextReviewAt), toTimestamp(ea.dueAt));
      const tb = Math.max(getItemTimestamp(eb), toTimestamp(eb.nextReviewAt), toTimestamp(eb.dueAt));
      if (tb > ta) {
        out[qid] = mergeObjectsPreserveNonEmpty(eb, ea);
      } else if (ta > tb) {
        out[qid] = mergeObjectsPreserveNonEmpty(ea, eb);
      } else {
        const ra = Number(ea.repetitions || ea.reps || ea.rep || 0);
        const rb = Number(eb.repetitions || eb.reps || eb.rep || 0);
        const ia = Number(ea.interval || ea.intervalDays || 0);
        const ib = Number(eb.interval || eb.intervalDays || 0);
        if (rb > ra || (rb === ra && ib > ia)) {
          out[qid] = mergeObjectsPreserveNonEmpty(eb, ea);
        } else {
          out[qid] = mergeObjectsPreserveNonEmpty(ea, eb);
        }
      }
    });
    return out;
  }

  function mergeNumericMapMax(localVal, remoteVal) {
    if (typeof localVal === 'number' || typeof remoteVal === 'number') {
      const na = Number(localVal);
      const nb = Number(remoteVal);
      if (Number.isFinite(na) && Number.isFinite(nb)) return Math.max(na, nb);
      return Number.isFinite(na) ? na : (Number.isFinite(nb) ? nb : localVal);
    }
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = {};
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
    allKeys.forEach((k) => {
      if (isBlacklistedKey(k)) return;
      const va = a[k];
      const vb = b[k];
      if (va === undefined) {
        out[k] = deepClone(vb);
      } else if (vb === undefined) {
        out[k] = deepClone(va);
      } else if (typeof va === 'number' && typeof vb === 'number') {
        out[k] = Math.max(va, vb);
      } else if (isPlainObject(va) && isPlainObject(vb)) {
        out[k] = mergeNumericMapMax(va, vb);
      } else {
        out[k] = deepClone(va);
      }
    });
    return out;
  }

  function mergeBooleanOrMap(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = {};
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
    allKeys.forEach((k) => {
      if (isBlacklistedKey(k)) return;
      out[k] = Boolean(a[k]) || Boolean(b[k]);
    });
    return out;
  }

  function mergeDailyCounter(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const da = String(a.date || '');
    const db = String(b.date || '');
    const goal = Math.max(Number(a.goal || 0), Number(b.goal || 0)) || a.goal || b.goal || 20;
    if (da && db && da !== db) {
      const winner = db > da ? b : a;
      return Object.assign({}, deepClone(winner), { goal });
    }
    return {
      date: da || db,
      count: Math.max(Number(a.count || 0), Number(b.count || 0)),
      goal
    };
  }

  function mergePomo(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const da = String(a.date || '');
    const db = String(b.date || '');
    const total = Math.max(Number(a.total || 0), Number(b.total || 0));
    if (da && db && da !== db) {
      const winner = db > da ? b : a;
      return {
        date: winner.date || '',
        count: Number(winner.count || 0),
        total
      };
    }
    return {
      date: da || db,
      count: Math.max(Number(a.count || 0), Number(b.count || 0)),
      total
    };
  }

  function mergeStreak(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const da = String(a.lastDate || '');
    const db = String(b.lastDate || '');
    if (da && db && da !== db) {
      return deepClone(db > da ? b : a);
    }
    return {
      count: Math.max(Number(a.count || 0), Number(b.count || 0)),
      lastDate: da || db
    };
  }

  function mergeMistakesMap(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = {};
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
    allKeys.forEach((qid) => {
      if (isBlacklistedKey(qid)) return;
      const ma = a[qid];
      const mb = b[qid];
      if (ma === undefined) {
        out[qid] = deepClone(mb);
      } else if (mb === undefined) {
        out[qid] = deepClone(ma);
      } else if (isPlainObject(ma) && isPlainObject(mb)) {
        const ta = Math.max(getItemTimestamp(ma), toTimestamp(ma.nextReviewAt));
        const tb = Math.max(getItemTimestamp(mb), toTimestamp(mb.nextReviewAt));
        const la = Number(ma.level || ma.stage || 0);
        const lb = Number(mb.level || mb.stage || 0);
        if (tb > ta || (tb === ta && lb > la)) {
          out[qid] = mergeObjectsPreserveNonEmpty(mb, ma);
        } else {
          out[qid] = mergeObjectsPreserveNonEmpty(ma, mb);
        }
      } else {
        out[qid] = deepClone(ma);
      }
    });
    return out;
  }

  function mergeNotesMap(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = {};
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
    allKeys.forEach((k) => {
      if (isBlacklistedKey(k)) return;
      const na = a[k];
      const nb = b[k];
      if (na === undefined) {
        out[k] = deepClone(nb);
      } else if (nb === undefined) {
        out[k] = deepClone(na);
      } else if (typeof na === 'string' && typeof nb === 'string') {
        out[k] = nb.length > na.length ? nb : na;
      } else if (isPlainObject(na) && isPlainObject(nb)) {
        out[k] = getItemTimestamp(nb) > getItemTimestamp(na)
          ? mergeObjectsPreserveNonEmpty(nb, na)
          : mergeObjectsPreserveNonEmpty(na, nb);
      } else {
        out[k] = deepClone(na);
      }
    });
    return out;
  }

  function mergeKarne(localVal, remoteVal) {
    if (!isPlainObject(localVal) && !isPlainObject(remoteVal)) {
      return localVal !== undefined ? deepClone(localVal) : deepClone(remoteVal);
    }
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = mergeObjectsPreserveNonEmpty(a, b);
    if (Array.isArray(a.exams) || Array.isArray(b.exams)) {
      out.exams = mergeIdArray(a.exams, b.exams, { fallbackPrefix: 'karne_exam' });
    }
    ['topicStatus', 'topics'].forEach((field) => {
      if (!isPlainObject(a[field]) && !isPlainObject(b[field])) return;
      const ma = isPlainObject(a[field]) ? a[field] : {};
      const mb = isPlainObject(b[field]) ? b[field] : {};
      const merged = {};
      const keys = new Set([...Object.keys(ma), ...Object.keys(mb)]);
      keys.forEach((k) => {
        const va = ma[k];
        const vb = mb[k];
        if (va === undefined) { merged[k] = deepClone(vb); return; }
        if (vb === undefined) { merged[k] = deepClone(va); return; }
        if (typeof va === 'string' && typeof vb === 'string') {
          const ra = STATUS_RANK[va] || 0;
          const rb = STATUS_RANK[vb] || 0;
          merged[k] = rb > ra ? vb : va;
        } else if (isPlainObject(va) && isPlainObject(vb)) {
          const ta = getItemTimestamp(va);
          const tb = getItemTimestamp(vb);
          if (tb > ta) merged[k] = mergeObjectsPreserveNonEmpty(vb, va);
          else if (ta > tb) merged[k] = mergeObjectsPreserveNonEmpty(va, vb);
          else {
            const ra = STATUS_RANK[va.status] || 0;
            const rb = STATUS_RANK[vb.status] || 0;
            merged[k] = rb > ra ? mergeObjectsPreserveNonEmpty(vb, va) : mergeObjectsPreserveNonEmpty(va, vb);
          }
        } else {
          merged[k] = deepClone(va);
        }
      });
      out[field] = merged;
    });
    return out;
  }

  function mergePlanner(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = mergeObjectsPreserveNonEmpty(a, b);
    if (Array.isArray(a.books) || Array.isArray(b.books)) {
      out.books = mergeIdArray(a.books, b.books, { fallbackPrefix: 'book' });
    }
    if (Array.isArray(a.conditionLogs) || Array.isArray(b.conditionLogs)) {
      out.conditionLogs = mergeIdArray(a.conditionLogs, b.conditionLogs, { fallbackPrefix: 'cond' });
    }
    if (Array.isArray(a.restDays) || Array.isArray(b.restDays)) {
      const set = new Set();
      (Array.isArray(a.restDays) ? a.restDays : []).forEach((x) => set.add(x));
      (Array.isArray(b.restDays) ? b.restDays : []).forEach((x) => set.add(x));
      out.restDays = Array.from(set);
    }
    if (isPlainObject(a.weekPlan) || isPlainObject(b.weekPlan)) {
      out.weekPlan = mergeCurriculumMap(a.weekPlan, b.weekPlan);
    }
    if (isPlainObject(a.tasks) || isPlainObject(b.tasks)) {
      out.tasks = mergeCurriculumMap(a.tasks, b.tasks);
    }
    return out;
  }

  function mergeExamIq(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = mergeNumericMapMax(a, b);
    if (Array.isArray(a.answers) || Array.isArray(b.answers)) {
      out.answers = mergeIdArray(a.answers, b.answers, {
        fallbackPrefix: 'ans',
        maxItems: 500
      });
    }
    return out;
  }

  function mergeExamTimer(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = mergeObjectsPreserveNonEmpty(a, b);
    if (Array.isArray(a.history) || Array.isArray(b.history)) {
      out.history = mergeIdArray(a.history, b.history, {
        fallbackPrefix: 'timer',
        maxItems: 50
      });
    }
    return out;
  }

  function mergeMathRadar(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const out = mergeNumericMapMax(a, b);
    ['history', 'logs'].forEach((field) => {
      if (Array.isArray(a[field]) || Array.isArray(b[field])) {
        out[field] = mergeIdArray(a[field], b[field], {
          fallbackPrefix: 'radar',
          maxItems: 200
        });
      }
    });
    if (isPlainObject(a.counts) || isPlainObject(b.counts)) {
      out.counts = mergeNumericMapMax(a.counts, b.counts);
    }
    return out;
  }

  function mergeMotivation(localVal, remoteVal) {
    const a = isPlainObject(localVal) ? localVal : {};
    const b = isPlainObject(remoteVal) ? remoteVal : {};
    const ta = getItemTimestamp(a);
    const tb = getItemTimestamp(b);
    const out = tb > ta ? mergeObjectsPreserveNonEmpty(b, a) : mergeObjectsPreserveNonEmpty(a, b);
    if (isPlainObject(a.miniTasksDone) || isPlainObject(b.miniTasksDone)) {
      out.miniTasksDone = mergeCurriculumMap(a.miniTasksDone, b.miniTasksDone);
    }
    if (Array.isArray(a.rescuedDates) || Array.isArray(b.rescuedDates)) {
      const set = new Set();
      (Array.isArray(a.rescuedDates) ? a.rescuedDates : []).forEach((d) => set.add(d));
      (Array.isArray(b.rescuedDates) ? b.rescuedDates : []).forEach((d) => set.add(d));
      out.rescuedDates = Array.from(set).sort();
    }
    return out;
  }

  function mergeDeepGeneric(localVal, remoteVal, localTs, remoteTs) {
    if (Array.isArray(localVal) && Array.isArray(remoteVal)) {
      const hasObjectsWithId = localVal.concat(remoteVal).some((x) => isPlainObject(x) && x.id !== undefined);
      if (hasObjectsWithId) return mergeIdArray(localVal, remoteVal);
      const set = new Set();
      const out = [];
      localVal.concat(remoteVal).forEach((item) => {
        const sig = JSON.stringify(item);
        if (!set.has(sig)) {
          set.add(sig);
          out.push(deepClone(item));
        }
      });
      return out;
    }
    if (isPlainObject(localVal) && isPlainObject(remoteVal)) {
      const out = {};
      const allKeys = new Set([...Object.keys(localVal), ...Object.keys(remoteVal)]);
      allKeys.forEach((k) => {
        if (isBlacklistedKey(k)) return;
        const va = localVal[k];
        const vb = remoteVal[k];
        if (va === undefined) out[k] = deepClone(vb);
        else if (vb === undefined) out[k] = deepClone(va);
        else out[k] = mergeDeepGeneric(va, vb, localTs, remoteTs);
      });
      return out;
    }
    if (typeof localVal === 'boolean' && typeof remoteVal === 'boolean') {
      return remoteTs > localTs ? remoteVal : localVal;
    }
    return remoteTs > localTs ? deepClone(remoteVal) : deepClone(localVal);
  }

  function mergeValueByKey(key, localVal, remoteVal, localTs, remoteTs) {
    if (key === 'yks_ea_questions_v1') {
      return mergeQuestionsArray(localVal, remoteVal);
    }
    if (ID_ARRAY_KEYS.has(key)) {
      return mergeIdArray(localVal, remoteVal, { fallbackPrefix: key });
    }
    switch (key) {
      case 'yks_ea_curriculum_2027_v1':
        return mergeCurriculumMap(localVal, remoteVal);
      case 'yks_ea_sm2_v1':
        return mergeSm2Map(localVal, remoteVal);
      case 'yks_ea_daily_log_v1':
      case 'yks_ea_stats_v1':
      case 'yks_ea_arena_stats_v1':
      case 'yks_ea_blitz_best_v1':
      case 'yks_ea_match_best_v1':
        return mergeNumericMapMax(localVal, remoteVal);
      case 'yks_ea_daily_v1':
        return mergeDailyCounter(localVal, remoteVal);
      case 'yks_ea_pomo_v1':
        return mergePomo(localVal, remoteVal);
      case 'yks_ea_streak_v1':
        return mergeStreak(localVal, remoteVal);
      case 'yks_ea_known_cards_v1':
      case 'yks_ea_starred_v1':
        return mergeBooleanOrMap(localVal, remoteVal);
      case 'yks_ea_mistakes_v1':
        return mergeMistakesMap(localVal, remoteVal);
      case 'yks_ea_notes_v1':
        return mergeNotesMap(localVal, remoteVal);
      case 'yks_ea_karne_v1':
        return mergeKarne(localVal, remoteVal);
      case 'yks_ea_planner_v1':
        return mergePlanner(localVal, remoteVal);
      case 'yks_ea_study_hub_v1':
        return mergeCurriculumMap(localVal, remoteVal);
      case 'yks_ea_exam_iq_v1':
        return mergeExamIq(localVal, remoteVal);
      case 'yks_ea_exam_timer_v1':
        return mergeExamTimer(localVal, remoteVal);
      case 'yks_ea_math_radar_v1':
        return mergeMathRadar(localVal, remoteVal);
      case 'yks_ea_motivation_v1':
        return mergeMotivation(localVal, remoteVal);
      default:
        return mergeDeepGeneric(localVal, remoteVal, localTs, remoteTs);
    }
  }

  function normalizePayloadEnvelope(input) {
    if (!isPlainObject(input)) {
      return { keys: {}, rawFlags: {}, updatedAt: 0 };
    }
    if (isPlainObject(input.keys)) {
      return {
        keys: input.keys,
        rawFlags: isPlainObject(input.rawFlags) ? input.rawFlags : {},
        updatedAt: toTimestamp(input.updatedAt)
      };
    }
    return {
      keys: input,
      rawFlags: {},
      updatedAt: toTimestamp(input.updatedAt)
    };
  }

  function smartMergePayloads(localPayload, remotePayload) {
    const loc = normalizePayloadEnvelope(localPayload);
    const rem = normalizePayloadEnvelope(remotePayload);
    const mergedKeys = {};
    const mergedRawFlags = {};

    const allKeys = new Set([...Object.keys(loc.keys), ...Object.keys(rem.keys)]);
    let mergedKeyCount = 0;
    let addedFromRemote = 0;
    let updatedFromRemote = 0;

    allKeys.forEach((key) => {
      if (!isSyncableLocalKey(key)) return;
      const hasLocal = Object.prototype.hasOwnProperty.call(loc.keys, key) && loc.keys[key] !== undefined;
      const hasRemote = Object.prototype.hasOwnProperty.call(rem.keys, key) && rem.keys[key] !== undefined;

      if (hasLocal && !hasRemote) {
        mergedKeys[key] = deepClone(loc.keys[key]);
        if (loc.rawFlags[key]) mergedRawFlags[key] = true;
        mergedKeyCount++;
      } else if (!hasLocal && hasRemote) {
        mergedKeys[key] = deepClone(rem.keys[key]);
        if (rem.rawFlags[key]) mergedRawFlags[key] = true;
        mergedKeyCount++;
        addedFromRemote++;
      } else if (hasLocal && hasRemote) {
        const beforeStr = JSON.stringify(loc.keys[key]);
        const mergedVal = mergeValueByKey(key, loc.keys[key], rem.keys[key], loc.updatedAt, rem.updatedAt);
        const afterStr = JSON.stringify(mergedVal);
        mergedKeys[key] = mergedVal;
        if (loc.rawFlags[key] || rem.rawFlags[key]) {
          if (typeof mergedVal === 'string') mergedRawFlags[key] = true;
        }
        mergedKeyCount++;
        if (afterStr !== beforeStr) updatedFromRemote++;
      }
    });

    return {
      schemaVersion: 1,
      appVersion: 'v33',
      updatedAt: Date.now(),
      keys: mergedKeys,
      rawFlags: mergedRawFlags,
      stats: {
        mergedKeyCount,
        addedFromRemote,
        updatedFromRemote
      }
    };
  }

  // =========================================================================
  // 4. LAYER 2 — OPTIONAL CHUNKED INDEXEDDB MEDIA SYNC
  // =========================================================================

  function isBlobLike(v) {
    if (!v || typeof v !== 'object') return false;
    if (typeof Blob !== 'undefined' && v instanceof Blob) return true;
    return typeof v.arrayBuffer === 'function' && typeof v.size === 'number';
  }

  function bytesToBase64(bytes) {
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(bytes).toString('base64');
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    if (typeof btoa === 'function') return btoa(bin);
    return '';
  }

  function base64ToBytes(b64) {
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      const buf = Buffer.from(b64, 'base64');
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    }
    if (typeof atob === 'function') {
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(0);
  }

  function blobToDataUrl(blob) {
    if (!blob) return Promise.resolve('');
    const g = getGlobalScope();
    if (g && typeof g.FileReader === 'function' && (typeof Blob === 'undefined' || blob instanceof Blob)) {
      return new Promise((resolve) => {
        try {
          const reader = new g.FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => resolve('');
          reader.readAsDataURL(blob);
        } catch (e) {
          resolve('');
        }
      });
    }
    if (typeof blob.arrayBuffer === 'function') {
      return blob.arrayBuffer().then((buf) => {
        const mime = (blob.type && String(blob.type).trim()) || 'image/jpeg';
        const b64 = bytesToBase64(new Uint8Array(buf));
        return b64 ? `data:${mime};base64,${b64}` : '';
      }).catch(() => '');
    }
    return Promise.resolve('');
  }

  function dataUrlToBlob(dataUrl) {
    if (typeof dataUrl !== 'string' || typeof Blob === 'undefined') return null;
    const match = dataUrl.match(/^data:([^;,]+)?(;base64)?,(.*)$/s);
    if (!match) return null;
    const mime = match[1] || 'image/jpeg';
    const isB64 = Boolean(match[2]);
    const payload = match[3] || '';
    try {
      if (isB64) {
        const bytes = base64ToBytes(payload);
        return new Blob([bytes], { type: mime });
      }
      return new Blob([decodeURIComponent(payload)], { type: mime });
    } catch (e) {
      return null;
    }
  }

  function openIdbStore(dbName, storeName, mode) {
    const g = getGlobalScope();
    if (!g || !g.indexedDB || typeof g.indexedDB.open !== 'function') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      let settled = false;
      const done = (db) => {
        if (settled) return;
        settled = true;
        resolve(db || null);
      };

      const ensureStoreUpgrade = (currentVersion) => {
        const nextVersion = Math.max(1, Number(currentVersion || 1) + 1);
        try {
          const upReq = g.indexedDB.open(dbName, nextVersion);
          upReq.onupgradeneeded = (ev) => {
            const upDb = ev.target && ev.target.result;
            if (upDb && !upDb.objectStoreNames.contains(storeName)) {
              upDb.createObjectStore(storeName);
            }
          };
          upReq.onsuccess = (ev) => {
            const upDb = ev.target && ev.target.result;
            if (!upDb || !upDb.objectStoreNames.contains(storeName)) {
              if (upDb) { try { upDb.close(); } catch (e) {} }
              done(null);
              return;
            }
            done(upDb);
          };
          upReq.onerror = () => done(null);
          upReq.onblocked = () => done(null);
        } catch (e) {
          done(null);
        }
      };

      try {
        const req = g.indexedDB.open(dbName);
        req.onupgradeneeded = (ev) => {
          const db = ev.target && ev.target.result;
          if (db && !db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName);
          }
        };
        req.onsuccess = (ev) => {
          const db = ev.target && ev.target.result;
          if (!db) {
            done(null);
            return;
          }
          if (!db.objectStoreNames.contains(storeName)) {
            const ver = db.version || 1;
            try { db.close(); } catch (e) {}
            ensureStoreUpgrade(ver);
            return;
          }
          done(db);
        };
        req.onerror = () => done(null);
        req.onblocked = () => done(null);
      } catch (e) {
        done(null);
      }
    });
  }

  function readAllIdbImages(dbName, storeName) {
    return openIdbStore(dbName, storeName, 'readonly').then((db) => {
      if (!db) return [];
      return new Promise((resolve) => {
        const rawRows = [];
        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const keyPath = (typeof store.keyPath === 'string' && store.keyPath) ? store.keyPath : null;
          const req = store.openCursor();
          req.onsuccess = (ev) => {
            const cursor = ev.target && ev.target.result;
            if (!cursor) return;
            const key = cursor.key !== undefined ? String(cursor.key) : '';
            const val = cursor.value;
            if (typeof val === 'string' && val.length > 0) {
              if (key) rawRows.push({ key, kind: 'string', raw: val, keyPath });
            } else if (isBlobLike(val)) {
              if (key) rawRows.push({ key, kind: 'blob', raw: val, keyPath });
            } else if (isPlainObject(val)) {
              const objKey = key || (keyPath && val[keyPath] !== undefined ? String(val[keyPath]) : (val.id !== undefined ? String(val.id) : (val.key !== undefined ? String(val.key) : '')));
              const strField = typeof val.dataUrl === 'string' && val.dataUrl.length > 0
                ? val.dataUrl
                : (typeof val.value === 'string' && val.value.length > 0 ? val.value : '');
              const blobField = isBlobLike(val.blob) ? val.blob : (isBlobLike(val.data) ? val.data : null);
              if (objKey && strField) {
                rawRows.push({ key: objKey, kind: 'object_string', raw: strField, keyPath });
              } else if (objKey && blobField) {
                rawRows.push({ key: objKey, kind: 'object_blob', raw: blobField, keyPath });
              }
            }
            cursor.continue();
          };
          const finish = async () => {
            try { db.close(); } catch (e) {}
            const items = [];
            for (let i = 0; i < rawRows.length; i++) {
              const r = rawRows[i];
              if (r.kind === 'string') {
                items.push({ key: r.key, dataUrl: r.raw, valueFormat: 'string', keyPath: r.keyPath });
              } else if (r.kind === 'object_string') {
                items.push({ key: r.key, dataUrl: r.raw, valueFormat: 'object', keyPath: r.keyPath });
              } else {
                const converted = await blobToDataUrl(r.raw);
                if (converted) {
                  items.push({
                    key: r.key,
                    dataUrl: converted,
                    valueFormat: r.kind === 'object_blob' ? 'object' : 'blob',
                    keyPath: r.keyPath
                  });
                }
              }
            }
            resolve(items);
          };
          tx.oncomplete = finish;
          tx.onerror = finish;
          tx.onabort = finish;
        } catch (e) {
          try { db.close(); } catch (err) {}
          resolve([]);
        }
      });
    });
  }

  function putIdbImage(dbName, storeName, key, dataUrl, opts) {
    if (!key || typeof dataUrl !== 'string' || !dataUrl) return Promise.resolve(false);
    const options = opts || {};
    return openIdbStore(dbName, storeName, 'readwrite').then((db) => {
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          const kp = (typeof store.keyPath === 'string' && store.keyPath) ? store.keyPath : null;
          const safeKey = String(key);
          if (kp) {
            const payloadVal = options.asBlob ? (dataUrlToBlob(dataUrl) || dataUrl) : dataUrl;
            const obj = { [kp]: safeKey, dataUrl: payloadVal };
            store.put(obj);
          } else {
            const payloadVal = options.asBlob ? (dataUrlToBlob(dataUrl) || dataUrl) : dataUrl;
            store.put(payloadVal, safeKey);
          }
          tx.oncomplete = () => {
            try { db.close(); } catch (e) {}
            resolve(true);
          };
          tx.onerror = () => {
            try { db.close(); } catch (e) {}
            resolve(false);
          };
          tx.onabort = () => {
            try { db.close(); } catch (e) {}
            resolve(false);
          };
        } catch (e) {
          try { db.close(); } catch (err) {}
          resolve(false);
        }
      });
    });
  }

  function delayMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function formatKbLabel(bytes) {
    if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '';
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function isNetworkFetchError(err) {
    if (!err) return true;
    const msg = String(err.message || err || '');
    return err.name === 'TypeError' || /failed to fetch|networkerror|load failed|fetch/i.test(msg);
  }

  async function fetchWithRetry(url, init, meta) {
    const fetchFn = getFetchFn();
    if (!fetchFn) throw new Error('Tarayıcı fetch desteği bulunamadı.');
    const info = meta || {};
    const stepPrefix = info.stepPrefix || 'İstek';
    const stepLabel = info.stepLabel || 'Bulut isteği';
    const payloadBytes = Number(info.payloadBytes || 0);
    const retryDelay = Number.isFinite(info.retryDelayMs) ? info.retryDelayMs : FETCH_RETRY_DELAY_MS;

    const callFetch = () => (init === undefined ? fetchFn(url) : fetchFn(url, init));

    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await callFetch();
        if (res && res.status >= 500 && attempt === 0) {
          await delayMs(retryDelay);
          continue;
        }
        return res;
      } catch (err) {
        lastErr = err;
        if (attempt === 0) {
          await delayMs(retryDelay);
          continue;
        }
      }
    }

    const kb = formatKbLabel(payloadBytes);
    const paren = kb ? ` (${stepLabel}, ${kb})` : ` (${stepLabel})`;
    if (isNetworkFetchError(lastErr)) {
      throw new Error(`${stepPrefix}${paren} başarısız: Tarayıcı/Avast kalkanı veya ağ bağlantısı isteği kesti.`);
    }
    throw (lastErr instanceof Error ? lastErr : new Error(`${stepPrefix}${paren} başarısız: ${String(lastErr)}`));
  }

  async function readGistFileContent(fileObj, pat, stepMeta) {
    if (!fileObj) return '';
    if (!fileObj.truncated && typeof fileObj.content === 'string') {
      return fileObj.content;
    }
    if (!fileObj.raw_url) return typeof fileObj.content === 'string' ? fileObj.content : '';
    const res = await fetchWithRetry(fileObj.raw_url, undefined, stepMeta || {
      stepPrefix: 'Adım 1/3',
      stepLabel: 'Bulut verisi indirme',
      payloadBytes: Number(fileObj.size || 0)
    });
    if (!res.ok) throw new Error(`Gist dosya okuma hatası (HTTP ${res.status})`);
    return res.text();
  }

  async function readAllLocalMediaEntries() {
    const entries = [];
    for (let i = 0; i < MEDIA_STORES.length; i++) {
      const store = MEDIA_STORES[i];
      const rows = await readAllIdbImages(store.dbName, store.storeName);
      rows.forEach((row) => {
        entries.push({
          ns: store.ns,
          key: row.key,
          dataUrl: row.dataUrl
        });
      });
    }
    return entries;
  }

  async function countAllLocalMediaEntries() {
    const entries = await readAllLocalMediaEntries();
    return entries.length;
  }

  function packMediaEntriesIntoChunks(entries, startIndex, maxGistBudgetBytes) {
    const files = {};
    let chunkIdx = startIndex || 1;
    let currentItems = [];
    let currentBytes = 32;
    let totalPackedBytes = 0;
    let uploadedCount = 0;
    let skippedForLimit = 0;

    function flushChunk() {
      if (currentItems.length === 0) return;
      const content = JSON.stringify({ schemaVersion: 1, items: currentItems });
      files[`${MEDIA_CHUNK_PREFIX}${chunkIdx}.json`] = { content };
      chunkIdx++;
      currentItems = [];
      currentBytes = 32;
    }

    for (let i = 0; i < entries.length; i++) {
      const item = entries[i];
      const itemBytes = byteLength(JSON.stringify(item)) + 2;
      if (itemBytes > MAX_MEDIA_CHUNK_BYTES) {
        skippedForLimit++;
        continue;
      }
      if (maxGistBudgetBytes && totalPackedBytes + itemBytes > maxGistBudgetBytes) {
        skippedForLimit++;
        continue;
      }
      if (currentItems.length > 0 && currentBytes + itemBytes > MAX_MEDIA_CHUNK_BYTES) {
        flushChunk();
      }
      currentItems.push(item);
      currentBytes += itemBytes;
      totalPackedBytes += itemBytes;
      uploadedCount++;
    }
    flushChunk();

    return { files, uploadedCount, totalPackedBytes, skippedForLimit };
  }

  async function syncMediaLayer(gistFiles, pat, coreBytes) {
    const remoteFiles = isPlainObject(gistFiles) ? gistFiles : {};
    const remoteChunkInfos = [];
    let maxChunkIdx = 0;
    let existingRemoteBytes = coreBytes || 0;

    Object.keys(remoteFiles).forEach((fname) => {
      const match = fname.match(MEDIA_CHUNK_RE);
      if (match) {
        const idx = Number(match[1]) || 0;
        if (idx > maxChunkIdx) maxChunkIdx = idx;
        remoteChunkInfos.push({ fname, idx, file: remoteFiles[fname] });
        existingRemoteBytes += Number(remoteFiles[fname].size || 0);
      }
    });
    remoteChunkInfos.sort((x, y) => x.idx - y.idx);

    const storeByNs = {};
    MEDIA_STORES.forEach((s) => { storeByNs[s.ns] = s; });

    const localEntries = await readAllLocalMediaEntries();
    const localKeySet = new Set(localEntries.map((e) => `${e.ns}::${e.key}`));
    const remoteKeySet = new Set();

    let downloaded = 0;
    for (let i = 0; i < remoteChunkInfos.length; i++) {
      const info = remoteChunkInfos[i];
      let parsed = null;
      try {
        const rawText = await readGistFileContent(info.file, pat);
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch (e) {
        continue;
      }
      const items = parsed && Array.isArray(parsed.items) ? parsed.items : [];
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        if (!it || !it.ns || !it.key || typeof it.dataUrl !== 'string') continue;
        const composite = `${it.ns}::${it.key}`;
        remoteKeySet.add(composite);
        if (!localKeySet.has(composite)) {
          const targetStore = storeByNs[it.ns];
          if (targetStore) {
            const ok = await putIdbImage(targetStore.dbName, targetStore.storeName, it.key, it.dataUrl);
            if (ok) {
              localKeySet.add(composite);
              downloaded++;
            }
          }
        }
      }
    }

    const missingRemoteEntries = localEntries.filter((e) => !remoteKeySet.has(`${e.ns}::${e.key}`));
    const remainingBudget = Math.max(0, MAX_TOTAL_GIST_BYTES - existingRemoteBytes);
    const packed = packMediaEntriesIntoChunks(missingRemoteEntries, maxChunkIdx + 1, remainingBudget);

    return {
      files: packed.files,
      uploaded: packed.uploadedCount,
      downloaded,
      skippedForLimit: packed.skippedForLimit,
      totalMediaCount: localKeySet.size
    };
  }

  // =========================================================================
  // 5. GITHUB GIST API & SYNC ENGINE
  // =========================================================================

  function buildAuthHeaders(pat, includeJsonContentType) {
    const headers = {
      Authorization: `Bearer ${pat}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (includeJsonContentType) headers['Content-Type'] = 'application/json';
    return headers;
  }

  async function findExistingSyncGist(pat) {
    const res = await fetchWithRetry(`${GISTS_API_BASE}?per_page=100`, {
      method: 'GET',
      headers: buildAuthHeaders(pat, false)
    }, {
      stepPrefix: 'Adım 1/3',
      stepLabel: 'Gist listesi arama'
    });
    if (!res.ok) {
      throw new Error(`GitHub Gist listesi alınamadı (HTTP ${res.status}). Token 'gist' yetkisini kontrol et.`);
    }
    const list = await res.json();
    if (!Array.isArray(list)) return null;

    const candidates = list.filter((g) => g && typeof g.description === 'string' && g.description.includes(GIST_TAG));
    if (candidates.length === 0) return null;

    // Prefer Secret Gist (public === false), then most recently updated
    candidates.sort((a, b) => {
      const pa = a.public === false ? 1 : 0;
      const pb = b.public === false ? 1 : 0;
      if (pb !== pa) return pb - pa;
      return toTimestamp(b.updated_at) - toTimestamp(a.updated_at);
    });
    return candidates[0];
  }

  async function fetchGistById(gistId, pat) {
    const res = await fetchWithRetry(`${GISTS_API_BASE}/${encodeURIComponent(gistId)}`, {
      method: 'GET',
      headers: buildAuthHeaders(pat, false)
    }, {
      stepPrefix: 'Adım 1/3',
      stepLabel: 'Bulut verisi okuma'
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      throw new Error(`GitHub Gist okunamadı (HTTP ${res.status}).`);
    }
    return res.json();
  }

  async function patchGistFiles(gistId, pat, files, stepMeta) {
    const bodyStr = JSON.stringify({
      description: GIST_DESCRIPTION,
      files
    });
    const bodyBytes = byteLength(bodyStr);
    const meta = Object.assign({
      stepPrefix: 'Adım 2/3',
      stepLabel: 'Bulut güncelleme',
      payloadBytes: bodyBytes
    }, stepMeta || {}, { payloadBytes: bodyBytes });

    const res = await fetchWithRetry(`${GISTS_API_BASE}/${encodeURIComponent(gistId)}`, {
      method: 'PATCH',
      headers: buildAuthHeaders(pat, true),
      body: bodyStr
    }, meta);
    if (!res.ok) {
      throw new Error(`Gizli Gist güncellenemedi (HTTP ${res.status}).`);
    }
    return res.json();
  }

  async function uploadMediaChunksSequentially(gistId, pat, mediaFiles, baseStepIndex, totalSteps) {
    const names = isPlainObject(mediaFiles) ? Object.keys(mediaFiles) : [];
    for (let i = 0; i < names.length; i++) {
      const fname = names[i];
      lastTransientNotice = `Fotoğraf paketi ${i + 1}/${names.length} gönderiliyor...`;
      lastTransientTone = 'info';
      render();
      await patchGistFiles(gistId, pat, { [fname]: mediaFiles[fname] }, {
        stepPrefix: `Adım ${baseStepIndex + i}/${totalSteps}`,
        stepLabel: `Fotoğraf paketi ${i + 1}/${names.length}`
      });
    }
  }

  async function createSecretGist(pat, corePayload, includeMedia) {
    const coreContent = JSON.stringify(corePayload);
    const coreBytes = byteLength(coreContent);
    const bodyStr = JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: {
        [CORE_FILENAME]: { content: coreContent }
      }
    });
    const bodyBytes = byteLength(bodyStr);

    const res = await fetchWithRetry(GISTS_API_BASE, {
      method: 'POST',
      headers: buildAuthHeaders(pat, true),
      body: bodyStr
    }, {
      stepPrefix: 'Adım 2/3',
      stepLabel: 'Bulut oluşturma',
      payloadBytes: bodyBytes
    });
    if (!res.ok) {
      throw new Error(`Gizli Gist oluşturulamadı (HTTP ${res.status}).`);
    }
    const created = await res.json();
    if (!created || !created.id) {
      throw new Error('GitHub yanıtında Gist kimliği bulunamadı.');
    }
    writeRaw(GIST_ID_KEY, created.id);

    let mediaUploaded = 0;
    let skippedForLimit = 0;
    let totalMediaCount = 0;
    if (includeMedia) {
      const localMedia = await readAllLocalMediaEntries();
      totalMediaCount = localMedia.length;
      const budget = Math.max(0, MAX_TOTAL_GIST_BYTES - coreBytes);
      const packed = packMediaEntriesIntoChunks(localMedia, 1, budget);
      mediaUploaded = packed.uploadedCount;
      skippedForLimit = packed.skippedForLimit;
      const chunkCount = Object.keys(packed.files).length;
      if (chunkCount > 0) {
        await uploadMediaChunksSequentially(created.id, pat, packed.files, 3, 2 + chunkCount);
      }
    } else {
      totalMediaCount = await countAllLocalMediaEntries();
    }

    return {
      gist: created,
      mediaUploaded,
      skippedForLimit,
      totalMediaCount
    };
  }

  function getQuestionCountFromPayload(payload) {
    const env = normalizePayloadEnvelope(payload);
    const arr = env.keys && env.keys.yks_ea_questions_v1;
    if (Array.isArray(arr)) return arr.length;
    const localArr = readJson('yks_ea_questions_v1', null);
    return Array.isArray(localArr) ? localArr.length : 0;
  }

  function refreshAllModuleUis(detail) {
    const g = getGlobalScope();
    if (!g) return;

    try {
      if (typeof g.reloadYksAppStateFromStorage === 'function') {
        g.reloadYksAppStateFromStorage();
      }
    } catch (e) {}

    const moduleNames = [
      'YksKarne',
      'YksExamIQ',
      'YksErrorVault',
      'YksMathSolver',
      'YksStudyHub',
      'YksPlanner',
      'YksMotivation'
    ];
    moduleNames.forEach((name) => {
      try {
        if (g[name] && typeof g[name].render === 'function') g[name].render();
      } catch (e) {}
    });

    ['renderHome', 'renderSettings', 'renderPastExamsSection', 'renderPoolBreakdown'].forEach((fnName) => {
      try {
        if (typeof g[fnName] === 'function') g[fnName]();
      } catch (e) {}
    });

    render();

    if (typeof g.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      try {
        g.dispatchEvent(new CustomEvent('yks-cloud-sync-complete', { detail }));
      } catch (e) {}
    }
  }

  function getStatus() {
    const pat = String(readRaw(PAT_KEY) || '').trim();
    const gistId = String(readRaw(GIST_ID_KEY) || '').trim();
    const autoSync = readRaw(AUTO_SYNC_KEY) === '1';
    const includeMedia = readRaw(INCLUDE_MEDIA_KEY) !== '0';
    const meta = readJson(SYNC_META_KEY, {}) || {};
    const localQ = readJson('yks_ea_questions_v1', null);
    const localQuestionCount = Array.isArray(localQ) ? localQ.length : 0;
    const lastQuestionCount = meta.lastQuestionCount !== undefined && meta.lastQuestionCount !== null
      ? Number(meta.lastQuestionCount || 0)
      : localQuestionCount;
    const lastMediaCount = meta.lastMediaCount !== undefined && meta.lastMediaCount !== null
      ? Number(meta.lastMediaCount || 0)
      : 0;
    return {
      configured: Boolean(pat),
      hasGistId: Boolean(gistId),
      autoSync,
      includeMedia,
      online: isOnline(),
      syncing: isSyncing,
      lastSyncAt: Number(meta.lastSyncAt || 0),
      lastMergedKeys: Number(meta.lastMergedKeys || 0),
      lastQuestionCount,
      lastMediaCount,
      lastMediaUploaded: Number(meta.lastMediaUploaded || 0),
      lastMediaDownloaded: Number(meta.lastMediaDownloaded || 0),
      lastError: String(meta.lastError || '')
    };
  }

  async function syncNow(options) {
    const opts = options || {};
    const silent = Boolean(opts.silent);
    const pat = String(readRaw(PAT_KEY) || '').trim();

    if (!pat) {
      return { ok: false, skipped: true, reason: 'no_token' };
    }
    if (!isOnline()) {
      if (!silent) {
        lastTransientNotice = 'Çevrimdışı görünüyorsun. İnternete bağlandığında tekrar deneyebilirsin.';
        lastTransientTone = 'warn';
        notify('Çevrimdışısın — eşitleme ertelendi.', 'info');
        render();
      }
      return { ok: false, skipped: true, reason: 'offline' };
    }
    const fetchFn = getFetchFn();
    if (!fetchFn) {
      return { ok: false, skipped: true, reason: 'no_fetch' };
    }
    if (isSyncing) {
      return { ok: false, skipped: true, reason: 'busy' };
    }

    isSyncing = true;
    lastTransientNotice = 'Bulut ile eşitleniyor...';
    lastTransientTone = 'info';
    render();

    try {
      const includeMedia = opts.includeMedia !== undefined
        ? Boolean(opts.includeMedia)
        : readRaw(INCLUDE_MEDIA_KEY) !== '0';

      let gistId = String(readRaw(GIST_ID_KEY) || '').trim();
      let remoteGist = null;

      if (gistId) {
        remoteGist = await fetchGistById(gistId, pat);
        if (!remoteGist) {
          removeRaw(GIST_ID_KEY);
          gistId = '';
        }
      }

      if (!remoteGist) {
        const discovered = await findExistingSyncGist(pat);
        if (discovered && discovered.id) {
          gistId = String(discovered.id);
          writeRaw(GIST_ID_KEY, gistId);
          remoteGist = await fetchGistById(gistId, pat);
        }
      }

      const localPayload = collectLocalPayload();

      if (!remoteGist) {
        const created = await createSecretGist(pat, localPayload, includeMedia);
        const now = Date.now();
        const keyCount = Object.keys(localPayload.keys).length;
        const totalQuestions = getQuestionCountFromPayload(localPayload);
        const totalMediaCount = Number(created.totalMediaCount || 0);
        const meta = {
          lastSyncAt: now,
          lastMergedKeys: keyCount,
          lastQuestionCount: totalQuestions,
          lastMediaCount: totalMediaCount,
          lastMediaUploaded: created.mediaUploaded,
          lastMediaDownloaded: 0,
          lastError: ''
        };
        writeJson(SYNC_META_KEY, meta);
        const msg = created.mediaUploaded > 0
          ? `✅ Eşitlendi — Toplam ${totalQuestions} soru · ${totalMediaCount} harita/görsel (Gizli Gist oluşturuldu, ${created.mediaUploaded} görsel yüklendi).`
          : `✅ Eşitlendi — Toplam ${totalQuestions} soru · ${totalMediaCount} harita/görsel (Gizli Gist oluşturuldu).`;
        lastTransientNotice = msg;
        lastTransientTone = 'success';
        if (!silent) notify(msg, 'success');
        const result = {
          ok: true,
          action: 'created',
          gistId: created.gist.id,
          mergedKeyCount: keyCount,
          totalQuestions,
          totalMediaCount,
          addedFromRemote: 0,
          updatedFromRemote: 0,
          mediaUploaded: created.mediaUploaded,
          mediaDownloaded: 0,
          skippedForLimit: created.skippedForLimit,
          lastSyncAt: now
        };
        isSyncing = false;
        refreshAllModuleUis(result);
        return result;
      }

      const files = isPlainObject(remoteGist.files) ? remoteGist.files : {};
      let remotePayload = { keys: {}, rawFlags: {}, updatedAt: 0 };
      if (files[CORE_FILENAME]) {
        const rawCore = await readGistFileContent(files[CORE_FILENAME], pat);
        if (rawCore) {
          try {
            remotePayload = JSON.parse(rawCore);
          } catch (e) {
            remotePayload = { keys: {}, rawFlags: {}, updatedAt: 0 };
          }
        }
      }

      const merged = smartMergePayloads(localPayload, remotePayload);
      applyPayloadToLocal(merged);

      const coreToPush = {
        schemaVersion: merged.schemaVersion,
        appVersion: merged.appVersion,
        updatedAt: merged.updatedAt,
        keys: merged.keys,
        rawFlags: merged.rawFlags
      };
      const coreBytes = byteLength(JSON.stringify(coreToPush));

      let mediaFilesToPush = {};
      let mediaUploaded = 0;
      let mediaDownloaded = 0;
      let skippedForLimit = 0;
      let totalMediaCount = 0;

      if (includeMedia) {
        const mediaResult = await syncMediaLayer(files, pat, coreBytes);
        mediaFilesToPush = mediaResult.files;
        mediaUploaded = mediaResult.uploaded;
        mediaDownloaded = mediaResult.downloaded;
        skippedForLimit = mediaResult.skippedForLimit;
        totalMediaCount = Number(mediaResult.totalMediaCount || 0);
      } else {
        totalMediaCount = await countAllLocalMediaEntries();
      }

      const totalMediaChunks = Object.keys(mediaFilesToPush).length;
      const totalSteps = 2 + totalMediaChunks;

      await patchGistFiles(gistId, pat, {
        [CORE_FILENAME]: { content: JSON.stringify(coreToPush) }
      }, {
        stepPrefix: `Adım 2/${totalSteps}`,
        stepLabel: 'Bulut güncelleme'
      });

      if (totalMediaChunks > 0) {
        await uploadMediaChunksSequentially(gistId, pat, mediaFilesToPush, 3, totalSteps);
      }

      const now = Date.now();
      const totalQuestions = getQuestionCountFromPayload(merged);
      const meta = {
        lastSyncAt: now,
        lastMergedKeys: merged.stats.mergedKeyCount,
        lastQuestionCount: totalQuestions,
        lastMediaCount: totalMediaCount,
        lastMediaUploaded: mediaUploaded,
        lastMediaDownloaded: mediaDownloaded,
        lastError: ''
      };
      writeJson(SYNC_META_KEY, meta);

      const mediaPart = (mediaUploaded > 0 || mediaDownloaded > 0)
        ? ` (📷 +${mediaUploaded}↑ / ${mediaDownloaded}↓)`
        : '';
      const msg = `✅ Eşitlendi — Toplam ${totalQuestions} soru · ${totalMediaCount} harita/görsel${mediaPart}.`;
      lastTransientNotice = msg;
      lastTransientTone = 'success';
      if (!silent) notify(msg, 'success');

      const result = {
        ok: true,
        action: 'merged',
        gistId,
        mergedKeyCount: merged.stats.mergedKeyCount,
        totalQuestions,
        totalMediaCount,
        addedFromRemote: merged.stats.addedFromRemote,
        updatedFromRemote: merged.stats.updatedFromRemote,
        mediaUploaded,
        mediaDownloaded,
        skippedForLimit,
        lastSyncAt: now
      };
      isSyncing = false;
      refreshAllModuleUis(result);
      return result;
    } catch (err) {
      const errMsg = err && err.message ? err.message : 'Bilinmeyen senkronizasyon hatası.';
      const prevMeta = readJson(SYNC_META_KEY, {}) || {};
      writeJson(SYNC_META_KEY, Object.assign({}, prevMeta, { lastError: errMsg }));
      lastTransientNotice = errMsg;
      lastTransientTone = 'error';
      if (!silent) notify(errMsg, 'error');
      isSyncing = false;
      render();
      return { ok: false, error: errMsg };
    }
  }

  function disconnect() {
    removeRaw(PAT_KEY);
    removeRaw(GIST_ID_KEY);
    patVisible = false;
    const prevMeta = readJson(SYNC_META_KEY, {}) || {};
    writeJson(SYNC_META_KEY, Object.assign({}, prevMeta, { lastError: '' }));
    lastTransientNotice = 'Bağlantı kesildi. Token bu cihazdan silindi; tüm çalışma verilerin güvende.';
    lastTransientTone = 'info';
    notify('Bulut bağlantısı kesildi.', 'info');
    render();
    return { ok: true };
  }

  // =========================================================================
  // 6. UI RENDER (#v27CloudSyncSlot)
  // =========================================================================

  function render() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v27CloudSyncSlot');
    if (!slot) return;

    const status = getStatus();
    const savedPat = String(readRaw(PAT_KEY) || '');

    let pillCls = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    let pillText = 'Bağlı Değil';
    if (status.syncing) {
      pillCls = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300';
      pillText = 'Eşitleniyor...';
    } else if (status.configured && !status.online) {
      pillCls = 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300';
      pillText = 'Çevrimdışı Bekliyor';
    } else if (status.configured && status.hasGistId) {
      pillCls = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300';
      pillText = 'Gizli Gist Bağlı';
    } else if (status.configured) {
      pillCls = 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300';
      pillText = 'Token Hazır';
    }

    let noticeHtml = '';
    if (lastTransientNotice) {
      const toneCls =
        lastTransientTone === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
          : lastTransientTone === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
            : lastTransientTone === 'warn'
              ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
              : 'border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-200';
      noticeHtml = `<div class="rounded-xl border px-4 py-3 text-[15px] font-semibold break-words ${toneCls}">${escapeHtml(lastTransientNotice)}</div>`;
    }

    const lastSyncSummary = status.lastSyncAt > 0
      ? `✅ Eşitlendi — Toplam ${status.lastQuestionCount} soru · ${status.lastMediaCount} harita/görsel • Son eşitleme: ${formatDateTimeTr(status.lastSyncAt)} (${status.lastMergedKeys} anahtar)`
      : `Henüz bulut eşitlemesi yapılmadı. (Yerel havuz: ${status.lastQuestionCount} soru · ${status.lastMediaCount} harita/görsel)`;

    const lastMediaSummary = (status.lastMediaUploaded > 0 || status.lastMediaDownloaded > 0)
      ? ` • Görsel: +${status.lastMediaUploaded} yüklendi / ${status.lastMediaDownloaded} indirildi`
      : '';

    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="min-w-0 max-w-full rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-6 shadow-sm dark:border-indigo-900/60 dark:bg-slate-900 space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">☁️ Bulut Senkronizasyonu (PC ↔ iPhone)</h2>
              <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">v33 · Secret Gist</span>
            </div>
            <p class="mt-1 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 break-words">
              Tüm soru, karne, müfredat ve ilerleme verilerin kendi <strong>Gizli (public: false) GitHub Gist</strong> alanın üzerinden güvenle ve akıllıca birleştirilerek eşitlenir.
            </p>
          </div>
          <span class="shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold ${pillCls}">${escapeHtml(pillText)}</span>
        </div>

        <!-- 3-Step Setup Guide -->
        <div class="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-2">
          <h3 class="text-[15px] font-extrabold text-slate-900 dark:text-white">3 Adımda Kolay Kurulum</h3>
          <ol class="list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
            <li>GitHub → Settings → Developer settings → Tokens (classic) bölümünden <strong>yalnızca <code>gist</code></strong> yetkili bir Personal Access Token oluştur.</li>
            <li>Token'ı aşağıdaki şifre alanına yapıştır ve <strong>Kaydet</strong>'e bas (yalnızca bu cihazda saklanır).</li>
            <li><strong>Şimdi Eşitle</strong>'ye bas. iPhone'da aynı token'ı girince <code>[YKS-2027-EA-SYNC]</code> Gizli Gist'in otomatik bulunur.</li>
          </ol>
        </div>

        <!-- PAT Input -->
        <div class="space-y-2">
          <label for="v27GistPatInput" class="block text-[15px] font-bold text-slate-800 dark:text-slate-200">GitHub Personal Access Token (sadece <code>gist</code> yetkili)</label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <div class="relative flex min-w-0 flex-1 items-center gap-2">
              <input id="v27GistPatInput" type="${patVisible ? 'text' : 'password'}" autocomplete="off" spellcheck="false" value="${escapeHtml(savedPat)}" placeholder="ghp_... veya github_pat_..." class="min-h-[48px] w-full min-w-0 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-[15px] text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
              <button id="v27PatToggleBtn" type="button" aria-label="Token'ı Göster veya Gizle" title="Token'ı Göster / Gizle" class="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">${patVisible ? '🙈' : '👁️'}</button>
            </div>
            <button id="v27SavePatBtn" type="button" class="min-h-[48px] shrink-0 rounded-xl bg-slate-900 px-5 py-2.5 text-[15px] font-bold text-white hover:bg-slate-800 transition dark:bg-indigo-600 dark:hover:bg-indigo-500">Kaydet</button>
          </div>
        </div>

        <!-- Toggles -->
        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label class="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/50">
            <span class="min-w-0 text-[15px] font-bold text-slate-800 dark:text-slate-100 break-words">🔄 Uygulama Açılışında Otomatik Eşitle</span>
            <input id="v27AutoSyncToggle" type="checkbox" ${status.autoSync ? 'checked' : ''} class="h-5 w-5 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          </label>
          <label class="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/50">
            <span class="min-w-0 text-[15px] font-bold text-slate-800 dark:text-slate-100 break-words">📷 Soru Haritaları ve Hata Defteri Fotoğraflarını da Eşitle (Wi-Fi önerilir)</span>
            <input id="v27IncludeMediaToggle" type="checkbox" ${status.includeMedia ? 'checked' : ''} class="h-5 w-5 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
          </label>
        </div>

        ${noticeHtml}

        <!-- Actions -->
        <div class="flex flex-col gap-3 sm:flex-row">
          <button id="v27SyncNowBtn" type="button" ${status.syncing ? 'disabled' : ''} class="min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-base font-extrabold text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition">
            <span>${status.syncing ? '⏳ Eşitleniyor...' : '☁️ Şimdi Eşitle (Smart Merge)'}</span>
          </button>
          <button id="v27DisconnectBtn" type="button" ${!status.configured && !status.hasGistId ? 'disabled' : ''} class="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-5 py-3 text-[15px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-45 transition dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70">
            <span>🔌 Bağlantıyı Kes (Token'ı Temizle)</span>
          </button>
        </div>

        <!-- Status Summary & Security Note -->
        <div class="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-[15px] text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
          <p id="v27SyncSummaryText" class="font-semibold break-words">${escapeHtml(lastSyncSummary + lastMediaSummary)}</p>
          <p class="text-sm text-slate-500 dark:text-slate-400 break-words">
            🔒 Güvenlik garantisi: <code>yks_ea_gemini_api_key_v1</code>, <code>yks_ea_gist_pat_v1</code>, <code>yks_ea_gist_id_v1</code> ve adında <code>api_key</code>, <code>pat</code>, <code>token</code>, <code>secret</code> geçen hiçbir anahtar buluta asla gönderilmez.
          </p>
        </div>
      </div>
    `;

    bindEvents(slot);
  }

  function bindEvents(slot) {
    const patInput = slot.querySelector('#v27GistPatInput');
    const toggleBtn = slot.querySelector('#v27PatToggleBtn');
    const saveBtn = slot.querySelector('#v27SavePatBtn');
    const autoToggle = slot.querySelector('#v27AutoSyncToggle');
    const mediaToggle = slot.querySelector('#v27IncludeMediaToggle');
    const syncBtn = slot.querySelector('#v27SyncNowBtn');
    const disconnectBtn = slot.querySelector('#v27DisconnectBtn');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        patVisible = !patVisible;
        if (patInput) {
          patInput.type = patVisible ? 'text' : 'password';
          toggleBtn.textContent = patVisible ? '🙈' : '👁️';
        }
      });
    }

    if (saveBtn && patInput) {
      saveBtn.addEventListener('click', () => {
        const val = String(patInput.value || '').trim();
        if (!val) {
          removeRaw(PAT_KEY);
          lastTransientNotice = 'Token temizlendi.';
          lastTransientTone = 'info';
          notify('GitHub token temizlendi.', 'info');
          render();
          return;
        }
        writeRaw(PAT_KEY, val);
        lastTransientNotice = 'Token yalnızca bu cihaza kaydedildi. Şimdi Eşitle butonuna basabilirsin.';
        lastTransientTone = 'success';
        notify('GitHub token kaydedildi.', 'success');
        render();
      });
    }

    if (autoToggle) {
      autoToggle.addEventListener('change', () => {
        writeRaw(AUTO_SYNC_KEY, autoToggle.checked ? '1' : '0');
        notify(autoToggle.checked ? 'Uygulama açılışında otomatik eşitleme açıldı.' : 'Otomatik eşitleme kapatıldı.', 'info');
      });
    }

    if (mediaToggle) {
      mediaToggle.addEventListener('change', () => {
        writeRaw(INCLUDE_MEDIA_KEY, mediaToggle.checked ? '1' : '0');
        notify(
          mediaToggle.checked
            ? 'Fotoğraf eşitleme açıldı (Wi-Fi önerilir).'
            : 'Fotoğraf eşitleme kapatıldı — sadece metin ve veriler eşitlenecek.',
          'info'
        );
      });
    }

    if (syncBtn) {
      syncBtn.addEventListener('click', () => {
        if (patInput) {
          const typed = String(patInput.value || '').trim();
          const existing = String(readRaw(PAT_KEY) || '').trim();
          if (typed && typed !== existing) {
            writeRaw(PAT_KEY, typed);
          }
        }
        if (!String(readRaw(PAT_KEY) || '').trim()) {
          lastTransientNotice = 'Önce GitHub Personal Access Token (gist yetkili) girip Kaydet.';
          lastTransientTone = 'warn';
          notify('Önce GitHub token girmelisin.', 'error');
          render();
          return;
        }
        syncNow({ silent: false });
      });
    }

    if (disconnectBtn) {
      disconnectBtn.addEventListener('click', () => {
        disconnect();
      });
    }
  }

  // =========================================================================
  // 7. PUBLIC API & INIT
  // =========================================================================

  const api = {
    isBlacklistedKey,
    collectLocalPayload,
    smartMergePayloads,
    mergeQuestionsArray,
    readAllLocalMediaEntries,
    packMediaEntriesIntoChunks,
    syncMediaLayer,
    syncNow,
    getStatus,
    disconnect,
    render
  };

  const g = getGlobalScope();
  if (g) g.YksCloudSync = api;

  function init() {
    if (typeof document === 'undefined') return;
    render();
    if (readRaw(AUTO_SYNC_KEY) === '1' && String(readRaw(PAT_KEY) || '').trim() && isOnline()) {
      setTimeout(() => {
        syncNow({ silent: true }).catch(() => {});
      }, 1200);
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
