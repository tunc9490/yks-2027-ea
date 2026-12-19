(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_motivation_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const DAILY_LOG_KEY = 'yks_ea_daily_log_v1';
  const DAILY_KEY = 'yks_ea_daily_v1';
  const DAY_MS = 24 * 60 * 60 * 1000;

  const ENERGY_PRESETS = {
    high: {
      id: 'high',
      label: '⚡ Yüksek',
      shortLabel: 'Yüksek',
      desc: 'Tam tempo! Zor ve yüksek getirili konulara dal.',
      workMin: 25,
      breakMin: 5,
      tasks: [
        '20 soru karma veya deneme sprinti çöz',
        'En zayıf konudan 10 soru telafi yap',
        'Hata defterinden 5 soru tekrar et'
      ]
    },
    medium: {
      id: 'medium',
      label: '🙂 Orta',
      shortLabel: 'Orta',
      desc: 'Dengeli tempo: kısa odak turlarıyla istikrarlı ilerle.',
      workMin: 20,
      breakMin: 5,
      tasks: [
        '10 soru odak turu çöz',
        '1 zayıf konu özeti oku + 5 soru çöz',
        'Bugünkü SM-2 tekrarlarını tamamla'
      ]
    },
    low: {
      id: 'low',
      label: '🪫 Düşük',
      shortLabel: 'Düşük',
      desc: 'Yumuşak tempo: serini koru, kendini yorma.',
      workMin: 12,
      breakMin: 4,
      tasks: [
        'Sadece 3 kolay-orta soru çöz',
        '5 hızlı bilgi kartı çevir',
        '1 kısa cep özeti oku'
      ]
    }
  };

  const VALID_MODES = ['high', 'medium', 'low'];

  const DEFAULT_DREAM_GOAL = {
    university: 'Boğaziçi Üniversitesi',
    department: 'İşletme',
    targetNet: 95,
    manualNet: null
  };

  const pomoRuntime = {
    phase: 'work', // 'work' | 'break'
    running: false,
    remainingSec: 20 * 60,
    intervalId: null,
    breathIntervalId: null,
    breathPhaseIdx: 0,
    breakModalOpen: false,
    initialized: false
  };

  const sessionState = {
    activeRescueQuiz: false,
    rescueBannerMessage: '',
    finishHooked: false
  };

  const BREATH_PHASES = [
    { label: 'Nefes Al', seconds: 4, scale: 'scale-110', tone: 'from-emerald-400 to-teal-500' },
    { label: 'Tut', seconds: 4, scale: 'scale-110', tone: 'from-sky-400 to-indigo-500' },
    { label: 'Nefes Ver', seconds: 4, scale: 'scale-90', tone: 'from-violet-400 to-indigo-500' }
  ];

  // =========================================================================
  // 1. SAFE HELPERS & STORAGE
  // =========================================================================

  function getGlobalScope() {
    if (typeof globalThis !== 'undefined') return globalThis;
    if (typeof window !== 'undefined') return window;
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
      ls.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function safeParseJSON(raw, fallback) {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed !== null && typeof parsed === 'object' ? parsed : fallback;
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

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function round1(val) {
    return Math.round((Number(val) || 0) * 10) / 10;
  }

  function round2(val) {
    return Math.round((Number(val) || 0) * 100) / 100;
  }

  function formatLocalDate(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getTodayStr(now) {
    return formatLocalDate(now ? new Date(now) : new Date());
  }

  function formatTimer(totalSec) {
    const safe = Math.max(0, Math.floor(Number(totalSec) || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function notify(msg, type) {
    const g = getGlobalScope();
    if (g && typeof g.showToast === 'function') {
      try {
        g.showToast(msg, type || 'info');
      } catch (e) {}
    }
  }

  function shuffleArray(list) {
    const arr = Array.isArray(list) ? list.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function normalizeTr(str) {
    return String(str || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .trim();
  }

  function defaultStore(now) {
    return {
      version: 1,
      energyMode: 'medium',
      dailyTasksDate: getTodayStr(now),
      dailyTasksDone: {
        high: [false, false, false],
        medium: [false, false, false],
        low: [false, false, false]
      },
      pomodoro: {
        workMin: ENERGY_PRESETS.medium.workMin,
        breakMin: ENERGY_PRESETS.medium.breakMin,
        completedTodayDate: getTodayStr(now),
        completedToday: 0
      },
      streak: {
        count: 0,
        lastActiveDate: '',
        activeDates: [],
        rescuedDates: []
      },
      dreamGoal: { ...DEFAULT_DREAM_GOAL }
    };
  }

  function normalizeTasksDone(raw, fallbackArr) {
    const out = [false, false, false];
    const src = Array.isArray(raw) ? raw : fallbackArr;
    for (let i = 0; i < 3; i++) {
      out[i] = !!(src && src[i]);
    }
    return out;
  }

  function normalizeStore(parsed, now) {
    const base = defaultStore(now);
    if (!parsed || typeof parsed !== 'object') return base;

    const mode = VALID_MODES.includes(parsed.energyMode) ? parsed.energyMode : 'medium';
    const todayStr = getTodayStr(now);
    const sameDay = parsed.dailyTasksDate === todayStr;

    const tasksDone = {
      high: sameDay ? normalizeTasksDone(parsed.dailyTasksDone && parsed.dailyTasksDone.high) : [false, false, false],
      medium: sameDay ? normalizeTasksDone(parsed.dailyTasksDone && parsed.dailyTasksDone.medium) : [false, false, false],
      low: sameDay ? normalizeTasksDone(parsed.dailyTasksDone && parsed.dailyTasksDone.low) : [false, false, false]
    };

    const preset = ENERGY_PRESETS[mode];
    const pRaw = parsed.pomodoro && typeof parsed.pomodoro === 'object' ? parsed.pomodoro : {};
    const workMin = clamp(Math.round(Number(pRaw.workMin) || preset.workMin), 1, 90);
    const breakMin = clamp(Math.round(Number(pRaw.breakMin) || preset.breakMin), 1, 30);
    const completedToday = pRaw.completedTodayDate === todayStr
      ? Math.max(0, Math.round(Number(pRaw.completedToday) || 0))
      : 0;

    const sRaw = parsed.streak && typeof parsed.streak === 'object' ? parsed.streak : {};
    const activeDates = Array.isArray(sRaw.activeDates)
      ? Array.from(new Set(sRaw.activeDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)))))
      : [];
    const rescuedDates = Array.isArray(sRaw.rescuedDates)
      ? Array.from(new Set(sRaw.rescuedDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)))))
      : [];

    const gRaw = parsed.dreamGoal && typeof parsed.dreamGoal === 'object' ? parsed.dreamGoal : {};
    const university = String(gRaw.university != null ? gRaw.university : DEFAULT_DREAM_GOAL.university).trim() || DEFAULT_DREAM_GOAL.university;
    const department = String(gRaw.department != null ? gRaw.department : DEFAULT_DREAM_GOAL.department).trim() || DEFAULT_DREAM_GOAL.department;
    const targetNetNum = Number(gRaw.targetNet);
    const targetNet = Number.isFinite(targetNetNum) && targetNetNum > 0
      ? round1(clamp(targetNetNum, 1, 200))
      : DEFAULT_DREAM_GOAL.targetNet;
    const manualNetNum = gRaw.manualNet !== null && gRaw.manualNet !== '' && gRaw.manualNet !== undefined
      ? Number(gRaw.manualNet)
      : NaN;
    const manualNet = Number.isFinite(manualNetNum) ? round2(clamp(manualNetNum, -20, 200)) : null;

    return {
      version: 1,
      energyMode: mode,
      dailyTasksDate: todayStr,
      dailyTasksDone: tasksDone,
      pomodoro: {
        workMin,
        breakMin,
        completedTodayDate: todayStr,
        completedToday
      },
      streak: {
        count: Math.max(0, Math.round(Number(sRaw.count) || 0)),
        lastActiveDate: /^\d{4}-\d{2}-\d{2}$/.test(String(sRaw.lastActiveDate || '')) ? String(sRaw.lastActiveDate) : '',
        activeDates: activeDates.slice(-180),
        rescuedDates: rescuedDates.slice(-180)
      },
      dreamGoal: {
        university,
        department,
        targetNet,
        manualNet
      }
    };
  }

  function loadStore(now) {
    const parsed = safeParseJSON(readRaw(STORAGE_KEY), null);
    return normalizeStore(parsed, now);
  }

  function saveStore(store) {
    return writeRaw(STORAGE_KEY, JSON.stringify(store));
  }

  function getQuestionPool() {
    const parsed = safeParseJSON(readRaw(QUESTIONS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  // =========================================================================
  // 2. ENERGY MODE & DAILY 3 MINI TASKS
  // =========================================================================

  function getEnergyMode() {
    return loadStore().energyMode;
  }

  function getEnergyConfig(mode) {
    const safeMode = VALID_MODES.includes(mode) ? mode : getEnergyMode();
    return ENERGY_PRESETS[safeMode];
  }

  function setEnergyMode(mode) {
    if (!VALID_MODES.includes(mode)) {
      return getEnergyMode();
    }
    const store = loadStore();
    const preset = ENERGY_PRESETS[mode];
    store.energyMode = mode;
    store.pomodoro.workMin = preset.workMin;
    store.pomodoro.breakMin = preset.breakMin;
    saveStore(store);

    if (!pomoRuntime.running) {
      pomoRuntime.phase = 'work';
      pomoRuntime.remainingSec = preset.workMin * 60;
      pomoRuntime.initialized = true;
    }

    render();
    return mode;
  }

  function toggleMiniTask(idx) {
    const safeIdx = Number(idx);
    if (!Number.isInteger(safeIdx) || safeIdx < 0 || safeIdx > 2) return false;
    const store = loadStore();
    const mode = store.energyMode;
    store.dailyTasksDone[mode][safeIdx] = !store.dailyTasksDone[mode][safeIdx];
    saveStore(store);
    render();
    return store.dailyTasksDone[mode][safeIdx];
  }

  // =========================================================================
  // 3. ZERO-DECISION SMART NEXT ACTION & LOW-MOOD 3-QUESTION SPRINT
  // =========================================================================

  function matchQuestionsByTopic(pool, subject, topic) {
    const arr = Array.isArray(pool) ? pool : [];
    const subjNorm = normalizeTr(subject);
    const topicNorm = normalizeTr(topic);
    const tokens = topicNorm.split(/[\s,;:()\/\-–]+/).filter((w) => w.length >= 4);

    let matches = arr.filter((q) => {
      if (!q) return false;
      const qTopic = normalizeTr(q.konu || q.topic || '');
      const qSubj = normalizeTr(q.ders || q.subject || '');
      if (topicNorm && (qTopic.includes(topicNorm) || topicNorm.includes(qTopic))) {
        return true;
      }
      if (tokens.length > 0 && qTopic && tokens.some((tk) => qTopic.includes(tk))) {
        return !subjNorm || !qSubj || qSubj.includes(subjNorm) || subjNorm.includes(qSubj);
      }
      return false;
    });

    if (matches.length === 0 && subjNorm) {
      matches = arr.filter((q) => {
        if (!q) return false;
        const qSubj = normalizeTr(q.ders || q.subject || '');
        return qSubj && (qSubj.includes(subjNorm) || subjNorm.includes(qSubj));
      });
    }

    return matches;
  }

  function getSmartNextAction() {
    const g = getGlobalScope();
    const pool = getQuestionPool();

    // 1) SM-2 due questions
    try {
      const sm2 = g && g.YksExamIQ && typeof g.YksExamIQ.getSm2DueQuestions === 'function'
        ? g.YksExamIQ.getSm2DueQuestions({ limit: 5, interleaved: true })
        : [];
      if (Array.isArray(sm2) && sm2.length > 0) {
        const count = sm2.length;
        return {
          type: 'sm2',
          priority: 1,
          badge: 'Öncelik 1 · Hafıza Tekrarı',
          title: `Bugün ${count} SM-2 tekrar sorusu bekliyor`,
          reason: 'Unutmadan önce 5 dakikada aralıklı tekrarlarını erit.',
          ctaLabel: '🚀 BAŞLA (5 Dk)',
          items: sm2.slice(0, 5),
          count
        };
      }
    } catch (e) {}

    // 2) Karne top leverage weak topic
    try {
      const topList = g && g.YksKarne && typeof g.YksKarne.getTopLeverageTopics === 'function'
        ? g.YksKarne.getTopLeverageTopics(1)
        : [];
      if (Array.isArray(topList) && topList.length > 0 && topList[0]) {
        const top = topList[0];
        let matched = [];
        try {
          if (g.YksKarne && typeof g.YksKarne.findRemediationQuestions === 'function') {
            const found = g.YksKarne.findRemediationQuestions(top);
            if (Array.isArray(found)) matched = found;
          }
        } catch (e) {}
        if (matched.length === 0) {
          matched = matchQuestionsByTopic(pool, top.mappedDers || top.subject, top.topic);
        }
        const label = [top.subject, top.topic].filter(Boolean).join(' — ') || 'En zayıf konu';
        return {
          type: 'karne_weak',
          priority: 2,
          badge: 'Öncelik 2 · Yüksek Getiri',
          title: `${label}`,
          reason: `Denemelerde en çok net getirecek zayıf konun (${top.missCount || 1} kayıp).`,
          ctaLabel: '🚀 BAŞLA (5 Dk)',
          topic: top,
          items: matched.slice(0, 5),
          count: matched.length
        };
      }
    } catch (e) {}

    // 3) Photo error vault due items
    try {
      const dueErrors = g && g.YksErrorVault && typeof g.YksErrorVault.getDueItems === 'function'
        ? g.YksErrorVault.getDueItems()
        : [];
      if (Array.isArray(dueErrors) && dueErrors.length > 0) {
        return {
          type: 'error_vault',
          priority: 3,
          badge: 'Öncelik 3 · Fotoğraf Hata Defteri',
          title: `Tekrar zamanı gelen ${dueErrors.length} fotoğraf hatan var`,
          reason: 'Çözümü gizli olarak kendi başına tekrar çöz, kalıcı kapat.',
          ctaLabel: '🚀 BAŞLA (5 Dk)',
          count: dueErrors.length,
          items: []
        };
      }
    } catch (e) {}

    // 4) Planner decaying topics (25+ days) — IMPORTANT: call getDecayingTopics() with NO numeric arg!
    try {
      const rawDecaying = g && g.YksPlanner && typeof g.YksPlanner.getDecayingTopics === 'function'
        ? g.YksPlanner.getDecayingTopics()
        : [];
      const decaying = Array.isArray(rawDecaying)
        ? rawDecaying.filter((t) => t && (t.daysSince == null || Number(t.daysSince) >= 25))
        : [];
      if (decaying.length > 0) {
        const first = decaying[0];
        const matched = matchQuestionsByTopic(pool, first.subject, first.title || first.topic);
        const daysTxt = Number.isFinite(Number(first.daysSince)) ? `${first.daysSince} gündür tekrar edilmedi` : '25+ gündür tekrar edilmedi';
        return {
          type: 'decaying_topic',
          priority: 4,
          badge: 'Öncelik 4 · Unutma Alarmı',
          title: `${first.subject ? first.subject + ' — ' : ''}${first.title || first.topic || 'Müfredat Konusu'}`,
          reason: `Bu konu ${daysTxt}. 5 dakikalık hızlı dokunuşla hafızanı tazele.`,
          ctaLabel: '🚀 BAŞLA (5 Dk)',
          topic: first,
          items: matched.slice(0, 5),
          count: decaying.length
        };
      }
    } catch (e) {}

    // 5) Fallback 5-question mixed quick sprint
    const sprintItems = shuffleArray(pool).slice(0, Math.min(5, pool.length));
    return {
      type: 'quick_sprint',
      priority: 5,
      badge: 'Öncelik 5 · Hızlı Sprint',
      title: sprintItems.length > 0 ? `${sprintItems.length} Soruluk Karma Hızlı Sprint` : '5 Dakikalık Mini Odak Başlangıcı',
      reason: sprintItems.length > 0
        ? 'Bekleyen acil tekrar yok — havuzdan karma 5 soruyla ritmini koru.'
        : 'Havuzda henüz soru yok. PDF/AI ile soru ekleyebilir veya mini odak başlatabilirsin.',
      ctaLabel: '🚀 BAŞLA (5 Dk)',
      items: sprintItems,
      count: sprintItems.length
    };
  }

  function launchSmartNextAction() {
    const g = getGlobalScope();
    const action = getSmartNextAction();

    if (action.type === 'sm2') {
      if (g && typeof g.startQuiz === 'function' && action.items.length > 0) {
        g.startQuiz({
          mode: 'practice',
          title: '🔁 SM-2 Hızlı Tekrar (5 Dk)',
          items: action.items.slice(0, 5),
          durationMin: 0
        });
        return action;
      }
      if (g && g.YksApp && typeof g.YksApp.switchTab === 'function') {
        g.YksApp.switchTab('study');
      }
      return action;
    }

    if (action.type === 'karne_weak') {
      if (g && typeof g.startQuiz === 'function' && action.items.length > 0) {
        g.startQuiz({
          mode: 'practice',
          title: `🎯 Telafi: ${action.title}`.slice(0, 48),
          items: shuffleArray(action.items).slice(0, 5),
          durationMin: 0
        });
        return action;
      }
      if (g && g.YksApp && typeof g.YksApp.switchTab === 'function') {
        g.YksApp.switchTab('analytics');
      }
      notify('Bu konu için havuzda soru bulunamadı; Analiz & Plan sekmesi açıldı.', 'info');
      return action;
    }

    if (action.type === 'error_vault') {
      if (g && g.YksApp && typeof g.YksApp.switchTab === 'function') {
        g.YksApp.switchTab('errors');
      }
      notify('Tekrar zamanı gelen fotoğraf hataların açıldı.', 'info');
      return action;
    }

    if (action.type === 'decaying_topic') {
      if (g && typeof g.startQuiz === 'function' && action.items.length > 0) {
        g.startQuiz({
          mode: 'practice',
          title: `🧠 Tazelik: ${action.title}`.slice(0, 48),
          items: shuffleArray(action.items).slice(0, 5),
          durationMin: 0
        });
        return action;
      }
      if (g && g.YksApp && typeof g.YksApp.switchTab === 'function') {
        g.YksApp.switchTab('analytics');
      }
      notify('Unutulmaya yüz tutan konu için Analiz & Plan sekmesi açıldı.', 'info');
      return action;
    }

    // Fallback quick sprint
    if (g && typeof g.startQuiz === 'function' && action.items.length > 0) {
      g.startQuiz({
        mode: 'practice',
        title: '🚀 5 Dk Hızlı Karma Sprint',
        items: action.items.slice(0, 5),
        durationMin: 0
      });
    } else {
      notify("Havuzda soru yok — PDF'ten çıkmış soru yükle veya AI ile soru üret.", 'info');
      if (g && g.YksApp && typeof g.YksApp.switchTab === 'function') {
        g.YksApp.switchTab('study');
      }
    }
    return action;
  }

  function pickEasyMediumQuestions(count) {
    const pool = getQuestionPool();
    const limit = Math.max(1, Math.round(Number(count) || 3));
    const easyMed = pool.filter((q) => {
      if (!q) return false;
      const d = normalizeTr(q.zorluk || q.difficulty || '');
      return d === 'kolay' || d === 'orta';
    });
    const source = easyMed.length >= limit ? easyMed : pool;
    return shuffleArray(source).slice(0, Math.min(limit, source.length));
  }

  function completeRescueBanner() {
    rescueStreakToday('low_mood_3q');
    sessionState.rescueBannerMessage = 'Bugünü kurtardın! İstersen kapat, istersen devam et.';
    notify(sessionState.rescueBannerMessage, 'success');
    render();
  }

  function ensureFinishQuizHook() {
    const g = getGlobalScope();
    if (!g || sessionState.finishHooked || typeof g.finishQuiz !== 'function') return;
    const origFinishQuiz = g.finishQuiz;
    g.finishQuiz = function () {
      const result = origFinishQuiz.apply(this, arguments);
      if (sessionState.activeRescueQuiz) {
        sessionState.activeRescueQuiz = false;
        completeRescueBanner();
      }
      return result;
    };
    sessionState.finishHooked = true;
  }

  function startLowMoodSprint(sourceTitle) {
    ensureFinishQuizHook();
    const g = getGlobalScope();
    const items = pickEasyMediumQuestions(3);
    if (items.length === 0 || !g || typeof g.startQuiz !== 'function') {
      completeRescueBanner();
      return;
    }
    sessionState.activeRescueQuiz = true;
    g.startQuiz({
      mode: 'practice',
      title: sourceTitle || '😩 Bugünü Kurtar (3 Soru)',
      items,
      durationMin: 0
    });
  }

  // =========================================================================
  // 4. STREAK TRACKING (REST-DAY PROTECTED) & EMERGENCY RESCUE
  // =========================================================================

  function collectActiveDateSet(store, now) {
    const dates = new Set();
    (store.streak.activeDates || []).forEach((d) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) dates.add(d);
    });
    (store.streak.rescuedDates || []).forEach((d) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) dates.add(d);
    });
    if (store.streak.lastActiveDate && /^\d{4}-\d{2}-\d{2}$/.test(store.streak.lastActiveDate)) {
      dates.add(store.streak.lastActiveDate);
    }

    const dailyLog = safeParseJSON(readRaw(DAILY_LOG_KEY), {});
    if (dailyLog && typeof dailyLog === 'object') {
      Object.keys(dailyLog).forEach((k) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number(dailyLog[k]) > 0) {
          dates.add(k);
        }
      });
    }

    const dailyToday = safeParseJSON(readRaw(DAILY_KEY), null);
    if (dailyToday && /^\d{4}-\d{2}-\d{2}$/.test(String(dailyToday.date || '')) && Number(dailyToday.count) > 0) {
      dates.add(String(dailyToday.date));
    }

    const g = getGlobalScope();
    try {
      const combined = g && g.YksPlanner && typeof g.YksPlanner.getCombinedDailyTotals === 'function'
        ? g.YksPlanner.getCombinedDailyTotals(14, now)
        : null;
      if (combined && Array.isArray(combined.days)) {
        combined.days.forEach((day) => {
          if (day && day.date && Number(day.total) > 0) {
            dates.add(day.date);
          }
        });
      }
    } catch (e) {}

    return dates;
  }

  function isRestDayCheck(dateObj) {
    const g = getGlobalScope();
    try {
      if (g && g.YksPlanner && typeof g.YksPlanner.isRestDayToday === 'function') {
        return !!g.YksPlanner.isRestDayToday(dateObj);
      }
    } catch (e) {}
    return false;
  }

  function getStreakInfo(now) {
    const refDate = now ? new Date(now) : new Date();
    const todayStr = getTodayStr(refDate);
    const store = loadStore(refDate);
    const activeDates = collectActiveDateSet(store, refDate);
    const restToday = isRestDayCheck(refDate);
    const activeToday = activeDates.has(todayStr);
    const rescuedToday = (store.streak.rescuedDates || []).includes(todayStr);

    let streakCount = 0;
    const cursor = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());

    // Start from today: count today if active, skip without breaking if rest day or waiting rescue check
    let hasSeenGap = false;
    for (let i = 0; i < 365; i++) {
      const dStr = formatLocalDate(cursor);
      const isActive = activeDates.has(dStr);
      const isRest = i === 0 ? restToday : isRestDayCheck(cursor);

      if (isActive) {
        streakCount++;
      } else if (isRest) {
        // Rest day acts as a protected bridge day — never breaks streak
      } else if (i === 0) {
        // Today hasn't ended yet; keep checking yesterday to display active streak at risk
        hasSeenGap = true;
      } else {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }

    // If stored count is larger and today is a rest day with no prior gaps, trust the higher count safely
    if (restToday && store.streak.count > streakCount) {
      streakCount = store.streak.count;
    }

    const needsRescue = !activeToday && !restToday;

    return {
      count: streakCount,
      todayStr,
      activeToday,
      rescuedToday,
      isRestDayToday: restToday,
      needsRescue,
      streakProtected: restToday && !activeToday,
      atRisk: hasSeenGap && streakCount > 0 && !restToday
    };
  }

  function rescueStreakToday(source, now) {
    const refDate = now ? new Date(now) : new Date();
    const todayStr = getTodayStr(refDate);
    const store = loadStore(refDate);
    if (!store.streak.activeDates.includes(todayStr)) {
      store.streak.activeDates.push(todayStr);
    }
    if (!store.streak.rescuedDates.includes(todayStr)) {
      store.streak.rescuedDates.push(todayStr);
    }
    store.streak.lastActiveDate = todayStr;
    store.streak.lastRescueSource = String(source || 'manual');
    saveStore(store);

    const info = getStreakInfo(refDate);
    store.streak.count = info.count;
    saveStore(store);
    render();
    return info;
  }

  // =========================================================================
  // 5. SMART POMODORO & 4-4-4 BREATHING BREAK OVERLAY
  // =========================================================================

  function syncPomoDefaultIfNeeded(store) {
    if (!pomoRuntime.initialized && !pomoRuntime.running) {
      pomoRuntime.phase = 'work';
      pomoRuntime.remainingSec = store.pomodoro.workMin * 60;
      pomoRuntime.initialized = true;
    }
  }

  function updatePomoDom() {
    if (typeof document === 'undefined') return;
    const timeEl = document.getElementById('v26PomoTime');
    const phaseEl = document.getElementById('v26PomoPhase');
    const toggleBtn = document.getElementById('v26PomoToggleBtn');
    const breakTimeEl = document.getElementById('v26BreakTimer');

    const formatted = formatTimer(pomoRuntime.remainingSec);
    if (timeEl) timeEl.textContent = formatted;
    if (breakTimeEl && pomoRuntime.phase === 'break') breakTimeEl.textContent = formatted;
    if (phaseEl) {
      phaseEl.textContent = pomoRuntime.phase === 'break' ? '🌿 Mola' : '🎯 Odak';
    }
    if (toggleBtn) {
      toggleBtn.textContent = pomoRuntime.running ? '⏸ Duraklat' : '▶ Başlat';
    }
  }

  function stopBreathTicker() {
    if (pomoRuntime.breathIntervalId) {
      clearInterval(pomoRuntime.breathIntervalId);
      pomoRuntime.breathIntervalId = null;
    }
  }

  function updateBreathDom() {
    if (typeof document === 'undefined') return;
    const circle = document.getElementById('v26BreathCircle');
    const label = document.getElementById('v26BreathLabel');
    const phase = BREATH_PHASES[pomoRuntime.breathPhaseIdx % BREATH_PHASES.length];
    if (label) label.textContent = `${phase.label} · 4 sn`;
    if (circle) {
      circle.className = `mx-auto flex h-44 w-44 items-center justify-center rounded-full bg-gradient-to-br ${phase.tone} text-white shadow-xl transition-transform duration-[3800ms] ease-in-out ${phase.scale}`;
    }
  }

  function openBreakModal(startBreakTimer) {
    if (typeof document === 'undefined') return;
    const store = loadStore();
    pomoRuntime.breakModalOpen = true;
    if (startBreakTimer) {
      pomoRuntime.phase = 'break';
      pomoRuntime.remainingSec = store.pomodoro.breakMin * 60;
    }
    ensureBreakModalElement();
    const modal = document.getElementById('v26BreakModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
    const timerEl = document.getElementById('v26BreakTimer');
    if (timerEl) {
      timerEl.textContent = formatTimer(pomoRuntime.phase === 'break' ? pomoRuntime.remainingSec : store.pomodoro.breakMin * 60);
    }
    pomoRuntime.breathPhaseIdx = 0;
    updateBreathDom();
    stopBreathTicker();
    pomoRuntime.breathIntervalId = setInterval(() => {
      pomoRuntime.breathPhaseIdx = (pomoRuntime.breathPhaseIdx + 1) % BREATH_PHASES.length;
      updateBreathDom();
    }, 4000);
  }

  function closeBreakModal() {
    pomoRuntime.breakModalOpen = false;
    stopBreathTicker();
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('v26BreakModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }

  function stopPomoInterval() {
    if (pomoRuntime.intervalId) {
      clearInterval(pomoRuntime.intervalId);
      pomoRuntime.intervalId = null;
    }
    pomoRuntime.running = false;
  }

  function onPomoComplete() {
    const store = loadStore();
    if (pomoRuntime.phase === 'work') {
      store.pomodoro.completedToday = (store.pomodoro.completedToday || 0) + 1;
      store.pomodoro.completedTodayDate = getTodayStr();
      saveStore(store);
      rescueStreakToday('pomodoro_done');
      notify('Odak turu bitti! Kısa bir nefes molası ver.', 'success');
      pomoRuntime.phase = 'break';
      pomoRuntime.remainingSec = store.pomodoro.breakMin * 60;
      openBreakModal(false);
      updatePomoDom();
    } else {
      stopPomoInterval();
      closeBreakModal();
      pomoRuntime.phase = 'work';
      pomoRuntime.remainingSec = store.pomodoro.workMin * 60;
      notify('Mola bitti! Hazırsan yeni tura başla.', 'info');
      updatePomoDom();
      render();
    }
  }

  function togglePomodoro() {
    const store = loadStore();
    syncPomoDefaultIfNeeded(store);
    if (pomoRuntime.running) {
      stopPomoInterval();
      updatePomoDom();
      return false;
    }
    pomoRuntime.running = true;
    pomoRuntime.intervalId = setInterval(() => {
      pomoRuntime.remainingSec = Math.max(0, pomoRuntime.remainingSec - 1);
      updatePomoDom();
      if (pomoRuntime.remainingSec <= 0) {
        onPomoComplete();
      }
    }, 1000);
    updatePomoDom();
    return true;
  }

  function resetPomodoro() {
    const store = loadStore();
    stopPomoInterval();
    closeBreakModal();
    pomoRuntime.phase = 'work';
    pomoRuntime.remainingSec = store.pomodoro.workMin * 60;
    pomoRuntime.initialized = true;
    updatePomoDom();
  }

  function adjustPomodoroMinutes(field, delta) {
    if (pomoRuntime.running) {
      notify('Süre çalışırken değiştirmek için önce duraklat.', 'info');
      return;
    }
    const store = loadStore();
    if (field === 'workMin') {
      store.pomodoro.workMin = clamp(store.pomodoro.workMin + delta, 5, 90);
      if (pomoRuntime.phase === 'work') {
        pomoRuntime.remainingSec = store.pomodoro.workMin * 60;
      }
    } else {
      store.pomodoro.breakMin = clamp(store.pomodoro.breakMin + delta, 1, 30);
      if (pomoRuntime.phase === 'break') {
        pomoRuntime.remainingSec = store.pomodoro.breakMin * 60;
      }
    }
    saveStore(store);
    render();
  }

  function ensureBreakModalElement() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('v26BreakModal')) return;
    const modal = document.createElement('div');
    modal.id = 'v26BreakModal';
    modal.className = 'fixed inset-0 z-[70] hidden items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md';
    modal.innerHTML = `
      <div class="w-full max-w-md rounded-3xl border border-emerald-200/60 bg-white p-6 sm:p-8 text-center shadow-2xl dark:border-emerald-900/60 dark:bg-slate-900 space-y-5">
        <div class="space-y-1">
          <p class="text-sm font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">🌿 Sakin Mola Ekranı</p>
          <h3 class="text-2xl font-extrabold text-slate-900 dark:text-white">Gözlerini ve Zihnini Dinlendir</h3>
        </div>
        <div class="py-2">
          <div id="v26BreathCircle" class="mx-auto flex h-44 w-44 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-xl transition-transform duration-[3800ms] ease-in-out scale-100">
            <div class="px-3">
              <p id="v26BreathLabel" class="text-lg font-extrabold">Nefes Al · 4 sn</p>
              <p class="mt-1 text-xs font-semibold text-white/90">4-4-4 Ritim</p>
            </div>
          </div>
        </div>
        <div class="rounded-2xl bg-sky-50 px-4 py-3 text-[15px] font-semibold text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
          💧 20 saniye uzağa bak, su iç ve omuzlarını gevşet.
        </div>
        <p class="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white" id="v26BreakTimer">05:00</p>
        <button id="v26BreakCloseBtn" type="button" class="min-h-[48px] w-full rounded-2xl bg-emerald-600 px-5 py-3 text-base font-extrabold text-white shadow-md hover:bg-emerald-700 transition">
          ✓ Molayı Bitir
        </button>
      </div>
    `;
    document.body.appendChild(modal);
    const closeBtn = modal.querySelector('#v26BreakCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        closeBreakModal();
        if (pomoRuntime.phase === 'break') {
          resetPomodoro();
        }
      });
    }
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBreakModal();
    });
  }

  // =========================================================================
  // 6. DREAM UNIVERSITY & GOAL PROGRESS
  // =========================================================================

  function getLatestKarneNet() {
    const g = getGlobalScope();
    try {
      const exams = g && g.YksKarne && typeof g.YksKarne.getExams === 'function'
        ? g.YksKarne.getExams()
        : [];
      if (Array.isArray(exams) && exams.length > 0) {
        const sorted = exams.slice().sort((a, b) => {
          const dA = String((a && a.date) || '');
          const dB = String((b && b.date) || '');
          if (dA !== dB) return dB.localeCompare(dA);
          return (Number(b && b.createdAt) || 0) - (Number(a && a.createdAt) || 0);
        });
        const latest = sorted[0];
        const net = Number(latest && latest.totalNet);
        if (Number.isFinite(net)) {
          return { net: round2(net), source: 'karne', examName: latest.name || 'Son Karne' };
        }
      }
    } catch (e) {}
    return null;
  }

  function getDreamGoal() {
    const store = loadStore();
    const g = store.dreamGoal;
    const karne = getLatestKarneNet();
    const currentNet = karne !== null
      ? karne.net
      : (g.manualNet !== null ? g.manualNet : 0);
    const currentSource = karne !== null
      ? 'karne'
      : (g.manualNet !== null ? 'manual' : 'none');
    const remainingNet = round2(Math.max(0, g.targetNet - currentNet));
    const progressPercent = g.targetNet > 0
      ? clamp(Math.round((currentNet / g.targetNet) * 100), 0, 100)
      : 0;

    return {
      university: g.university,
      department: g.department,
      targetNet: g.targetNet,
      manualNet: g.manualNet,
      currentNet,
      currentSource,
      sourceLabel: karne !== null ? karne.examName : (g.manualNet !== null ? 'Manuel Giriş' : 'Henüz net girilmedi'),
      remainingNet,
      progressPercent,
      reached: currentNet >= g.targetNet
    };
  }

  function setDreamGoal(patch) {
    const input = patch && typeof patch === 'object' ? patch : {};
    const store = loadStore();
    const next = { ...store.dreamGoal };

    if (input.university !== undefined) {
      const uni = String(input.university || '').trim();
      if (uni) next.university = uni.slice(0, 80);
    }
    if (input.department !== undefined) {
      const dept = String(input.department || '').trim();
      if (dept) next.department = dept.slice(0, 80);
    }
    if (input.targetNet !== undefined && input.targetNet !== '') {
      const t = Number(input.targetNet);
      if (Number.isFinite(t) && t > 0) {
        next.targetNet = round1(clamp(t, 1, 200));
      }
    }
    if (input.manualNet !== undefined) {
      if (input.manualNet === null || input.manualNet === '') {
        next.manualNet = null;
      } else {
        const m = Number(input.manualNet);
        if (Number.isFinite(m)) {
          next.manualNet = round2(clamp(m, -20, 200));
        }
      }
    }

    store.dreamGoal = next;
    saveStore(store);
    render();
    return getDreamGoal();
  }

  // =========================================================================
  // 7. WEEK-OVER-WEEK COMPARISON & 0-TOKEN COACH REPORT
  // =========================================================================

  function getFourteenDayBreakdown(now) {
    const g = getGlobalScope();
    const refDate = now ? new Date(now) : new Date();
    let days = null;

    try {
      const combined = g && g.YksPlanner && typeof g.YksPlanner.getCombinedDailyTotals === 'function'
        ? g.YksPlanner.getCombinedDailyTotals(14, refDate)
        : null;
      if (combined && Array.isArray(combined.days) && combined.days.length >= 14) {
        days = combined.days.slice(-14);
      }
    } catch (e) {}

    if (!days) {
      const dailyLog = safeParseJSON(readRaw(DAILY_LOG_KEY), {});
      const dailyToday = safeParseJSON(readRaw(DAILY_KEY), null);
      const todayStr = getTodayStr(refDate);
      days = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(refDate.getTime());
        d.setDate(d.getDate() - i);
        const dateStr = formatLocalDate(d);
        let appCount = Math.max(0, Number(dailyLog && dailyLog[dateStr]) || 0);
        if (dateStr === todayStr && dailyToday && dailyToday.date === todayStr) {
          appCount = Math.max(appCount, Math.max(0, Number(dailyToday.count) || 0));
        }
        days.push({ date: dateStr, appCount, bookCount: 0, total: appCount });
      }
    }

    const lastWeekDays = days.slice(0, 7);
    const thisWeekDays = days.slice(7, 14);

    const sumTotals = (arr) => arr.reduce((acc, d) => acc + Math.max(0, Number(d && d.total) || 0), 0);
    const sumApp = (arr) => arr.reduce((acc, d) => acc + Math.max(0, Number(d && d.appCount) || 0), 0);
    const sumBook = (arr) => arr.reduce((acc, d) => acc + Math.max(0, Number(d && d.bookCount) || 0), 0);
    const countActive = (arr) => arr.filter((d) => Number(d && d.total) > 0).length;

    const lastTotal = sumTotals(lastWeekDays);
    const thisTotal = sumTotals(thisWeekDays);
    const lastActive = countActive(lastWeekDays);
    const thisActive = countActive(thisWeekDays);

    return {
      lastWeek: {
        total: lastTotal,
        appTotal: sumApp(lastWeekDays),
        bookTotal: sumBook(lastWeekDays),
        activeDays: lastActive
      },
      thisWeek: {
        total: thisTotal,
        appTotal: sumApp(thisWeekDays),
        bookTotal: sumBook(thisWeekDays),
        activeDays: thisActive
      },
      deltaTotal: thisTotal - lastTotal,
      deltaActiveDays: thisActive - lastActive
    };
  }

  function getWeeklyCoachReport(now) {
    const g = getGlobalScope();
    const comparison = getFourteenDayBreakdown(now);
    const { thisWeek, lastWeek, deltaTotal, deltaActiveDays } = comparison;

    let topWeak = null;
    try {
      const w = g && g.YksKarne && typeof g.YksKarne.getTopLeverageTopics === 'function'
        ? g.YksKarne.getTopLeverageTopics(1)
        : [];
      if (Array.isArray(w) && w.length > 0) topWeak = w[0];
    } catch (e) {}

    let dueSm2Count = 0;
    try {
      const s = g && g.YksExamIQ && typeof g.YksExamIQ.getSm2DueQuestions === 'function'
        ? g.YksExamIQ.getSm2DueQuestions({ limit: 50 })
        : [];
      if (Array.isArray(s)) dueSm2Count = s.length;
    } catch (e) {}

    let dueVaultCount = 0;
    try {
      const v = g && g.YksErrorVault && typeof g.YksErrorVault.getDueItems === 'function'
        ? g.YksErrorVault.getDueItems()
        : [];
      if (Array.isArray(v)) dueVaultCount = v.length;
    } catch (e) {}

    // 1. Strength
    let strength = '';
    if (thisWeek.total > lastWeek.total && lastWeek.total > 0) {
      strength = `Bu hafta geçen haftadan +${deltaTotal} daha fazla soru çözdün (${thisWeek.total} vs ${lastWeek.total}). İvmen çok iyi!`;
    } else if (thisWeek.activeDays >= 5) {
      strength = `Bu hafta ${thisWeek.activeDays}/7 gün masaya oturarak harika bir çalışma istikrarı yakaladın.`;
    } else if (thisWeek.total > 0) {
      strength = `Bu hafta toplam ${thisWeek.total} soru (${thisWeek.bookTotal} kitap + ${thisWeek.appTotal} uygulama) tamamlayarak temponu canlı tuttun.`;
    } else {
      strength = 'Tertemiz bir başlangıç önündesin! Bugün sadece 3–5 soruluk küçük bir adım bile ivme başlatır.';
    }

    // 2. Watch-out
    let watchOut = '';
    if (dueSm2Count > 0 || dueVaultCount > 0) {
      const parts = [];
      if (dueSm2Count > 0) parts.push(`${dueSm2Count} SM-2 tekrarı`);
      if (dueVaultCount > 0) parts.push(`${dueVaultCount} fotoğraf hatası`);
      watchOut = `Tekrar birikmesi var: ${parts.join(' ve ')} bekliyor. Yeni konu eklemeden önce bunları temizle.`;
    } else if (deltaTotal < 0 && lastWeek.total > 0) {
      watchOut = `Soru hacmin geçen haftaya göre ${Math.abs(deltaTotal)} soru düştü. Düşük enerji modunu kullanarak kopuşu önleyebilirsin.`;
    } else if (thisWeek.activeDays < 4) {
      watchOut = `Bu hafta ${thisWeek.activeDays} aktif günün var; hacimden çok haftada en az 5 kısa temas hedefle.`;
    } else if (deltaActiveDays < 0) {
      watchOut = `Aktif gün sayın geçen haftadan ${Math.abs(deltaActiveDays)} gün azaldı; kısa 5 dk turlarla düzeni koru.`;
    } else {
      watchOut = 'Ritmin dengeli! Yorgun hissettiğin günlerde "Hiç İçimden Gelmiyor" butonunu kullanmayı unutma.';
    }

    // 3. Next week focus
    let nextWeekFocus = '';
    if (topWeak && topWeak.topic) {
      nextWeekFocus = `Gelecek hafta önceliğin: ${topWeak.subject ? topWeak.subject + ' — ' : ''}${topWeak.topic} konusundan 2 kısa telafi sprinti yap.`;
    } else {
      const nextTargetDays = Math.min(7, Math.max(4, thisWeek.activeDays + 1));
      const nextTargetQ = Math.max(30, thisWeek.total + 20);
      nextWeekFocus = `Gelecek hafta hedefi: en az ${nextTargetDays} aktif gün ve toplam ${nextTargetQ} soru (kitap + uygulama).`;
    }

    return {
      strength,
      watchOut,
      nextWeekFocus,
      comparison
    };
  }

  // =========================================================================
  // 8. RENDER & EVENT BINDING
  // =========================================================================

  function render() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v26MotivationSlot');
    if (!slot) return;

    const store = loadStore();
    syncPomoDefaultIfNeeded(store);
    const mode = store.energyMode;
    const preset = ENERGY_PRESETS[mode];
    const tasksDone = store.dailyTasksDone[mode] || [false, false, false];
    const doneCount = tasksDone.filter(Boolean).length;

    const nextAction = getSmartNextAction();
    const streakInfo = getStreakInfo();
    const dream = getDreamGoal();
    const report = getWeeklyCoachReport();
    const comp = report.comparison;
    const maxWeekTotal = Math.max(1, comp.thisWeek.total, comp.lastWeek.total);
    const thisBarPct = Math.round((comp.thisWeek.total / maxWeekTotal) * 100);
    const lastBarPct = Math.round((comp.lastWeek.total / maxWeekTotal) * 100);

    const energyButtonsHtml = VALID_MODES.map((m) => {
      const p = ENERGY_PRESETS[m];
      const active = mode === m;
      const cls = active
        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';
      return `<button type="button" data-v26-energy="${m}" aria-pressed="${active ? 'true' : 'false'}" class="min-h-[48px] flex-1 whitespace-nowrap rounded-xl border px-3 py-2.5 text-[15px] font-extrabold transition ${cls}">${p.label}</button>`;
    }).join('');

    const miniTasksHtml = preset.tasks.map((taskText, idx) => {
      const checked = !!tasksDone[idx];
      const rowCls = checked
        ? 'border-emerald-300 bg-emerald-50/80 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100';
      return `
        <button type="button" data-v26-task-idx="${idx}" class="flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[15px] font-semibold transition ${rowCls}">
          <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-sm font-extrabold ${checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900'}">✓</span>
          <span class="min-w-0 break-words ${checked ? 'line-through opacity-80' : ''}">${escapeHtml(taskText)}</span>
        </button>
      `;
    }).join('');

    const deltaLabel = comp.deltaTotal > 0
      ? `+${comp.deltaTotal} soru öndesin 🚀`
      : comp.deltaTotal < 0
      ? `${comp.deltaTotal} soru geridesin`
      : 'Geçen haftayla başa baş';

    const streakBadgeHtml = streakInfo.isRestDayToday
      ? `<span class="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-sm font-extrabold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">🛌 Dinlenme Günü · Seri Korunuyor (${streakInfo.count} gün)</span>`
      : `<span class="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-sm font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">🔥 ${streakInfo.count} günlük seri</span>`;

    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="min-w-0 max-w-full space-y-5">
        <!-- 1. ZERO-DECISION GIANT LAUNCHER (Always visible in Sade Mod) -->
        <div id="v26GiantStartCard" data-sade-keep="true" class="min-w-0 max-w-full rounded-2xl border-2 border-indigo-300/90 bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700 p-5 sm:p-6 text-white shadow-lg space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0 space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold tracking-wide text-white">${escapeHtml(nextAction.badge)}</span>
                <span class="rounded-full bg-emerald-400/25 px-2.5 py-0.5 text-xs font-bold text-emerald-100">v26 · Sıfır Karar</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold leading-tight break-words">${escapeHtml(nextAction.title)}</h2>
              <p class="text-[15px] leading-relaxed text-indigo-100 break-words">${escapeHtml(nextAction.reason)}</p>
            </div>
          </div>

          ${sessionState.rescueBannerMessage ? `
            <div id="v26RescueBanner" class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/70 bg-emerald-500/25 px-4 py-3 text-[15px] font-bold text-white">
              <span class="break-words">🎉 ${escapeHtml(sessionState.rescueBannerMessage)}</span>
              <button type="button" id="v26RescueBannerDismiss" class="min-h-[36px] rounded-lg bg-white/20 px-3 py-1 text-sm font-bold hover:bg-white/30 transition">Tamam</button>
            </div>
          ` : ''}

          <div class="space-y-2.5">
            <button id="v26GiantStartBtn" type="button" class="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-lg font-extrabold text-indigo-700 shadow-md hover:bg-indigo-50 active:scale-[0.99] transition">
              ${escapeHtml(nextAction.ctaLabel)}
            </button>
            <button id="v26LowMoodBtn" type="button" class="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/35 bg-white/15 px-5 py-2.5 text-[15px] font-bold text-white hover:bg-white/25 transition">
              😩 Hiç İçimden Gelmiyor (Sadece 3 Soru)
            </button>
          </div>
        </div>

        <!-- 2. ENERGY MODE + DAILY 3 MINI TASKS + STREAK RESCUE -->
        <div data-sade-hide="true" class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div class="min-w-0 max-w-full rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="min-w-0">
                <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">🔋 Enerji Modu &amp; 3 Mini Görev</h3>
                <p class="text-[15px] text-slate-600 dark:text-slate-300 break-words">${escapeHtml(preset.desc)}</p>
              </div>
              <span class="rounded-full bg-indigo-50 px-3 py-1 text-sm font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${doneCount} / 3</span>
            </div>

            <div class="flex flex-wrap gap-2">
              ${energyButtonsHtml}
            </div>

            <div class="space-y-2.5">
              ${miniTasksHtml}
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              ${streakBadgeHtml}
              <span class="text-sm font-semibold text-slate-500 dark:text-slate-400">Pomodoro: ${preset.workMin}/${preset.breakMin} dk</span>
            </div>

            ${streakInfo.needsRescue ? `
              <button id="v26StreakRescueBtn" type="button" class="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-3 text-[15px] font-extrabold text-white shadow-sm hover:from-orange-600 hover:to-rose-600 transition">
                🔥 2 Dk'da 3 Soruluk Acil Seri Kurtarma
              </button>
            ` : `
              <div class="rounded-xl bg-emerald-50 px-4 py-2.5 text-[15px] font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                ${streakInfo.isRestDayToday ? '🛌 Bugün planlı dinlenme günün — serin güvende.' : '✅ Bugünkü seri kaydın güvende!'}
              </div>
            `}
          </div>

          <!-- 3. SMART POMODORO -->
          <div class="flex min-w-0 max-w-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">⏳ Akıllı Pomodoro</h3>
                <p class="text-[15px] text-slate-600 dark:text-slate-300">Enerji moduna göre ${store.pomodoro.workMin} dk odak / ${store.pomodoro.breakMin} dk mola.</p>
              </div>
              <span id="v26PomoPhase" class="rounded-full bg-rose-50 px-3 py-1 text-sm font-extrabold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                ${pomoRuntime.phase === 'break' ? '🌿 Mola' : '🎯 Odak'}
              </span>
            </div>

            <div class="rounded-2xl bg-slate-50 py-5 text-center dark:bg-slate-800/60">
              <p id="v26PomoTime" class="text-5xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white">${formatTimer(pomoRuntime.remainingSec)}</p>
              <p class="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">Bugün tamamlanan: ${store.pomodoro.completedToday} tur</p>
            </div>

            <div class="grid grid-cols-2 gap-2.5 text-[15px]">
              <div class="flex items-center justify-between gap-1 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
                <span class="font-bold text-slate-700 dark:text-slate-200">Odak: ${store.pomodoro.workMin} dk</span>
                <div class="flex items-center gap-1">
                  <button type="button" data-v26-pomo-adj="work:-5" aria-label="Odak süresini azalt" class="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-base font-extrabold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-white">−</button>
                  <button type="button" data-v26-pomo-adj="work:5" aria-label="Odak süresini artır" class="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-base font-extrabold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-white">+</button>
                </div>
              </div>
              <div class="flex items-center justify-between gap-1 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
                <span class="font-bold text-slate-700 dark:text-slate-200">Mola: ${store.pomodoro.breakMin} dk</span>
                <div class="flex items-center gap-1">
                  <button type="button" data-v26-pomo-adj="break:-1" aria-label="Mola süresini azalt" class="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-base font-extrabold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-white">−</button>
                  <button type="button" data-v26-pomo-adj="break:1" aria-label="Mola süresini artır" class="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-base font-extrabold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-white">+</button>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <button id="v26PomoToggleBtn" type="button" class="min-h-[48px] flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">
                ${pomoRuntime.running ? '⏸ Duraklat' : '▶ Başlat'}
              </button>
              <button id="v26PomoResetBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition">
                ↺ Sıfırla
              </button>
              <button id="v26BreakPreviewBtn" type="button" class="min-h-[48px] rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-[15px] font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 transition">
                🌿 Mola Ekranı
              </button>
            </div>
          </div>
        </div>

        <!-- 4. DREAM UNIVERSITY & PROGRESS BAR -->
        <div data-sade-hide="true" class="min-w-0 max-w-full rounded-2xl border border-amber-200/80 bg-white p-5 shadow-sm dark:border-amber-900/50 dark:bg-slate-900 space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <h3 class="text-lg font-extrabold text-slate-900 dark:text-white break-words">🎯 Hayalindeki Üniversite: ${escapeHtml(dream.university)} — ${escapeHtml(dream.department)}</h3>
              <p class="mt-0.5 text-[15px] text-slate-600 dark:text-slate-300">
                ${dream.reached
                  ? `Harika! Hedefin olan ${dream.targetNet} neti geçtin (${dream.currentNet} net).`
                  : `Hedefine <strong>${dream.remainingNet} net</strong> kaldı (${dream.currentNet} / ${dream.targetNet} net · ${escapeHtml(dream.sourceLabel)})`}
              </p>
            </div>
            <span class="rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">%${dream.progressPercent}</span>
          </div>

          <div class="h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div class="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 transition-all duration-300" style="width: ${dream.progressPercent}%"></div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <label class="block">
              <span class="block text-sm font-bold text-slate-600 dark:text-slate-300">Üniversite</span>
              <input id="v26DreamUni" type="text" value="${escapeHtml(dream.university)}" class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </label>
            <label class="block">
              <span class="block text-sm font-bold text-slate-600 dark:text-slate-300">Bölüm</span>
              <input id="v26DreamDept" type="text" value="${escapeHtml(dream.department)}" class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </label>
            <label class="block">
              <span class="block text-sm font-bold text-slate-600 dark:text-slate-300">Hedef EA Neti</span>
              <input id="v26DreamTargetNet" type="number" step="0.5" min="1" max="200" value="${escapeHtml(dream.targetNet)}" class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </label>
            <label class="block">
              <span class="block text-sm font-bold text-slate-600 dark:text-slate-300">Güncel Net (Ops.)</span>
              <input id="v26DreamManualNet" type="number" step="0.25" min="-20" max="200" placeholder="Otomatik: ${escapeHtml(dream.currentNet)}" value="${dream.manualNet !== null ? escapeHtml(dream.manualNet) : ''}" class="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </label>
          </div>
          <div class="flex justify-end">
            <button id="v26DreamSaveBtn" type="button" class="min-h-[46px] w-full sm:w-auto rounded-xl bg-amber-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-amber-700 transition">
              💾 Hedefi Kaydet
            </button>
          </div>
        </div>

        <!-- 5. WEEK-OVER-WEEK RACE & 0-TOKEN WEEKLY COACH REPORT -->
        <div data-sade-hide="true" class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div class="min-w-0 max-w-full rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">⚔️ Geçen Haftaki Kendinle Yarış</h3>
              <span class="rounded-full px-3 py-1 text-sm font-extrabold ${comp.deltaTotal >= 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'}">${escapeHtml(deltaLabel)}</span>
            </div>

            <div class="space-y-3">
              <div>
                <div class="flex items-center justify-between text-[15px] font-bold text-slate-800 dark:text-slate-100">
                  <span>Bu Hafta (${comp.thisWeek.activeDays}/7 aktif gün)</span>
                  <span class="tabular-nums text-indigo-700 dark:text-indigo-300">${comp.thisWeek.total} soru</span>
                </div>
                <div class="mt-1.5 h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div class="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300" style="width: ${thisBarPct}%"></div>
                </div>
                <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Kitap: ${comp.thisWeek.bookTotal} · Uygulama: ${comp.thisWeek.appTotal}</p>
              </div>
              <div>
                <div class="flex items-center justify-between text-[15px] font-bold text-slate-700 dark:text-slate-300">
                  <span>Geçen Hafta (${comp.lastWeek.activeDays}/7 aktif gün)</span>
                  <span class="tabular-nums">${comp.lastWeek.total} soru</span>
                </div>
                <div class="mt-1.5 h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div class="h-full rounded-full bg-slate-400 dark:bg-slate-500 transition-all duration-300" style="width: ${lastBarPct}%"></div>
                </div>
                <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Kitap: ${comp.lastWeek.bookTotal} · Uygulama: ${comp.lastWeek.appTotal}</p>
              </div>
            </div>
          </div>

          <div class="min-w-0 max-w-full rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 shadow-sm dark:border-indigo-900/50 dark:bg-indigo-950/20 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">📈 Haftalık Koç Raporu</h3>
              <span class="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-slate-900 dark:text-indigo-300">0-Token Yerel</span>
            </div>
            <div class="rounded-xl bg-white p-3.5 shadow-sm dark:bg-slate-900">
              <p class="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">💪 Güçlü Yön</p>
              <p class="mt-1 text-[15px] text-slate-800 dark:text-slate-100 break-words">${escapeHtml(report.strength)}</p>
            </div>
            <div class="rounded-xl bg-white p-3.5 shadow-sm dark:bg-slate-900">
              <p class="text-sm font-extrabold text-amber-700 dark:text-amber-400">⚠️ Dikkat Noktası</p>
              <p class="mt-1 text-[15px] text-slate-800 dark:text-slate-100 break-words">${escapeHtml(report.watchOut)}</p>
            </div>
            <div class="rounded-xl bg-white p-3.5 shadow-sm dark:bg-slate-900">
              <p class="text-sm font-extrabold text-indigo-700 dark:text-indigo-400">🎯 Gelecek Hafta Odağı</p>
              <p class="mt-1 text-[15px] text-slate-800 dark:text-slate-100 break-words">${escapeHtml(report.nextWeekFocus)}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents(slot);
  }

  function bindEvents(slot) {
    const giantBtn = slot.querySelector('#v26GiantStartBtn');
    if (giantBtn) {
      giantBtn.addEventListener('click', launchSmartNextAction);
    }

    const lowMoodBtn = slot.querySelector('#v26LowMoodBtn');
    if (lowMoodBtn) {
      lowMoodBtn.addEventListener('click', () => startLowMoodSprint('😩 Hiç İçimden Gelmiyor (3 Soru)'));
    }

    const dismissBtn = slot.querySelector('#v26RescueBannerDismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        sessionState.rescueBannerMessage = '';
        render();
      });
    }

    const rescueBtn = slot.querySelector('#v26StreakRescueBtn');
    if (rescueBtn) {
      rescueBtn.addEventListener('click', () => startLowMoodSprint('🔥 Acil Seri Kurtarma (3 Soru)'));
    }

    slot.querySelectorAll('[data-v26-energy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-v26-energy');
        setEnergyMode(m);
        const cfg = ENERGY_PRESETS[m];
        if (cfg) notify(`Enerji modu: ${cfg.label} · Pomodoro ${cfg.workMin}/${cfg.breakMin} dk`, 'success');
      });
    });

    slot.querySelectorAll('[data-v26-task-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleMiniTask(btn.getAttribute('data-v26-task-idx'));
      });
    });

    const pomoToggleBtn = slot.querySelector('#v26PomoToggleBtn');
    if (pomoToggleBtn) {
      pomoToggleBtn.addEventListener('click', togglePomodoro);
    }

    const pomoResetBtn = slot.querySelector('#v26PomoResetBtn');
    if (pomoResetBtn) {
      pomoResetBtn.addEventListener('click', resetPomodoro);
    }

    const breakBtn = slot.querySelector('#v26BreakPreviewBtn');
    if (breakBtn) {
      breakBtn.addEventListener('click', () => openBreakModal(false));
    }

    slot.querySelectorAll('[data-v26-pomo-adj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = btn.getAttribute('data-v26-pomo-adj') || '';
        const [kind, deltaStr] = raw.split(':');
        const delta = Number(deltaStr) || 0;
        adjustPomodoroMinutes(kind === 'break' ? 'breakMin' : 'workMin', delta);
      });
    });

    const dreamSaveBtn = slot.querySelector('#v26DreamSaveBtn');
    if (dreamSaveBtn) {
      dreamSaveBtn.addEventListener('click', () => {
        const uniEl = slot.querySelector('#v26DreamUni');
        const deptEl = slot.querySelector('#v26DreamDept');
        const targetEl = slot.querySelector('#v26DreamTargetNet');
        const manualEl = slot.querySelector('#v26DreamManualNet');
        const saved = setDreamGoal({
          university: uniEl ? uniEl.value : undefined,
          department: deptEl ? deptEl.value : undefined,
          targetNet: targetEl ? targetEl.value : undefined,
          manualNet: manualEl ? manualEl.value : undefined
        });
        notify(`Hedef kaydedildi: ${saved.university} — ${saved.department} (${saved.targetNet} net)`, 'success');
      });
    }
  }

  // =========================================================================
  // 9. PUBLIC API & INIT
  // =========================================================================

  const api = {
    STORAGE_KEY,
    getEnergyMode,
    setEnergyMode,
    getSmartNextAction,
    getStreakInfo,
    getDreamGoal,
    setDreamGoal,
    getWeeklyCoachReport,
    rescueStreakToday,
    render
  };

  const g = getGlobalScope();
  if (g) g.YksMotivation = api;

  function init() {
    ensureFinishQuizHook();
    if (typeof document === 'undefined') return;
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
