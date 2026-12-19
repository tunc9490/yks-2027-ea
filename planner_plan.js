(function () {
  'use strict';

  const PLANNER_KEY = 'yks_ea_planner_v1';
  const CURRICULUM_KEY = 'yks_ea_curriculum_2027_v1';
  const DAILY_LOG_KEY = 'yks_ea_daily_log_v1';
  const DAILY_KEY = 'yks_ea_daily_v1';
  const MOCK_EXAMS_KEY = 'yks_ea_mock_exams_v1';
  const EXAM_DATE = new Date(2027, 5, 19); // 19 Haziran 2027 (local)
  const BUFFER_WEEKS = 6;
  const DECAY_WARN_DAYS = 25;
  const DECAY_DANGER_DAYS = 30;
  const DAY_MS = 24 * 60 * 60 * 1000;

  const DAY_NAMES_TR = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const DAY_SHORT_TR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  // Monday-first JS getDay() indices
  const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

  const SUBJECTS_7 = [
    'TYT Türkçe',
    'TYT Sosyal',
    'TYT Mat/Geo',
    'AYT Edebiyat',
    'AYT Tarih-1',
    'AYT Coğrafya-1',
    'AYT Matematik'
  ];

  const SUB_TABS = [
    { id: 'program', label: '📅 Program' },
    { id: 'curriculum', label: '📋 Müfredat' },
    { id: 'books', label: '📚 Kitaplar' },
    { id: 'simulator', label: '📊 OBP Simülatör' },
    { id: 'condition', label: '🧾 Koşul Kaydı' }
  ];

  // 2027 YKS EA (MEB 12. sınıf müfredatı) — 62 temel konu
  const CURRICULUM_TOPICS = [
    // TYT Türkçe (8)
    { id: 'tr_sozcuk_anlam', subject: 'TYT Türkçe', title: 'Sözcükte Anlam' },
    { id: 'tr_cumle_anlam', subject: 'TYT Türkçe', title: 'Cümlede Anlam' },
    { id: 'tr_paragraf', subject: 'TYT Türkçe', title: 'Paragraf (Anlam & Yapı)' },
    { id: 'tr_ses_bilgisi', subject: 'TYT Türkçe', title: 'Ses Bilgisi' },
    { id: 'tr_yazim_kurallari', subject: 'TYT Türkçe', title: 'Yazım Kuralları' },
    { id: 'tr_noktalama', subject: 'TYT Türkçe', title: 'Noktalama İşaretleri' },
    { id: 'tr_sozcuk_yapi_tur', subject: 'TYT Türkçe', title: 'Sözcükte Yapı & Türler' },
    { id: 'tr_ogeler_fiilimsi', subject: 'TYT Türkçe', title: 'Cümlenin Ögeleri & Fiilimsiler' },

    // TYT Sosyal (9)
    { id: 'ts_tar_turk_dunyasi', subject: 'TYT Sosyal', title: 'Tarih: İlk ve Orta Çağlarda Türk Dünyası' },
    { id: 'ts_tar_osmanli_inkilap', subject: 'TYT Sosyal', title: 'Tarih: Osmanlı Kültür & İnkılap Tarihi' },
    { id: 'ts_cog_doga_harita', subject: 'TYT Sosyal', title: 'Coğrafya: Doğa-İnsan & Harita Bilgisi' },
    { id: 'ts_cog_iklim_nufus', subject: 'TYT Sosyal', title: 'Coğrafya: İklim, Yer Şekilleri & Nüfus' },
    { id: 'ts_cog_afet_bolge', subject: 'TYT Sosyal', title: 'Coğrafya: Doğal Afetler & Bölgeler' },
    { id: 'ts_fel_bilgi_varlik_ahlak', subject: 'TYT Sosyal', title: 'Felsefe: Bilgi, Varlık ve Ahlak Felsefesi' },
    { id: 'ts_fel_siyaset_bilim_sanat', subject: 'TYT Sosyal', title: 'Felsefe: Siyaset, Bilim ve Sanat Felsefesi' },
    { id: 'ts_din_bilgi_inanc_ibadet', subject: 'TYT Sosyal', title: 'Din Kültürü: Bilgi, İnanç ve İbadet' },
    { id: 'ts_din_islam_ahlak', subject: 'TYT Sosyal', title: 'Din Kültürü: İslam Düşüncesi ve Ahlak' },

    // TYT Mat/Geo (11)
    { id: 'tm_temel_kavramlar', subject: 'TYT Mat/Geo', title: 'Temel Kavramlar & Sayı Basamakları' },
    { id: 'tm_bolme_ebob_ekok', subject: 'TYT Mat/Geo', title: 'Bölme-Bölünebilme & EBOB-EKOK' },
    { id: 'tm_rasyonel_mutlak', subject: 'TYT Mat/Geo', title: 'Rasyonel Sayılar & Mutlak Değer' },
    { id: 'tm_uslu_koklu', subject: 'TYT Mat/Geo', title: 'Üslü ve Köklü Sayılar' },
    { id: 'tm_oran_denklem', subject: 'TYT Mat/Geo', title: 'Oran-Orantı & Denklemler' },
    { id: 'tm_problemler', subject: 'TYT Mat/Geo', title: 'Problemler (Sayı, Kesir, Yaş, Yüzde, Hareket)' },
    { id: 'tm_kumeler_fonksiyon', subject: 'TYT Mat/Geo', title: 'Kümeler & Fonksiyonlar (TYT)' },
    { id: 'tm_pko_veri', subject: 'TYT Mat/Geo', title: 'Permütasyon-Kombinasyon-Olasılık & Veri' },
    { id: 'tm_geo_acilar_benzerlik', subject: 'TYT Mat/Geo', title: 'Doğruda ve Üçgende Açılar & Benzerlik' },
    { id: 'tm_geo_ozel_ucgen_cokgen', subject: 'TYT Mat/Geo', title: 'Özel Üçgenler, Alan & Çokgenler' },
    { id: 'tm_geo_cember_kati', subject: 'TYT Mat/Geo', title: 'Çember, Daire & Katı Cisimler' },

    // AYT Edebiyat (10)
    { id: 'ae_siir_soz_sanatlari', subject: 'AYT Edebiyat', title: 'Şiir Bilgisi & Söz Sanatları' },
    { id: 'ae_islamiyet_oncesi_gecis', subject: 'AYT Edebiyat', title: 'İslamiyet Öncesi & Geçiş Dönemi Edebiyatı' },
    { id: 'ae_halk_edebiyati', subject: 'AYT Edebiyat', title: 'Halk Edebiyatı (Anonim, Âşık, Tekke)' },
    { id: 'ae_divan_edebiyati', subject: 'AYT Edebiyat', title: 'Divan Edebiyatı (Nazım Biçimleri & Şairler)' },
    { id: 'ae_tanzimat', subject: 'AYT Edebiyat', title: 'Tanzimat Edebiyatı (1. & 2. Dönem)' },
    { id: 'ae_servet_fecr', subject: 'AYT Edebiyat', title: 'Servet-i Fünun & Fecr-i Ati' },
    { id: 'ae_milli_edebiyat', subject: 'AYT Edebiyat', title: 'Millî Edebiyat Dönemi' },
    { id: 'ae_cumhuriyet_siir', subject: 'AYT Edebiyat', title: 'Cumhuriyet Dönemi Şiiri' },
    { id: 'ae_cumhuriyet_roman', subject: 'AYT Edebiyat', title: 'Cumhuriyet Dönemi Roman & Hikâyesi' },
    { id: 'ae_akimlar_tiyatro', subject: 'AYT Edebiyat', title: 'Edebî Akımlar & Tiyatro/Öğretici Metinler' },

    // AYT Tarih-1 (8)
    { id: 'at_tarih_bilimi_ilkcag', subject: 'AYT Tarih-1', title: 'Tarih Bilimi & İlk Çağ Uygarlıkları' },
    { id: 'at_ilk_orta_turk', subject: 'AYT Tarih-1', title: 'İlk ve Orta Çağlarda Türk Dünyası' },
    { id: 'at_islam_turk_islam', subject: 'AYT Tarih-1', title: 'İslam Tarihi & Türk-İslam Devletleri' },
    { id: 'at_osmanli_beylik_medeniyet', subject: 'AYT Tarih-1', title: 'Beylikten Devlete Osmanlı Siyaseti & Medeniyeti' },
    { id: 'at_osmanli_17_19', subject: 'AYT Tarih-1', title: 'Değişen Dünya Dengelerinde Osmanlı (17–19. yy)' },
    { id: 'at_milli_mucadele', subject: 'AYT Tarih-1', title: 'Millî Mücadele Hazırlık & Cepheler Dönemi' },
    { id: 'at_ataturk_ilke_inkilap', subject: 'AYT Tarih-1', title: 'Atatürk İlke ve İnkılapları' },
    { id: 'at_dis_politika', subject: 'AYT Tarih-1', title: 'Atatürk Dönemi Türk Dış Politikası' },

    // AYT Coğrafya-1 (6)
    { id: 'ac_ekosistem_biyom', subject: 'AYT Coğrafya-1', title: 'Ekosistem, Biyomlar ve Madde Döngüleri' },
    { id: 'ac_nufus_sehir', subject: 'AYT Coğrafya-1', title: 'Nüfus Politikaları & Şehirlerin Fonksiyonları' },
    { id: 'ac_ekonomik_faaliyet', subject: 'AYT Coğrafya-1', title: 'Ekonomik Faaliyetler & Doğal Kaynaklar' },
    { id: 'ac_tr_ekonomi_tarim', subject: 'AYT Coğrafya-1', title: "Türkiye'nin Ekonomi Politikaları & Tarım-Hayvancılık" },
    { id: 'ac_tr_maden_sanayi_ulasim', subject: 'AYT Coğrafya-1', title: "Türkiye'de Madenler, Enerji, Sanayi ve Ulaşım" },
    { id: 'ac_kuresel_ticaret_orgut', subject: 'AYT Coğrafya-1', title: 'Küresel Ticaret, Turizm ve Uluslararası Örgütler' },

    // AYT Matematik (10)
    { id: 'am_polinom_denklem', subject: 'AYT Matematik', title: 'Polinomlar & İkinci Dereceden Denklemler' },
    { id: 'am_parabol_esitsizlik', subject: 'AYT Matematik', title: 'Parabol & Eşitsizlikler' },
    { id: 'am_fonksiyon_uygulama', subject: 'AYT Matematik', title: 'Fonksiyonlarda Uygulamalar' },
    { id: 'am_trigonometri', subject: 'AYT Matematik', title: 'Trigonometri' },
    { id: 'am_logaritma', subject: 'AYT Matematik', title: 'Logaritma' },
    { id: 'am_diziler', subject: 'AYT Matematik', title: 'Diziler' },
    { id: 'am_limit_sureklilik', subject: 'AYT Matematik', title: 'Limit ve Süreklilik' },
    { id: 'am_turev', subject: 'AYT Matematik', title: 'Türev ve Uygulamaları' },
    { id: 'am_integral', subject: 'AYT Matematik', title: 'İntegral ve Uygulamaları' },
    { id: 'am_analitik_geo', subject: 'AYT Matematik', title: 'Analitik Geometri & Çemberin Analitiği' }
  ];

  // Standart ÖSYM EA yaklaşık katsayıları (~%40 TYT + ~%60 AYT + OBP * 0.6)
  const EA_WEIGHTS = [
    { key: 'aytCog', label: 'AYT Coğrafya-1', group: 'AYT', coeff: 3.33, maxNet: 6, minNet: -1.5 },
    { key: 'aytMat', label: 'AYT Matematik', group: 'AYT', coeff: 3.0, maxNet: 40, minNet: -10 },
    { key: 'aytEdb', label: 'AYT Edebiyat', group: 'AYT', coeff: 3.0, maxNet: 24, minNet: -6 },
    { key: 'aytTar', label: 'AYT Tarih-1', group: 'AYT', coeff: 2.8, maxNet: 10, minNet: -2.5 },
    { key: 'tytSos', label: 'TYT Sosyal', group: 'TYT', coeff: 1.36, maxNet: 20, minNet: -5 },
    { key: 'tytFen', label: 'TYT Fen', group: 'TYT', coeff: 1.36, maxNet: 20, minNet: -5 },
    { key: 'tytTr', label: 'TYT Türkçe', group: 'TYT', coeff: 1.32, maxNet: 40, minNet: -10 },
    { key: 'tytMat', label: 'TYT Matematik', group: 'TYT', coeff: 1.32, maxNet: 40, minNet: -10 }
  ];

  const SLEEP_OPTIONS = ['İyi', 'Orta', 'Az'];
  const STRESS_OPTIONS = ['Sakin', 'Orta', 'Gergin'];
  const BLOCKER_OPTIONS = ['Süre', 'Dikkat', 'Bilgi', 'Paragraf Yorgunluğu'];

  const DEFAULT_SIM_STATE = {
    obp: 85,
    tytTr: 30,
    tytSos: 15,
    tytMat: 20,
    tytFen: 6,
    aytEdb: 18,
    aytTar: 7,
    aytCog: 4,
    aytMat: 20
  };

  // In-memory fallback for Node VM tests without localStorage
  const memoryFallback = {};

  const uiState = {
    activeTab: 'program',
    selectedDay: new Date().getDay(),
    curriculumSubject: 'all',
    condSleep: 'İyi',
    condStress: 'Sakin',
    condBlocker: 'Süre',
    condExamName: '',
    condNet: '',
    statusBanner: ''
  };

  // =========================================================================
  // 1. HELPERS & STORAGE
  // =========================================================================

  function getGlobalScope() {
    if (typeof window !== 'undefined') return window;
    if (typeof globalThis !== 'undefined') return globalThis;
    return null;
  }

  function readRaw(key) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        return localStorage.getItem(key);
      }
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(memoryFallback, key) ? memoryFallback[key] : null;
  }

  function writeRaw(key, value) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        localStorage.setItem(key, value);
        return true;
      }
    } catch (e) {}
    memoryFallback[key] = String(value);
    return true;
  }

  function safeParseJSON(raw, fallback) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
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

  function startOfLocalDay(dateObj) {
    const d = dateObj instanceof Date ? new Date(dateObj.getTime()) : new Date(dateObj);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function round1(n) {
    return Math.round((Number(n) || 0) * 10) / 10;
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeTrUpper(str) {
    return String(str || '')
      .replace(/İ/g, 'I').replace(/ı/g, 'I')
      .replace(/Ş/g, 'S').replace(/ş/g, 'S')
      .replace(/Ğ/g, 'G').replace(/ğ/g, 'G')
      .replace(/Ü/g, 'U').replace(/ü/g, 'U')
      .replace(/Ö/g, 'O').replace(/ö/g, 'O')
      .replace(/Ç/g, 'C').replace(/ç/g, 'C')
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function notify(message, type) {
    try {
      const g = getGlobalScope();
      if (g && typeof g.showToast === 'function') {
        g.showToast(message, type || 'info');
        return;
      }
    } catch (e) {}
    uiState.statusBanner = String(message || '');
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function loadPlanner() {
    const parsed = safeParseJSON(readRaw(PLANNER_KEY), null);
    if (!parsed || typeof parsed !== 'object') {
      return {
        version: 1,
        restDay: 0,
        tasks: [],
        bookLogs: [],
        simState: { ...DEFAULT_SIM_STATE },
        conditionLogs: []
      };
    }
    const restDayNum = Number(parsed.restDay);
    return {
      version: 1,
      restDay: Number.isInteger(restDayNum) && restDayNum >= 0 && restDayNum <= 6 ? restDayNum : 0,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      bookLogs: Array.isArray(parsed.bookLogs) ? parsed.bookLogs : [],
      simState: parsed.simState && typeof parsed.simState === 'object'
        ? { ...DEFAULT_SIM_STATE, ...parsed.simState }
        : { ...DEFAULT_SIM_STATE },
      conditionLogs: Array.isArray(parsed.conditionLogs) ? parsed.conditionLogs : []
    };
  }

  function savePlanner(data) {
    const safe = {
      version: 1,
      restDay: Number.isInteger(Number(data.restDay)) ? clamp(Number(data.restDay), 0, 6) : 0,
      tasks: Array.isArray(data.tasks) ? data.tasks : [],
      bookLogs: Array.isArray(data.bookLogs) ? data.bookLogs : [],
      simState: data.simState && typeof data.simState === 'object'
        ? { ...DEFAULT_SIM_STATE, ...data.simState }
        : { ...DEFAULT_SIM_STATE },
      conditionLogs: Array.isArray(data.conditionLogs) ? data.conditionLogs : []
    };
    return writeRaw(PLANNER_KEY, JSON.stringify(safe));
  }

  function loadCurriculum() {
    const parsed = safeParseJSON(readRaw(CURRICULUM_KEY), null);
    if (!parsed || typeof parsed !== 'object') {
      return { version: 1, progress: {} };
    }
    return {
      version: 1,
      progress: parsed.progress && typeof parsed.progress === 'object' ? { ...parsed.progress } : {}
    };
  }

  function saveCurriculum(data) {
    const safe = {
      version: 1,
      progress: data && data.progress && typeof data.progress === 'object' ? data.progress : {}
    };
    return writeRaw(CURRICULUM_KEY, JSON.stringify(safe));
  }

  // =========================================================================
  // 2. WEEKLY PLANNER LOGIC
  // =========================================================================

  function isRestDayToday(now) {
    const store = loadPlanner();
    const d = now ? new Date(now) : new Date();
    return d.getDay() === store.restDay;
  }

  function getTodayTasks(now) {
    const store = loadPlanner();
    const d = now ? new Date(now) : new Date();
    const dayIndex = d.getDay();
    const tasks = store.tasks.filter((t) => Number(t.dayIndex) === dayIndex);
    const completedCount = tasks.filter((t) => !!t.done).length;
    return {
      dayIndex,
      dayName: DAY_NAMES_TR[dayIndex],
      isRestDay: dayIndex === store.restDay,
      tasks,
      completedCount,
      pendingCount: tasks.length - completedCount
    };
  }

  function getOverdueTasks(store, now) {
    const d = now ? new Date(now) : new Date();
    const todayPos = WEEK_ORDER.indexOf(d.getDay());
    if (todayPos <= 0) return [];
    return store.tasks.filter((t) => {
      if (t.done) return false;
      const pos = WEEK_ORDER.indexOf(Number(t.dayIndex));
      return pos >= 0 && pos < todayPos;
    });
  }

  function rebalanceWeek(now) {
    const store = loadPlanner();
    const d = now ? new Date(now) : new Date();
    const todayPos = WEEK_ORDER.indexOf(d.getDay());
    const overdue = store.tasks.filter((t) => {
      if (t.done) return false;
      const pos = WEEK_ORDER.indexOf(Number(t.dayIndex));
      return pos >= 0 && pos < todayPos;
    });

    let targetDays = WEEK_ORDER
      .slice(todayPos)
      .filter((dayIdx) => dayIdx !== store.restDay);

    if (targetDays.length === 0) {
      targetDays = WEEK_ORDER.filter((dayIdx) => dayIdx !== store.restDay);
    }

    if (overdue.length === 0 || targetDays.length === 0) {
      return { movedCount: 0, targetDays, tasks: store.tasks.slice() };
    }

    // Track unfinished load per target day (excluding overdue items we're redistributing)
    const overdueIds = new Set(overdue.map((t) => t.id));
    const loadMap = {};
    targetDays.forEach((dayIdx) => { loadMap[dayIdx] = 0; });
    store.tasks.forEach((t) => {
      if (t.done || overdueIds.has(t.id)) return;
      const idx = Number(t.dayIndex);
      if (Object.prototype.hasOwnProperty.call(loadMap, idx)) {
        loadMap[idx] += 1;
      }
    });

    let movedCount = 0;
    overdue.forEach((task) => {
      // Pick least-loaded target day (tie-break by earliest in week order)
      let bestDay = targetDays[0];
      let bestLoad = loadMap[bestDay];
      for (let i = 1; i < targetDays.length; i++) {
        const candidate = targetDays[i];
        if (loadMap[candidate] < bestLoad) {
          bestDay = candidate;
          bestLoad = loadMap[candidate];
        }
      }
      task.dayIndex = bestDay;
      task.deferredCount = (Number(task.deferredCount) || 0) + 1;
      loadMap[bestDay] += 1;
      movedCount += 1;
    });

    savePlanner(store);
    render();
    return { movedCount, targetDays, tasks: store.tasks.slice() };
  }

  function addTask({ dayIndex, title, subject }) {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return null;
    const store = loadPlanner();
    const safeDay = Number.isInteger(Number(dayIndex)) ? clamp(Number(dayIndex), 0, 6) : new Date().getDay();
    const safeSubject = SUBJECTS_7.includes(subject) ? subject : SUBJECTS_7[0];
    const task = {
      id: makeId('task'),
      dayIndex: safeDay,
      title: cleanTitle,
      subject: safeSubject,
      done: false,
      completedAt: null,
      createdAt: Date.now(),
      deferredCount: 0
    };
    store.tasks.push(task);
    savePlanner(store);
    render();
    return task;
  }

  function toggleTaskDone(taskId) {
    const store = loadPlanner();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    task.done = !task.done;
    task.completedAt = task.done ? Date.now() : null;
    savePlanner(store);
    render();
    return task;
  }

  function deferTaskToTomorrow(taskId) {
    const store = loadPlanner();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) return null;
    let nextDay = (Number(task.dayIndex) + 1) % 7;
    if (nextDay === store.restDay) {
      nextDay = (nextDay + 1) % 7;
    }
    task.dayIndex = nextDay;
    task.deferredCount = (Number(task.deferredCount) || 0) + 1;
    savePlanner(store);
    render();
    return { task, movedToDay: nextDay, movedToName: DAY_NAMES_TR[nextDay] };
  }

  function deleteTask(taskId) {
    const store = loadPlanner();
    const before = store.tasks.length;
    store.tasks = store.tasks.filter((t) => t.id !== taskId);
    if (store.tasks.length !== before) {
      savePlanner(store);
      render();
      return true;
    }
    return false;
  }

  function setRestDay(dayIndex) {
    const store = loadPlanner();
    const safe = Number(dayIndex);
    if (!Number.isInteger(safe) || safe < 0 || safe > 6) return false;
    store.restDay = safe;
    savePlanner(store);
    render();
    return true;
  }

  // =========================================================================
  // 3. CURRICULUM, PACING & MEMORY DECAY RADAR
  // =========================================================================

  function getCurriculumProgress() {
    const store = loadCurriculum();
    const progress = store.progress || {};
    const bySubjectMap = {};

    SUBJECTS_7.forEach((subj) => {
      bySubjectMap[subj] = {
        subject: subj,
        totalTopics: 0,
        konuDone: 0,
        soruDone: 0,
        tekrarDone: 0,
        checkedTicks: 0,
        totalTicks: 0,
        percent: 0
      };
    });

    let konuDone = 0;
    let soruDone = 0;
    let tekrarDone = 0;
    let checkedTicks = 0;

    CURRICULUM_TOPICS.forEach((t) => {
      const st = progress[t.id] || {};
      const s = bySubjectMap[t.subject];
      if (!s) return;
      s.totalTopics += 1;
      s.totalTicks += 3;
      if (st.konu) { s.konuDone += 1; s.checkedTicks += 1; konuDone += 1; checkedTicks += 1; }
      if (st.soruBankasi) { s.soruDone += 1; s.checkedTicks += 1; soruDone += 1; checkedTicks += 1; }
      if (st.tekrar) { s.tekrarDone += 1; s.checkedTicks += 1; tekrarDone += 1; checkedTicks += 1; }
    });

    const bySubject = SUBJECTS_7.map((subj) => {
      const s = bySubjectMap[subj];
      s.percent = s.totalTicks > 0 ? Math.round((s.checkedTicks / s.totalTicks) * 100) : 0;
      return s;
    });

    const totalTopics = CURRICULUM_TOPICS.length;
    const totalTicks = totalTopics * 3;
    const overallPercent = totalTicks > 0 ? Math.round((checkedTicks / totalTicks) * 100) : 0;
    const konuPercent = totalTopics > 0 ? Math.round((konuDone / totalTopics) * 100) : 0;

    return {
      totalTopics,
      konuDone,
      soruDone,
      tekrarDone,
      totalTicks,
      checkedTicks,
      overallPercent,
      konuPercent,
      bySubject
    };
  }

  function getPacingSummary(now) {
    const today = startOfLocalDay(now ? new Date(now) : new Date());
    const exam = startOfLocalDay(EXAM_DATE);
    const diffMs = exam.getTime() - today.getTime();
    const daysLeft = Math.max(0, Math.ceil(diffMs / DAY_MS));
    const weeksLeft = round1(daysLeft / 7);
    const studyWeeksAvailable = Math.max(1, Math.floor(weeksLeft - BUFFER_WEEKS));

    const cur = getCurriculumProgress();
    const remainingTopics = Math.max(0, cur.totalTopics - cur.konuDone);
    const topicsPerWeek = remainingTopics > 0 ? round1(remainingTopics / studyWeeksAvailable) : 0;

    const targetFinish = new Date(exam.getTime() - BUFFER_WEEKS * 7 * DAY_MS);
    const targetMonthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const finishMonthLabel = `${targetMonthNames[targetFinish.getMonth()]} başında`;

    let message = '';
    if (remainingTopics === 0) {
      message = `Tüm ${cur.totalTopics} temel konu tamamlandı! Kalan ${Math.round(weeksLeft)} haftayı tamamen deneme ve seri tekrarlara ayırabilirsin.`;
    } else if (weeksLeft <= BUFFER_WEEKS) {
      message = `Sınava ${Math.round(daysLeft)} gün kaldı. Son ${BUFFER_WEEKS} haftalık deneme tamponu içindesin; kalan ${remainingTopics} konuyu hızla kapatıp denemeye odaklan.`;
    } else {
      message = `Haftada ~${topicsPerWeek} konu ile ${finishMonthLabel} müfredat bitiyor, son ${BUFFER_WEEKS} hafta tamamen denemeye kalıyor.`;
    }

    return {
      examDate: formatLocalDate(exam),
      daysLeft,
      weeksLeft,
      bufferWeeks: BUFFER_WEEKS,
      studyWeeksAvailable,
      totalTopics: cur.totalTopics,
      completedTopics: cur.konuDone,
      remainingTopics,
      topicsPerWeek,
      targetFinishDate: formatLocalDate(targetFinish),
      message
    };
  }

  function getDecayingTopics(now) {
    const store = loadCurriculum();
    const progress = store.progress || {};
    const nowMs = now ? new Date(now).getTime() : Date.now();
    const results = [];

    CURRICULUM_TOPICS.forEach((t) => {
      const st = progress[t.id];
      if (!st || !st.konu) return;
      const lastMs = Number(st.lastPracticedAt);
      if (!Number.isFinite(lastMs) || lastMs <= 0) return;
      const daysSince = Math.floor((nowMs - lastMs) / DAY_MS);
      if (daysSince >= DECAY_WARN_DAYS) {
        results.push({
          id: t.id,
          subject: t.subject,
          title: t.title,
          lastPracticedAt: lastMs,
          daysSince,
          severity: daysSince >= DECAY_DANGER_DAYS ? 'danger' : 'warning'
        });
      }
    });

    results.sort((a, b) => b.daysSince - a.daysSince || a.subject.localeCompare(b.subject, 'tr'));
    return results;
  }

  function toggleCurriculumTick(topicId, field) {
    if (!['konu', 'soruBankasi', 'tekrar'].includes(field)) return null;
    if (!CURRICULUM_TOPICS.some((t) => t.id === topicId)) return null;
    const store = loadCurriculum();
    const prev = store.progress[topicId] && typeof store.progress[topicId] === 'object'
      ? { ...store.progress[topicId] }
      : { konu: false, soruBankasi: false, tekrar: false, lastPracticedAt: null };
    prev[field] = !prev[field];
    if (prev[field]) {
      prev.lastPracticedAt = Date.now();
    }
    store.progress[topicId] = prev;
    saveCurriculum(store);
    render();
    return prev;
  }

  function refreshDecayingTopic(topicId) {
    if (!CURRICULUM_TOPICS.some((t) => t.id === topicId)) return null;
    const store = loadCurriculum();
    const prev = store.progress[topicId] && typeof store.progress[topicId] === 'object'
      ? { ...store.progress[topicId] }
      : { konu: true, soruBankasi: false, tekrar: false, lastPracticedAt: null };
    prev.konu = true;
    prev.tekrar = true;
    prev.lastPracticedAt = Date.now();
    store.progress[topicId] = prev;
    saveCurriculum(store);
    render();
    return prev;
  }

  // =========================================================================
  // 4. PRINTED BOOK TRACKER & COMBINED 7-DAY TOTALS
  // =========================================================================

  function addBookLog({ bookName, subject, questionCount, date }) {
    const cleanName = String(bookName || '').trim();
    const count = Math.max(0, Math.round(Number(questionCount) || 0));
    if (!cleanName || count <= 0) return null;
    const store = loadPlanner();
    const entry = {
      id: makeId('book'),
      bookName: cleanName,
      subject: SUBJECTS_7.includes(subject) ? subject : SUBJECTS_7[0],
      questionCount: count,
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? String(date) : getTodayStr(),
      createdAt: Date.now()
    };
    store.bookLogs.unshift(entry);
    savePlanner(store);
    render();
    return entry;
  }

  function deleteBookLog(logId) {
    const store = loadPlanner();
    const before = store.bookLogs.length;
    store.bookLogs = store.bookLogs.filter((b) => b.id !== logId);
    if (store.bookLogs.length !== before) {
      savePlanner(store);
      render();
      return true;
    }
    return false;
  }

  function getCombinedDailyTotals(daysCount = 7, now) {
    const n = clamp(Math.round(Number(daysCount) || 7), 1, 30);
    const refDate = now ? new Date(now) : new Date();
    const todayStr = formatLocalDate(refDate);
    const store = loadPlanner();
    const dailyLog = safeParseJSON(readRaw(DAILY_LOG_KEY), {});
    const dailyToday = safeParseJSON(readRaw(DAILY_KEY), null);

    const bookByDate = {};
    (store.bookLogs || []).forEach((b) => {
      const k = String(b.date || '');
      if (!k) return;
      bookByDate[k] = (bookByDate[k] || 0) + Math.max(0, Number(b.questionCount) || 0);
    });

    const days = [];
    let totalApp = 0;
    let totalBook = 0;
    let maxTotal = 0;

    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(refDate.getTime());
      d.setDate(d.getDate() - i);
      const dateStr = formatLocalDate(d);
      let appCount = Math.max(0, Number(dailyLog && dailyLog[dateStr]) || 0);
      if (dateStr === todayStr && dailyToday && dailyToday.date === todayStr) {
        const todayCount = Math.max(0, Number(dailyToday.count) || 0);
        if (todayCount > appCount) appCount = todayCount;
      }
      const bookCount = Math.max(0, Number(bookByDate[dateStr]) || 0);
      const total = appCount + bookCount;
      totalApp += appCount;
      totalBook += bookCount;
      if (total > maxTotal) maxTotal = total;

      days.push({
        date: dateStr,
        label: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`,
        dayShort: DAY_SHORT_TR[d.getDay()],
        appCount,
        bookCount,
        total
      });
    }

    return {
      days,
      totalApp,
      totalBook,
      grandTotal: totalApp + totalBook,
      maxTotal
    };
  }

  // =========================================================================
  // 5. OBP + EA NET-COEFFICIENT SIMULATOR & +3 NET LEVERAGE
  // =========================================================================

  function estimateEARankRange(yerl) {
    if (yerl >= 515) return '~İlk 1.000';
    if (yerl >= 490) return '~1.000 - 3.500';
    if (yerl >= 470) return '~3.500 - 9.000';
    if (yerl >= 450) return '~9.000 - 18.000';
    if (yerl >= 435) return '~18.000 - 28.000';
    if (yerl >= 420) return '~28.000 - 42.000';
    if (yerl >= 405) return '~42.000 - 65.000';
    if (yerl >= 385) return '~65.000 - 110.000';
    if (yerl >= 365) return '~110.000 - 180.000';
    if (yerl >= 340) return '~180.000 - 300.000';
    return '~300.000+';
  }

  function calculateEaSimulation(input) {
    const store = loadPlanner();
    const src = input && typeof input === 'object' ? { ...store.simState, ...input } : store.simState;
    const obp = clamp(Number(src.obp) || 0, 50, 100);
    const obpKatki = round2(obp * 0.6);

    const nets = {};
    let tytScore = 0;
    let aytScore = 0;

    EA_WEIGHTS.forEach((w) => {
      const val = clamp(Number(src[w.key]) || 0, w.minNet, w.maxNet);
      nets[w.key] = round2(val);
      const contrib = val * w.coeff;
      if (w.group === 'TYT') tytScore += contrib;
      else aytScore += contrib;
    });

    const hamPuan = round2(clamp(100 + tytScore + aytScore, 100, 500));
    const yerlPuan = round2(Math.min(560, hamPuan + obpKatki));

    const leverage = EA_WEIGHTS.map((w) => {
      const cur = nets[w.key];
      const added = Math.min(3, Math.max(0, round2(w.maxNet - cur)));
      const delta = round2(added * w.coeff);
      return {
        key: w.key,
        label: w.label,
        group: w.group,
        coeff: w.coeff,
        currentNet: cur,
        maxNet: w.maxNet,
        addedNet: added,
        delta,
        projectedScore: round2(Math.min(560, yerlPuan + delta)),
        atCap: added < 3
      };
    }).sort((a, b) => b.delta - a.delta || b.coeff - a.coeff);

    return {
      obp: round2(obp),
      obpKatki,
      nets,
      tytScore: round2(tytScore),
      aytScore: round2(aytScore),
      hamPuan,
      yerlPuan,
      rankRange: estimateEARankRange(yerlPuan),
      leverage
    };
  }

  function extractNetsFromKarneExam(exam) {
    if (!exam || typeof exam !== 'object') return null;
    const out = {};
    const type = String(exam.examType || exam.type || '').toUpperCase();
    const isAyt = type.includes('AYT');

    if (exam.subjects && !Array.isArray(exam.subjects) && typeof exam.subjects === 'object') {
      const s = exam.subjects;
      if (isAyt) {
        if (s.mat != null) out.aytMat = Number(s.mat.net ?? s.mat) || 0;
        if (s.edb != null) out.aytEdb = Number(s.edb.net ?? s.edb) || 0;
        if (s.tar != null) out.aytTar = Number(s.tar.net ?? s.tar) || 0;
        if (s.cog != null) out.aytCog = Number(s.cog.net ?? s.cog) || 0;
      } else {
        if (s.tr != null) out.tytTr = Number(s.tr.net ?? s.tr) || 0;
        if (s.sos != null) out.tytSos = Number(s.sos.net ?? s.sos) || 0;
        if (s.mat != null) out.tytMat = Number(s.mat.net ?? s.mat) || 0;
        if (s.fen != null) out.tytFen = Number(s.fen.net ?? s.fen) || 0;
      }
      return Object.keys(out).length > 0 ? out : null;
    }

    if (Array.isArray(exam.subjects)) {
      let tytSosSum = 0; let hasSos = false;
      let tytFenSum = 0; let hasFen = false;
      let tytMatSum = 0; let hasMat = false;
      exam.subjects.forEach((row) => {
        if (!row) return;
        const nameNorm = normalizeTrUpper(row.subject || row.name || row.label || '');
        const net = Number(row.net);
        const val = Number.isFinite(net) ? net : ((Number(row.correct) || 0) - (Number(row.wrong) || 0) / 4);
        if (isAyt) {
          if (/EDEBIYAT/.test(nameNorm)) out.aytEdb = round2(val);
          else if (/TARIH/.test(nameNorm)) out.aytTar = round2(val);
          else if (/COGRAFYA/.test(nameNorm)) out.aytCog = round2(val);
          else if (/MAT/.test(nameNorm)) out.aytMat = round2(val);
        } else {
          if (/TURKCE/.test(nameNorm)) out.tytTr = round2(val);
          else if (/MAT|GEOMETRI/.test(nameNorm)) { tytMatSum += val; hasMat = true; }
          else if (/TARIH|COGRAFYA|FELSEFE|DIN|SOSYAL/.test(nameNorm)) { tytSosSum += val; hasSos = true; }
          else if (/FIZIK|KIMYA|BIYOLOJI|FEN/.test(nameNorm)) { tytFenSum += val; hasFen = true; }
        }
      });
      if (hasSos) out.tytSos = round2(tytSosSum);
      if (hasFen) out.tytFen = round2(tytFenSum);
      if (hasMat) out.tytMat = round2(tytMatSum);
      return Object.keys(out).length > 0 ? out : null;
    }

    return null;
  }

  function fillSimFromLatestKarne() {
    const g = getGlobalScope();
    let exams = [];
    try {
      if (g && g.YksKarne && typeof g.YksKarne.getExams === 'function') {
        exams = g.YksKarne.getExams() || [];
      }
    } catch (e) {}

    // Fallback to mockExams storage if YksKarne has no records
    if (!exams.length) {
      const mocks = safeParseJSON(readRaw(MOCK_EXAMS_KEY), []);
      if (Array.isArray(mocks)) exams = mocks;
    }

    if (!exams.length) {
      notify('Kayıtlı karne veya deneme bulunamadı.', 'info');
      return { ok: false, applied: [] };
    }

    const sortedDesc = exams.slice().sort((a, b) =>
      String(b.date || '').localeCompare(String(a.date || '')) ||
      (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0)
    );
    const latestTyt = sortedDesc.find((e) => {
      const t = String(e.examType || e.type || '').toUpperCase();
      return t === 'TYT' || t === 'MSÜ' || t === 'MSU';
    });
    const latestAyt = sortedDesc.find((e) => String(e.examType || e.type || '').toUpperCase().includes('AYT'));

    const store = loadPlanner();
    const applied = [];

    if (latestTyt) {
      const extracted = extractNetsFromKarneExam(latestTyt);
      if (extracted) {
        Object.assign(store.simState, extracted);
        applied.push(`TYT: ${latestTyt.name || 'Son Karne'}`);
      }
    }
    if (latestAyt) {
      const extracted = extractNetsFromKarneExam(latestAyt);
      if (extracted) {
        Object.assign(store.simState, extracted);
        applied.push(`AYT EA: ${latestAyt.name || 'Son Karne'}`);
      }
    }

    if (!applied.length) {
      notify('Son karnede ders bazlı net kırılımı bulunamadı.', 'info');
      return { ok: false, applied: [] };
    }

    savePlanner(store);
    notify(`Son karneden dolduruldu (${applied.join(' · ')})`, 'success');
    render();
    return { ok: true, applied, simState: { ...store.simState } };
  }

  // =========================================================================
  // 6. 15-SECOND EXAM CONDITION LOG & AUTOMATIC INSIGHTS
  // =========================================================================

  function addConditionLog({ examName, net, sleep, stress, blocker, date }) {
    const numNet = Number(net);
    if (!Number.isFinite(numNet)) return null;
    const store = loadPlanner();
    const entry = {
      id: makeId('cond'),
      examName: String(examName || '').trim() || `Deneme ${store.conditionLogs.length + 1}`,
      net: round2(numNet),
      sleep: SLEEP_OPTIONS.includes(sleep) ? sleep : 'Orta',
      stress: STRESS_OPTIONS.includes(stress) ? stress : 'Orta',
      blocker: BLOCKER_OPTIONS.includes(blocker) ? blocker : 'Süre',
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? String(date) : getTodayStr(),
      createdAt: Date.now()
    };
    store.conditionLogs.unshift(entry);
    savePlanner(store);
    render();
    return entry;
  }

  function deleteConditionLog(logId) {
    const store = loadPlanner();
    const before = store.conditionLogs.length;
    store.conditionLogs = store.conditionLogs.filter((c) => c.id !== logId);
    if (store.conditionLogs.length !== before) {
      savePlanner(store);
      render();
      return true;
    }
    return false;
  }

  function avg(arr) {
    if (!arr.length) return null;
    return arr.reduce((sum, x) => sum + x, 0) / arr.length;
  }

  function getConditionInsights() {
    const store = loadPlanner();
    const logs = Array.isArray(store.conditionLogs) ? store.conditionLogs : [];
    const count = logs.length;

    if (count < 3) {
      return {
        ready: false,
        count,
        needed: 3 - count,
        avgNet: count ? round2(avg(logs.map((l) => Number(l.net) || 0))) : 0,
        topBlocker: null,
        sleepDiff: null,
        stressDiff: null,
        insights: []
      };
    }

    const avgNet = round2(avg(logs.map((l) => Number(l.net) || 0)));
    const insights = [];

    // Sleep comparison
    const lowSleep = logs.filter((l) => l.sleep === 'Az').map((l) => Number(l.net) || 0);
    const otherSleep = logs.filter((l) => l.sleep !== 'Az').map((l) => Number(l.net) || 0);
    const goodSleep = logs.filter((l) => l.sleep === 'İyi').map((l) => Number(l.net) || 0);
    let sleepDiff = null;
    if (lowSleep.length > 0 && (goodSleep.length > 0 || otherSleep.length > 0)) {
      const ref = goodSleep.length > 0 ? avg(goodSleep) : avg(otherSleep);
      sleepDiff = round2(ref - avg(lowSleep));
      if (sleepDiff > 0) {
        insights.push(`Az uyuduğun denemelerde net ortalaman ${sleepDiff.toFixed(1)} puan daha düşük.`);
      } else if (sleepDiff < 0) {
        insights.push(`Uyku farkı şu an netlerine olumsuz yansımıyor (ort. fark ${Math.abs(sleepDiff).toFixed(1)} net).`);
      } else {
        insights.push('Uyku düzeyleri arasında net ortalaman şimdilik eşit.');
      }
    } else if (goodSleep.length === count) {
      insights.push('Tüm kayıtlı denemelerinde uykun "İyi" — bu harika düzeni koru.');
    }

    // Stress comparison
    const tense = logs.filter((l) => l.stress === 'Gergin').map((l) => Number(l.net) || 0);
    const calmOrOther = logs.filter((l) => l.stress !== 'Gergin').map((l) => Number(l.net) || 0);
    const calm = logs.filter((l) => l.stress === 'Sakin').map((l) => Number(l.net) || 0);
    let stressDiff = null;
    if (tense.length > 0 && (calm.length > 0 || calmOrOther.length > 0)) {
      const ref = calm.length > 0 ? avg(calm) : avg(calmOrOther);
      stressDiff = round2(ref - avg(tense));
      if (stressDiff > 0) {
        insights.push(`Gergin girdiğin denemelerde net ortalaman ${stressDiff.toFixed(1)} puan daha düşük.`);
      } else {
        insights.push(`Stres düzeyi net ortalamanı belirgin biçimde düşürmemiş (fark ${Math.abs(stressDiff).toFixed(1)} net).`);
      }
    }

    // Top blocker
    const blockerCounts = {};
    logs.forEach((l) => {
      const b = l.blocker || 'Süre';
      blockerCounts[b] = (blockerCounts[b] || 0) + 1;
    });
    const sortedBlockers = Object.entries(blockerCounts).sort((a, b) => b[1] - a[1]);
    const topBlocker = sortedBlockers[0] ? { name: sortedBlockers[0][0], count: sortedBlockers[0][1] } : null;
    if (topBlocker) {
      insights.push(`En sık zorlayan etken: ${topBlocker.name} (${topBlocker.count}/${count} deneme).`);
    }

    return {
      ready: true,
      count,
      needed: 0,
      avgNet,
      topBlocker,
      sleepDiff,
      stressDiff,
      insights
    };
  }

  // =========================================================================
  // 7. UI RENDERING (#v25PlannerSlot)
  // =========================================================================

  function renderProgramTab(store) {
    const todayIdx = new Date().getDay();
    const selDay = Number.isInteger(uiState.selectedDay) ? uiState.selectedDay : todayIdx;
    const isSelRest = selDay === store.restDay;
    const dayTasks = store.tasks.filter((t) => Number(t.dayIndex) === selDay);
    const overdue = getOverdueTasks(store);

    const dayPills = WEEK_ORDER.map((idx) => {
      const active = idx === selDay;
      const isRest = idx === store.restDay;
      const isToday = idx === todayIdx;
      const pending = store.tasks.filter((t) => Number(t.dayIndex) === idx && !t.done).length;
      const cls = active
        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
        : isRest
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60'
          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700';
      return `
        <button type="button" data-p25-day="${idx}" class="min-h-[48px] flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-sm font-bold transition ${cls}">
          <span>${DAY_SHORT_TR[idx]}${isRest ? ' 🌿' : ''}</span>
          <span class="text-[11px] font-semibold ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}">
            ${isToday ? 'Bugün' : (pending > 0 ? `${pending} açık` : (isRest ? 'Dinlenme' : '0'))}
          </span>
        </button>
      `;
    }).join('');

    const restOptions = WEEK_ORDER.map((idx) =>
      `<option value="${idx}" ${idx === store.restDay ? 'selected' : ''}>${DAY_NAMES_TR[idx]}</option>`
    ).join('');

    const subjOptions = SUBJECTS_7.map((s) =>
      `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`
    ).join('');

    const overdueBanner = overdue.length > 0 ? `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
        <div class="min-w-0 flex-1 space-y-0.5">
          <p class="text-[15px] font-extrabold text-amber-900 dark:text-amber-200">
            🔄 Önceki günlerden ${overdue.length} tamamlanmamış görev bekliyor
          </p>
          <p class="text-sm text-amber-800/90 dark:text-amber-300/90">
            Kırmızı yığın yok! Tek tıkla haftanın kalan (dinlenme günü dışındaki) günlerine dengeli dağıtalım.
          </p>
        </div>
        <button id="p25RebalanceBtn" type="button" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-amber-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-amber-700 transition">
          🔄 Programı Yeniden Dengele
        </button>
      </div>
    ` : '';

    const restBanner = isSelRest ? `
      <div class="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <p class="text-base font-extrabold text-emerald-900 dark:text-emerald-200">🌿 Resmî Dinlenme Günü — ${DAY_NAMES_TR[selDay]}</p>
        <p class="mt-1 text-[15px] text-emerald-800 dark:text-emerald-300">
          Bugün senin planlı mola günün. Suçluluk yok, seri bozulmaz; dinlenmek de çalışmanın bir parçası.
        </p>
      </div>
    ` : '';

    const tasksHtml = dayTasks.length === 0 ? `
      <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-[15px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
        ${isSelRest ? 'Bu dinlenme günü için görev eklenmedi. Keyifli molalar!' : `${DAY_NAMES_TR[selDay]} günü için henüz görev yok. Yukarıdan hemen ekleyebilirsin.`}
      </div>
    ` : dayTasks.map((t) => `
      <div class="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${t.done ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/20' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/80'}">
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${escapeHtml(t.subject)}</span>
            ${t.deferredCount > 0 ? `<span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">Taşındı ×${t.deferredCount}</span>` : ''}
          </div>
          <p class="text-base font-bold break-words ${t.done ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}">${escapeHtml(t.title)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" data-p25-task-done="${escapeHtml(t.id)}" class="min-h-[46px] flex-1 sm:flex-none rounded-xl px-4 py-2 text-[15px] font-bold transition ${t.done ? 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200' : 'bg-emerald-600 text-white hover:bg-emerald-700'}">
            ${t.done ? '↩️ Geri Al' : '✅ Tamamla'}
          </button>
          ${!t.done ? `
            <button type="button" data-p25-task-defer="${escapeHtml(t.id)}" class="min-h-[46px] flex-1 sm:flex-none rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-[15px] font-bold text-indigo-700 hover:bg-indigo-100 transition dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
              ⏭️ Yarına Ertele
            </button>
          ` : ''}
          <button type="button" data-p25-task-del="${escapeHtml(t.id)}" aria-label="Görevi sil" class="min-h-[46px] min-w-[46px] rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[15px] font-bold text-rose-700 hover:bg-rose-100 transition dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            🗑️
          </button>
        </div>
      </div>
    `).join('');

    return `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div class="min-w-0">
            <p class="text-[15px] font-extrabold text-slate-900 dark:text-white">🌿 Resmî Dinlenme Günü</p>
            <p class="text-sm text-slate-600 dark:text-slate-300">Haftada 1 gün suçluluksuz mola bloğu</p>
          </div>
          <label class="flex items-center gap-2">
            <span class="sr-only">Dinlenme günü seç</span>
            <select id="p25RestDaySelect" class="min-h-[46px] rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-emerald-800 dark:bg-slate-900 dark:text-white">
              ${restOptions}
            </select>
          </label>
        </div>

        <div class="grid grid-cols-4 gap-2 sm:grid-cols-7">
          ${dayPills}
        </div>

        ${overdueBanner}
        ${restBanner}

        <form id="p25AddTaskForm" class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/40">
          <p class="text-[15px] font-extrabold text-slate-900 dark:text-white">➕ ${DAY_NAMES_TR[selDay]} Gününe Görev Ekle</p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input id="p25TaskTitleInput" type="text" placeholder="Örn: 20 Paragraf + Fonksiyonlar 2 test" class="min-h-[48px] sm:col-span-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[15px] text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <select id="p25TaskSubjectSelect" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[15px] font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              ${subjOptions}
            </select>
          </div>
          <button type="submit" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">
            + Görev Ekle
          </button>
        </form>

        <div class="space-y-3">
          ${tasksHtml}
        </div>
      </div>
    `;
  }

  function renderCurriculumTab() {
    const progressData = getCurriculumProgress();
    const pacing = getPacingSummary();
    const decaying = getDecayingTopics();
    const curStore = loadCurriculum();
    const filter = uiState.curriculumSubject || 'all';

    const decayHtml = decaying.length === 0 ? `
      <div class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-[15px] text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-200">
        🧠 <strong>Hafıza Çürüme Radarı temiz:</strong> 25+ gündür tekrar edilmemiş tamamlanmış konu yok.
      </div>
    ` : `
      <div class="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 space-y-3 dark:border-amber-900/60 dark:bg-amber-950/25">
        <div>
          <h3 class="text-base font-extrabold text-amber-950 dark:text-amber-200">🧠 Hafıza Çürüme Radarı (${decaying.length} konu)</h3>
          <p class="text-sm text-amber-800 dark:text-amber-300">25–29 gün sarı, 30+ gün kırmızı uyarı verir. Tek tıkla sayacı sıfırla.</p>
        </div>
        <div class="space-y-2">
          ${decaying.map((d) => {
            const isDanger = d.severity === 'danger';
            const cardCls = isDanger
              ? 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40'
              : 'border-amber-300 bg-white dark:border-amber-800 dark:bg-slate-900';
            const badgeCls = isDanger
              ? 'bg-rose-600 text-white'
              : 'bg-amber-500 text-white';
            return `
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${cardCls}">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-full px-2.5 py-0.5 text-xs font-extrabold ${badgeCls}">${d.daysSince} gün</span>
                    <span class="text-xs font-bold text-slate-600 dark:text-slate-300">${escapeHtml(d.subject)}</span>
                  </div>
                  <p class="mt-1 text-[15px] font-bold text-slate-900 dark:text-white break-words">${escapeHtml(d.title)}</p>
                </div>
                <button type="button" data-p25-refresh="${escapeHtml(d.id)}" class="min-h-[46px] rounded-xl bg-indigo-600 px-4 py-2 text-[15px] font-extrabold text-white hover:bg-indigo-700 transition">
                  🔁 Tazeledim
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const subjectBars = progressData.bySubject.map((s) => `
      <div class="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div class="flex items-center justify-between gap-2 text-sm font-bold">
          <span class="text-slate-800 dark:text-white truncate">${escapeHtml(s.subject)}</span>
          <span class="tabular-nums text-indigo-600 dark:text-indigo-300">%${s.percent}</span>
        </div>
        <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all" style="width:${s.percent}%"></div>
        </div>
        <p class="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Konu ${s.konuDone}/${s.totalTopics} · SB ${s.soruDone}/${s.totalTopics} · Tekrar ${s.tekrarDone}/${s.totalTopics}</p>
      </div>
    `).join('');

    const filterButtons = ['all', ...SUBJECTS_7].map((subj) => {
      const active = filter === subj;
      const cls = active
        ? 'bg-indigo-600 text-white border-indigo-600'
        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
      return `<button type="button" data-p25-subj="${escapeHtml(subj)}" class="min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-bold transition ${cls}">${subj === 'all' ? 'Tümü (' + progressData.totalTopics + ')' : escapeHtml(subj)}</button>`;
    }).join('');

    const visibleTopics = filter === 'all'
      ? CURRICULUM_TOPICS
      : CURRICULUM_TOPICS.filter((t) => t.subject === filter);

    const nowMs = Date.now();
    const topicRows = visibleTopics.map((t) => {
      const st = curStore.progress[t.id] || {};
      const konuOn = !!st.konu;
      const sbOn = !!st.soruBankasi;
      const tekOn = !!st.tekrar;
      let decayBadge = '';
      if (konuOn && st.lastPracticedAt) {
        const ds = Math.floor((nowMs - Number(st.lastPracticedAt)) / DAY_MS);
        if (ds >= DECAY_DANGER_DAYS) {
          decayBadge = `<span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">🔴 ${ds} gün önce</span>`;
        } else if (ds >= DECAY_WARN_DAYS) {
          decayBadge = `<span class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">🟡 ${ds} gün önce</span>`;
        }
      }
      const btnStyle = (on) => on
        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';

      return `
        <div class="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0">
              <span class="text-xs font-extrabold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">${escapeHtml(t.subject)}</span>
              <p class="text-[15px] font-bold text-slate-900 dark:text-white break-words">${escapeHtml(t.title)}</p>
            </div>
            ${decayBadge}
          </div>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button type="button" data-p25-tick="${escapeHtml(t.id)}" data-p25-field="konu" class="min-h-[46px] rounded-xl border px-3 py-2 text-sm font-bold transition ${btnStyle(konuOn)}">
              ${konuOn ? '✓ ' : ''}📖 Konu
            </button>
            <button type="button" data-p25-tick="${escapeHtml(t.id)}" data-p25-field="soruBankasi" class="min-h-[46px] rounded-xl border px-3 py-2 text-sm font-bold transition ${btnStyle(sbOn)}">
              ${sbOn ? '✓ ' : ''}📝 Soru Bankası
            </button>
            <button type="button" data-p25-tick="${escapeHtml(t.id)}" data-p25-field="tekrar" class="min-h-[46px] rounded-xl border px-3 py-2 text-sm font-bold transition ${btnStyle(tekOn)}">
              ${tekOn ? '✓ ' : ''}🔁 Tekrar
            </button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-4">
        <!-- Pacing Indicator -->
        <div class="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-emerald-50/70 p-5 dark:border-indigo-900/50 dark:from-indigo-950/30 dark:via-slate-900 dark:to-emerald-950/20">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">⏳ Yetişme Hızı (Hedef: 19 Haziran 2027)</h3>
            <span class="rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">${pacing.daysLeft} gün · ${pacing.weeksLeft} hafta</span>
          </div>
          <p class="mt-2 text-[15px] font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(pacing.message)}</p>
          <div class="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center">
            <div class="rounded-xl bg-white/80 p-2.5 border border-slate-200/70 dark:bg-slate-800/60 dark:border-slate-700">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Genel İlerleme</p>
              <p class="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">%${progressData.overallPercent}</p>
            </div>
            <div class="rounded-xl bg-white/80 p-2.5 border border-slate-200/70 dark:bg-slate-800/60 dark:border-slate-700">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Biten Konu</p>
              <p class="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">${progressData.konuDone}/${progressData.totalTopics}</p>
            </div>
            <div class="rounded-xl bg-white/80 p-2.5 border border-slate-200/70 dark:bg-slate-800/60 dark:border-slate-700">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Haftalık Tempo</p>
              <p class="text-lg font-extrabold text-slate-900 dark:text-white">~${pacing.topicsPerWeek} konu</p>
            </div>
            <div class="rounded-xl bg-white/80 p-2.5 border border-slate-200/70 dark:bg-slate-800/60 dark:border-slate-700">
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Deneme Tamponu</p>
              <p class="text-lg font-extrabold text-amber-700 dark:text-amber-300">Son ${pacing.bufferWeeks} hafta</p>
            </div>
          </div>
          <div class="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div class="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all" style="width:${progressData.overallPercent}%"></div>
          </div>
        </div>

        ${decayHtml}

        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          ${subjectBars}
        </div>

        <div class="flex flex-wrap gap-2">
          ${filterButtons}
        </div>

        <div class="space-y-3">
          ${topicRows}
        </div>
      </div>
    `;
  }

  function renderBooksTab(store) {
    const combined = getCombinedDailyTotals(7);
    const maxBar = Math.max(10, combined.maxTotal);
    const subjOptions = SUBJECTS_7.map((s) =>
      `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`
    ).join('');

    const barsHtml = combined.days.map((d) => {
      const appPct = Math.round((d.appCount / maxBar) * 100);
      const bookPct = Math.round((d.bookCount / maxBar) * 100);
      return `
        <div class="flex flex-col items-center gap-1.5 min-w-0">
          <span class="text-xs font-extrabold tabular-nums text-slate-800 dark:text-slate-100">${d.total}</span>
          <div title="${d.date}: Uygulama ${d.appCount} + Kitap ${d.bookCount} = ${d.total}" class="flex h-36 w-full max-w-[44px] flex-col justify-end overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
            ${d.bookCount > 0 ? `<div class="w-full bg-emerald-500 transition-all" style="height:${bookPct}%"></div>` : ''}
            ${d.appCount > 0 ? `<div class="w-full bg-indigo-500 transition-all" style="height:${appPct}%"></div>` : ''}
          </div>
          <span class="text-xs font-bold text-slate-600 dark:text-slate-300">${d.dayShort}</span>
          <span class="text-[11px] text-slate-400">${d.label}</span>
        </div>
      `;
    }).join('');

    const logsHtml = store.bookLogs.length === 0 ? `
      <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-[15px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
        Henüz basılı kitap kaydı yok. Kağıt soru bankasından çözdüğün soruları yukarıdan ekleyebilirsin.
      </div>
    ` : store.bookLogs.slice(0, 40).map((b) => `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">${escapeHtml(b.subject)}</span>
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${escapeHtml(b.date)}</span>
          </div>
          <p class="mt-1 text-[15px] font-bold text-slate-900 dark:text-white break-words">${escapeHtml(b.bookName)}</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="rounded-xl bg-slate-100 px-3 py-2 text-[15px] font-extrabold tabular-nums text-slate-900 dark:bg-slate-800 dark:text-white">${b.questionCount} soru</span>
          <button type="button" data-p25-book-del="${escapeHtml(b.id)}" aria-label="Kaydı sil" class="min-h-[46px] min-w-[46px] rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[15px] font-bold text-rose-700 hover:bg-rose-100 transition dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            🗑️
          </button>
        </div>
      </div>
    `).join('');

    return `
      <div class="space-y-4">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">📊 Son 7 Gün Birleşik Soru Grafiği</h3>
              <p class="text-sm text-slate-600 dark:text-slate-300">Uygulama içi + basılı kitap = gerçek günlük toplam</p>
            </div>
            <div class="flex flex-wrap gap-2 text-xs font-bold">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"><span class="h-2.5 w-2.5 rounded-sm bg-indigo-500"></span>Uygulama: ${combined.totalApp}</span>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"><span class="h-2.5 w-2.5 rounded-sm bg-emerald-500"></span>Kitap: ${combined.totalBook}</span>
              <span class="rounded-full bg-slate-100 px-2.5 py-1 text-slate-800 dark:bg-slate-800 dark:text-slate-200">Toplam: ${combined.grandTotal}</span>
            </div>
          </div>
          <div class="mt-5 grid grid-cols-7 gap-1.5 sm:gap-3">
            ${barsHtml}
          </div>
        </div>

        <form id="p25AddBookForm" class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/40">
          <p class="text-[15px] font-extrabold text-slate-900 dark:text-white">📚 Basılı Kitap Soru Kaydı Ekle</p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input id="p25BookName" type="text" placeholder="Kitap Adı (örn: 345 TYT Mat)" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[15px] text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <select id="p25BookSubject" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              ${subjOptions}
            </select>
            <input id="p25BookCount" type="number" min="1" max="1000" placeholder="Soru Sayısı" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <input id="p25BookDate" type="date" value="${getTodayStr()}" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </div>
          <button type="submit" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-emerald-600 px-6 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-emerald-700 transition">
            + Kitap Sorusu Ekle
          </button>
        </form>

        <div class="space-y-2.5">
          ${logsHtml}
        </div>
      </div>
    `;
  }

  function renderSimulatorTab(store) {
    const sim = calculateEaSimulation(store.simState);
    const maxDelta = Math.max(1, ...sim.leverage.map((l) => l.delta));

    const inputsConfig = [
      { key: 'obp', label: 'OBP (50–100)', min: 50, max: 100, step: 0.5, value: sim.obp, highlight: false },
      { key: 'tytTr', label: 'TYT Türkçe (/40)', min: -10, max: 40, step: 0.25, value: sim.nets.tytTr, highlight: false },
      { key: 'tytSos', label: 'TYT Sosyal (/20)', min: -5, max: 20, step: 0.25, value: sim.nets.tytSos, highlight: false },
      { key: 'tytMat', label: 'TYT Mat (/40)', min: -10, max: 40, step: 0.25, value: sim.nets.tytMat, highlight: false },
      { key: 'tytFen', label: 'TYT Fen (/20)', min: -5, max: 20, step: 0.25, value: sim.nets.tytFen, highlight: false },
      { key: 'aytEdb', label: 'AYT Edebiyat (/24)', min: -6, max: 24, step: 0.25, value: sim.nets.aytEdb, highlight: true },
      { key: 'aytTar', label: 'AYT Tarih-1 (/10)', min: -2.5, max: 10, step: 0.25, value: sim.nets.aytTar, highlight: true },
      { key: 'aytCog', label: 'AYT Coğrafya-1 (/6)', min: -1.5, max: 6, step: 0.25, value: sim.nets.aytCog, highlight: true },
      { key: 'aytMat', label: 'AYT Mat (/40)', min: -10, max: 40, step: 0.25, value: sim.nets.aytMat, highlight: true }
    ];

    const inputHtml = inputsConfig.map((f) => `
      <label class="block rounded-xl border p-3 ${f.highlight ? 'border-indigo-200 bg-indigo-50/40 dark:border-indigo-900/60 dark:bg-indigo-950/20' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/70'}">
        <span class="block text-xs font-bold ${f.highlight ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300'}">${f.label}</span>
        <input data-p25-sim="${f.key}" type="number" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.value}" class="mt-1 min-h-[44px] w-full bg-transparent text-lg font-extrabold text-slate-900 focus:outline-none dark:text-white" />
      </label>
    `).join('');

    const leverageHtml = sim.leverage.map((l, idx) => {
      const pct = Math.round((l.delta / maxDelta) * 100);
      const isAyt = l.group === 'AYT';
      return `
        <div class="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${idx < 3 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}">${idx + 1}</span>
              <span class="text-[15px] font-bold text-slate-900 dark:text-white truncate">${escapeHtml(l.label)}</span>
              <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">(${l.currentNet}/${l.maxNet})</span>
            </div>
            <span class="text-[15px] font-extrabold tabular-nums ${isAyt ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}">
              +${l.addedNet} net → +${l.delta.toFixed(2)} puan
            </span>
          </div>
          <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div class="h-full rounded-full ${isAyt ? 'bg-indigo-600' : 'bg-sky-500'}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="min-w-0">
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">📊 OBP Dahil EA Net–Katsayı Simülatörü</h3>
            <p class="text-sm text-slate-600 dark:text-slate-300">Standart ÖSYM EA ağırlıkları (~%40 TYT + ~%60 AYT + OBP × 0.6)</p>
          </div>
          <button id="p25FillKarneBtn" type="button" class="min-h-[48px] w-full sm:w-auto rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-[15px] font-extrabold text-emerald-800 hover:bg-emerald-100 transition dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            📥 Son Karneden Doldur
          </button>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          ${inputHtml}
        </div>

        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div class="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-4 text-white">
            <span class="block text-xs font-semibold text-indigo-100">Tahmini Y-EA Puanı</span>
            <p id="p25SimYerl" class="mt-1 text-2xl font-extrabold tabular-nums">${sim.yerlPuan.toFixed(2)}</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <span class="block text-xs font-bold text-slate-500 dark:text-slate-400">Ham EA Puanı</span>
            <p id="p25SimHam" class="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">${sim.hamPuan.toFixed(2)}</p>
          </div>
          <div class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <span class="block text-xs font-bold text-emerald-700 dark:text-emerald-300">OBP Katkısı (×0.6)</span>
            <p id="p25SimObpKatki" class="mt-1 text-2xl font-extrabold tabular-nums text-emerald-900 dark:text-emerald-100">+${sim.obpKatki.toFixed(2)}</p>
          </div>
          <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/25">
            <span class="block text-xs font-bold text-amber-700 dark:text-amber-300">Tahmini EA Sıralama</span>
            <p id="p25SimRank" class="mt-1 text-lg font-extrabold text-amber-900 dark:text-amber-100">${escapeHtml(sim.rankRange)}</p>
          </div>
        </div>

        <div class="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <h4 class="text-base font-extrabold text-slate-900 dark:text-white">🚀 +3 Net Kaldıraç Karşılaştırması (En Yüksekten En Düşüğe)</h4>
          <p class="text-sm text-slate-600 dark:text-slate-300">Herhangi bir dersten +3 net daha yaptığında EA yerleştirme puanın kaç puan sıçrar?</p>
          <div id="p25LeverageList" class="space-y-2">
            ${leverageHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderConditionTab(store) {
    const ins = getConditionInsights();

    const makeGroup = (label, attr, options, selected) => `
      <div class="space-y-2">
        <p class="text-[15px] font-extrabold text-slate-800 dark:text-slate-100">${label}</p>
        <div class="flex flex-wrap gap-2">
          ${options.map((opt) => {
            const active = opt === selected;
            const cls = active
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
            return `<button type="button" ${attr}="${escapeHtml(opt)}" class="min-h-[48px] flex-1 min-w-[90px] rounded-xl border px-3.5 py-2 text-[15px] font-bold transition ${cls}">${escapeHtml(opt)}</button>`;
          }).join('')}
        </div>
      </div>
    `;

    const insightBox = !ins.ready ? `
      <div class="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 text-[15px] text-indigo-900 dark:border-indigo-900/50 dark:bg-indigo-950/25 dark:text-indigo-200">
        💡 <strong>Otomatik içgörü için ${ins.needed} kayıt daha gerekli</strong> (${ins.count}/3 kayıt girildi).
      </div>
    ` : `
      <div class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 dark:border-emerald-900/50 dark:bg-emerald-950/25">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-emerald-900 dark:text-emerald-200">🔍 Otomatik Deneme Koşul İçgörüleri</h4>
          <span class="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-slate-900 dark:text-emerald-300">Ort. ${ins.avgNet.toFixed(2)} net (${ins.count} kayıt)</span>
        </div>
        <ul class="space-y-1.5 text-[15px] font-semibold text-emerald-950 dark:text-emerald-100">
          ${ins.insights.map((line) => `<li>• ${escapeHtml(line)}</li>`).join('')}
        </ul>
      </div>
    `;

    const logsHtml = store.conditionLogs.length === 0 ? `
      <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-[15px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
        Deneme sonrası 15 saniyede uyku, stres ve en çok zorlayan etkeni kaydet; 3 kayıttan sonra örüntüleri otomatik çıkaralım.
      </div>
    ` : store.conditionLogs.slice(0, 30).map((c) => `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[15px] font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(c.examName)}</span>
            <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${Number(c.net).toFixed(2)} net</span>
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${escapeHtml(c.date)}</span>
          </div>
          <div class="flex flex-wrap gap-1.5 text-xs font-bold">
            <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">😴 Uyku: ${escapeHtml(c.sleep)}</span>
            <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">💓 Stres: ${escapeHtml(c.stress)}</span>
            <span class="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">⚠️ ${escapeHtml(c.blocker)}</span>
          </div>
        </div>
        <button type="button" data-p25-cond-del="${escapeHtml(c.id)}" aria-label="Koşul kaydını sil" class="min-h-[46px] min-w-[46px] rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[15px] font-bold text-rose-700 hover:bg-rose-100 transition dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          🗑️
        </button>
      </div>
    `).join('');

    return `
      <div class="space-y-4">
        <form id="p25AddConditionForm" class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">🧾 15 Saniyelik Deneme Koşul Kaydı</h3>
            <p class="text-sm text-slate-600 dark:text-slate-300">Net düşüşünün bilgi mi, uyku mu, stres mi olduğunu verilerle gör.</p>
          </div>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input id="p25CondExamName" type="text" value="${escapeHtml(uiState.condExamName)}" placeholder="Deneme Adı (örn: 3D TYT-4)" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-[15px] text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <input id="p25CondNet" type="number" step="0.25" min="-30" max="120" value="${escapeHtml(uiState.condNet)}" placeholder="Toplam Net (örn: 72.5)" class="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-[15px] font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </div>
          ${makeGroup('😴 Uyku', 'data-p25-sleep', SLEEP_OPTIONS, uiState.condSleep)}
          ${makeGroup('💓 Stres', 'data-p25-stress', STRESS_OPTIONS, uiState.condStress)}
          ${makeGroup('⚠️ En Çok Zorlayan', 'data-p25-blocker', BLOCKER_OPTIONS, uiState.condBlocker)}
          <button type="submit" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-indigo-600 px-6 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">
            💾 Koşul Kaydını Kaydet
          </button>
        </form>

        ${insightBox}

        <div class="space-y-2.5">
          ${logsHtml}
        </div>
      </div>
    `;
  }

  function bindEvents(slot) {
    // Sub-tabs
    slot.querySelectorAll('[data-p25-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.activeTab = btn.getAttribute('data-p25-tab') || 'program';
        render();
      });
    });

    // Program tab
    slot.querySelectorAll('[data-p25-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.selectedDay = Number(btn.getAttribute('data-p25-day'));
        render();
      });
    });

    const restSel = slot.querySelector('#p25RestDaySelect');
    if (restSel) {
      restSel.addEventListener('change', (e) => {
        const day = Number(e.target.value);
        setRestDay(day);
        notify(`Resmî dinlenme günü: ${DAY_NAMES_TR[day]} 🌿`, 'success');
      });
    }

    const rebBtn = slot.querySelector('#p25RebalanceBtn');
    if (rebBtn) {
      rebBtn.addEventListener('click', () => {
        const res = rebalanceWeek();
        if (res.movedCount > 0) {
          notify(`${res.movedCount} görev haftanın kalan günlerine dengeli dağıtıldı 🔄`, 'success');
        }
      });
    }

    const addTaskForm = slot.querySelector('#p25AddTaskForm');
    if (addTaskForm) {
      addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleEl = slot.querySelector('#p25TaskTitleInput');
        const subjEl = slot.querySelector('#p25TaskSubjectSelect');
        const title = titleEl ? titleEl.value.trim() : '';
        if (!title) {
          notify('Lütfen görev başlığını yaz.', 'error');
          return;
        }
        addTask({ dayIndex: uiState.selectedDay, title, subject: subjEl ? subjEl.value : SUBJECTS_7[0] });
        notify('Görev eklendi ✓', 'success');
      });
    }

    slot.querySelectorAll('[data-p25-task-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = toggleTaskDone(btn.getAttribute('data-p25-task-done'));
        if (t && t.done) notify('Görev tamamlandı! ✅', 'success');
      });
    });

    slot.querySelectorAll('[data-p25-task-defer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = deferTaskToTomorrow(btn.getAttribute('data-p25-task-defer'));
        if (res) notify(`Görev ${res.movedToName} gününe ertelendi ⏭️`, 'info');
      });
    });

    slot.querySelectorAll('[data-p25-task-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (deleteTask(btn.getAttribute('data-p25-task-del'))) {
          notify('Görev silindi.', 'info');
        }
      });
    });

    // Curriculum tab
    slot.querySelectorAll('[data-p25-subj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.curriculumSubject = btn.getAttribute('data-p25-subj') || 'all';
        render();
      });
    });

    slot.querySelectorAll('[data-p25-tick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleCurriculumTick(btn.getAttribute('data-p25-tick'), btn.getAttribute('data-p25-field'));
      });
    });

    slot.querySelectorAll('[data-p25-refresh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        refreshDecayingTopic(btn.getAttribute('data-p25-refresh'));
        notify('Hafıza sayacı sıfırlandı! 🔁', 'success');
      });
    });

    // Books tab
    const addBookForm = slot.querySelector('#p25AddBookForm');
    if (addBookForm) {
      addBookForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameEl = slot.querySelector('#p25BookName');
        const subjEl = slot.querySelector('#p25BookSubject');
        const cntEl = slot.querySelector('#p25BookCount');
        const dateEl = slot.querySelector('#p25BookDate');
        const added = addBookLog({
          bookName: nameEl ? nameEl.value : '',
          subject: subjEl ? subjEl.value : SUBJECTS_7[0],
          questionCount: cntEl ? cntEl.value : 0,
          date: dateEl ? dateEl.value : getTodayStr()
        });
        if (!added) {
          notify('Lütfen kitap adı ve geçerli soru sayısı gir.', 'error');
          return;
        }
        notify(`${added.questionCount} basılı kitap sorusu eklendi 📚`, 'success');
      });
    }

    slot.querySelectorAll('[data-p25-book-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (deleteBookLog(btn.getAttribute('data-p25-book-del'))) {
          notify('Kitap kaydı silindi.', 'info');
        }
      });
    });

    // Simulator tab
    const fillBtn = slot.querySelector('#p25FillKarneBtn');
    if (fillBtn) {
      fillBtn.addEventListener('click', fillSimFromLatestKarne);
    }

    slot.querySelectorAll('[data-p25-sim]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const store = loadPlanner();
        const key = inp.getAttribute('data-p25-sim');
        store.simState[key] = Number(inp.value) || 0;
        savePlanner(store);

        // Update derived outputs in-place so focus is preserved while typing
        const sim = calculateEaSimulation(store.simState);
        const yerlEl = slot.querySelector('#p25SimYerl');
        const hamEl = slot.querySelector('#p25SimHam');
        const obpEl = slot.querySelector('#p25SimObpKatki');
        const rankEl = slot.querySelector('#p25SimRank');
        const levEl = slot.querySelector('#p25LeverageList');
        if (yerlEl) yerlEl.textContent = sim.yerlPuan.toFixed(2);
        if (hamEl) hamEl.textContent = sim.hamPuan.toFixed(2);
        if (obpEl) obpEl.textContent = `+${sim.obpKatki.toFixed(2)}`;
        if (rankEl) rankEl.textContent = sim.rankRange;
        if (levEl) {
          const maxDelta = Math.max(1, ...sim.leverage.map((l) => l.delta));
          levEl.innerHTML = sim.leverage.map((l, idx) => {
            const pct = Math.round((l.delta / maxDelta) * 100);
            const isAyt = l.group === 'AYT';
            return `
              <div class="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${idx < 3 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}">${idx + 1}</span>
                    <span class="text-[15px] font-bold text-slate-900 dark:text-white truncate">${escapeHtml(l.label)}</span>
                    <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">(${l.currentNet}/${l.maxNet})</span>
                  </div>
                  <span class="text-[15px] font-extrabold tabular-nums ${isAyt ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}">
                    +${l.addedNet} net → +${l.delta.toFixed(2)} puan
                  </span>
                </div>
                <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div class="h-full rounded-full ${isAyt ? 'bg-indigo-600' : 'bg-sky-500'}" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join('');
        }
      });
    });

    // Condition log tab
    const examInp = slot.querySelector('#p25CondExamName');
    const netInp = slot.querySelector('#p25CondNet');
    if (examInp) examInp.addEventListener('input', () => { uiState.condExamName = examInp.value; });
    if (netInp) netInp.addEventListener('input', () => { uiState.condNet = netInp.value; });

    slot.querySelectorAll('[data-p25-sleep]').forEach((btn) => {
      btn.addEventListener('click', () => { uiState.condSleep = btn.getAttribute('data-p25-sleep'); render(); });
    });
    slot.querySelectorAll('[data-p25-stress]').forEach((btn) => {
      btn.addEventListener('click', () => { uiState.condStress = btn.getAttribute('data-p25-stress'); render(); });
    });
    slot.querySelectorAll('[data-p25-blocker]').forEach((btn) => {
      btn.addEventListener('click', () => { uiState.condBlocker = btn.getAttribute('data-p25-blocker'); render(); });
    });

    const addCondForm = slot.querySelector('#p25AddConditionForm');
    if (addCondForm) {
      addCondForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const examName = examInp ? examInp.value : uiState.condExamName;
        const netRaw = netInp ? netInp.value : uiState.condNet;
        if (netRaw === '' || !Number.isFinite(Number(netRaw))) {
          notify('Lütfen deneme netini gir.', 'error');
          return;
        }
        const saved = addConditionLog({
          examName,
          net: Number(netRaw),
          sleep: uiState.condSleep,
          stress: uiState.condStress,
          blocker: uiState.condBlocker
        });
        if (saved) {
          uiState.condExamName = '';
          uiState.condNet = '';
          notify('15 sn deneme koşul kaydı eklendi 🧾', 'success');
          render();
        }
      });
    }

    slot.querySelectorAll('[data-p25-cond-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (deleteConditionLog(btn.getAttribute('data-p25-cond-del'))) {
          notify('Koşul kaydı silindi.', 'info');
        }
      });
    });
  }

  function render() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v25PlannerSlot');
    if (!slot) return;

    const store = loadPlanner();
    const tabsHtml = SUB_TABS.map((t) => {
      const active = uiState.activeTab === t.id;
      const cls = active
        ? 'bg-indigo-600 text-white shadow-sm border-indigo-600'
        : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';
      return `<button type="button" data-p25-tab="${t.id}" class="min-h-[46px] flex-1 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-bold transition ${cls}">${t.label}</button>`;
    }).join('');

    let bodyHtml = '';
    if (uiState.activeTab === 'program') bodyHtml = renderProgramTab(store);
    else if (uiState.activeTab === 'curriculum') bodyHtml = renderCurriculumTab();
    else if (uiState.activeTab === 'books') bodyHtml = renderBooksTab(store);
    else if (uiState.activeTab === 'simulator') bodyHtml = renderSimulatorTab(store);
    else if (uiState.activeTab === 'condition') bodyHtml = renderConditionTab(store);
    else bodyHtml = renderProgramTab(store);

    slot.classList.remove('hidden');
    slot.innerHTML = `
      <div class="min-w-0 max-w-full rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">📅 Planlayıcı &amp; 2027 EA Strateji Merkezi</h2>
              <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">v25 · 0-Token Yerel</span>
            </div>
            <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300 break-words">Haftalık program, 2027 müfredat çizelgesi, hafıza çürüme radarı, kitap takibi, OBP simülatörü ve koşul kaydı.</p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-2 dark:bg-slate-800/50">
          ${tabsHtml}
        </div>

        <div class="min-w-0">
          ${bodyHtml}
        </div>
      </div>
    `;

    bindEvents(slot);
  }

  // =========================================================================
  // 8. PUBLIC API & INIT
  // =========================================================================

  const api = {
    PLANNER_KEY,
    CURRICULUM_KEY,
    getTodayTasks,
    getCurriculumProgress,
    getDecayingTopics,
    getPacingSummary,
    getCombinedDailyTotals,
    calculateEaSimulation,
    getConditionInsights,
    rebalanceWeek,
    isRestDayToday,
    render
  };

  const g = getGlobalScope();
  if (g) g.YksPlanner = api;

  function init() {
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
