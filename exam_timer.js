(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_exam_timer_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const MAX_HISTORY_ITEMS = 50;
  const TURLAMA_THRESHOLD_SEC = 90;
  const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const BRANCH_PRESETS = {
    tyt_sosyal: {
      id: 'tyt_sosyal',
      title: 'TYT Sosyal Branş Denemesi',
      shortTitle: 'TYT Sosyal',
      badge: '20 Soru / 20 Dk',
      icon: '🏛️',
      targetCount: 20,
      durationMinutes: 20,
      description: 'Havuzdan Tarih, Coğrafya, Felsefe/Din sorularını harmanlar.'
    },
    ayt_edsos1: {
      id: 'ayt_edsos1',
      title: 'AYT Edebiyat–Sosyal-1 Branş Denemesi',
      shortTitle: 'AYT Ed–Sos1',
      badge: '40 Soru / 45 Dk',
      icon: '📚',
      targetCount: 40,
      durationMinutes: 45,
      description: 'Havuzdan AYT Edebiyat, AYT Tarih-1, AYT Coğrafya-1 sorularını harmanlar.'
    }
  };

  function getDefaultDeskPresets() {
    return {
      tyt_165: {
        id: 'tyt_165',
        title: 'TYT Masa Saati (165 Dk)',
        shortTitle: 'TYT (165 Dk)',
        icon: '🕰️',
        sections: [
          { id: 'turkce', name: 'Türkçe', minutes: 40 },
          { id: 'sosyal', name: 'Sosyal', minutes: 18 },
          { id: 'mat', name: 'Matematik', minutes: 75 },
          { id: 'fen', name: 'Fen', minutes: 20 },
          { id: 'turlama', name: 'Turlama', minutes: 12 }
        ]
      },
      ayt_180: {
        id: 'ayt_180',
        title: 'AYT EA Masa Saati (180 Dk)',
        shortTitle: 'AYT EA (180 Dk)',
        icon: '🕰️',
        sections: [
          { id: 'edsos1', name: 'AYT Ed–Sos1', minutes: 50 },
          { id: 'aytmat', name: 'AYT Matematik', minutes: 110 },
          { id: 'turlama', name: 'Turlama', minutes: 20 }
        ]
      }
    };
  }

  // =========================================================================
  // 1. STORAGE & PURE HELPERS
  // =========================================================================

  function getStorageObj() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    } catch (e) {}
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) {}
    return null;
  }

  function safeReadStorage(key) {
    const ls = getStorageObj();
    if (!ls) return null;
    try {
      return ls.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeWriteStorage(key, val) {
    const ls = getStorageObj();
    if (!ls) return false;
    try {
      ls.setItem(key, val);
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeParseJSON(raw, fallback) {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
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
    try {
      if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
        window.showToast(message, type || 'info');
      }
    } catch (e) {}
  }

  function sanitizeDeskSections(sections, fallbackSections) {
    if (!Array.isArray(sections) || sections.length === 0) {
      return cloneData(fallbackSections);
    }
    const cleaned = [];
    for (let i = 0; i < sections.length; i++) {
      const s = sections[i];
      if (!s || typeof s !== 'object') continue;
      const name = String(s.name || '').trim();
      const mins = Math.max(1, Math.min(240, Math.round(Number(s.minutes) || 0)));
      if (!name || !mins) continue;
      cleaned.push({
        id: String(s.id || ('sec_' + i)),
        name,
        minutes: mins
      });
    }
    return cleaned.length > 0 ? cleaned : cloneData(fallbackSections);
  }

  function loadStore() {
    const defaults = getDefaultDeskPresets();
    const parsed = safeParseJSON(safeReadStorage(STORAGE_KEY), null);
    if (!parsed) {
      return {
        version: 1,
        deskPresets: defaults,
        branchHistory: [],
        deskHistory: []
      };
    }

    const storedPresets = parsed.deskPresets && typeof parsed.deskPresets === 'object' ? parsed.deskPresets : {};
    const tytStored = storedPresets.tyt_165 || {};
    const aytStored = storedPresets.ayt_180 || {};

    const deskPresets = {
      tyt_165: {
        ...defaults.tyt_165,
        sections: sanitizeDeskSections(tytStored.sections, defaults.tyt_165.sections)
      },
      ayt_180: {
        ...defaults.ayt_180,
        sections: sanitizeDeskSections(aytStored.sections, defaults.ayt_180.sections)
      }
    };

    return {
      version: 1,
      deskPresets,
      branchHistory: Array.isArray(parsed.branchHistory) ? parsed.branchHistory.slice(0, MAX_HISTORY_ITEMS) : [],
      deskHistory: Array.isArray(parsed.deskHistory) ? parsed.deskHistory.slice(0, MAX_HISTORY_ITEMS) : []
    };
  }

  function saveStore(store) {
    const payload = {
      version: 1,
      deskPresets: store.deskPresets,
      branchHistory: Array.isArray(store.branchHistory) ? store.branchHistory.slice(0, MAX_HISTORY_ITEMS) : [],
      deskHistory: Array.isArray(store.deskHistory) ? store.deskHistory.slice(0, MAX_HISTORY_ITEMS) : []
    };
    return safeWriteStorage(STORAGE_KEY, JSON.stringify(payload));
  }

  /**
   * Official YKS net formula: D - Y / 4
   */
  function calculateNet(correct, wrong) {
    const c = Math.max(0, Number(correct) || 0);
    const w = Math.max(0, Number(wrong) || 0);
    return Math.round((c - w / 4) * 100) / 100;
  }

  function formatNet(net) {
    const n = Number(net) || 0;
    return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
  }

  function formatClock(totalSeconds, forceHours) {
    const sign = totalSeconds < 0 ? '-' : '';
    const abs = Math.max(0, Math.floor(Math.abs(Number(totalSeconds) || 0)));
    const h = Math.floor(abs / 3600);
    const m = Math.floor((abs % 3600) / 60);
    const s = abs % 60;
    const pad = (n) => (n < 10 ? '0' + n : String(n));
    if (h > 0 || forceHours) {
      return `${sign}${pad(h)}:${pad(m)}:${pad(s)}`;
    }
    return `${sign}${pad(m)}:${pad(s)}`;
  }

  function formatMinutesShort(totalSeconds) {
    const abs = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    if (m === 0) return `${s} sn`;
    if (s === 0) return `${m} dk`;
    return `${m} dk ${s} sn`;
  }

  function getTotalPresetMinutes(preset) {
    if (!preset || !Array.isArray(preset.sections)) return 0;
    return preset.sections.reduce((acc, s) => acc + (Number(s.minutes) || 0), 0);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function interleaveByKey(items, keyFn) {
    const buckets = {};
    const keys = [];
    for (let i = 0; i < items.length; i++) {
      const k = String(keyFn(items[i]) || 'Diğer');
      if (!buckets[k]) {
        buckets[k] = [];
        keys.push(k);
      }
      buckets[k].push(items[i]);
    }
    const shuffledKeys = shuffleArray(keys);
    for (let i = 0; i < shuffledKeys.length; i++) {
      buckets[shuffledKeys[i]] = shuffleArray(buckets[shuffledKeys[i]]);
    }
    const result = [];
    let added = true;
    while (added) {
      added = false;
      for (let i = 0; i < shuffledKeys.length; i++) {
        const b = buckets[shuffledKeys[i]];
        if (b.length > 0) {
          result.push(b.shift());
          added = true;
        }
      }
    }
    return result;
  }

  function getGlobalQuestions() {
    try {
      if (typeof questions !== 'undefined' && Array.isArray(questions)) return questions;
    } catch (e) {}
    try {
      if (typeof window !== 'undefined' && Array.isArray(window.questions)) return window.questions;
    } catch (e) {}
    const parsed = safeParseJSON(safeReadStorage(QUESTIONS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function matchBranchQuestion(q, presetId) {
    if (!q || typeof q !== 'object') return false;
    const ders = String(q.ders || '').trim();
    const sinav = String(q.sinav || '').trim().toUpperCase();
    if (presetId === 'tyt_sosyal') {
      if (ders === 'TYT Sosyal') return true;
      if (sinav === 'TYT' && /sosyal|tarih|coğrafya|cografya|felsefe|din/i.test(ders)) return true;
      return false;
    }
    if (presetId === 'ayt_edsos1') {
      if (ders === 'AYT Edebiyat' || ders === 'AYT Tarih-1' || ders === 'AYT Coğrafya-1') return true;
      if (sinav === 'AYT' && /edebiyat|tarih|coğrafya|cografya/i.test(ders)) return true;
      return false;
    }
    return false;
  }

  function selectBranchQuestions(presetId) {
    const preset = BRANCH_PRESETS[presetId];
    if (!preset) return { questions: [], availableCount: 0, targetCount: 0, isShortage: false };
    const pool = getGlobalQuestions().filter((q) => matchBranchQuestion(q, presetId));
    const interleaved = presetId === 'tyt_sosyal'
      ? interleaveByKey(pool, (q) => q.konu || q.ders)
      : interleaveByKey(pool, (q) => q.ders || q.konu);
    const selected = interleaved.slice(0, preset.targetCount);
    return {
      questions: selected,
      availableCount: pool.length,
      targetCount: preset.targetCount,
      isShortage: selected.length < preset.targetCount
    };
  }

  // =========================================================================
  // 2. WAKE LOCK SUPPORT
  // =========================================================================

  let wakeLockSentinel = null;

  async function requestWakeLock() {
    try {
      if (typeof navigator !== 'undefined' && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
        if (wakeLockSentinel) return true;
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => {
          wakeLockSentinel = null;
        });
        return true;
      }
    } catch (e) {}
    return false;
  }

  async function releaseWakeLock() {
    try {
      if (wakeLockSentinel && typeof wakeLockSentinel.release === 'function') {
        await wakeLockSentinel.release();
      }
    } catch (e) {}
    wakeLockSentinel = null;
  }

  // =========================================================================
  // 3. RUNTIME STATE
  // =========================================================================

  const runtime = {
    mode: null, // 'branch' | 'desk' | null
    editingDeskId: null,
    draftSections: [],
    branch: null,
    desk: null,
    tickId: null
  };

  function clearActiveInterval() {
    if (runtime.tickId !== null) {
      clearInterval(runtime.tickId);
      runtime.tickId = null;
    }
  }

  // =========================================================================
  // 4. BRANCH EXAM ENGINE (PURE STATE + UI)
  // =========================================================================

  function createBranchSession(presetId) {
    const preset = BRANCH_PRESETS[presetId];
    if (!preset) return null;
    const selection = selectBranchQuestions(presetId);
    const count = selection.questions.length;
    if (count === 0) {
      return { error: 'Bu branş denemesi için soru havuzunda uygun soru bulunamadı.' };
    }
    const totalSec = preset.durationMinutes * 60;
    return {
      presetId,
      title: preset.title,
      shortTitle: preset.shortTitle,
      targetCount: preset.targetCount,
      availableCount: selection.availableCount,
      isShortage: selection.isShortage,
      questions: selection.questions,
      answers: new Array(count).fill(null),
      turlanan: new Array(count).fill(false),
      everTurlanan: new Array(count).fill(false),
      questionElapsedSec: new Array(count).fill(0),
      activeIdx: 0,
      totalSec,
      remainingSec: totalSec,
      elapsedSec: 0,
      startedAt: Date.now(),
      finished: false,
      showTurlananPrompt: false,
      showReview: false,
      reviewFilter: 'wrong_blank', // 'wrong_blank' | 'all'
      result: null
    };
  }

  function findNextUnansweredIndex(branch, fromIdx) {
    const n = branch.questions.length;
    for (let offset = 1; offset <= n; offset++) {
      const idx = (fromIdx + offset) % n;
      if (branch.answers[idx] === null && !branch.turlanan[idx]) return idx;
    }
    for (let offset = 1; offset <= n; offset++) {
      const idx = (fromIdx + offset) % n;
      if (branch.answers[idx] === null) return idx;
    }
    return (fromIdx + 1) % n;
  }

  function markQuestionTurlanan(branch, idx) {
    if (!branch || branch.finished) return -1;
    if (idx < 0 || idx >= branch.questions.length) return -1;
    branch.turlanan[idx] = true;
    branch.everTurlanan[idx] = true;
    const nextIdx = findNextUnansweredIndex(branch, idx);
    branch.activeIdx = nextIdx;
    return nextIdx;
  }

  function getPendingTurlananIndices(branch) {
    if (!branch) return [];
    const list = [];
    for (let i = 0; i < branch.questions.length; i++) {
      if (branch.turlanan[i]) list.push(i);
    }
    return list;
  }

  function computeBranchResult(branch) {
    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const bySubject = {};

    let touredTotal = 0;
    let touredRecoveredAnswered = 0;
    let touredRecoveredCorrect = 0;

    for (let i = 0; i < branch.questions.length; i++) {
      const q = branch.questions[i];
      const ans = branch.answers[i];
      const subj = String(q.ders || 'Genel');
      if (!bySubject[subj]) {
        bySubject[subj] = { subject: subj, total: 0, correct: 0, wrong: 0, blank: 0, net: 0 };
      }
      bySubject[subj].total += 1;

      const isAnswered = ans !== null && ans !== undefined;
      const isCorrect = isAnswered && Number(ans) === Number(q.dogru_cevap);

      if (!isAnswered) {
        blank += 1;
        bySubject[subj].blank += 1;
      } else if (isCorrect) {
        correct += 1;
        bySubject[subj].correct += 1;
      } else {
        wrong += 1;
        bySubject[subj].wrong += 1;
      }

      if (branch.everTurlanan[i]) {
        touredTotal += 1;
        if (isAnswered) {
          touredRecoveredAnswered += 1;
          if (isCorrect) touredRecoveredCorrect += 1;
        }
      }
    }

    const subjectsList = Object.values(bySubject).map((s) => ({
      ...s,
      net: calculateNet(s.correct, s.wrong)
    }));

    const net = calculateNet(correct, wrong);
    const recoveryRate = touredTotal > 0 ? Math.round((touredRecoveredCorrect / touredTotal) * 100) : null;

    return {
      id: 'br_' + Date.now(),
      presetId: branch.presetId,
      title: branch.title,
      shortTitle: branch.shortTitle,
      dateIso: new Date().toISOString(),
      questionCount: branch.questions.length,
      targetCount: branch.targetCount,
      durationSec: branch.totalSec,
      elapsedSec: branch.elapsedSec,
      correct,
      wrong,
      blank,
      net,
      touredTotal,
      touredRecoveredAnswered,
      touredRecoveredCorrect,
      recoveryRate,
      bySubject: subjectsList
    };
  }

  function finishBranchExam(force) {
    const branch = runtime.branch;
    if (!branch || branch.finished) return null;

    const pending = getPendingTurlananIndices(branch);
    if (!force && pending.length > 0) {
      branch.showTurlananPrompt = true;
      renderOverlay();
      return null;
    }

    clearActiveInterval();
    releaseWakeLock();
    branch.finished = true;
    branch.showTurlananPrompt = false;
    const result = computeBranchResult(branch);
    branch.result = result;

    const store = loadStore();
    store.branchHistory.unshift(result);
    store.branchHistory = store.branchHistory.slice(0, MAX_HISTORY_ITEMS);
    saveStore(store);

    renderSlot();
    renderOverlay();
    return result;
  }

  // =========================================================================
  // 5. DESK CLOCK ENGINE (165 DK TYT / 180 DK AYT EA)
  // =========================================================================

  function createDeskSession(presetId) {
    const store = loadStore();
    const preset = store.deskPresets[presetId];
    if (!preset) return null;

    const sections = preset.sections.map((s) => ({
      id: s.id,
      name: s.name,
      targetSec: Math.max(60, Math.round(Number(s.minutes) * 60)),
      targetMinutes: Number(s.minutes),
      actualSec: 0
    }));
    const totalTargetSec = sections.reduce((sum, s) => sum + s.targetSec, 0);

    return {
      presetId,
      title: preset.title,
      shortTitle: preset.shortTitle,
      sections,
      activeIdx: 0,
      totalTargetSec,
      totalElapsedSec: 0,
      paused: false,
      finished: false,
      startedAt: Date.now(),
      result: null
    };
  }

  function advanceDeskSection() {
    const desk = runtime.desk;
    if (!desk || desk.finished) return;
    if (desk.activeIdx < desk.sections.length - 1) {
      desk.activeIdx += 1;
      renderOverlay();
    } else {
      finishDeskClock();
    }
  }

  function finishDeskClock() {
    const desk = runtime.desk;
    if (!desk || desk.finished) return null;
    clearActiveInterval();
    releaseWakeLock();
    desk.finished = true;

    const result = {
      id: 'dk_' + Date.now(),
      presetId: desk.presetId,
      title: desk.title,
      shortTitle: desk.shortTitle,
      dateIso: new Date().toISOString(),
      totalTargetSec: desk.totalTargetSec,
      totalActualSec: desk.totalElapsedSec,
      sections: desk.sections.map((s) => ({
        name: s.name,
        targetSec: s.targetSec,
        actualSec: s.actualSec,
        diffSec: s.actualSec - s.targetSec
      }))
    };
    desk.result = result;

    const store = loadStore();
    store.deskHistory.unshift(result);
    store.deskHistory = store.deskHistory.slice(0, MAX_HISTORY_ITEMS);
    saveStore(store);

    renderSlot();
    renderOverlay();
    return result;
  }

  // =========================================================================
  // 6. OVERLAY & SLOT UI RENDERING
  // =========================================================================

  function ensureOverlayEl() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('v20ExamOverlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v20ExamOverlay';
      el.className = 'fixed inset-0 z-[80] hidden overflow-y-auto overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100';
      document.body.appendChild(el);
    }
    return el;
  }

  function closeOverlay() {
    clearActiveInterval();
    releaseWakeLock();
    runtime.mode = null;
    runtime.branch = null;
    runtime.desk = null;
    if (typeof document !== 'undefined') {
      const el = document.getElementById('v20ExamOverlay');
      if (el) {
        el.classList.add('hidden');
        el.innerHTML = '';
      }
      document.body.classList.remove('overflow-hidden');
    }
  }

  function startOverlayLoop() {
    clearActiveInterval();
    runtime.tickId = setInterval(() => {
      if (runtime.mode === 'branch' && runtime.branch && !runtime.branch.finished) {
        const b = runtime.branch;
        if (b.remainingSec > 0) {
          b.remainingSec -= 1;
          b.elapsedSec += 1;
          const idx = b.activeIdx;
          if (b.answers[idx] === null) {
            b.questionElapsedSec[idx] = (b.questionElapsedSec[idx] || 0) + 1;
          }
          if (b.remainingSec <= 0) {
            finishBranchExam(true);
            return;
          }
          updateBranchTickDom();
        }
      } else if (runtime.mode === 'desk' && runtime.desk && !runtime.desk.finished && !runtime.desk.paused) {
        const d = runtime.desk;
        d.totalElapsedSec += 1;
        d.sections[d.activeIdx].actualSec += 1;
        updateDeskTickDom();
      }
    }, 1000);
  }

  function updateBranchTickDom() {
    if (typeof document === 'undefined' || !runtime.branch) return;
    const b = runtime.branch;
    const timerEl = document.getElementById('v20BranchTimer');
    if (timerEl) {
      timerEl.textContent = formatClock(b.remainingSec);
      timerEl.classList.toggle('text-rose-600', b.remainingSec <= 120);
      timerEl.classList.toggle('dark:text-rose-400', b.remainingSec <= 120);
    }
    const qTimerEl = document.getElementById('v20ActiveQTimer');
    const qElapsed = b.questionElapsedSec[b.activeIdx] || 0;
    if (qTimerEl) {
      qTimerEl.textContent = `Bu soruda: ${formatClock(qElapsed)}`;
    }
    const alertEl = document.getElementById('v20TurlamaAlert');
    if (alertEl) {
      const shouldShow = qElapsed >= TURLAMA_THRESHOLD_SEC && b.answers[b.activeIdx] === null;
      alertEl.classList.toggle('hidden', !shouldShow);
    }
  }

  function updateDeskTickDom() {
    if (typeof document === 'undefined' || !runtime.desk) return;
    const d = runtime.desk;
    const activeSec = d.sections[d.activeIdx];
    const secRem = activeSec.targetSec - activeSec.actualSec;
    const totalRem = d.totalTargetSec - d.totalElapsedSec;

    const secClockEl = document.getElementById('v20DeskSectionClock');
    const totalClockEl = document.getElementById('v20DeskTotalClock');
    const frameEl = document.getElementById('v20DeskFrame');
    const statusEl = document.getElementById('v20DeskOverrunBadge');

    if (secClockEl) {
      secClockEl.textContent = secRem >= 0 ? formatClock(secRem) : `+${formatClock(Math.abs(secRem))}`;
    }
    if (totalClockEl) {
      totalClockEl.textContent = totalRem >= 0 ? formatClock(totalRem, true) : `+${formatClock(Math.abs(totalRem), true)}`;
    }
    if (frameEl) {
      frameEl.classList.remove(
        'border-slate-200', 'dark:border-slate-800',
        'border-amber-400', 'bg-amber-50/40', 'dark:bg-amber-950/20',
        'border-rose-500', 'bg-rose-50/40', 'dark:bg-rose-950/20'
      );
      if (secRem <= -120) {
        frameEl.classList.add('border-rose-500', 'bg-rose-50/40', 'dark:bg-rose-950/20');
      } else if (secRem <= 0) {
        frameEl.classList.add('border-amber-400', 'bg-amber-50/40', 'dark:bg-amber-950/20');
      } else {
        frameEl.classList.add('border-slate-200', 'dark:border-slate-800');
      }
    }
    if (statusEl) {
      if (secRem <= 0) {
        statusEl.classList.remove('hidden');
        statusEl.textContent = secRem <= -120
          ? '🔴 Bölüm hedef süresi aşıldı — sonraki derse geçmeyi düşünebilirsin'
          : '🟡 Bölüm hedef süresi doldu';
      } else {
        statusEl.classList.add('hidden');
      }
    }
  }

  function renderOverlay() {
    const overlay = ensureOverlayEl();
    if (!overlay) return;

    if (!runtime.mode) {
      overlay.classList.add('hidden');
      return;
    }

    overlay.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');

    if (runtime.mode === 'branch' && runtime.branch) {
      overlay.innerHTML = runtime.branch.finished
        ? buildBranchResultHtml(runtime.branch)
        : buildBranchActiveHtml(runtime.branch);
      bindBranchOverlayEvents();
    } else if (runtime.mode === 'desk' && runtime.desk) {
      overlay.innerHTML = runtime.desk.finished
        ? buildDeskResultHtml(runtime.desk)
        : buildDeskActiveHtml(runtime.desk);
      bindDeskOverlayEvents();
    }
  }

  function buildBranchActiveHtml(b) {
    const q = b.questions[b.activeIdx];
    const qElapsed = b.questionElapsedSec[b.activeIdx] || 0;
    const show90sAlert = qElapsed >= TURLAMA_THRESHOLD_SEC && b.answers[b.activeIdx] === null;
    const answeredCount = b.answers.filter((a) => a !== null).length;
    const pendingTurlanan = getPendingTurlananIndices(b);

    const mapButtons = b.questions.map((_, i) => {
      const isCurrent = i === b.activeIdx;
      const isTurlanan = b.turlanan[i];
      const isAnswered = b.answers[i] !== null;
      let cls = 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
      if (isTurlanan) {
        cls = 'border-amber-500 bg-amber-400 text-slate-950 font-extrabold';
      } else if (isAnswered) {
        cls = 'border-emerald-600 bg-emerald-600 text-white font-bold';
      }
      const ring = isCurrent ? ' ring-2 ring-indigo-600 ring-offset-2 dark:ring-offset-slate-950' : '';
      return `<button type="button" data-q-idx="${i}" class="v20-qmap-btn min-h-[44px] min-w-[44px] rounded-xl border text-sm transition ${cls}${ring}">${i + 1}</button>`;
    }).join('');

    const optionsHtml = (q.siklar || []).map((optText, optIdx) => {
      const selected = b.answers[b.activeIdx] === optIdx;
      const cls = selected
        ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-white'
        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-700';
      return `
        <button type="button" data-opt-idx="${optIdx}" class="v20-opt-btn flex w-full min-h-[48px] items-start gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] sm:text-base font-medium transition ${cls}">
          <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}">${OPTION_LETTERS[optIdx] || optIdx + 1}</span>
          <span class="leading-relaxed break-words">${escapeHtml(optText)}</span>
        </button>
      `;
    }).join('');

    const shortageBanner = b.isShortage
      ? `<div class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">ℹ️ Havuzda hedef ${b.targetCount} yerine ${b.questions.length} uygun soru bulundu; mevcut tüm sorularla başlatıldı.</div>`
      : '';

    const turlananModal = b.showTurlananPrompt
      ? `
        <div class="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">🔄 Turlanan Sorulara Dön (${pendingTurlanan.length} soru)</h3>
            <p class="mt-2 text-[15px] text-slate-600 dark:text-slate-300">Sınavı bitirmeden önce turlayıp sonraya bıraktığın ${pendingTurlanan.length} soru var. İncelemek ister misin?</p>
            <div class="mt-5 flex flex-col gap-2.5">
              <button id="v20ReturnTurlananBtn" type="button" class="min-h-[48px] w-full rounded-xl bg-amber-500 px-4 py-3 text-base font-extrabold text-slate-950 hover:bg-amber-400 transition">🔄 Turlanan Sorulara Dön (${pendingTurlanan.length} soru)</button>
              <button id="v20ForceFinishBtn" type="button" class="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">✅ Yine de Sınavı Bitir</button>
            </div>
          </div>
        </div>
      `
      : '';

    return `
      <div class="mx-auto flex min-h-screen max-w-4xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
        <!-- Top Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="min-w-0">
            <p class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Gerçek ÖSYM Branş Denemesi</p>
            <h2 class="truncate text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">${escapeHtml(b.title)}</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <div class="rounded-xl bg-slate-100 px-3.5 py-2 text-center dark:bg-slate-800">
              <span class="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">Kalan Süre</span>
              <span id="v20BranchTimer" class="text-xl sm:text-2xl font-extrabold tabular-nums ${b.remainingSec <= 120 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}">${formatClock(b.remainingSec)}</span>
            </div>
            <button id="v20BranchFinishBtn" type="button" class="min-h-[46px] rounded-xl bg-indigo-600 px-4 py-2 text-[15px] font-bold text-white hover:bg-indigo-700 transition">Sınavı Bitir</button>
            <button id="v20BranchExitBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 px-4 py-2 text-[15px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition">Çık</button>
          </div>
        </div>

        ${shortageBanner}

        <!-- Question Number Map -->
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Soru Haritası (${answeredCount}/${b.questions.length} cevaplandı • ${pendingTurlanan.length} turlanan)</span>
            <div class="flex items-center gap-3">
              <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-emerald-600"></span> Cevaplı</span>
              <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-amber-400"></span> Turlanan</span>
              <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full border border-slate-400 bg-white dark:bg-slate-800"></span> Boş</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">${mapButtons}</div>
        </div>

        <!-- 90-Second Turlama Reflex Alert -->
        <div id="v20TurlamaAlert" class="${show90sAlert ? '' : 'hidden '}rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 shadow-sm dark:border-amber-500/80 dark:bg-amber-950/50">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-base font-extrabold text-amber-900 dark:text-amber-200">⏭️ 90 sn geçti — Turla ve Sonraya Bırak</p>
              <p class="text-sm text-amber-800 dark:text-amber-300">Tek soruda vakit kaybetme; sarı işaretleyip sıradaki boş soruya geçebilirsin.</p>
            </div>
            <button id="v20AlertTurlaBtn" type="button" class="min-h-[46px] rounded-xl bg-amber-500 px-4 py-2.5 text-[15px] font-extrabold text-slate-950 hover:bg-amber-400 transition">⏭️ Turla ve Geç</button>
          </div>
        </div>

        <!-- Active Question Card -->
        <div class="flex-1 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">Soru ${b.activeIdx + 1} / ${b.questions.length}</span>
              <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">${escapeHtml(q.ders || 'Genel')}</span>
              ${q.konu ? `<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">${escapeHtml(q.konu)}</span>` : ''}
            </div>
            <span id="v20ActiveQTimer" class="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">Bu soruda: ${formatClock(qElapsed)}</span>
          </div>

          <p class="mt-4 text-base sm:text-lg font-semibold leading-relaxed text-slate-900 dark:text-white break-words">${escapeHtml(q.soru)}</p>

          <div class="mt-5 space-y-2.5">${optionsHtml}</div>

          <!-- Bottom Actions -->
          <div class="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div class="flex flex-wrap items-center gap-2">
              <button id="v20PrevQBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">← Önceki</button>
              <button id="v20NextQBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">Sonraki →</button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              ${b.answers[b.activeIdx] !== null ? '<button id="v20ClearAnsBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300">Boş Bırak</button>' : ''}
              <button id="v20TurlaBtn" type="button" class="min-h-[46px] rounded-xl bg-amber-400 px-4 py-2 text-[15px] font-extrabold text-slate-950 hover:bg-amber-300 transition">⏭️ Turla (Sonraya Bırak)</button>
            </div>
          </div>
        </div>
      </div>
      ${turlananModal}
    `;
  }

  function buildBranchResultHtml(b) {
    const r = b.result;
    const subjectRows = r.bySubject.map((s) => `
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div>
          <p class="text-[15px] font-bold text-slate-900 dark:text-white">${escapeHtml(s.subject)}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400">${s.total} soru • ${s.correct}D / ${s.wrong}Y / ${s.blank}B</p>
        </div>
        <span class="rounded-lg bg-indigo-50 px-3 py-1.5 text-base font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${formatNet(s.net)} Net</span>
      </div>
    `).join('');

    const recoveryText = r.touredTotal > 0
      ? `${r.touredTotal} turlanan sorunun ${r.touredRecoveredAnswered} tanesine geri dönüldü, ${r.touredRecoveredCorrect} tanesi doğru kazanıldı (%${r.recoveryRate} geri kazanım).`
      : 'Bu denemede turlanan soru olmadı.';

    const reviewItems = b.questions.map((q, i) => {
      const userAns = b.answers[i];
      const isCorrect = userAns !== null && Number(userAns) === Number(q.dogru_cevap);
      if (b.reviewFilter === 'wrong_blank' && isCorrect) return '';
      const statusBadge = userAns === null
        ? '<span class="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">Boş</span>'
        : (isCorrect
          ? '<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">Doğru</span>'
          : '<span class="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">Yanlış</span>');
      const userLetter = userAns !== null ? (OPTION_LETTERS[userAns] || '?') : '—';
      const rightLetter = OPTION_LETTERS[q.dogru_cevap] || '?';
      const exp = Array.isArray(q.sik_aciklamalari) ? q.sik_aciklamalari[q.dogru_cevap] : '';

      return `
        <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">Soru ${i + 1} • ${escapeHtml(q.ders || '')}</span>
            ${statusBadge}
          </div>
          <p class="mt-2 text-[15px] font-semibold text-slate-900 dark:text-white break-words">${escapeHtml(q.soru)}</p>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Senin cevabın: <strong>${userLetter}</strong> • Doğru cevap: <strong class="text-emerald-600 dark:text-emerald-400">${rightLetter}</strong> (${escapeHtml((q.siklar && q.siklar[q.dogru_cevap]) || '')})</p>
          ${exp ? `<p class="mt-2 rounded-xl bg-emerald-50/70 p-3 text-sm text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">${escapeHtml(exp)}</p>` : ''}
          ${q.konu_ozeti ? `<p class="mt-2 text-xs text-slate-500 dark:text-slate-400"><strong>Konu Özeti:</strong> ${escapeHtml(q.konu_ozeti)}</p>` : ''}
        </div>
      `;
    }).join('');

    return `
      <div class="mx-auto flex min-h-screen max-w-4xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Deneme Tamamlandı</p>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(r.title)}</h2>
          </div>
          <button id="v20ResultCloseBtn" type="button" class="min-h-[46px] rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-bold text-white hover:bg-indigo-700 transition">Çalışmaya Dön</button>
        </div>

        <!-- Score Summary -->
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div class="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-center dark:border-indigo-900/60 dark:bg-indigo-950/40 col-span-2 sm:col-span-1">
            <span class="text-xs font-bold text-indigo-700 dark:text-indigo-300">YKS Net</span>
            <p class="mt-1 text-3xl font-extrabold text-indigo-700 dark:text-indigo-200">${formatNet(r.net)}</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
            <span class="text-xs font-bold text-emerald-600">Doğru</span>
            <p class="mt-1 text-2xl font-extrabold">${r.correct}</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
            <span class="text-xs font-bold text-rose-600">Yanlış</span>
            <p class="mt-1 text-2xl font-extrabold">${r.wrong}</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
            <span class="text-xs font-bold text-slate-500">Boş</span>
            <p class="mt-1 text-2xl font-extrabold">${r.blank}</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900">
            <span class="text-xs font-bold text-slate-500">Süre</span>
            <p class="mt-1 text-xl font-extrabold">${formatMinutesShort(r.elapsedSec)}</p>
          </div>
        </div>

        <!-- Turlama Recovery -->
        <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
          <p class="text-[15px] font-bold text-amber-950 dark:text-amber-200">🔄 Turlama Geri Kazanımı</p>
          <p class="mt-1 text-[15px] text-amber-900 dark:text-amber-300">${escapeHtml(recoveryText)}</p>
        </div>

        <!-- Subject Breakdown -->
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Ders Bazlı Kırılım</h3>
          <div class="mt-3 space-y-2.5">${subjectRows}</div>
        </div>

        <!-- Question Review -->
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Soru İnceleme</h3>
            <div class="flex gap-2">
              <button id="v20FilterWrongBtn" type="button" class="min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-bold ${b.reviewFilter === 'wrong_blank' ? 'bg-indigo-600 text-white' : 'border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'}">Yanlış &amp; Boşlar</button>
              <button id="v20FilterAllBtn" type="button" class="min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-bold ${b.reviewFilter === 'all' ? 'bg-indigo-600 text-white' : 'border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'}">Tümü (${b.questions.length})</button>
            </div>
          </div>
          <div class="mt-4 space-y-3">${reviewItems || '<p class="text-[15px] text-emerald-700 dark:text-emerald-300 font-semibold">Harika! Yanlış veya boş sorun yok.</p>'}</div>
        </div>
      </div>
    `;
  }

  function buildDeskActiveHtml(d) {
    const activeSec = d.sections[d.activeIdx];
    const secRem = activeSec.targetSec - activeSec.actualSec;
    const totalRem = d.totalTargetSec - d.totalElapsedSec;
    const isLast = d.activeIdx >= d.sections.length - 1;

    let frameCls = 'border-slate-200 dark:border-slate-800';
    if (secRem <= -120) {
      frameCls = 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20';
    } else if (secRem <= 0) {
      frameCls = 'border-amber-400 bg-amber-50/40 dark:bg-amber-950/20';
    }

    const pills = d.sections.map((s, i) => {
      const cls = i === d.activeIdx
        ? 'border-indigo-600 bg-indigo-600 text-white font-extrabold'
        : (i < d.activeIdx
          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
          : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400');
      return `<span class="rounded-xl border px-3 py-1.5 text-sm ${cls}">${i + 1}. ${escapeHtml(s.name)} (${s.targetMinutes} dk)</span>`;
    }).join('');

    return `
      <div class="mx-auto flex min-h-screen max-w-4xl flex-col justify-between gap-5 px-4 py-6 sm:px-6">
        <!-- Header -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Basılı Deneme Masa Saati</p>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(d.title)}</h2>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="v20DeskPauseBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">${d.paused ? '▶ Devam Et' : '⏸ Duraklat'}</button>
            <button id="v20DeskExitBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 px-4 py-2 text-[15px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300">Çık</button>
          </div>
        </div>

        <!-- Giant Clock Frame -->
        <div id="v20DeskFrame" class="flex flex-col items-center justify-center rounded-3xl border-4 bg-white p-6 sm:p-10 text-center shadow-sm transition-colors dark:bg-slate-900 ${frameCls}">
          <span class="rounded-full bg-indigo-50 px-4 py-1.5 text-sm font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            Bölüm ${d.activeIdx + 1} / ${d.sections.length}: ${escapeHtml(activeSec.name)}
          </span>

          <div id="v20DeskSectionClock" class="mt-5 font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white" style="font-size: clamp(3rem, 9vw, 4.25rem); line-height: 1.05;">
            ${secRem >= 0 ? formatClock(secRem) : '+' + formatClock(Math.abs(secRem))}
          </div>
          <p class="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">Aktif Bölüm Kalan Süresi (Hedef: ${activeSec.targetMinutes} dk)</p>

          <div id="v20DeskOverrunBadge" class="${secRem <= 0 ? '' : 'hidden '}mt-4 rounded-xl bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
            ${secRem <= -120 ? '🔴 Bölüm hedef süresi aşıldı — sonraki derse geçmeyi düşünebilirsin' : '🟡 Bölüm hedef süresi doldu'}
          </div>

          <div class="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Toplam Kalan Süre</span>
            <p id="v20DeskTotalClock" class="mt-0.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-slate-800 dark:text-slate-100">
              ${totalRem >= 0 ? formatClock(totalRem, true) : '+' + formatClock(Math.abs(totalRem), true)}
            </p>
          </div>
        </div>

        <!-- Section Timeline & Next Button -->
        <div class="space-y-4">
          <div class="flex flex-wrap justify-center gap-2">${pills}</div>
          <div class="flex flex-wrap justify-center gap-3">
            <button id="v20DeskNextBtn" type="button" class="min-h-[54px] w-full sm:w-auto sm:min-w-[280px] rounded-2xl bg-indigo-600 px-6 py-3.5 text-base sm:text-lg font-extrabold text-white shadow-md hover:bg-indigo-700 transition">
              ${isLast ? '🏁 Denemeyi Bitir' : '➡️ Sonraki Derse Geç'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function buildDeskResultHtml(d) {
    const r = d.result;
    const rows = r.sections.map((s) => {
      const diffMin = Math.round(s.diffSec / 60);
      const diffBadge = s.diffSec > 30
        ? `<span class="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">+${formatMinutesShort(s.diffSec)} fazla</span>`
        : (s.diffSec < -30
          ? `<span class="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">${formatMinutesShort(Math.abs(s.diffSec))} erken</span>`
          : '<span class="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">Tam hedefte</span>');
      return `
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <p class="text-[15px] font-bold text-slate-900 dark:text-white">${escapeHtml(s.name)}</p>
            <p class="text-sm text-slate-600 dark:text-slate-300">Hedef: <strong>${formatMinutesShort(s.targetSec)}</strong> • Gerçek: <strong>${formatMinutesShort(s.actualSec)}</strong></p>
          </div>
          ${diffBadge}
        </div>
      `;
    }).join('');

    return `
      <div class="mx-auto flex min-h-screen max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Masa Saati Özeti</p>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">${escapeHtml(r.title)}</h2>
          </div>
          <button id="v20DeskResultCloseBtn" type="button" class="min-h-[46px] rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-bold text-white hover:bg-indigo-700 transition">Çalışmaya Dön</button>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <span class="text-xs font-bold text-slate-500">Toplam Hedef Süre</span>
            <p class="mt-1 text-2xl font-extrabold">${formatMinutesShort(r.totalTargetSec)}</p>
          </div>
          <div class="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/40">
            <span class="text-xs font-bold text-indigo-700 dark:text-indigo-300">Gerçek Harcanan Süre</span>
            <p class="mt-1 text-2xl font-extrabold text-indigo-700 dark:text-indigo-200">${formatMinutesShort(r.totalActualSec)}</p>
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Hedef Süre vs. Gerçek Harcanan Süre</h3>
          <div class="mt-3 space-y-2.5">${rows}</div>
        </div>
      </div>
    `;
  }

  function bindBranchOverlayEvents() {
    if (typeof document === 'undefined' || !runtime.branch) return;
    const b = runtime.branch;

    if (b.finished) {
      const closeBtn = document.getElementById('v20ResultCloseBtn');
      if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
      const wrongBtn = document.getElementById('v20FilterWrongBtn');
      if (wrongBtn) wrongBtn.addEventListener('click', () => { b.reviewFilter = 'wrong_blank'; renderOverlay(); });
      const allBtn = document.getElementById('v20FilterAllBtn');
      if (allBtn) allBtn.addEventListener('click', () => { b.reviewFilter = 'all'; renderOverlay(); });
      return;
    }

    document.querySelectorAll('.v20-qmap-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.activeIdx = Number(btn.getAttribute('data-q-idx'));
        renderOverlay();
      });
    });

    document.querySelectorAll('.v20-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const optIdx = Number(btn.getAttribute('data-opt-idx'));
        b.answers[b.activeIdx] = optIdx;
        b.turlanan[b.activeIdx] = false;
        renderOverlay();
      });
    });

    const clearBtn = document.getElementById('v20ClearAnsBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        b.answers[b.activeIdx] = null;
        renderOverlay();
      });
    }

    const prevBtn = document.getElementById('v20PrevQBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        b.activeIdx = (b.activeIdx - 1 + b.questions.length) % b.questions.length;
        renderOverlay();
      });
    }

    const nextBtn = document.getElementById('v20NextQBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        b.activeIdx = (b.activeIdx + 1) % b.questions.length;
        renderOverlay();
      });
    }

    const handleTurla = () => {
      markQuestionTurlanan(b, b.activeIdx);
      renderOverlay();
    };
    const turlaBtn = document.getElementById('v20TurlaBtn');
    if (turlaBtn) turlaBtn.addEventListener('click', handleTurla);
    const alertTurlaBtn = document.getElementById('v20AlertTurlaBtn');
    if (alertTurlaBtn) alertTurlaBtn.addEventListener('click', handleTurla);

    const finishBtn = document.getElementById('v20BranchFinishBtn');
    if (finishBtn) finishBtn.addEventListener('click', () => finishBranchExam(false));

    const exitBtn = document.getElementById('v20BranchExitBtn');
    if (exitBtn) exitBtn.addEventListener('click', closeOverlay);

    const returnTurlananBtn = document.getElementById('v20ReturnTurlananBtn');
    if (returnTurlananBtn) {
      returnTurlananBtn.addEventListener('click', () => {
        const pending = getPendingTurlananIndices(b);
        b.showTurlananPrompt = false;
        if (pending.length > 0) b.activeIdx = pending[0];
        renderOverlay();
      });
    }

    const forceFinishBtn = document.getElementById('v20ForceFinishBtn');
    if (forceFinishBtn) {
      forceFinishBtn.addEventListener('click', () => finishBranchExam(true));
    }
  }

  function bindDeskOverlayEvents() {
    if (typeof document === 'undefined' || !runtime.desk) return;
    const d = runtime.desk;

    if (d.finished) {
      const closeBtn = document.getElementById('v20DeskResultCloseBtn');
      if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
      return;
    }

    const pauseBtn = document.getElementById('v20DeskPauseBtn');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        d.paused = !d.paused;
        renderOverlay();
      });
    }

    const exitBtn = document.getElementById('v20DeskExitBtn');
    if (exitBtn) exitBtn.addEventListener('click', closeOverlay);

    const nextBtn = document.getElementById('v20DeskNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', advanceDeskSection);
  }

  // =========================================================================
  // 7. #v20ExamTimerSlot RENDERING
  // =========================================================================

  function renderDeskEditorHtml(presetId) {
    if (runtime.editingDeskId !== presetId) return '';
    const rows = runtime.draftSections.map((sec, idx) => `
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <span class="text-[15px] font-bold text-slate-800 dark:text-slate-100">${idx + 1}. ${escapeHtml(sec.name)}</span>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="v20-sec-up min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 px-2.5 text-sm font-bold disabled:opacity-40 dark:border-slate-700">↑</button>
          <button type="button" data-move-down="${idx}" ${idx === runtime.draftSections.length - 1 ? 'disabled' : ''} class="v20-sec-down min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 px-2.5 text-sm font-bold disabled:opacity-40 dark:border-slate-700">↓</button>
          <div class="flex items-center gap-1.5">
            <input type="number" min="1" max="240" value="${sec.minutes}" data-min-idx="${idx}" aria-label="${escapeHtml(sec.name)} süresi (dakika)" class="v20-sec-min min-h-[44px] w-20 rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-center text-[15px] font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <span class="text-sm font-semibold text-slate-500">dk</span>
          </div>
        </div>
      </div>
    `).join('');

    const draftTotal = runtime.draftSections.reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);

    return `
      <div class="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-[15px] font-extrabold text-indigo-950 dark:text-indigo-200">Bölüm Sürelerini &amp; Sırasını Düzenle (Toplam: ${draftTotal} dk)</p>
        </div>
        <div class="mt-3 space-y-2">${rows}</div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button id="v20SaveDeskEditBtn" type="button" class="min-h-[46px] rounded-xl bg-indigo-600 px-4 py-2 text-[15px] font-bold text-white hover:bg-indigo-700 transition">Kaydet</button>
          <button id="v20ResetDeskEditBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">Varsayılana Sıfırla</button>
          <button id="v20CancelDeskEditBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 px-4 py-2 text-[15px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">İptal</button>
        </div>
      </div>
    `;
  }

  function renderSlot() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v20ExamTimerSlot');
    if (!slot) return;

    const store = loadStore();
    const tytPreset = store.deskPresets.tyt_165;
    const aytPreset = store.deskPresets.ayt_180;
    const tytTotal = getTotalPresetMinutes(tytPreset);
    const aytTotal = getTotalPresetMinutes(aytPreset);

    const tytFlow = tytPreset.sections.map((s) => `${escapeHtml(s.name)} ${s.minutes} dk`).join(' → ');
    const aytFlow = aytPreset.sections.map((s) => `${escapeHtml(s.name)} ${s.minutes} dk`).join(' → ');

    const recentBranch = store.branchHistory.slice(0, 2).map((h) => `
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-800/40">
        <span class="font-bold text-slate-800 dark:text-slate-100">${escapeHtml(h.shortTitle)} (${h.questionCount} soru)</span>
        <span class="font-extrabold text-indigo-700 dark:text-indigo-300">${formatNet(h.net)} Net • ${formatMinutesShort(h.elapsedSec)}</span>
      </div>
    `).join('');

    const recentDesk = store.deskHistory.slice(0, 2).map((h) => `
      <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-800/40">
        <span class="font-bold text-slate-800 dark:text-slate-100">${escapeHtml(h.shortTitle)}</span>
        <span class="font-semibold text-slate-700 dark:text-slate-300">Hedef ${formatMinutesShort(h.totalTargetSec)} / Gerçek ${formatMinutesShort(h.totalActualSec)}</span>
      </div>
    `).join('');

    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="mt-5 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">⏱️ Sınav Zamanlayıcı &amp; Turlama</span>
            <h2 class="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">Gerçek ÖSYM Branş Denemesi &amp; Masa Saati</h2>
            <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Dikkat dağıtmayan tam ekran branş denemesi, 90 sn turlama refleksi ve basılı kitapçık için 165/180 dk masa saati.</p>
          </div>
        </div>

        <!-- 1. ÖSYM Branch Exams -->
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <button id="v20StartTytSosyalBtn" type="button" class="flex min-h-[56px] flex-col items-start justify-between gap-2 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-5 text-left shadow-sm hover:border-indigo-400 hover:shadow transition dark:border-indigo-900/60 dark:from-indigo-950/40 dark:to-slate-900">
            <div class="flex w-full items-center justify-between gap-2">
              <span class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">🏛️ TYT Sosyal Branş Denemesi (20 Soru / 20 Dk)</span>
            </div>
            <p class="text-[15px] text-slate-600 dark:text-slate-300">Havuzdan Tarih, Coğrafya, Felsefe/Din sorularını harmanlar • 90 sn turlama refleksi.</p>
          </button>

          <button id="v20StartAytEdSosBtn" type="button" class="flex min-h-[56px] flex-col items-start justify-between gap-2 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5 text-left shadow-sm hover:border-violet-400 hover:shadow transition dark:border-violet-900/60 dark:from-violet-950/40 dark:to-slate-900">
            <div class="flex w-full items-center justify-between gap-2">
              <span class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">📚 AYT Edebiyat–Sosyal-1 Branş Denemesi (40 Soru / 45 Dk)</span>
            </div>
            <p class="text-[15px] text-slate-600 dark:text-slate-300">Havuzdan AYT Edebiyat, AYT Tarih-1, AYT Coğrafya-1 sorularını harmanlar.</p>
          </button>
        </div>

        <!-- 2. Printed Exam Desk Clock -->
        <div class="border-t border-slate-100 pt-5 dark:border-slate-800">
          <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">🕰️ Basılı Deneme İçin Masa Saati (165 Dk TYT / 180 Dk AYT)</h3>
          <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">Kağıt kitapçık çözerken masaya koymalık dev yazılı, sessiz görsel uyarılı sınav saati.</p>

          <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <!-- TYT 165 -->
            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-base font-extrabold text-slate-900 dark:text-white">TYT (${tytTotal} Dk)</h4>
                <button type="button" data-edit-desk="tyt_165" class="v20-edit-desk-btn min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">⚙️ Düzenle</button>
              </div>
              <p class="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${tytFlow}</p>
              <button id="v20StartDeskTytBtn" type="button" class="mt-3 min-h-[48px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-[15px] font-extrabold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition">🕰️ TYT Masa Saatini Başlat</button>
              ${renderDeskEditorHtml('tyt_165')}
            </div>

            <!-- AYT 180 -->
            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-base font-extrabold text-slate-900 dark:text-white">AYT EA (${aytTotal} Dk)</h4>
                <button type="button" data-edit-desk="ayt_180" class="v20-edit-desk-btn min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">⚙️ Düzenle</button>
              </div>
              <p class="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${aytFlow}</p>
              <button id="v20StartDeskAytBtn" type="button" class="mt-3 min-h-[48px] w-full rounded-xl bg-slate-900 px-4 py-2.5 text-[15px] font-extrabold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition">🕰️ AYT Masa Saatini Başlat</button>
              ${renderDeskEditorHtml('ayt_180')}
            </div>
          </div>
        </div>

        ${(recentBranch || recentDesk) ? `
          <div class="border-t border-slate-100 pt-4 dark:border-slate-800">
            <h4 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">Son Sınav &amp; Masa Saati Kayıtları</h4>
            <div class="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">${recentBranch}${recentDesk}</div>
          </div>
        ` : ''}
      </div>
    `;

    bindSlotEvents();
  }

  function bindSlotEvents() {
    if (typeof document === 'undefined') return;
    const tytSosBtn = document.getElementById('v20StartTytSosyalBtn');
    if (tytSosBtn) tytSosBtn.addEventListener('click', () => openBranchExam('tyt_sosyal'));

    const aytEdBtn = document.getElementById('v20StartAytEdSosBtn');
    if (aytEdBtn) aytEdBtn.addEventListener('click', () => openBranchExam('ayt_edsos1'));

    const deskTytBtn = document.getElementById('v20StartDeskTytBtn');
    if (deskTytBtn) deskTytBtn.addEventListener('click', () => openDeskClock('tyt_165'));

    const deskAytBtn = document.getElementById('v20StartDeskAytBtn');
    if (deskAytBtn) deskAytBtn.addEventListener('click', () => openDeskClock('ayt_180'));

    document.querySelectorAll('.v20-edit-desk-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-edit-desk');
        if (runtime.editingDeskId === pid) {
          runtime.editingDeskId = null;
          runtime.draftSections = [];
        } else {
          const store = loadStore();
          runtime.editingDeskId = pid;
          runtime.draftSections = cloneData(store.deskPresets[pid].sections);
        }
        renderSlot();
      });
    });

    document.querySelectorAll('.v20-sec-up').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-move-up'));
        if (idx > 0) {
          const tmp = runtime.draftSections[idx - 1];
          runtime.draftSections[idx - 1] = runtime.draftSections[idx];
          runtime.draftSections[idx] = tmp;
          renderSlot();
        }
      });
    });

    document.querySelectorAll('.v20-sec-down').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-move-down'));
        if (idx < runtime.draftSections.length - 1) {
          const tmp = runtime.draftSections[idx + 1];
          runtime.draftSections[idx + 1] = runtime.draftSections[idx];
          runtime.draftSections[idx] = tmp;
          renderSlot();
        }
      });
    });

    document.querySelectorAll('.v20-sec-min').forEach((inp) => {
      inp.addEventListener('change', () => {
        const idx = Number(inp.getAttribute('data-min-idx'));
        const val = Math.max(1, Math.min(240, Math.round(Number(inp.value) || 1)));
        runtime.draftSections[idx].minutes = val;
        inp.value = String(val);
      });
    });

    const saveEditBtn = document.getElementById('v20SaveDeskEditBtn');
    if (saveEditBtn) {
      saveEditBtn.addEventListener('click', () => {
        const pid = runtime.editingDeskId;
        if (!pid) return;
        const store = loadStore();
        const defaults = getDefaultDeskPresets();
        store.deskPresets[pid].sections = sanitizeDeskSections(runtime.draftSections, defaults[pid].sections);
        saveStore(store);
        runtime.editingDeskId = null;
        runtime.draftSections = [];
        notify('Masa saati bölüm süreleri kaydedildi.', 'success');
        renderSlot();
      });
    }

    const resetEditBtn = document.getElementById('v20ResetDeskEditBtn');
    if (resetEditBtn) {
      resetEditBtn.addEventListener('click', () => {
        const pid = runtime.editingDeskId;
        if (!pid) return;
        const defaults = getDefaultDeskPresets();
        const store = loadStore();
        store.deskPresets[pid] = defaults[pid];
        saveStore(store);
        runtime.draftSections = cloneData(defaults[pid].sections);
        notify('Varsayılan sürelere sıfırlandı.', 'info');
        renderSlot();
      });
    }

    const cancelEditBtn = document.getElementById('v20CancelDeskEditBtn');
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => {
        runtime.editingDeskId = null;
        runtime.draftSections = [];
        renderSlot();
      });
    }
  }

  // =========================================================================
  // 8. PUBLIC API (window.YksExamTimer)
  // =========================================================================

  function getHistory() {
    const store = loadStore();
    return {
      branchExams: cloneData(store.branchHistory),
      deskClocks: cloneData(store.deskHistory)
    };
  }

  function getPresets() {
    const store = loadStore();
    return {
      branch: cloneData(BRANCH_PRESETS),
      desk: cloneData(store.deskPresets)
    };
  }

  function openBranchExam(presetId) {
    const id = presetId && BRANCH_PRESETS[presetId] ? presetId : 'tyt_sosyal';
    const session = createBranchSession(id);
    if (!session) return false;
    if (session.error) {
      notify(session.error, 'error');
      return false;
    }
    runtime.mode = 'branch';
    runtime.branch = session;
    runtime.desk = null;
    if (session.isShortage) {
      notify(`Havuzda ${session.questions.length} uygun soru bulundu (hedef: ${session.targetCount}). Mevcut sorularla başlatıldı.`, 'info');
    }
    requestWakeLock();
    renderOverlay();
    startOverlayLoop();
    return true;
  }

  function openDeskClock(presetId) {
    const store = loadStore();
    const id = presetId && store.deskPresets[presetId] ? presetId : 'tyt_165';
    const session = createDeskSession(id);
    if (!session) return false;
    runtime.mode = 'desk';
    runtime.desk = session;
    runtime.branch = null;
    requestWakeLock();
    renderOverlay();
    startOverlayLoop();
    return true;
  }

  const api = {
    getHistory,
    getPresets,
    openBranchExam,
    openDeskClock,
    calculateNet
  };

  if (typeof window !== 'undefined') {
    window.YksExamTimer = api;
  } else if (typeof globalThis !== 'undefined') {
    globalThis.YksExamTimer = api;
  }

  // =========================================================================
  // 9. BOOTSTRAP
  // =========================================================================

  function init() {
    if (typeof document === 'undefined') return;
    renderSlot();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && runtime.mode) {
        requestWakeLock();
      }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
