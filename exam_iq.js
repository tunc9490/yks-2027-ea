(function () {
  'use strict';

  const EXAM_IQ_KEY = 'yks_ea_exam_iq_v1';
  const SM2_KEY = 'yks_ea_sm2_v1';
  const HIDE_OPTS_KEY = 'yks_ea_hide_options_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const PINNED_NOTES_KEY = 'yks_ea_pinned_notes_v1';
  const PERSONAL_NOTES_KEY = 'yks_ea_notes_v1';

  const DAY_MS = 86400000;
  const MAX_ANSWER_RECORDS = 500;

  const NEGATIVE_PATTERNS = [
    { key: 'deginilmemistir', label: 'değinilmemiştir', rx: /(?:^|[^a-z0-9])deginilmemis(?:tir)?(?=$|[^a-z0-9])/ },
    { key: 'ulasilamaz', label: 'ulaşılamaz', rx: /(?:^|[^a-z0-9])ulasilamaz(?=$|[^a-z0-9])/ },
    { key: 'cikarilamaz', label: 'çıkarılamaz', rx: /(?:^|[^a-z0-9])cikarilamaz(?=$|[^a-z0-9])/ },
    { key: 'soylenemez', label: 'söylenemez', rx: /(?:^|[^a-z0-9])soylenemez(?=$|[^a-z0-9])/ },
    { key: 'yanlistir', label: 'yanlıştır', rx: /(?:^|[^a-z0-9])yanlistir(?=$|[^a-z0-9])/ },
    { key: 'yoktur', label: 'yoktur', rx: /(?:^|[^a-z0-9])yoktur(?=$|[^a-z0-9])/ },
    { key: 'olamaz', label: 'olamaz', rx: /(?:^|[^a-z0-9])olamaz(?=$|[^a-z0-9])/ },
    { key: 'kesinlikle', label: 'kesinlikle', rx: /(?:^|[^a-z0-9])kesinlikle(?=$|[^a-z0-9])/ },
    { key: 'yalnizca', label: 'yalnızca', rx: /(?:^|[^a-z0-9])yalnizca(?=$|[^a-z0-9])/ },
    { key: 'sadece', label: 'sadece', rx: /(?:^|[^a-z0-9])sadece(?=$|[^a-z0-9])/ },
    { key: 'degildir', label: 'değildir', rx: /(?:^|[^a-z0-9])degildir(?=$|[^a-z0-9])/ }
  ];

  const REASON_META = {
    knowledge: { label: 'Bilgi Eksiği', emoji: '📚', short: 'Bilgi' },
    two_options: { label: 'İki Şıkta Kaldım', emoji: '⚖️', short: '2 Şık' },
    careless: { label: 'Dikkat / Okuma', emoji: '👀', short: 'Dikkat' }
  };

  // Runtime quiz tracking state
  const runtimeState = {
    revealedIndices: {},
    questionStartMs: null,
    activeQuestionIdx: null,
    accumulatedMsByIdx: {},
    lastRecordIdByIdx: {},
    liveTimerId: null,
    searchQuery: '',
    searchSubject: 'all',
    syncQueued: false,
    lastRenderedQuizKey: ''
  };

  // =========================================================================
  // 1. HELPERS & STORAGE
  // =========================================================================

  function safeReadStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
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

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function notify(message, type) {
    if (typeof window.showToast === 'function') {
      try {
        window.showToast(message, type || 'info');
      } catch (e) {}
    }
  }

  function hashString(str) {
    let h = 5381;
    const s = String(str || '').trim();
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) + h) ^ s.charCodeAt(i);
    }
    return (h >>> 0).toString(36);
  }

  function normalizeTrLower(str) {
    return String(str || '')
      .normalize('NFC')
      .replace(/İ/g, 'i')
      .replace(/I/g, 'ı')
      .replace(/\u0307/g, '')
      .toLowerCase()
      .replace(/ş/g, 'ş')
      .replace(/ğ/g, 'ğ')
      .replace(/ü/g, 'ü')
      .replace(/ö/g, 'ö')
      .replace(/ç/g, 'ç')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeTrAscii(str) {
    return normalizeTrLower(str)
      .replace(/[ıi]/g, 'i')
      .replace(/ş/g, 's')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function loadExamIqStore() {
    const parsed = safeParseJSON(safeReadStorage(EXAM_IQ_KEY), null);
    if (!parsed || !Array.isArray(parsed.answers)) {
      return { version: 1, answers: [] };
    }
    return {
      version: 1,
      answers: parsed.answers
    };
  }

  function saveExamIqStore(store) {
    const answers = Array.isArray(store && store.answers) ? store.answers.slice(-MAX_ANSWER_RECORDS) : [];
    return safeWriteStorage(EXAM_IQ_KEY, JSON.stringify({
      version: 1,
      answers
    }));
  }

  function loadSm2Store() {
    const parsed = safeParseJSON(safeReadStorage(SM2_KEY), {});
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  }

  function saveSm2Store(store) {
    return safeWriteStorage(SM2_KEY, JSON.stringify(store && typeof store === 'object' ? store : {}));
  }

  function isHideOptionsEnabled() {
    return safeReadStorage(HIDE_OPTS_KEY) === '1';
  }

  function setHideOptionsEnabled(enabled) {
    return safeWriteStorage(HIDE_OPTS_KEY, enabled ? '1' : '0');
  }

  function getGlobalQuestions() {
    try {
      if (typeof questions !== 'undefined' && Array.isArray(questions)) return questions;
    } catch (e) {}
    const parsed = safeParseJSON(safeReadStorage(QUESTIONS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function getGlobalQuiz() {
    try {
      if (typeof quiz !== 'undefined' && quiz && typeof quiz === 'object') return quiz;
    } catch (e) {}
    return null;
  }

  function loadPinnedNotes() {
    const parsed = safeParseJSON(safeReadStorage(PINNED_NOTES_KEY), {});
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  }

  function loadPersonalNotes() {
    const parsed = safeParseJSON(safeReadStorage(PERSONAL_NOTES_KEY), {});
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  }

  function getSpeedTier(sec) {
    const s = Math.max(0, Number(sec) || 0);
    if (s <= 45) return { label: 'Hızlı', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/60' };
    if (s <= 90) return { label: 'Dengeli', cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900/60' };
    return { label: 'Yavaş', cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900/60' };
  }

  function formatDurationBadge(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return `${s} sn`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m} dk ${rem} sn` : `${m} dk`;
  }

  // =========================================================================
  // 2. CORE PURE ALGORITHMS (EXPORTED VIA window.YksExamIQ)
  // =========================================================================

  function detectNegativeStem(text) {
    const norm = normalizeTrAscii(text);
    if (!norm) return { isNegative: false, matches: [], count: 0 };
    const matches = [];
    for (let i = 0; i < NEGATIVE_PATTERNS.length; i++) {
      const p = NEGATIVE_PATTERNS[i];
      if (p.rx.test(norm)) {
        matches.push(p.label);
      }
    }
    return {
      isNegative: matches.length > 0,
      matches,
      count: matches.length
    };
  }

  function calculateSm2Next(prevCard, isCorrect, nowMs) {
    const now = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
    const prevEase = Number(prevCard && prevCard.easeFactor);
    const baseEase = Number.isFinite(prevEase) && prevEase >= 1.3 ? prevEase : 2.5;
    const prevReps = Math.max(0, Math.floor(Number(prevCard && prevCard.repetitions) || 0));
    const prevInterval = Math.max(0, Number(prevCard && prevCard.interval) || 0);

    let repetitions;
    let interval;
    let easeFactor;

    if (!isCorrect) {
      repetitions = 0;
      interval = 1;
      easeFactor = Math.max(1.3, Number((baseEase - 0.2).toFixed(2)));
    } else {
      repetitions = prevReps + 1;
      if (repetitions === 1) {
        interval = 1;
      } else if (repetitions === 2) {
        interval = 6;
      } else {
        interval = Math.max(1, Math.round(prevInterval * baseEase));
      }
      easeFactor = Math.max(1.3, Number(baseEase.toFixed(2)));
    }

    return {
      interval,
      easeFactor,
      repetitions,
      nextReviewAt: now + interval * DAY_MS,
      lastReviewAt: now
    };
  }

  function getSm2DueQuestions(options) {
    const opts = options && typeof options === 'object' ? options : {};
    const now = typeof opts.now === 'number' && Number.isFinite(opts.now) ? opts.now : Date.now();
    const limit = Math.max(1, Math.floor(Number(opts.limit) || 20));
    const interleaved = opts.interleaved !== false;
    const subjectFilter = opts.subject && opts.subject !== 'all' ? String(opts.subject) : 'all';
    const pool = Array.isArray(opts.questionsPool) ? opts.questionsPool : getGlobalQuestions();
    const sm2 = loadSm2Store();

    const poolById = new Map();
    for (let i = 0; i < pool.length; i++) {
      const q = pool[i];
      if (q && q.id) poolById.set(String(q.id), q);
    }

    const dueItems = [];
    const keys = Object.keys(sm2);
    for (let i = 0; i < keys.length; i++) {
      const id = keys[i];
      const entry = sm2[id];
      if (!entry) continue;
      const nextAt = Number(entry.nextReviewAt) || 0;
      if (nextAt > now) continue;
      const q = poolById.get(String(id));
      if (!q) continue;
      if (subjectFilter !== 'all' && q.ders !== subjectFilter) continue;
      dueItems.push({ q, nextAt, subject: q.ders || entry.subject || 'Genel' });
    }

    if (!interleaved) {
      dueItems.sort((a, b) => a.nextAt - b.nextAt);
      return dueItems.slice(0, limit).map((d) => d.q);
    }

    // Group by subject and sort each queue by oldest nextReviewAt first
    const queuesMap = new Map();
    for (let i = 0; i < dueItems.length; i++) {
      const item = dueItems[i];
      if (!queuesMap.has(item.subject)) queuesMap.set(item.subject, []);
      queuesMap.get(item.subject).push(item);
    }
    const queues = [];
    queuesMap.forEach((arr) => {
      arr.sort((a, b) => a.nextAt - b.nextAt);
      queues.push(arr);
    });
    // Start round-robin with the subject holding the oldest due question
    queues.sort((a, b) => (a[0].nextAt - b[0].nextAt) || (b.length - a.length));

    const result = [];
    let round = 0;
    while (result.length < limit) {
      let addedInRound = false;
      for (let qIdx = 0; qIdx < queues.length && result.length < limit; qIdx++) {
        if (round < queues[qIdx].length) {
          result.push(queues[qIdx][round].q);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
      round++;
    }
    return result;
  }

  function buildCalibrationBucket(wins, losses) {
    const total = wins + losses;
    if (total === 0) {
      return {
        total: 0,
        wins: 0,
        losses: 0,
        hitRate: 0,
        breakEvenRate: 20,
        expectedNetPer10: 0,
        action: 'collect',
        advice: 'İki şıkta kaldığın soruları etiketledikçe sana özel risk tavsiyesi burada oluşacak.'
      };
    }
    const hitRate = Math.round((wins / total) * 100);
    const expectedNetPer10 = Number((((wins - losses * 0.25) / total) * 10).toFixed(2));
    let action;
    let advice;
    if (hitRate >= 45) {
      action = 'mark';
      advice = `%${hitRate} isabet → kesin işaretle (10 soruda tahmini +${expectedNetPer10.toFixed(1)} net).`;
    } else if (hitRate > 20) {
      action = 'cautious_mark';
      advice = `%${hitRate} isabet → %20 başa başın üstünde, işaretlemek kârlı (10 soruda +${expectedNetPer10.toFixed(1)} net).`;
    } else {
      action = 'leave_blank';
      advice = `%${hitRate} isabet → boş bırak (%20 başa baş sınırında/altında, 10 soruda ${expectedNetPer10 >= 0 ? '+' : ''}${expectedNetPer10.toFixed(1)} net).`;
    }
    return {
      total,
      wins,
      losses,
      hitRate,
      breakEvenRate: 20,
      expectedNetPer10,
      action,
      advice
    };
  }

  function computeTwoOptionCalibration(answers) {
    const list = Array.isArray(answers) ? answers : [];
    let allWins = 0;
    let allLosses = 0;
    const bySubjectCounts = {};

    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a) continue;
      const isWin = !!(a.isCorrect && a.twoOptionsWin);
      const isLoss = !!(!a.isCorrect && a.reason === 'two_options');
      if (!isWin && !isLoss) continue;

      const subj = a.subject || 'Genel';
      if (!bySubjectCounts[subj]) bySubjectCounts[subj] = { wins: 0, losses: 0 };
      if (isWin) {
        allWins++;
        bySubjectCounts[subj].wins++;
      } else {
        allLosses++;
        bySubjectCounts[subj].losses++;
      }
    }

    const overall = buildCalibrationBucket(allWins, allLosses);
    const bySubject = {};
    Object.keys(bySubjectCounts).forEach((subj) => {
      bySubject[subj] = buildCalibrationBucket(bySubjectCounts[subj].wins, bySubjectCounts[subj].losses);
    });

    return {
      overall,
      bySubject
    };
  }

  function getRecentWrongSummary(limit) {
    const maxItems = Math.max(1, Math.floor(Number(limit) || 10));
    const store = loadExamIqStore();
    const wrongs = store.answers.filter((a) => a && !a.isCorrect);
    const recent = wrongs.slice(-maxItems);

    const reasonCounts = { knowledge: 0, two_options: 0, careless: 0, untagged: 0 };
    const patternCounts = {};
    let negativeStemCount = 0;

    for (let i = 0; i < recent.length; i++) {
      const r = recent[i];
      if (r.reason === 'knowledge' || r.reason === 'two_options' || r.reason === 'careless') {
        reasonCounts[r.reason]++;
      } else {
        reasonCounts.untagged++;
      }
      if (r.negativeStem) {
        negativeStemCount++;
        const pats = Array.isArray(r.matchedNegativePatterns) ? r.matchedNegativePatterns : [];
        for (let j = 0; j < pats.length; j++) {
          const p = pats[j];
          patternCounts[p] = (patternCounts[p] || 0) + 1;
        }
      }
    }

    const count = recent.length;
    const negativeStemRate = count > 0 ? Math.round((negativeStemCount / count) * 100) : 0;
    const negativeStemAlert = count >= 3 && (negativeStemCount / count) > 0.4;
    const topPatterns = Object.keys(patternCounts)
      .map((pattern) => ({ pattern, count: patternCounts[pattern] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      count,
      negativeStemCount,
      negativeStemRate,
      negativeStemAlert,
      reasonCounts,
      topPatterns,
      items: recent.slice().reverse()
    };
  }

  function getStats() {
    const store = loadExamIqStore();
    const sm2 = loadSm2Store();
    const answers = store.answers;

    let totalCorrect = 0;
    let totalWrong = 0;
    let totalElapsedSec = 0;
    let elapsedCount = 0;
    const reasonCounts = { knowledge: 0, two_options: 0, careless: 0, untagged: 0 };
    const speedBySubject = {};

    for (let i = 0; i < answers.length; i++) {
      const a = answers[i];
      if (!a) continue;
      if (a.isCorrect) {
        totalCorrect++;
      } else {
        totalWrong++;
        if (a.reason === 'knowledge' || a.reason === 'two_options' || a.reason === 'careless') {
          reasonCounts[a.reason]++;
        } else {
          reasonCounts.untagged++;
        }
      }

      const sec = Number(a.elapsedSec);
      if (Number.isFinite(sec) && sec >= 0) {
        totalElapsedSec += sec;
        elapsedCount++;
        const subj = a.subject || 'Genel';
        if (!speedBySubject[subj]) speedBySubject[subj] = { count: 0, totalSec: 0, avgSec: 0 };
        speedBySubject[subj].count++;
        speedBySubject[subj].totalSec += sec;
      }
    }

    Object.keys(speedBySubject).forEach((subj) => {
      const entry = speedBySubject[subj];
      entry.totalSec = Math.round(entry.totalSec);
      entry.avgSec = entry.count > 0 ? Math.round(entry.totalSec / entry.count) : 0;
    });

    const overallAvgSec = elapsedCount > 0 ? Math.round(totalElapsedSec / elapsedCount) : 0;
    const twoOptionCalibration = computeTwoOptionCalibration(answers);
    const pool = getGlobalQuestions();
    const poolIds = new Set(pool.map((q) => (q && q.id ? String(q.id) : '')).filter(Boolean));
    const now = Date.now();
    let sm2TotalCards = 0;
    let sm2DueCount = 0;
    Object.keys(sm2).forEach((id) => {
      const card = sm2[id];
      if (!card) return;
      if (poolIds.size === 0 || poolIds.has(String(id))) {
        sm2TotalCards++;
        if ((Number(card.nextReviewAt) || 0) <= now) {
          sm2DueCount++;
        }
      }
    });

    return {
      totalTracked: answers.length,
      totalCorrect,
      totalWrong,
      reasonCounts,
      twoOptionCalibration,
      speedBySubject,
      overallAvgSec,
      sm2TotalCards,
      sm2DueCount,
      recentWrongSummary: getRecentWrongSummary(10)
    };
  }

  function extractNoteText(noteEntry) {
    if (!noteEntry) return '';
    if (typeof noteEntry === 'string') return noteEntry;
    if (typeof noteEntry === 'object' && noteEntry.note) return String(noteEntry.note);
    return '';
  }

  function searchQuestions(query, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const pool = Array.isArray(opts.questionsPool) ? opts.questionsPool : getGlobalQuestions();
    const pinnedNotes = opts.pinnedNotes && typeof opts.pinnedNotes === 'object' ? opts.pinnedNotes : loadPinnedNotes();
    const personalNotes = opts.personalNotes && typeof opts.personalNotes === 'object' ? opts.personalNotes : loadPersonalNotes();
    const subjectFilter = opts.subject && opts.subject !== 'all' ? String(opts.subject) : 'all';
    const limit = Math.max(1, Math.floor(Number(opts.limit) || 100));

    const normQuery = normalizeTrAscii(query);
    if (!normQuery) return [];
    const terms = normQuery.split(' ').filter(Boolean);
    if (terms.length === 0) return [];

    const results = [];
    for (let i = 0; i < pool.length && results.length < limit; i++) {
      const q = pool[i];
      if (!q) continue;
      if (subjectFilter !== 'all' && q.ders !== subjectFilter) continue;

      const idKey = q.id ? String(q.id) : '';
      const hashKey = q.soru ? `q_${hashString(q.soru)}` : '';
      const pinnedText = [
        extractNoteText(idKey ? pinnedNotes[idKey] : null),
        extractNoteText(hashKey && hashKey !== idKey ? pinnedNotes[hashKey] : null)
      ].filter(Boolean).join(' ');
      const personalText = extractNoteText(idKey ? personalNotes[idKey] : null);

      const haystack = normalizeTrAscii([
        q.soru || '',
        Array.isArray(q.siklar) ? q.siklar.join(' ') : '',
        q.konu || '',
        q.ders || '',
        Array.isArray(q.sik_aciklamalari) ? q.sik_aciklamalari.join(' ') : '',
        q.konu_ozeti || '',
        pinnedText,
        personalText
      ].join(' '));

      let allMatch = true;
      for (let t = 0; t < terms.length; t++) {
        if (haystack.indexOf(terms[t]) === -1) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        results.push(q);
      }
    }
    return results;
  }

  // =========================================================================
  // 3. DATA RECORDING (SM-2 + EXAM IQ)
  // =========================================================================

  function flushActiveQuestionTimer() {
    if (runtimeState.activeQuestionIdx === null || runtimeState.questionStartMs === null) return;
    const elapsed = Math.max(0, Date.now() - runtimeState.questionStartMs);
    const idx = runtimeState.activeQuestionIdx;
    runtimeState.accumulatedMsByIdx[idx] = (runtimeState.accumulatedMsByIdx[idx] || 0) + elapsed;
    runtimeState.questionStartMs = null;
  }

  function startQuestionTimer(idx) {
    if (runtimeState.activeQuestionIdx !== idx) {
      flushActiveQuestionTimer();
      runtimeState.activeQuestionIdx = idx;
    }
    if (runtimeState.questionStartMs === null) {
      runtimeState.questionStartMs = Date.now();
    }
  }

  function consumeElapsedSeconds(idx) {
    if (runtimeState.activeQuestionIdx === idx && runtimeState.questionStartMs !== null) {
      const extra = Math.max(0, Date.now() - runtimeState.questionStartMs);
      runtimeState.accumulatedMsByIdx[idx] = (runtimeState.accumulatedMsByIdx[idx] || 0) + extra;
      runtimeState.questionStartMs = null;
    }
    const ms = runtimeState.accumulatedMsByIdx[idx] || 0;
    return Math.max(1, Math.min(3600, Math.round(ms / 1000)));
  }

  function stopLiveSpeedTicker() {
    if (runtimeState.liveTimerId) {
      clearInterval(runtimeState.liveTimerId);
      runtimeState.liveTimerId = null;
    }
  }

  function ensureLiveSpeedTicker() {
    stopLiveSpeedTicker();
    runtimeState.liveTimerId = setInterval(() => {
      const badge = document.getElementById('examIqSpeedBadge');
      const qObj = getGlobalQuiz();
      if (!badge || !qObj || !qObj.active) {
        stopLiveSpeedTicker();
        return;
      }
      const idx = qObj.index;
      if (!qObj.delayedFeedback && qObj.answers && qObj.answers[idx] !== undefined) {
        return;
      }
      const baseMs = runtimeState.accumulatedMsByIdx[idx] || 0;
      const liveMs = (runtimeState.activeQuestionIdx === idx && runtimeState.questionStartMs !== null)
        ? (Date.now() - runtimeState.questionStartMs)
        : 0;
      const sec = Math.max(0, Math.floor((baseMs + liveMs) / 1000));
      const tier = getSpeedTier(sec);
      badge.className = `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${tier.cls}`;
      badge.textContent = `⏱️ ${sec} sn`;
    }, 1000);
  }

  function recordQuestionAnalytics(q, optIdx, idxForTimer) {
    if (!q || !q.id) return null;
    const now = Date.now();
    const isCorrect = optIdx === q.dogru_cevap;
    const elapsedSec = idxForTimer !== null && idxForTimer !== undefined
      ? consumeElapsedSeconds(idxForTimer)
      : 0;
    const neg = detectNegativeStem(q.soru || '');

    // 1. Update SM-2 schedule
    const sm2 = loadSm2Store();
    const prevCard = sm2[q.id] || null;
    const nextSm2 = calculateSm2Next(prevCard, isCorrect, now);
    sm2[q.id] = {
      qId: String(q.id),
      interval: nextSm2.interval,
      easeFactor: nextSm2.easeFactor,
      repetitions: nextSm2.repetitions,
      nextReviewAt: nextSm2.nextReviewAt,
      lastReviewAt: nextSm2.lastReviewAt,
      subject: q.ders || 'Genel',
      topic: q.konu || 'Genel'
    };
    saveSm2Store(sm2);

    // 2. Append Exam IQ record
    const store = loadExamIqStore();
    const recId = `iq_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const record = {
      id: recId,
      qId: String(q.id),
      subject: q.ders || 'Genel',
      topic: q.konu || 'Genel',
      isCorrect,
      elapsedSec,
      negativeStem: neg.isNegative,
      matchedNegativePatterns: neg.matches,
      reason: null,
      twoOptionsWin: false,
      timestamp: now
    };
    store.answers.push(record);
    saveExamIqStore(store);

    if (idxForTimer !== null && idxForTimer !== undefined) {
      runtimeState.lastRecordIdByIdx[idxForTimer] = recId;
    }
    return record;
  }

  function getAnswerRecordById(recId) {
    if (!recId) return null;
    const store = loadExamIqStore();
    for (let i = store.answers.length - 1; i >= 0; i--) {
      if (store.answers[i] && store.answers[i].id === recId) return store.answers[i];
    }
    return null;
  }

  function updateAnswerTag(recId, patch) {
    if (!recId || !patch) return null;
    const store = loadExamIqStore();
    let updated = null;
    for (let i = store.answers.length - 1; i >= 0; i--) {
      const a = store.answers[i];
      if (a && a.id === recId) {
        if ('reason' in patch) a.reason = patch.reason;
        if ('twoOptionsWin' in patch) a.twoOptionsWin = !!patch.twoOptionsWin;
        updated = a;
        break;
      }
    }
    if (updated) {
      saveExamIqStore(store);
    }
    return updated;
  }

  // =========================================================================
  // 4. QUIZ UI INTEGRATION (#view-quiz)
  // =========================================================================

  function ensureHideOptionsHeaderButton() {
    const viewQuiz = document.getElementById('view-quiz');
    if (!viewQuiz) return null;
    const scoreLive = document.getElementById('quizScoreLive');
    const rightGroup = scoreLive ? scoreLive.parentElement : null;
    if (!rightGroup) return null;
    rightGroup.classList.add('flex-wrap');

    let btn = document.getElementById('examIqHideOptsBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'examIqHideOptsBtn';
      btn.type = 'button';
      btn.className = 'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold transition';
      btn.addEventListener('click', () => {
        const next = !isHideOptionsEnabled();
        setHideOptionsEnabled(next);
        updateHideOptionsHeaderButton();
        applyHideOptionsToCurrentQuestion();
        notify(next ? '🙈 Şıklar gizlenecek — önce kendin tahmin et!' : 'Şıklar normal gösteriliyor.', 'info');
      });
      rightGroup.insertBefore(btn, rightGroup.firstChild);
    }
    updateHideOptionsHeaderButton();
    return btn;
  }

  function updateHideOptionsHeaderButton() {
    const btn = document.getElementById('examIqHideOptsBtn');
    if (!btn) return;
    const on = isHideOptionsEnabled();
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) {
      btn.className = 'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-indigo-600 bg-indigo-600 px-3 py-1.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition';
      btn.textContent = '🙈 Şıkları Gizle: Açık';
    } else {
      btn.className = 'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';
      btn.textContent = '🙈 Şıkları Gizle';
    }
  }

  function ensureRevealButtonWrap() {
    const optList = document.getElementById('qOptionsList');
    if (!optList || !optList.parentNode) return null;
    let wrap = document.getElementById('examIqRevealWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'examIqRevealWrap';
      wrap.className = 'mt-5 hidden rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/70 p-5 text-center dark:border-indigo-700 dark:bg-indigo-950/30';
      wrap.innerHTML = `
        <p class="text-[15px] font-semibold text-indigo-900 dark:text-indigo-200">Önce zihninde cevabı tahmin et, sonra şıklarla karşılaştır.</p>
        <button id="examIqRevealBtn" type="button" class="mt-3 inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-extrabold text-white shadow-md hover:bg-indigo-700 transition">
          👀 Şıkları Göster
        </button>
      `;
      optList.parentNode.insertBefore(wrap, optList);
      const revealBtn = wrap.querySelector('#examIqRevealBtn');
      if (revealBtn) {
        revealBtn.addEventListener('click', () => {
          const qObj = getGlobalQuiz();
          if (qObj) {
            runtimeState.revealedIndices[qObj.index] = true;
          }
          applyHideOptionsToCurrentQuestion();
        });
      }
    }
    return wrap;
  }

  function applyHideOptionsToCurrentQuestion() {
    const optList = document.getElementById('qOptionsList');
    const wrap = ensureRevealButtonWrap();
    const qObj = getGlobalQuiz();
    if (!optList || !wrap) return;

    const shouldHide = !!(
      isHideOptionsEnabled() &&
      qObj &&
      qObj.active &&
      qObj.mode !== 'blitz' &&
      (!qObj.answers || qObj.answers[qObj.index] === undefined) &&
      !runtimeState.revealedIndices[qObj.index]
    );

    optList.classList.toggle('hidden', shouldHide);
    wrap.classList.toggle('hidden', !shouldHide);
  }

  function ensureSpeedBadge() {
    const diffBadge = document.getElementById('qDifficultyBadge');
    const rightGroup = diffBadge ? diffBadge.parentElement : null;
    if (!rightGroup) return null;
    rightGroup.classList.add('flex-wrap');

    let badge = document.getElementById('examIqSpeedBadge');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'examIqSpeedBadge';
      badge.className = 'inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
      badge.textContent = '⏱️ 0 sn';
      rightGroup.insertBefore(badge, rightGroup.firstChild);
    }
    return badge;
  }

  function updateSpeedBadgeForCurrentQuestion(q, idx, answered) {
    const badge = ensureSpeedBadge();
    if (!badge || !q) return;

    if (answered) {
      const recId = runtimeState.lastRecordIdByIdx[idx];
      const rec = getAnswerRecordById(recId);
      const sec = rec ? rec.elapsedSec : Math.round((runtimeState.accumulatedMsByIdx[idx] || 0) / 1000);
      const tier = getSpeedTier(sec);
      const statsData = getStats();
      const subjAvg = statsData.speedBySubject[q.ders] ? statsData.speedBySubject[q.ders].avgSec : 0;
      badge.className = `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${tier.cls}`;
      badge.textContent = subjAvg > 0
        ? `⏱️ ${sec} sn · ${tier.label} (Ort: ${subjAvg} sn)`
        : `⏱️ ${sec} sn · ${tier.label}`;
    } else {
      const baseMs = runtimeState.accumulatedMsByIdx[idx] || 0;
      const liveMs = (runtimeState.activeQuestionIdx === idx && runtimeState.questionStartMs !== null)
        ? (Date.now() - runtimeState.questionStartMs)
        : 0;
      const sec = Math.max(0, Math.floor((baseMs + liveMs) / 1000));
      const tier = getSpeedTier(sec);
      badge.className = `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${tier.cls}`;
      badge.textContent = `⏱️ ${sec} sn`;
    }
  }

  function ensurePostAnswerBar() {
    const fb = document.getElementById('qFeedbackArea');
    if (!fb || !fb.parentNode) return null;
    let bar = document.getElementById('examIqPostAnswerBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'examIqPostAnswerBar';
      bar.className = 'mt-4 hidden space-y-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/25 fade-up';
      fb.parentNode.insertBefore(bar, fb.nextSibling);
    }
    return bar;
  }

  function renderPostAnswerBar(q, idx, selected) {
    const bar = ensurePostAnswerBar();
    const qObj = getGlobalQuiz();
    if (!bar) return;

    if (!q || !qObj || selected === undefined || qObj.delayedFeedback || qObj.mode === 'blitz') {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const recId = runtimeState.lastRecordIdByIdx[idx];
    const rec = getAnswerRecordById(recId);
    if (!rec) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const isCorrect = selected === q.dogru_cevap;
    const cal = computeTwoOptionCalibration(loadExamIqStore().answers);
    const subjCal = cal.bySubject[q.ders] || cal.overall;
    const recentWrong = getRecentWrongSummary(10);

    const calHintHtml = subjCal.total > 0
      ? `<p class="text-[14px] font-medium text-slate-700 dark:text-slate-200">
          ⚖️ <strong>İki şık kalibrasyonu (${escapeHtml(cal.bySubject[q.ders] ? q.ders : 'Genel')}):</strong> ${escapeHtml(subjCal.advice)}
        </p>`
      : '';

    const negBadgeHtml = (!isCorrect && rec.negativeStem)
      ? `<div class="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[14px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          🎯 Olumsuz / mutlak soru kökü tespit edildi: <strong>${escapeHtml((rec.matchedNegativePatterns || []).join(', '))}</strong>
        </div>`
      : '';

    const negAlertHtml = (!isCorrect && recentWrong.negativeStemAlert)
      ? `<div class="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-[14px] font-bold text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200">
          ⚠️ Dikkat! Son ${recentWrong.count} yanlışının %${recentWrong.negativeStemRate}'i olumsuz/mutlak soru kökünde. Soru kökünün altını çizerek oku!
        </div>`
      : '';

    if (isCorrect) {
      const active = !!rec.twoOptionsWin;
      const btnCls = active
        ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
        : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-emerald-600';
      bar.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-[15px] font-extrabold text-slate-900 dark:text-white">🧠 Çözüm Zekâsı</span>
          <span class="text-xs font-bold text-emerald-700 dark:text-emerald-300">SM-2 tekrar aralığı güncellendi ✓</span>
        </div>
        <button type="button" data-iq-two-win="1" class="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-[15px] font-bold transition ${btnCls}">
          <span>⚖️ 2 Şıkta Kalıp Bildim${active ? ' ✓' : ''}</span>
        </button>
        ${calHintHtml}
      `;
    } else {
      const reasonBtn = (key, emoji, label) => {
        const active = rec.reason === key;
        const cls = active
          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
          : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-500';
        return `
          <button type="button" data-iq-reason="${key}" class="inline-flex min-h-[46px] flex-1 basis-[150px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-[15px] font-bold transition ${cls}">
            <span>${emoji}</span>
            <span>${label}${active ? ' ✓' : ''}</span>
          </button>
        `;
      };
      bar.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-[15px] font-extrabold text-slate-900 dark:text-white">Neden Yanlış Yaptım?</span>
          <span class="text-xs font-bold text-rose-700 dark:text-rose-300">SM-2: 1 güne sıfırlandı</span>
        </div>
        <div class="flex flex-wrap gap-2">
          ${reasonBtn('knowledge', '📚', 'Bilgi Eksiği')}
          ${reasonBtn('two_options', '⚖️', 'İki Şıkta Kaldım')}
          ${reasonBtn('careless', '👀', 'Dikkat / Okuma')}
        </div>
        ${negBadgeHtml}
        ${negAlertHtml}
        ${calHintHtml}
      `;
    }

    bar.classList.remove('hidden');

    bar.querySelectorAll('[data-iq-reason]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-iq-reason');
        const current = getAnswerRecordById(recId);
        const nextReason = current && current.reason === key ? null : key;
        updateAnswerTag(recId, { reason: nextReason });
        renderPostAnswerBar(q, idx, selected);
        renderStudyHub();
      });
    });

    const winBtn = bar.querySelector('[data-iq-two-win]');
    if (winBtn) {
      winBtn.addEventListener('click', () => {
        const current = getAnswerRecordById(recId);
        const nextVal = !(current && current.twoOptionsWin);
        updateAnswerTag(recId, { twoOptionsWin: nextVal });
        renderPostAnswerBar(q, idx, selected);
        renderStudyHub();
      });
    }
  }

  function enhanceRenderedQuizQuestion() {
    const qObj = getGlobalQuiz();
    if (!qObj || !Array.isArray(qObj.items) || qObj.items.length === 0) return;
    const idx = qObj.index;
    const q = qObj.items[idx];
    if (!q) return;

    const selected = qObj.answers ? qObj.answers[idx] : undefined;
    const answered = selected !== undefined;

    ensureHideOptionsHeaderButton();
    applyHideOptionsToCurrentQuestion();

    if (!answered || qObj.delayedFeedback) {
      startQuestionTimer(idx);
      ensureLiveSpeedTicker();
    } else {
      flushActiveQuestionTimer();
      stopLiveSpeedTicker();
    }

    updateSpeedBadgeForCurrentQuestion(q, idx, answered && !qObj.delayedFeedback);
    renderPostAnswerBar(q, idx, selected);
  }

  function hookQuizFunctions() {
    if (window.__yksExamIqHooked) return;
    window.__yksExamIqHooked = true;

    if (typeof window.startQuiz === 'function') {
      const origStartQuiz = window.startQuiz;
      window.startQuiz = function () {
        runtimeState.revealedIndices = {};
        runtimeState.questionStartMs = null;
        runtimeState.activeQuestionIdx = null;
        runtimeState.accumulatedMsByIdx = {};
        runtimeState.lastRecordIdByIdx = {};
        stopLiveSpeedTicker();
        return origStartQuiz.apply(this, arguments);
      };
    }

    if (typeof window.recordAnswerOutcome === 'function') {
      const origRecord = window.recordAnswerOutcome;
      window.recordAnswerOutcome = function (q, optIdx) {
        const result = origRecord.apply(this, arguments);
        try {
          const qObj = getGlobalQuiz();
          let matchedIdx = null;
          if (qObj && Array.isArray(qObj.items)) {
            if (qObj.items[qObj.index] && qObj.items[qObj.index].id === (q && q.id)) {
              matchedIdx = qObj.index;
            } else {
              const found = qObj.items.findIndex((item) => item && q && item.id === q.id);
              if (found >= 0) matchedIdx = found;
            }
          }
          // Avoid double-recording for the exact same quiz index in a single session
          if (matchedIdx === null || !runtimeState.lastRecordIdByIdx[matchedIdx]) {
            recordQuestionAnalytics(q, optIdx, matchedIdx);
          }
        } catch (e) {}
        return result;
      };
    }

    if (typeof window.renderQuizQuestion === 'function') {
      const origRender = window.renderQuizQuestion;
      window.renderQuizQuestion = function () {
        const result = origRender.apply(this, arguments);
        try {
          enhanceRenderedQuizQuestion();
        } catch (e) {}
        return result;
      };
    }

    if (typeof window.finishQuiz === 'function') {
      const origFinish = window.finishQuiz;
      window.finishQuiz = function () {
        stopLiveSpeedTicker();
        flushActiveQuestionTimer();
        const result = origFinish.apply(this, arguments);
        try {
          renderStudyHub();
        } catch (e) {}
        return result;
      };
    }
  }

  // =========================================================================
  // 5. STUDY LOBBY UI (#studyLobby)
  // =========================================================================

  function ensureStudyHost() {
    const lobby = document.getElementById('studyLobby');
    if (!lobby) return null;
    let host = document.getElementById('v19ExamIqStudyHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v19ExamIqStudyHost';
      host.className = 'space-y-5 min-w-0';
      const voiceSlot = document.getElementById('v17VoiceTutorSlot');
      if (voiceSlot && voiceSlot.parentNode === lobby) {
        lobby.insertBefore(host, voiceSlot);
      } else {
        lobby.appendChild(host);
      }
    }
    return host;
  }

  function renderSearchPreviewHtml(matches) {
    if (!runtimeState.searchQuery.trim()) {
      return '<p class="text-[15px] text-slate-500 dark:text-slate-400">Örnek: <em>Tanzimat, İklim, Öge, Gazel, Atatürk, sabitlenmiş not kelimesi...</em></p>';
    }
    if (matches.length === 0) {
      return '<p class="rounded-xl bg-slate-50 px-4 py-3 text-[15px] font-medium text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">Bu aramayla eşleşen soru bulunamadı.</p>';
    }
    const itemsHtml = matches.slice(0, 3).map((q) => `
      <div class="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/50">
        <div class="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <span class="rounded bg-indigo-100 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${escapeHtml(q.ders || '')}</span>
          <span class="text-slate-500 dark:text-slate-400">${escapeHtml(q.konu || '')}</span>
        </div>
        <p class="mt-1 line-clamp-2 text-[15px] font-medium text-slate-800 dark:text-slate-100">${escapeHtml(q.soru || '')}</p>
      </div>
    `).join('');
    return `<div class="space-y-2">${itemsHtml}</div>`;
  }

  function renderStudyHub() {
    const host = ensureStudyHost();
    if (!host) return;

    const statsData = getStats();
    const recentWrong = statsData.recentWrongSummary;
    const dueQuestions = getSm2DueQuestions({ limit: 20, interleaved: true });
    const searchMatches = runtimeState.searchQuery.trim()
      ? searchQuestions(runtimeState.searchQuery, { subject: runtimeState.searchSubject, limit: 100 })
      : [];

    const negAlertBanner = recentWrong.negativeStemAlert
      ? `
        <div class="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 dark:border-rose-800 dark:bg-rose-950/40">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-base font-extrabold text-rose-800 dark:text-rose-200">🎯 Olumsuz Soru Kökü Uyarısı</span>
            <span class="rounded-full bg-rose-200 px-2.5 py-0.5 text-xs font-extrabold text-rose-900 dark:bg-rose-900/70 dark:text-rose-100">%${recentWrong.negativeStemRate} (${recentWrong.negativeStemCount}/${recentWrong.count})</span>
          </div>
          <p class="mt-1.5 text-[15px] leading-relaxed text-rose-900 dark:text-rose-100">
            Son ${recentWrong.count} yanlışının %${recentWrong.negativeStemRate}'i olumsuz/mutlak köklü sorularda!
            ${recentWrong.topPatterns.length > 0 ? `Sık kaçan kalıplar: <strong>${escapeHtml(recentWrong.topPatterns.map((p) => `${p.pattern} (${p.count})`).join(', '))}</strong>.` : ''}
          </p>
        </div>
      `
      : '';

    const rc = statsData.reasonCounts;
    const totalReasons = rc.knowledge + rc.two_options + rc.careless + rc.untagged;
    const reasonRow = (key, count) => {
      const m = REASON_META[key];
      const pct = totalReasons > 0 ? Math.round((count / totalReasons) * 100) : 0;
      return `
        <div class="flex items-center justify-between gap-2 text-[15px]">
          <span class="font-medium text-slate-700 dark:text-slate-200">${m.emoji} ${m.label}</span>
          <span class="font-extrabold tabular-nums text-slate-900 dark:text-white">${count} <span class="text-xs font-semibold text-slate-400">(%${pct})</span></span>
        </div>
      `;
    };

    const cal = statsData.twoOptionCalibration;
    const calColor = (action) => {
      if (action === 'mark') return 'text-emerald-700 dark:text-emerald-300';
      if (action === 'cautious_mark') return 'text-amber-700 dark:text-amber-300';
      if (action === 'leave_blank') return 'text-rose-700 dark:text-rose-300';
      return 'text-slate-600 dark:text-slate-300';
    };

    const subjCalHtml = Object.keys(cal.bySubject).map((subj) => {
      const b = cal.bySubject[subj];
      return `
        <div class="rounded-lg bg-white/80 px-2.5 py-1.5 text-[13px] dark:bg-slate-900/70">
          <span class="font-bold text-slate-800 dark:text-slate-100">${escapeHtml(subj)}:</span>
          <span class="font-semibold ${calColor(b.action)}">%${b.hitRate} (${b.wins}/${b.total})</span>
        </div>
      `;
    }).join('');

    const speedSubjects = Object.keys(statsData.speedBySubject);
    const speedHtml = speedSubjects.length > 0
      ? speedSubjects.map((subj) => {
          const s = statsData.speedBySubject[subj];
          const tier = getSpeedTier(s.avgSec);
          return `
            <div class="flex items-center justify-between gap-2 text-[15px]">
              <span class="truncate font-medium text-slate-700 dark:text-slate-200">${escapeHtml(subj)}</span>
              <span class="shrink-0 rounded-full border px-2 py-0.5 text-xs font-bold tabular-nums ${tier.cls}">${formatDurationBadge(s.avgSec)}</span>
            </div>
          `;
        }).join('')
      : '<p class="text-[15px] text-slate-500 dark:text-slate-400">Soru çözdükçe ders bazlı ortalama hızın burada oluşacak.</p>';

    host.innerHTML = `
      <!-- 🔍 Kavram / Anahtar Kelime Arama -->
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">🔍 Kavram / Anahtar Kelime Arama</h2>
            <p class="mt-0.5 text-[15px] text-slate-600 dark:text-slate-300">Soru metni, şıklar, konu, açıklama ve sabitlenmiş notlarında anlık 0-token arama yap.</p>
          </div>
          <span id="examIqSearchCountBadge" class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            ${runtimeState.searchQuery.trim() ? `${searchMatches.length} eşleşme` : 'Aramaya hazır'}
          </span>
        </div>

        <div class="mt-4 flex flex-wrap gap-2.5">
          <input id="examIqSearchInput" type="search" value="${escapeHtml(runtimeState.searchQuery)}" placeholder="Kavram, yazar, kural veya not kelimesi yaz..." class="min-h-[48px] min-w-0 flex-1 basis-[220px] rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-base font-medium text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          <select id="examIqSearchSubject" aria-label="Arama dersi" class="min-h-[48px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-[15px] font-bold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white">
            <option value="all" ${runtimeState.searchSubject === 'all' ? 'selected' : ''}>Tüm Dersler</option>
            <option value="AYT Edebiyat" ${runtimeState.searchSubject === 'AYT Edebiyat' ? 'selected' : ''}>AYT Edebiyat</option>
            <option value="AYT Tarih-1" ${runtimeState.searchSubject === 'AYT Tarih-1' ? 'selected' : ''}>AYT Tarih-1</option>
            <option value="AYT Coğrafya-1" ${runtimeState.searchSubject === 'AYT Coğrafya-1' ? 'selected' : ''}>AYT Coğrafya-1</option>
            <option value="TYT Dil Bilgisi" ${runtimeState.searchSubject === 'TYT Dil Bilgisi' ? 'selected' : ''}>TYT Dil Bilgisi</option>
            <option value="TYT Sosyal" ${runtimeState.searchSubject === 'TYT Sosyal' ? 'selected' : ''}>TYT Sosyal</option>
          </select>
          <button id="examIqSearchClearBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 transition dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${runtimeState.searchQuery ? '' : 'hidden'}">Temizle</button>
          <button id="examIqSearchSolveBtn" type="button" ${searchMatches.length === 0 ? 'disabled' : ''} class="min-h-[48px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition">
            <span>🎯 Eşleşen Soruları Çöz</span>
          </button>
        </div>

        <div id="examIqSearchPreview" class="mt-4">
          ${renderSearchPreviewHtml(searchMatches)}
        </div>
      </div>

      <!-- 🧠 Akıllı Tekrar (SM-2) & Çözüm Zekâsı -->
      <div class="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 via-white to-violet-50/40 p-5 sm:p-6 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/25 dark:via-slate-900 dark:to-slate-900 space-y-5 min-w-0">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">🧠 Akıllı Tekrar (SM-2) &amp; Çözüm Zekâsı</h2>
              <span id="examIqSm2DueBadge" class="rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
                Bugün ${dueQuestions.length} soru
              </span>
            </div>
            <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
              Anki SM-2 algoritmasıyla farklı derslerden harmanlanmış (interleaved) tekrar oturumu, hız radarı ve iki şık risk analizi.
              ${statsData.sm2TotalCards > 0 ? `<span class="font-semibold text-slate-800 dark:text-slate-100">Takipteki kart: ${statsData.sm2TotalCards}</span>` : ''}
            </p>
          </div>
          <button id="examIqStartSm2Btn" type="button" ${dueQuestions.length === 0 ? 'disabled' : ''} class="min-h-[48px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-base font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition">
            <span>🔁 Karma SM-2 Tekrarı Başlat</span>
          </button>
        </div>

        ${negAlertBanner}

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div class="rounded-2xl border border-slate-200/80 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/80 space-y-2.5 min-w-0">
            <h3 class="text-[15px] font-extrabold text-slate-900 dark:text-white">📌 Yanlış Sebebi Dağılımı</h3>
            ${totalReasons > 0 ? `
              ${reasonRow('knowledge', rc.knowledge)}
              ${reasonRow('two_options', rc.two_options)}
              ${reasonRow('careless', rc.careless)}
              ${rc.untagged > 0 ? `<div class="flex items-center justify-between gap-2 text-[14px] text-slate-500 dark:text-slate-400"><span>Etiketlenmemiş</span><span class="font-bold tabular-nums">${rc.untagged}</span></div>` : ''}
            ` : '<p class="text-[15px] text-slate-500 dark:text-slate-400">Henüz kayıtlı yanlış analizi yok.</p>'}
          </div>

          <div class="rounded-2xl border border-slate-200/80 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/80 space-y-2.5 min-w-0">
            <h3 class="text-[15px] font-extrabold text-slate-900 dark:text-white">⚖️ İki Şık Risk Kalibrasyonu</h3>
            <p class="text-[15px] font-bold ${calColor(cal.overall.action)}">
              ${cal.overall.total > 0 ? `%${cal.overall.hitRate} isabet (${cal.overall.wins}/${cal.overall.total})` : 'Veri toplanıyor'}
            </p>
            <p class="text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(cal.overall.advice)}</p>
            ${subjCalHtml ? `<div class="mt-2 flex flex-wrap gap-1.5">${subjCalHtml}</div>` : ''}
          </div>

          <div class="rounded-2xl border border-slate-200/80 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/80 space-y-2.5 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-[15px] font-extrabold text-slate-900 dark:text-white">⏱️ Ders Başı Ortalama Hız</h3>
              ${statsData.overallAvgSec > 0 ? `<span class="text-xs font-bold text-indigo-600 dark:text-indigo-300">Genel: ${formatDurationBadge(statsData.overallAvgSec)}</span>` : ''}
            </div>
            <div class="space-y-2">
              ${speedHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    bindStudyHubEvents(host);
  }

  function refreshSearchOnly(host) {
    const matches = runtimeState.searchQuery.trim()
      ? searchQuestions(runtimeState.searchQuery, { subject: runtimeState.searchSubject, limit: 100 })
      : [];
    const badge = host.querySelector('#examIqSearchCountBadge');
    const clearBtn = host.querySelector('#examIqSearchClearBtn');
    const solveBtn = host.querySelector('#examIqSearchSolveBtn');
    const preview = host.querySelector('#examIqSearchPreview');

    if (badge) {
      badge.textContent = runtimeState.searchQuery.trim() ? `${matches.length} eşleşme` : 'Aramaya hazır';
    }
    if (clearBtn) {
      clearBtn.classList.toggle('hidden', !runtimeState.searchQuery);
    }
    if (solveBtn) {
      solveBtn.disabled = matches.length === 0;
    }
    if (preview) {
      preview.innerHTML = renderSearchPreviewHtml(matches);
    }
  }

  function bindStudyHubEvents(host) {
    const searchInput = host.querySelector('#examIqSearchInput');
    const searchSubject = host.querySelector('#examIqSearchSubject');
    const clearBtn = host.querySelector('#examIqSearchClearBtn');
    const solveBtn = host.querySelector('#examIqSearchSolveBtn');
    const startSm2Btn = host.querySelector('#examIqStartSm2Btn');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        runtimeState.searchQuery = e.target.value || '';
        refreshSearchOnly(host);
      });
    }

    if (searchSubject) {
      searchSubject.addEventListener('change', (e) => {
        runtimeState.searchSubject = e.target.value || 'all';
        refreshSearchOnly(host);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        runtimeState.searchQuery = '';
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        refreshSearchOnly(host);
      });
    }

    if (solveBtn) {
      solveBtn.addEventListener('click', () => {
        const matches = searchQuestions(runtimeState.searchQuery, { subject: runtimeState.searchSubject, limit: 100 });
        if (matches.length === 0) {
          notify('Bu aramayla eşleşen soru bulunamadı.', 'info');
          return;
        }
        if (typeof window.startQuiz === 'function') {
          const shortQ = runtimeState.searchQuery.trim().slice(0, 24);
          window.startQuiz({
            mode: 'practice',
            title: `🔍 Arama: ${shortQ}`,
            items: matches,
            durationMin: 0
          });
        } else {
          notify('Quiz motoru bulunamadı.', 'error');
        }
      });
    }

    if (startSm2Btn) {
      startSm2Btn.addEventListener('click', () => {
        const due = getSm2DueQuestions({ limit: 20, interleaved: true });
        if (due.length === 0) {
          notify('Bugün SM-2 tekrarı gelen soru yok. Yeni soru çözdükçe burada birikecek!', 'info');
          return;
        }
        if (typeof window.startQuiz === 'function') {
          window.startQuiz({
            mode: 'practice',
            title: '🔁 Karma SM-2 Tekrarı',
            items: due,
            durationMin: 0
          });
        } else {
          notify('Quiz motoru bulunamadı.', 'error');
        }
      });
    }
  }

  function setupObservers() {
    if (typeof MutationObserver !== 'function') return;
    const observer = new MutationObserver(() => {
      if (runtimeState.syncQueued) return;
      runtimeState.syncQueued = true;
      const run = () => {
        runtimeState.syncQueued = false;
        const studyView = document.getElementById('view-study');
        const lobby = document.getElementById('studyLobby');
        const quizView = document.getElementById('view-quiz');

        if (quizView && quizView.classList.contains('hidden')) {
          stopLiveSpeedTicker();
        }
        if (studyView && !studyView.classList.contains('hidden') && lobby && !lobby.classList.contains('hidden')) {
          const active = document.activeElement;
          if (!active || active.id !== 'examIqSearchInput') {
            renderStudyHub();
          }
        }
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(run);
      } else {
        setTimeout(run, 16);
      }
    });

    ['view-study', 'studyLobby', 'view-quiz'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el, { attributes: true, attributeFilter: ['class'] });
      }
    });
  }

  // =========================================================================
  // 6. PUBLIC API & INIT
  // =========================================================================

  window.YksExamIQ = {
    getSm2DueQuestions,
    getStats,
    getRecentWrongSummary,
    searchQuestions,
    detectNegativeStem,
    calculateSm2Next,
    render: renderStudyHub
  };

  function init() {
    hookQuizFunctions();
    ensureHideOptionsHeaderButton();
    renderStudyHub();
    setupObservers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
