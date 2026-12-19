(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_karne_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const MISTAKES_KEY = 'yks_ea_mistakes_v1';
  const PDF_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const VERBAL_EA_SUBJECTS = [
    'AYT Edebiyat',
    'AYT Tarih-1',
    'AYT Coğrafya-1',
    'TYT Dil Bilgisi',
    'TYT Sosyal'
  ];

  const STATUS_ORDER = ['red', 'yellow', 'green'];
  const STATUS_META = {
    red: {
      emoji: '🔴',
      label: 'Eksik',
      badgeCls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300',
      cardCls: 'border-rose-200/80 dark:border-rose-900/50',
      nextLabel: '🟡 Gelişiyor Yap'
    },
    yellow: {
      emoji: '🟡',
      label: 'Gelişiyor',
      badgeCls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300',
      cardCls: 'border-amber-200/80 dark:border-amber-900/50',
      nextLabel: '🟢 Kapandı Yap'
    },
    green: {
      emoji: '🟢',
      label: 'Kapandı',
      badgeCls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300',
      cardCls: 'border-emerald-200/80 dark:border-emerald-900/50',
      nextLabel: '🔴 Yeniden Aç'
    }
  };

  const TYPO_REPLACEMENTS = [
    [/\bMatemaitk\b/gi, 'Matematik'],
    [/\bmatemaitk\b/gi, 'matematik'],
    [/\bMeitn\b/gi, 'Metin'],
    [/\bmeitn\b/gi, 'metin'],
    [/\bBiitşik\b/gi, 'Bitişik'],
    [/\bbiitşik\b/gi, 'bitişik'],
    [/\bBiitsik\b/gi, 'Bitişik'],
    [/\bEdebiayt\b/gi, 'Edebiyat'],
    [/\bCoğarafya\b/gi, 'Coğrafya'],
    [/\bCoğarfya\b/gi, 'Coğrafya'],
    [/\bFelesefe\b/gi, 'Felsefe'],
    [/\bBiyloji\b/gi, 'Biyoloji'],
    [/\bKiyma\b/gi, 'Kimya'],
    [/\bParagarf\b/gi, 'Paragraf'],
    [/\bNoktlaama\b/gi, 'Noktalama'],
    [/\bYazım Kurallrı\b/gi, 'Yazım Kuralları'],
    [/\bGeomeri\b/gi, 'Geometri'],
    [/\bİnkılap\s+Tarih[iı]\b/gi, 'İnkılap Tarihi'],
    [/\bCümelde\b/gi, 'Cümlede']
  ];

  const DIL_BILGISI_KEYWORDS = [
    'YAZIM', 'NOKTALAMA', 'SES ', 'SES BILGISI', 'SES OLAY', 'SOZCUKTE YAPI',
    'SOZCUK TUR', 'ISIM', 'ADLA', 'SIFAT', 'ZAMIR', 'ZARF', 'EDAT', 'BAGLAC',
    'UNLEM', 'FIIL', 'EYLEM', 'FIILIMSI', 'EYLEMSI', 'CATI', 'CUMLENIN OGE',
    'CUMLE TUR', 'ANLATIM BOZUKLUG', 'BITISIK', 'AYRI YAZ', 'EK FIIL', 'EKLER',
    'KOK', 'TAMLAMA', 'DIL BILGISI', 'BUYUK HARF', 'KESME ISARETI', 'VIRGUL',
    'NOKTALI VIRGUL', 'IKI NOKTA', 'UNLU ', 'UNSUZ '
  ];

  const SUBJECT_DEFS = [
    { key: 'AYT Edebiyat', examLevel: 'AYT', maxQ: 24, patterns: [/\bTURK\s+DILI\s+VE\s+EDEBIYATI\b/, /\bT\.?\s*D\.?\s*(?:VE\s*)?EDEBIYAT\w*\b/, /\bAYT\s+EDEBIYAT\b/, /\bEDEBIYAT\b/] },
    { key: 'AYT Tarih-1', examLevel: 'AYT', maxQ: 10, patterns: [/\bTARIH\s*-?\s*1\b/, /\bAYT\s+TARIH\b/] },
    { key: 'AYT Coğrafya-1', examLevel: 'AYT', maxQ: 6, patterns: [/\bCOGRAFYA\s*-?\s*1\b/, /\bAYT\s+COGRAFYA\b/] },
    { key: 'AYT Matematik', examLevel: 'AYT', maxQ: 40, patterns: [/\bAYT\s+MATEMATIK\b/] },
    { key: 'Türkçe', examLevel: 'TYT', maxQ: 40, patterns: [/\bTYT\s+TURKCE\b/, /\bMSU\s+TURKCE\b/, /\bTURKCE\b/] },
    { key: 'Matematik', examLevel: 'TYT', maxQ: 40, patterns: [/\bTEMEL\s+MATEMATIK\b/, /\bTYT\s+MATEMATIK\b/, /\bMSU\s+MATEMATIK\b/, /\bMATEMATIK\b/] },
    { key: 'Geometri', examLevel: 'TYT', maxQ: 10, patterns: [/\bGEOMETRI\b/] },
    { key: 'Tarih', examLevel: 'TYT', maxQ: 5, patterns: [/\bTYT\s+TARIH\b/, /\bTARIH\b/] },
    { key: 'Coğrafya', examLevel: 'TYT', maxQ: 5, patterns: [/\bTYT\s+COGRAFYA\b/, /\bCOGRAFYA\b/] },
    { key: 'Felsefe', examLevel: 'TYT', maxQ: 5, patterns: [/\bFELSEFE\b/] },
    { key: 'Din Kültürü', examLevel: 'TYT', maxQ: 5, patterns: [/\bDIN\s+KULTURU\b/, /\bDKAB\b/, /\bDIN\b/] },
    { key: 'Fizik', examLevel: 'TYT', maxQ: 7, patterns: [/\bFIZIK\b/] },
    { key: 'Kimya', examLevel: 'TYT', maxQ: 7, patterns: [/\bKIMYA\b/] },
    { key: 'Biyoloji', examLevel: 'TYT', maxQ: 6, patterns: [/\bBIYOLOJI\b/] }
  ];

  const uiState = {
    statusFilter: 'all',
    manualOpen: false,
    examsOpen: false,
    pdfStatus: '',
    pdfTone: 'info',
    pdfPreviewCount: 0,
    busyTopicKey: ''
  };

  // =========================================================================
  // 1. HELPERS & STORAGE
  // =========================================================================

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeTrUpper(str) {
    return String(str || '')
      .normalize('NFC')
      .replace(/\u0307/g, '')
      .replace(/[İIıi]/g, 'I')
      .replace(/[Şş]/g, 'S')
      .replace(/[Ğğ]/g, 'G')
      .replace(/[Üü]/g, 'U')
      .replace(/[Öö]/g, 'O')
      .replace(/[Çç]/g, 'C')
      .toUpperCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeCompareKey(str) {
    return normalizeTrUpper(str).replace(/[^A-Z0-9]+/g, ' ').trim();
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

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function notify(message, type) {
    if (typeof window.showToast === 'function') {
      try {
        window.showToast(message, type || 'info');
      } catch (e) {}
    }
  }

  function createEmptyStore() {
    return { version: 1, exams: [], topicStates: {} };
  }

  function loadStore() {
    const parsed = safeParseJSON(readStorage(STORAGE_KEY), null);
    if (!parsed) return createEmptyStore();
    return {
      version: 1,
      exams: Array.isArray(parsed.exams) ? parsed.exams : [],
      topicStates: parsed.topicStates && typeof parsed.topicStates === 'object' ? { ...parsed.topicStates } : {}
    };
  }

  function saveStore(store) {
    return writeStorage(STORAGE_KEY, JSON.stringify({
      version: 1,
      exams: Array.isArray(store.exams) ? store.exams : [],
      topicStates: store.topicStates && typeof store.topicStates === 'object' ? store.topicStates : {}
    }));
  }

  function getGlobalQuestions() {
    try {
      if (typeof questions !== 'undefined' && Array.isArray(questions)) return questions;
    } catch (e) {}
    const parsed = safeParseJSON(readStorage(QUESTIONS_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function saveGlobalQuestions(list) {
    writeStorage(QUESTIONS_KEY, JSON.stringify(list));
    try {
      if (typeof renderHome === 'function') renderHome();
    } catch (e) {}
    try {
      if (typeof renderSettings === 'function') renderSettings();
    } catch (e) {}
  }

  function getGlobalMistakes() {
    try {
      if (typeof mistakes !== 'undefined' && mistakes && typeof mistakes === 'object') return mistakes;
    } catch (e) {}
    const parsed = safeParseJSON(readStorage(MISTAKES_KEY), {});
    return parsed && typeof parsed === 'object' ? parsed : {};
  }

  function cleanTopicText(raw) {
    let text = String(raw || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    TYPO_REPLACEMENTS.forEach(([rx, rep]) => {
      text = text.replace(rx, rep);
    });
    // Strip trailing truncation ellipses and dangling punctuation
    text = text
      .replace(/(\.{2,}|…+)\s*$/g, '')
      .replace(/[\s\-–—:,;/|]+$/g, '')
      .replace(/^[\s\-–—:,;/|]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    // Fix lone leading/trailing broken parens caused by truncation
    if ((text.match(/\(/g) || []).length > (text.match(/\)/g) || []).length) {
      text = text.replace(/\([^)]*$/, '').trim();
    }
    return text;
  }

  function cleanSubjectName(raw, examType) {
    const cleaned = cleanTopicText(raw);
    const norm = normalizeTrUpper(cleaned);
    if (!norm) return examType === 'AYT EA' ? 'AYT Edebiyat' : 'Türkçe';
    if (/TURK\s+DILI|EDEBIYAT/.test(norm)) return 'AYT Edebiyat';
    if (/TARIH\s*-?\s*1/.test(norm) || (examType === 'AYT EA' && /^TARIH\b/.test(norm))) return 'AYT Tarih-1';
    if (/COGRAFYA\s*-?\s*1/.test(norm) || (examType === 'AYT EA' && /^COGRAFYA\b/.test(norm))) return 'AYT Coğrafya-1';
    if (/AYT\s+MAT/.test(norm) || (examType === 'AYT EA' && /\bMATEMATIK\b|\bMAT\b/.test(norm))) return 'AYT Matematik';
    if (/TURKCE/.test(norm)) return 'Türkçe';
    if (/GEOMETRI/.test(norm)) return 'Geometri';
    if (/MATEMATIK|\bMAT\b/.test(norm)) return 'Matematik';
    if (/TARIH/.test(norm)) return 'Tarih';
    if (/COGRAFYA/.test(norm)) return 'Coğrafya';
    if (/FELSEFE/.test(norm)) return 'Felsefe';
    if (/DIN|DKAB/.test(norm)) return 'Din Kültürü';
    if (/FIZIK/.test(norm)) return 'Fizik';
    if (/KIMYA/.test(norm)) return 'Kimya';
    if (/BIYOLOJI/.test(norm)) return 'Biyoloji';
    return cleaned;
  }

  function mapToPoolSubject(subject, topic, examType) {
    const subj = cleanSubjectName(subject, examType);
    const subjNorm = normalizeTrUpper(subj);
    const topicNorm = normalizeTrUpper(topic);

    if (subj === 'AYT Edebiyat' || /EDEBIYAT/.test(subjNorm)) {
      return { subject: 'AYT Edebiyat', mappedDers: 'AYT Edebiyat', examLevel: 'AYT' };
    }
    if (subj === 'AYT Tarih-1' || /TARIH\s*-?\s*1/.test(subjNorm) || (examType === 'AYT EA' && /TARIH/.test(subjNorm))) {
      return { subject: 'AYT Tarih-1', mappedDers: 'AYT Tarih-1', examLevel: 'AYT' };
    }
    if (subj === 'AYT Coğrafya-1' || /COGRAFYA\s*-?\s*1/.test(subjNorm) || (examType === 'AYT EA' && /COGRAFYA/.test(subjNorm))) {
      return { subject: 'AYT Coğrafya-1', mappedDers: 'AYT Coğrafya-1', examLevel: 'AYT' };
    }
    if (subj === 'AYT Matematik' || (examType === 'AYT EA' && /MATEMATIK/.test(subjNorm))) {
      return { subject: 'AYT Matematik', mappedDers: null, examLevel: 'AYT' };
    }
    if (subj === 'Türkçe' || /TURKCE/.test(subjNorm)) {
      const isGrammar = DIL_BILGISI_KEYWORDS.some((kw) => topicNorm.includes(kw));
      return {
        subject: 'Türkçe',
        mappedDers: isGrammar ? 'TYT Dil Bilgisi' : null,
        examLevel: 'TYT'
      };
    }
    if (subj === 'Tarih' || subj === 'Coğrafya' || subj === 'Felsefe' || subj === 'Din Kültürü') {
      return { subject: subj, mappedDers: 'TYT Sosyal', examLevel: 'TYT' };
    }
    return {
      subject: subj,
      mappedDers: null,
      examLevel: examType === 'AYT EA' ? 'AYT' : 'TYT'
    };
  }

  function makeTopicKey(examLevel, subject, topic) {
    return `${examLevel || 'TYT'}::${normalizeCompareKey(subject)}::${normalizeCompareKey(topic)}`;
  }

  function toNumber(raw) {
    const clean = String(raw == null ? '' : raw).replace(',', '.').trim();
    const n = Number(clean);
    return Number.isFinite(n) ? n : NaN;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function isPdfLikeSubjectHeader(line) {
    const norm = normalizeTrUpper(cleanTopicText(line));
    if (!norm || norm.length > 52) return null;
    if (/^(NO|KONU|DC|OC|SO|TOPLAM|GENEL|ORTALAMA|SINAV|OGRENCI|TARIH\s*:|SAYFA)/.test(norm)) return null;
    // Do not confuse a numbered question row ("1 Yazım Kuralları A B -") with a header
    if (/^\d{1,2}\s+/.test(norm)) return null;
    if (/\s[A-E]\s+[A-E]\s*[+\-]?\s*$/.test(norm)) return null;
    // Avoid summary table rows that contain 3+ numeric stats
    const nums = norm.match(/\d+(?:[.,]\d+)?/g) || [];
    if (nums.length >= 3) return null;

    for (const def of SUBJECT_DEFS) {
      if (def.patterns.some((rx) => rx.test(norm))) {
        return def.key;
      }
    }
    return null;
  }

  // =========================================================================
  // 2. 0-TOKEN PDF KARNE PARSER (parseKarneLines + pdf.js 3-column extractor)
  // =========================================================================

  function detectExamType(lines, fileName) {
    const top = (lines || []).slice(0, 25).map((l) => normalizeTrUpper(l)).join('\n');
    const fn = normalizeTrUpper(fileName || '');
    const combined = `${top}\n${fn}`;
    if (/\bMSU\b/.test(top) || /\bMSU\b/.test(fn)) return 'MSÜ';
    const hasAyt = /\bAYT\b/.test(combined) || /TURK\s+DILI\s+VE\s+EDEBIYATI|TARIH\s*-?\s*1|COGRAFYA\s*-?\s*1|AYT\s+MAT/.test(combined);
    const hasTyt = /\bTYT\b/.test(combined) || /TEMEL\s+MATEMATIK|FEN\s+BILIMLERI/.test(combined);
    if (hasAyt && !/\bTYT\b/.test(top.slice(0, 180))) return 'AYT EA';
    if (hasTyt) return 'TYT';
    if (hasAyt) return 'AYT EA';
    return 'TYT';
  }

  function detectExamDate(lines, fallbackDate) {
    const joined = (lines || []).slice(0, 40).join('\n');
    const tr = joined.match(/\b(0?[1-9]|[12]\d|3[01])[./-](0?[1-9]|1[0-2])[./-](20\d{2})\b/);
    if (tr) return `${tr[3]}-${String(tr[2]).padStart(2, '0')}-${String(tr[1]).padStart(2, '0')}`;
    const iso = joined.match(/\b(20\d{2})[-./](0?[1-9]|1[0-2])[-./](0?[1-9]|[12]\d|3[01])\b/);
    if (iso) return `${iso[1]}-${String(iso[2]).padStart(2, '0')}-${String(iso[3]).padStart(2, '0')}`;
    return fallbackDate || getTodayStr();
  }

  function detectExamName(lines, fileName, examType) {
    const top = (lines || []).slice(0, 18);
    const labeled = top.find((l) => /(?:SINAV\s*ADI|DENEME\s*ADI|SINAV|YAYIN)\s*[:\-]\s*(.+)/i.test(normalizeTrUpper(l)));
    if (labeled) {
      const m = labeled.match(/[:\-]\s*(.+)$/);
      if (m && m[1].trim().length >= 3) return cleanTopicText(m[1]).slice(0, 70);
    }
    const headline = top.find((l) => {
      const u = normalizeTrUpper(l);
      return /\b(TYT|AYT|MSU|DENEME|TG|TURKIYE GENELI|KEP|EDESIS|3D|OZDEBIR|BILGI SARMAL|LIMIT|TÖDER|TODER)\b/.test(u) &&
        l.trim().length >= 4 &&
        l.trim().length <= 70 &&
        !/KONU\s+ANALIZ|DERS\s+ADI|PUAN|SIRALAMA/.test(u);
    });
    if (headline) return cleanTopicText(headline).slice(0, 70);
    if (fileName) {
      return String(fileName).replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 70) || `${examType} Denemesi`;
    }
    return `${examType} Denemesi`;
  }

  function parsePage1Summary(lines, examType) {
    const subjects = [];
    const seen = new Set();
    let totalRow = null;

    (lines || []).forEach((rawLine) => {
      const line = cleanTopicText(String(rawLine || '').replace(/\|/g, ' '));
      const norm = normalizeTrUpper(line);
      if (!norm) return;

      const nums = (line.replace(/(\d),(\d)/g, '$1.$2').match(/-?\d+(?:\.\d+)?/g) || [])
        .map((r) => ({ raw: r, val: Number(r), isInt: /^-?\d+$/.test(r) }))
        .filter((t) => Number.isFinite(t.val));
      if (nums.length < 3) return;

      // Check total row
      if (/\b(TOPLAM|GENEL\s+TOPLAM)\b/.test(norm)) {
        const picked = pickDYBNet(nums, examType === 'AYT EA' ? 80 : 120);
        if (picked) totalRow = picked;
        return;
      }

      // Skip rankings/headers
      if (/\b(SIRALAMA|SIRA|ORTALAMA|PUAN|BASARI|YUZDELIK)\b/.test(norm) && !/\b(TURKCE|MATEMATIK|SOSYAL|FEN|EDEBIYAT|TARIH|COGRAFYA|FELSEFE|DIN|FIZIK|KIMYA|BIYOLOJI)\b/.test(norm)) {
        return;
      }

      // Match subject name at line start or clearly inside line
      const matchedDef = matchSummarySubject(norm, examType);
      if (!matchedDef) return;
      if (seen.has(matchedDef.key)) return;

      const picked = pickDYBNet(nums, matchedDef.maxQ);
      if (!picked) return;
      seen.add(matchedDef.key);
      subjects.push({
        name: matchedDef.key,
        correct: picked.correct,
        wrong: picked.wrong,
        empty: picked.empty,
        net: picked.net
      });
    });

    return { subjects, totalRow };
  }

  function matchSummarySubject(normLine, examType) {
    if (/TOPLAM|ORTALAMA|GENEL/.test(normLine)) return null;
    if (/TURK\s+DILI|EDEBIYAT/.test(normLine)) return { key: 'AYT Edebiyat', maxQ: 24 };
    if (/TARIH\s*-?\s*1/.test(normLine)) return { key: 'AYT Tarih-1', maxQ: 10 };
    if (/COGRAFYA\s*-?\s*1/.test(normLine)) return { key: 'AYT Coğrafya-1', maxQ: 6 };
    if (/SOSYAL\s+BILIMLER|\bSOSYAL\b/.test(normLine) && !/SOSYAL\s*-?\s*2|EDEBIYAT/.test(normLine)) return { key: 'Sosyal Bilimler', maxQ: 20 };
    if (/FEN\s+BILIMLERI|\bFEN\b/.test(normLine)) return { key: 'Fen Bilimleri', maxQ: 20 };
    if (/TURKCE/.test(normLine)) return { key: 'Türkçe', maxQ: 40 };
    if (/TEMEL\s+MATEMATIK/.test(normLine)) return { key: 'Matematik', maxQ: 40 };
    if (/AYT\s+MATEMATIK/.test(normLine)) return { key: 'AYT Matematik', maxQ: 40 };
    if (/MATEMATIK/.test(normLine)) return { key: examType === 'AYT EA' ? 'AYT Matematik' : 'Matematik', maxQ: 40 };
    if (/GEOMETRI/.test(normLine)) return { key: 'Geometri', maxQ: 15 };
    if (/TARIH/.test(normLine)) return { key: examType === 'AYT EA' ? 'AYT Tarih-1' : 'Tarih', maxQ: examType === 'AYT EA' ? 10 : 10 };
    if (/COGRAFYA/.test(normLine)) return { key: examType === 'AYT EA' ? 'AYT Coğrafya-1' : 'Coğrafya', maxQ: 6 };
    if (/FELSEFE/.test(normLine)) return { key: 'Felsefe', maxQ: 10 };
    if (/DIN\s+KULTURU|DKAB/.test(normLine)) return { key: 'Din Kültürü', maxQ: 10 };
    if (/FIZIK/.test(normLine)) return { key: 'Fizik', maxQ: 14 };
    if (/KIMYA/.test(normLine)) return { key: 'Kimya', maxQ: 13 };
    if (/BIYOLOJI/.test(normLine)) return { key: 'Biyoloji', maxQ: 13 };
    return null;
  }

  function pickDYBNet(tokens, maxQ) {
    const valid = (d, y, n) => {
      if (!d.isInt || !y.isInt) return false;
      if (d.val < 0 || y.val < 0 || d.val + y.val > maxQ) return false;
      return Math.abs((d.val - y.val / 4) - n.val) <= 0.1;
    };

    // Pass 1: Soru(maxQ), D, Y, B, Net
    for (let i = 0; i <= tokens.length - 5; i++) {
      if (tokens[i].isInt && tokens[i].val === maxQ && tokens[i + 3].isInt &&
        tokens[i + 1].val + tokens[i + 2].val + tokens[i + 3].val === maxQ &&
        valid(tokens[i + 1], tokens[i + 2], tokens[i + 4])) {
        return {
          correct: tokens[i + 1].val,
          wrong: tokens[i + 2].val,
          empty: tokens[i + 3].val,
          net: round2(tokens[i + 4].val)
        };
      }
    }

    // Pass 2: D, Y, B, Net (D+Y+B === maxQ)
    for (let i = 0; i <= tokens.length - 4; i++) {
      if (tokens[i + 2].isInt && tokens[i].val + tokens[i + 1].val + tokens[i + 2].val === maxQ &&
        valid(tokens[i], tokens[i + 1], tokens[i + 3])) {
        return {
          correct: tokens[i].val,
          wrong: tokens[i + 1].val,
          empty: tokens[i + 2].val,
          net: round2(tokens[i + 3].val)
        };
      }
    }

    // Pass 3: D, Y, B, Net (D+Y+B <= maxQ)
    for (let i = 0; i <= tokens.length - 4; i++) {
      if (tokens[i + 2].isInt && tokens[i + 2].val >= 0 &&
        tokens[i].val + tokens[i + 1].val + tokens[i + 2].val <= maxQ &&
        valid(tokens[i], tokens[i + 1], tokens[i + 3])) {
        return {
          correct: tokens[i].val,
          wrong: tokens[i + 1].val,
          empty: tokens[i + 2].val,
          net: round2(tokens[i + 3].val)
        };
      }
    }

    // Pass 4: D, Y, Net
    for (let i = 0; i <= tokens.length - 3; i++) {
      if (valid(tokens[i], tokens[i + 1], tokens[i + 2])) {
        const empty = Math.max(0, maxQ - tokens[i].val - tokens[i + 1].val);
        return {
          correct: tokens[i].val,
          wrong: tokens[i + 1].val,
          empty,
          net: round2(tokens[i + 2].val)
        };
      }
    }

    return null;
  }

  function resolveOutcome(dc, oc, so) {
    const cleanSo = String(so || '').trim();
    const cleanDc = String(dc || '').trim().toUpperCase();
    const cleanOc = String(oc || '').trim().toUpperCase();

    if (cleanSo === '+' || cleanSo === '✓' || cleanSo === '√' || /^D$/i.test(cleanSo)) return 'correct';
    if (cleanSo === '-' || cleanSo === '−' || cleanSo === '–' || cleanSo === '×' || /^Y$/i.test(cleanSo)) return 'wrong';
    if (cleanSo === '' || cleanSo === '_' || cleanSo === '*' || /^B$/i.test(cleanSo) || /^BO[ŞS]$/i.test(cleanSo)) {
      if (/^[A-E]$/.test(cleanDc) && /^[A-E]$/.test(cleanOc)) {
        return cleanOc === cleanDc ? 'correct' : 'wrong';
      }
      return 'empty';
    }
    if (/^[A-E]$/.test(cleanDc) && /^[A-E]$/.test(cleanOc)) {
      return cleanOc === cleanDc ? 'correct' : 'wrong';
    }
    return 'empty';
  }

  function parseSingleTopicRow(rawSegment) {
    const seg = String(rawSegment || '').trim();
    if (!seg) return null;
    if (/\bKONU\s+ANALIZ|\bDC\b.*\bOC\b.*\bSO\b/i.test(normalizeTrUpper(seg))) return null;

    // Form A: Pipe-delimited "No | Konu | DC | ÖC | SO"
    if (seg.includes('|')) {
      const parts = seg.split('|').map((p) => p.trim());
      if (parts.length >= 4 && /^\d{1,3}$/.test(parts[0])) {
        const no = Number(parts[0]);
        const rawTopic = parts[1];
        const dc = (parts[2] || '').toUpperCase();
        const oc = (parts[3] || '').toUpperCase();
        const so = parts[4] != null ? parts[4] : '';
        if (!/^[A-E]$/.test(dc) && !/^[+\-−–]$/.test(so)) return null;
        const topic = cleanTopicText(rawTopic);
        if (!topic || topic.length < 2) return null;
        return {
          no,
          rawTopic,
          topic,
          dc: /^[A-E]$/.test(dc) ? dc : '',
          oc: /^[A-E]$/.test(oc) ? oc : '',
          so: so === '−' || so === '–' ? '-' : so.trim(),
          outcome: resolveOutcome(dc, oc, so)
        };
      }
    }

    // Form B: Space-separated "1 Yazım Kuralları A B -" or "2 Metin Yorumu C +" or "3 Bitişik Yazılanlar D"
    const mFull = seg.match(/^(\d{1,3})\s+(.+?)\s+([A-E])\s+([A-E]|[-_*])\s+([+\-−–✓×]|[Bb]o[şs])$/);
    if (mFull) {
      const dc = mFull[3].toUpperCase();
      const ocRaw = mFull[4].toUpperCase();
      const oc = /^[A-E]$/.test(ocRaw) ? ocRaw : '';
      const so = mFull[5] === '−' || mFull[5] === '–' ? '-' : (mFull[5].length === 1 ? mFull[5] : '');
      const topic = cleanTopicText(mFull[2]);
      if (topic.length >= 2) {
        return { no: Number(mFull[1]), rawTopic: mFull[2].trim(), topic, dc, oc, so, outcome: resolveOutcome(dc, oc, so) };
      }
    }

    // Form C: "1 Konu Adı A B" (no explicit SO)
    const mDcOc = seg.match(/^(\d{1,3})\s+(.+?)\s+([A-E])\s+([A-E])$/);
    if (mDcOc) {
      const dc = mDcOc[3].toUpperCase();
      const oc = mDcOc[4].toUpperCase();
      const outcome = dc === oc ? 'correct' : 'wrong';
      const topic = cleanTopicText(mDcOc[2]);
      if (topic.length >= 2) {
        return { no: Number(mDcOc[1]), rawTopic: mDcOc[2].trim(), topic, dc, oc, so: outcome === 'correct' ? '+' : '-', outcome };
      }
    }

    // Form D: "2 Konu Adı C +" or "2 Konu Adı C -" (blank ÖC or skipped token)
    const mDcSo = seg.match(/^(\d{1,3})\s+(.+?)\s+([A-E])\s+([+\-−–])$/);
    if (mDcSo) {
      const dc = mDcSo[3].toUpperCase();
      const so = mDcSo[4] === '−' || mDcSo[4] === '–' ? '-' : mDcSo[4];
      const topic = cleanTopicText(mDcSo[2]);
      if (topic.length >= 2) {
        return { no: Number(mDcSo[1]), rawTopic: mDcSo[2].trim(), topic, dc, oc: '', so, outcome: resolveOutcome(dc, '', so) };
      }
    }

    // Form E: "3 Konu Adı D" (empty ÖC and empty SO -> blank)
    const mDcOnly = seg.match(/^(\d{1,3})\s+(.+?)\s+([A-E])$/);
    if (mDcOnly) {
      const dc = mDcOnly[3].toUpperCase();
      const topic = cleanTopicText(mDcOnly[2]);
      if (topic.length >= 2) {
        return { no: Number(mDcOnly[1]), rawTopic: mDcOnly[2].trim(), topic, dc, oc: '', so: '', outcome: 'empty' };
      }
    }

    return null;
  }

  function splitMultiColumnLine(line) {
    const raw = String(line || '');
    if (raw.includes('||')) return raw.split('||').map((s) => s.trim()).filter(Boolean);
    if (raw.includes('\t\t')) return raw.split(/\t{2,}/).map((s) => s.trim()).filter(Boolean);
    if (/\s{4,}/.test(raw)) return raw.split(/\s{4,}/).map((s) => s.trim()).filter(Boolean);
    return [raw.trim()];
  }

  function parseTopicAnalysisLines(lines, examType) {
    const topics = [];
    const defaultSubject = examType === 'AYT EA' ? 'AYT Edebiyat' : 'Türkçe';
    const subjectByCol = new Map();
    let inTopicSection = false;
    const hasExplicitMarker = (lines || []).some((l) => /KONU\s+ANALIZ|\bDC\b.*\bOC\b.*\bSO\b/.test(normalizeTrUpper(l)));

    (lines || []).forEach((rawLine) => {
      const segments = splitMultiColumnLine(rawLine);
      segments.forEach((seg, colIdx) => {
        if (!seg) return;
        const norm = normalizeTrUpper(seg);
        if (/KONU\s+ANALIZ/.test(norm)) {
          inTopicSection = true;
          return;
        }
        if (/\bNO\b.*\bKONU\b.*\bDC\b/.test(norm) || /\bDC\b.*\bOC\b.*\bSO\b/.test(norm)) {
          inTopicSection = true;
          return;
        }

        const headerSubj = isPdfLikeSubjectHeader(seg);
        if (headerSubj) {
          subjectByCol.set(colIdx, cleanSubjectName(headerSubj, examType));
          return;
        }

        if (hasExplicitMarker && !inTopicSection) return;

        const row = parseSingleTopicRow(seg);
        if (!row) return;

        const activeSubject = subjectByCol.get(colIdx) || subjectByCol.get(0) || defaultSubject;
        const mapped = mapToPoolSubject(activeSubject, row.topic, examType);
        topics.push({
          no: row.no,
          subject: mapped.subject,
          mappedDers: mapped.mappedDers,
          examLevel: mapped.examLevel,
          topic: row.topic,
          rawTopic: row.rawTopic,
          dc: row.dc,
          oc: row.oc,
          so: row.so,
          outcome: row.outcome
        });
      });
    });

    return topics;
  }

  function deriveSubjectsFromTopics(topics) {
    const map = new Map();
    (topics || []).forEach((t) => {
      const key = t.subject || 'Genel';
      if (!map.has(key)) {
        map.set(key, { name: key, correct: 0, wrong: 0, empty: 0, net: 0 });
      }
      const row = map.get(key);
      if (t.outcome === 'correct') row.correct += 1;
      else if (t.outcome === 'wrong') row.wrong += 1;
      else row.empty += 1;
    });
    return Array.from(map.values()).map((r) => ({
      ...r,
      net: round2(r.correct - r.wrong / 4)
    }));
  }

  /**
   * Public pure parser: accepts string, string[], or { page1Lines, topicLines, lines, fileName, fallbackDate }
   */
  function parseKarneLines(input, options = {}) {
    let page1Lines = [];
    let topicLines = [];
    let fileName = options.fileName || '';
    let fallbackDate = options.fallbackDate || getTodayStr();

    if (typeof input === 'string') {
      const split = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      page1Lines = split;
      topicLines = split;
    } else if (Array.isArray(input)) {
      const clean = input.map((l) => String(l || '')).filter((l) => l.trim().length > 0);
      page1Lines = clean;
      topicLines = clean;
    } else if (input && typeof input === 'object') {
      const allLines = Array.isArray(input.lines) ? input.lines : [];
      page1Lines = Array.isArray(input.page1Lines) ? input.page1Lines : allLines;
      topicLines = Array.isArray(input.topicLines) ? input.topicLines : allLines;
      if (input.fileName) fileName = input.fileName;
      if (input.fallbackDate) fallbackDate = input.fallbackDate;
    }

    const combinedLines = [...page1Lines, ...topicLines];
    const examType = detectExamType(combinedLines, fileName);
    const date = detectExamDate(page1Lines.length ? page1Lines : combinedLines, fallbackDate);
    const name = detectExamName(page1Lines.length ? page1Lines : combinedLines, fileName, examType);

    const summary = parsePage1Summary(page1Lines, examType);
    const topics = parseTopicAnalysisLines(topicLines, examType);

    const subjects = summary.subjects.length > 0 ? summary.subjects : deriveSubjectsFromTopics(topics);

    let totalCorrect = 0;
    let totalWrong = 0;
    let totalEmpty = 0;
    let totalNet = 0;

    if (summary.totalRow) {
      totalCorrect = summary.totalRow.correct;
      totalWrong = summary.totalRow.wrong;
      totalEmpty = summary.totalRow.empty;
      totalNet = summary.totalRow.net;
    } else if (subjects.length > 0) {
      subjects.forEach((s) => {
        totalCorrect += Number(s.correct) || 0;
        totalWrong += Number(s.wrong) || 0;
        totalEmpty += Number(s.empty) || 0;
        totalNet += Number(s.net) || 0;
      });
      totalNet = round2(totalNet);
    } else if (topics.length > 0) {
      topics.forEach((t) => {
        if (t.outcome === 'correct') totalCorrect += 1;
        else if (t.outcome === 'wrong') totalWrong += 1;
        else totalEmpty += 1;
      });
      totalNet = round2(totalCorrect - totalWrong / 4);
    }

    return {
      name,
      examType,
      date,
      totalCorrect,
      totalWrong,
      totalEmpty,
      totalNet,
      subjects,
      topics,
      source: 'pdf'
    };
  }

  function groupItemsIntoLines(items, yTol = 3.5) {
    const rows = [];
    (items || []).forEach((item) => {
      const str = String(item && item.str != null ? item.str : '');
      if (!str.trim()) return;
      const x = Number(item.transform && item.transform[4] != null ? item.transform[4] : 0);
      const y = Number(item.transform && item.transform[5] != null ? item.transform[5] : 0);
      let row = rows.find((r) => Math.abs(r.y - y) <= yTol);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ x, str: str.trim() });
    });
    rows.sort((a, b) => b.y - a.y);
    return rows.map((r) => {
      r.items.sort((a, b) => a.x - b.x);
      return r.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
  }

  function extractThreeColumnLines(items, pageWidth) {
    const cleanItems = (items || []).filter((it) => it && String(it.str || '').trim());
    // Find repeated "No" / "Konu" header X positions to detect true 3-column splits
    const headerXs = [];
    cleanItems.forEach((it) => {
      const u = normalizeTrUpper(it.str);
      if (u === 'NO' || u === 'KONU' || u === 'KONU ADI') {
        const x = Number(it.transform && it.transform[4] != null ? it.transform[4] : 0);
        if (!headerXs.some((hx) => Math.abs(hx - x) < 40)) {
          headerXs.push(x);
        }
      }
    });
    headerXs.sort((a, b) => a - b);

    let split1 = pageWidth / 3;
    let split2 = (pageWidth * 2) / 3;
    if (headerXs.length >= 3) {
      split1 = Math.max(pageWidth * 0.22, headerXs[1] - 12);
      split2 = Math.max(split1 + pageWidth * 0.2, headerXs[2] - 12);
    }

    const cols = [[], [], []];
    cleanItems.forEach((it) => {
      const x = Number(it.transform && it.transform[4] != null ? it.transform[4] : 0);
      if (x < split1) cols[0].push(it);
      else if (x < split2) cols[1].push(it);
      else cols[2].push(it);
    });

    const out = [];
    cols.forEach((colItems) => {
      out.push(...groupItemsIntoLines(colItems, 3.5));
    });
    return out;
  }

  async function extractKarneFromPdf(file) {
    if (!window.pdfjsLib) {
      throw new Error('PDF okuyucu kütüphanesi (pdf.js) yüklenemedi. İnternet bağlantını kontrol et veya manuel form kullan.');
    }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
    const buf = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    const page1Lines = [];
    const topicLines = [];

    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const vp = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const flatLines = groupItemsIntoLines(content.items, 3.5);
      const isTopicPage = p >= 2 || flatLines.some((l) => /KONU\s+ANALIZ|\bDC\b.*\bOC\b.*\bSO\b/.test(normalizeTrUpper(l)));

      if (p === 1) {
        page1Lines.push(...flatLines);
      }
      if (isTopicPage) {
        const colLines = extractThreeColumnLines(content.items, vp.width || 595);
        topicLines.push(...colLines);
      }
    }

    return parseKarneLines({ page1Lines, topicLines, fileName: file.name });
  }

  // =========================================================================
  // 3. ANALYTICS: WEAK TOPICS, %70 AYT / %30 TYT LEVERAGE, PLATEAU DETECTION
  // =========================================================================

  function getExams() {
    const store = loadStore();
    return store.exams.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.createdAt || 0) - (b.createdAt || 0));
  }

  function addExam(examData) {
    if (!examData || typeof examData !== 'object') return null;
    const store = loadStore();
    const examType = examData.examType === 'AYT EA' || examData.examType === 'MSÜ' ? examData.examType : 'TYT';
    const topics = Array.isArray(examData.topics)
      ? examData.topics.map((t, idx) => {
          const cleanedTopic = cleanTopicText(t.topic || t.rawTopic || '');
          const mapped = mapToPoolSubject(t.subject || '', cleanedTopic, examType);
          return {
            no: Number(t.no) || idx + 1,
            subject: mapped.subject,
            mappedDers: t.mappedDers !== undefined ? t.mappedDers : mapped.mappedDers,
            examLevel: t.examLevel || mapped.examLevel,
            topic: cleanedTopic,
            rawTopic: t.rawTopic || cleanedTopic,
            dc: t.dc || '',
            oc: t.oc || '',
            so: t.so || '',
            outcome: t.outcome === 'correct' || t.outcome === 'wrong' ? t.outcome : 'empty'
          };
        }).filter((t) => t.topic)
      : [];

    const totalCorrect = Number.isFinite(Number(examData.totalCorrect)) ? Number(examData.totalCorrect) : 0;
    const totalWrong = Number.isFinite(Number(examData.totalWrong)) ? Number(examData.totalWrong) : 0;
    const totalEmpty = Number.isFinite(Number(examData.totalEmpty)) ? Number(examData.totalEmpty) : 0;
    const totalNet = Number.isFinite(Number(examData.totalNet))
      ? round2(examData.totalNet)
      : round2(totalCorrect - totalWrong / 4);

    const record = {
      id: examData.id || `karne_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanTopicText(examData.name || `${examType} Denemesi`) || `${examType} Denemesi`,
      examType,
      date: examData.date || getTodayStr(),
      totalCorrect,
      totalWrong,
      totalEmpty,
      totalNet,
      subjects: Array.isArray(examData.subjects) ? examData.subjects : deriveSubjectsFromTopics(topics),
      topics,
      source: examData.source === 'manual' ? 'manual' : 'pdf',
      createdAt: Number(examData.createdAt) || Date.now()
    };

    store.exams.push(record);
    // Ensure newly missed topics default to red if unseen
    record.topics.forEach((t) => {
      if (t.outcome === 'wrong' || t.outcome === 'empty') {
        const key = makeTopicKey(t.examLevel, t.subject, t.topic);
        if (!store.topicStates[key]) {
          store.topicStates[key] = { status: 'red', updatedAt: Date.now(), remediationCount: 0 };
        }
      }
    });
    saveStore(store);
    render();
    return record;
  }

  function deleteExam(examId) {
    const store = loadStore();
    const before = store.exams.length;
    store.exams = store.exams.filter((e) => e.id !== examId);
    if (store.exams.length !== before) {
      saveStore(store);
      render();
      return true;
    }
    return false;
  }

  function setTopicStatus(topicKey, status) {
    if (!STATUS_ORDER.includes(status)) return null;
    const store = loadStore();
    const prev = store.topicStates[topicKey] || { status: 'red', updatedAt: 0, remediationCount: 0 };
    store.topicStates[topicKey] = {
      status,
      updatedAt: Date.now(),
      remediationCount: Number(prev.remediationCount) || 0
    };
    saveStore(store);
    render();
    return store.topicStates[topicKey];
  }

  function advanceTopicStatus(topicKey) {
    const store = loadStore();
    const prev = store.topicStates[topicKey] || { status: 'red', updatedAt: 0, remediationCount: 0 };
    const idx = STATUS_ORDER.indexOf(prev.status);
    const next = STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
    return setTopicStatus(topicKey, next);
  }

  function getWeakTopics(options = {}) {
    const store = loadStore();
    const map = new Map();

    store.exams.forEach((exam) => {
      (exam.topics || []).forEach((t) => {
        if (t.outcome !== 'wrong' && t.outcome !== 'empty') return;
        const mapped = mapToPoolSubject(t.subject, t.topic, exam.examType);
        const key = makeTopicKey(t.examLevel || mapped.examLevel, mapped.subject, t.topic);
        if (!map.has(key)) {
          const st = store.topicStates[key] || { status: 'red', updatedAt: 0, remediationCount: 0 };
          map.set(key, {
            key,
            subject: mapped.subject,
            mappedDers: t.mappedDers !== undefined ? t.mappedDers : mapped.mappedDers,
            examLevel: t.examLevel || mapped.examLevel,
            topic: t.topic,
            wrongCount: 0,
            emptyCount: 0,
            missCount: 0,
            examIds: new Set(),
            lastDate: exam.date || '',
            status: STATUS_ORDER.includes(st.status) ? st.status : 'red',
            remediationCount: Number(st.remediationCount) || 0
          });
        }
        const entry = map.get(key);
        if (t.outcome === 'wrong') entry.wrongCount += 1;
        else entry.emptyCount += 1;
        entry.missCount += 1;
        entry.examIds.add(exam.id);
        if ((exam.date || '') >= entry.lastDate) entry.lastDate = exam.date || '';
      });
    });

    let list = Array.from(map.values()).map((item) => {
      const examCount = item.examIds.size;
      const levelWeight = item.examLevel === 'AYT' ? 0.70 : 0.30;
      const statusMult = item.status === 'red' ? 1.0 : (item.status === 'yellow' ? 0.75 : 0.0);
      const rawLoss = item.wrongCount * 1.25 + item.emptyCount * 1.0;
      const repeatMult = 1 + (examCount - 1) * 0.6;
      const leverageScore = round2(levelWeight * rawLoss * repeatMult * statusMult * 10);
      const estNetGain = round2(Math.min(5, rawLoss / Math.max(1, examCount) + (examCount >= 2 ? 0.5 : 0)));
      const { examIds, ...clean } = item;
      return {
        ...clean,
        examCount,
        levelWeight,
        leverageScore,
        estNetGain,
        isVerbalEA: VERBAL_EA_SUBJECTS.includes(item.mappedDers)
      };
    });

    if (options.status && STATUS_ORDER.includes(options.status)) {
      list = list.filter((i) => i.status === options.status);
    }
    if (options.includeClosed === false) {
      list = list.filter((i) => i.status !== 'green');
    }

    list.sort((a, b) => {
      if (b.leverageScore !== a.leverageScore) return b.leverageScore - a.leverageScore;
      if (a.examLevel !== b.examLevel) return a.examLevel === 'AYT' ? -1 : 1;
      return b.missCount - a.missCount;
    });

    return list;
  }

  function getTopLeverageTopics(limit = 3) {
    const active = getWeakTopics({ includeClosed: false });
    return active.slice(0, Math.max(1, Number(limit) || 3));
  }

  function getPlateauStatus() {
    const exams = getExams();
    if (exams.length < 3) {
      return {
        detected: false,
        reason: 'insufficient_data',
        examCount: exams.length,
        spread: 0,
        lastThree: exams,
        primaryCause: 'none',
        wrongLossNet: 0,
        emptyLossNet: 0,
        steps: []
      };
    }

    const lastThree = exams.slice(-3);
    const nets = lastThree.map((e) => Number(e.totalNet) || 0);
    const maxNet = Math.max(...nets);
    const minNet = Math.min(...nets);
    const spread = round2(maxNet - minNet);
    const avgNet = round2(nets.reduce((s, n) => s + n, 0) / 3);
    const totalWrong = lastThree.reduce((s, e) => s + (Number(e.totalWrong) || 0), 0);
    const totalEmpty = lastThree.reduce((s, e) => s + (Number(e.totalEmpty) || 0), 0);
    const wrongLossNet = round2(totalWrong * 1.25);
    const emptyLossNet = round2(totalEmpty * 1.0);

    let primaryCause = 'balanced';
    if (wrongLossNet > emptyLossNet * 1.15) primaryCause = 'wrong';
    else if (emptyLossNet > wrongLossNet * 1.15) primaryCause = 'empty';

    const detected = spread <= 3.5;
    const topTargets = getTopLeverageTopics(2);
    const targetNames = topTargets.map((t) => `${t.subject}: ${t.topic}`).join(' ve ');

    let steps = [];
    if (primaryCause === 'wrong') {
      steps = [
        `Son 3 denemede yanlışların yaklaşık -${wrongLossNet.toFixed(2)} net sızıntısına yol açtı (boş: -${emptyLossNet.toFixed(2)}). Emin olmadığın 2 şık arası sorularda işaretleme kuralını sıkılaştır.`,
        targetNames
          ? `Öncelikli tekrar: %70 AYT ağırlığıyla ${targetNames} konularında "Telafi Testi" veya kısa konu özeti tamamla.`
          : 'Hata defterindeki son yanlışların çeldirici açıklamalarını okuyup neden elendiğini sesli özetle.',
        'Her denemeden sonra en çok dikkat hatası yaptığın dersi işaretleyip bir sonraki denemede soru kökünü çift altını çizerek oku.'
      ];
    } else if (primaryCause === 'empty') {
      steps = [
        `Son 3 denemede boşların yaklaşık -${emptyLossNet.toFixed(2)} net kaçırdı (yanlış: -${wrongLossNet.toFixed(2)}). Bu durum süre yönetimi veya eksik konu kaynaklı görünüyor.`,
        targetNames
          ? `Öncelikli konu kapatma: ${targetNames} başlıklarını 🔴 Eksik listesinden 🟡 Gelişiyor seviyesine taşı.`
          : 'Denemede turlama tekniği kullan: 60 saniyeyi aşan soruları geçip önce garanti netleri topla.',
        'Haftada 2 kez süreli mini deneme (5–10 dk) çözerek karar verme hızını artır.'
      ];
    } else {
      steps = [
        `Son 3 denemede yanlış (-${wrongLossNet.toFixed(2)}) ve boş (-${emptyLossNet.toFixed(2)}) sızıntısı dengeli dağılmış.`,
        targetNames
          ? `En hızlı +5 net için %70 AYT / %30 TYT ağırlığına göre önce ${targetNames} konularını hedef al.`
          : 'Önce AYT sözel/matematik netlerine odaklanarak puan getirisini yükselt.',
        'Süre sonu 5 dakikasını boş ve emin olunmayan işaretli soruların kontrolüne ayır.'
      ];
    }

    return {
      detected,
      reason: detected ? 'narrow_band' : 'moving',
      examCount: exams.length,
      spread,
      avgNet,
      lastThree,
      totalWrong,
      totalEmpty,
      wrongLossNet,
      emptyLossNet,
      primaryCause,
      steps
    };
  }

  // =========================================================================
  // 4. REMEDIATION QUIZ & AI GENERATION (v17 window.YksAI.generate)
  // =========================================================================

  function topicMatchesQuestion(targetTopic, qTopic, qText) {
    const tKey = normalizeCompareKey(targetTopic);
    const qtKey = normalizeCompareKey(qTopic);
    if (!tKey) return false;
    if (qtKey && (qtKey === tKey || qtKey.includes(tKey) || tKey.includes(qtKey))) return true;
    const words = tKey.split(' ').filter((w) => w.length >= 4 && !['KONU', 'GENEL', 'BILGISI', 'DONEMI', 'TURK', 'TARIH'].includes(w));
    if (words.length === 0) return false;
    const hay = `${qtKey} ${normalizeCompareKey(qText || '')}`;
    const hits = words.filter((w) => hay.includes(w)).length;
    return hits >= Math.min(2, words.length);
  }

  function findRemediationQuestions(item) {
    if (!item || !item.mappedDers) return [];
    const pool = getGlobalQuestions();
    const mMap = getGlobalMistakes();

    const matched = pool.filter((q) => {
      if (!q || q.ders !== item.mappedDers) return false;
      return topicMatchesQuestion(item.topic, q.konu, q.soru);
    });

    const priorityOf = (q) => {
      if (q.kaynak === 'cikmis') return 0;
      if (mMap[q.id]) return 1;
      if (q.kaynak === 'ai') return 2;
      return 3;
    };

    return matched.slice().sort((a, b) => priorityOf(a) - priorityOf(b));
  }

  function startRemediationQuiz(item) {
    const items = findRemediationQuestions(item);
    if (items.length === 0) {
      notify('Bu konu için havuzda soru bulunamadı. AI ile 5 telafi sorusu üretebilirsin.', 'info');
      return false;
    }
    const chosen = items.slice(0, 10);
    if (typeof window.startQuiz === 'function') {
      window.startQuiz({
        mode: 'practice',
        title: `🎯 Telafi: ${item.topic.slice(0, 32)}`,
        items: chosen,
        durationMin: 0
      });
      return true;
    }
    notify('Quiz motoru bulunamadı.', 'error');
    return false;
  }

  function buildFallbackPrompt(targetDers, targetKonu) {
    const sinav = targetDers.startsWith('TYT') ? 'TYT' : 'AYT';
    return `Sen deneyimli bir ÖSYM & MEB 2027 YKS Eşit Ağırlık soru yazarısın.
Aşağıdaki kriterlere göre TAM OLARAK 5 adet özgün çoktan seçmeli soru üret:
- Sınav: ${sinav}
- Ders: ${targetDers}
- Hedef Konu: ${targetKonu}
- Zorluk: orta
ÇIKTI KURALI: Yalnızca geçerli bir JSON dizisi ([...]) döndür. Her eleman:
{"id":"ai_temp_1","sinav":"${sinav}","ders":"${targetDers}","konu":"${targetKonu}","zorluk":"orta","kaynak":"ai","kaynak_not":"MEB 2027 Müfredatı — Gemini AI","soru":"Net soru kökü","siklar":["A","B","C","D","E"],"dogru_cevap":0,"sik_aciklamalari":["A","B","C","D","E"],"konu_ozeti":"Kısa özet"}`;
  }

  function validateFallbackPayload(rawText, fallbackDers, fallbackKonu) {
    const cleaned = String(rawText || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const parsed = JSON.parse(cleaned);
    const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed && parsed.questions) ? parsed.questions : []);
    const baseTs = Date.now();
    const out = [];
    list.forEach((q, idx) => {
      if (!q || typeof q.soru !== 'string' || !q.soru.trim()) return;
      if (!Array.isArray(q.siklar) || q.siklar.length !== 5) return;
      const ans = Number(q.dogru_cevap);
      if (!Number.isInteger(ans) || ans < 0 || ans > 4) return;
      const ders = VERBAL_EA_SUBJECTS.includes(q.ders) ? q.ders : fallbackDers;
      const sinav = ders.startsWith('TYT') ? 'TYT' : 'AYT';
      const rawExpl = Array.isArray(q.sik_aciklamalari) ? q.sik_aciklamalari : [];
      out.push({
        id: `ai_karne_${baseTs}_${idx}`,
        sinav,
        ders,
        konu: (typeof q.konu === 'string' && q.konu.trim()) ? q.konu.trim() : fallbackKonu,
        zorluk: ['kolay', 'orta', 'zor'].includes(q.zorluk) ? q.zorluk : 'orta',
        kaynak: 'ai',
        kaynak_not: 'MEB 2027 Müfredatı — Gemini AI (Telafi)',
        soru: q.soru.trim(),
        siklar: q.siklar.map((s) => String(s || '').trim()),
        dogru_cevap: ans,
        sik_aciklamalari: q.siklar.map((_, sIdx) => {
          const ex = rawExpl[sIdx];
          return (typeof ex === 'string' && ex.trim()) ? ex.trim() : (sIdx === ans ? 'Doğru cevap.' : 'Bu seçenek sorunun aradığı bilgiyi karşılamıyor.');
        }),
        konu_ozeti: typeof q.konu_ozeti === 'string' ? q.konu_ozeti.trim() : ''
      });
    });
    if (out.length === 0) throw new Error('Üretilen telafi soruları şema doğrulamasından geçemedi.');
    return out;
  }

  async function generateRemediationQuestions(item) {
    if (!item || !item.mappedDers) return;
    if (!window.YksAI || typeof window.YksAI.generate !== 'function') {
      notify('AI motoru (window.YksAI) hazır değil.', 'error');
      return;
    }

    uiState.busyTopicKey = item.key;
    render();
    try {
      const sinav = item.mappedDers.startsWith('TYT') ? 'TYT' : 'AYT';
      const prompt = typeof window.buildAiQuestionPrompt === 'function'
        ? window.buildAiQuestionPrompt({
            sinav,
            targetDers: item.mappedDers,
            targetKonu: item.topic,
            zorluk: 'orta',
            pastRefs: [],
            includeVisuals: false
          })
        : buildFallbackPrompt(item.mappedDers, item.topic);

      const { text } = await window.YksAI.generate({
        prompt,
        feature: 'quiz_gen',
        temperature: 0.7,
        maxOutputTokens: 4096,
        timeoutMs: 60000
      });

      const generated = typeof window.validateAiQuestionsPayload === 'function'
        ? window.validateAiQuestionsPayload(text, item.mappedDers, item.topic, 'orta')
        : validateFallbackPayload(text, item.mappedDers, item.topic);

      const cleanList = generated.map((q) => {
        const copy = { ...q };
        delete copy._tempImageDataUrl;
        return copy;
      });

      const pool = getGlobalQuestions();
      pool.push(...cleanList);
      saveGlobalQuestions(pool);

      notify(`${cleanList.length} telafi sorusu üretildi ve havuza eklendi!`, 'success');
      if (typeof window.startQuiz === 'function') {
        window.startQuiz({
          mode: 'practice',
          title: `✨ Telafi: ${item.topic.slice(0, 32)}`,
          items: cleanList,
          durationMin: 0
        });
      }
    } catch (err) {
      notify(err && err.message ? err.message : 'Telafi soruları üretilemedi.', 'error');
    } finally {
      uiState.busyTopicKey = '';
      render();
    }
  }

  // =========================================================================
  // 5. UI RENDERING (#v18KarneSlot)
  // =========================================================================

  function renderTopLeverageHtml(top3) {
    if (!top3 || top3.length === 0) return '';
    return `
      <div class="mt-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/60 p-4 sm:p-5 dark:border-indigo-900/50 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">⚡ En Hızlı +5 Net Hedefleri</h3>
          <span class="rounded-full bg-indigo-100 px-3 py-1 text-[13px] font-bold text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200">%70 AYT · %30 TYT Önceliği</span>
        </div>
        <div class="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3">
          ${top3.map((item, idx) => {
            const st = STATUS_META[item.status] || STATUS_META.red;
            const matchedCnt = item.isVerbalEA ? findRemediationQuestions(item).length : 0;
            const weightBadge = item.examLevel === 'AYT'
              ? '<span class="rounded-lg bg-violet-100 px-2 py-0.5 text-[12px] font-extrabold text-violet-800 dark:bg-violet-950/70 dark:text-violet-200">AYT · %70</span>'
              : '<span class="rounded-lg bg-sky-100 px-2 py-0.5 text-[12px] font-extrabold text-sky-800 dark:bg-sky-950/70 dark:text-sky-200">TYT · %30</span>';
            const busy = uiState.busyTopicKey === item.key;
            let actionBtn = '';
            if (item.isVerbalEA && matchedCnt >= 1) {
              actionBtn = `<button type="button" data-karne-quiz="${escapeHtml(item.key)}" class="min-h-[44px] w-full rounded-xl bg-indigo-600 px-3.5 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-indigo-700">🎯 Telafi Testi Aç (${matchedCnt})</button>`;
            } else if (item.isVerbalEA) {
              actionBtn = `<button type="button" data-karne-ai="${escapeHtml(item.key)}" ${busy ? 'disabled' : ''} class="min-h-[44px] w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60">${busy ? '⏳ Üretiliyor...' : '✨ AI ile 5 Telafi Sorusu'}</button>`;
            } else {
              actionBtn = `<button type="button" data-karne-advance="${escapeHtml(item.key)}" class="min-h-[44px] w-full rounded-xl bg-emerald-600 px-3.5 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-emerald-700">✅ Çalıştım / İlerlet</button>`;
            }
            return `
              <div class="flex min-w-0 flex-col justify-between rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${st.cardCls}">
                <div>
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <span class="rounded-lg bg-slate-900 px-2 py-0.5 text-[12px] font-extrabold text-white dark:bg-indigo-500">#${idx + 1}</span>
                    ${weightBadge}
                  </div>
                  <p class="mt-2 text-[13px] font-bold text-slate-500 dark:text-slate-400">${escapeHtml(item.subject)}</p>
                  <h4 class="mt-0.5 break-words text-base font-extrabold leading-snug text-slate-900 dark:text-white">${escapeHtml(item.topic)}</h4>
                  <p class="mt-2 text-[14px] font-semibold text-slate-600 dark:text-slate-300">
                    ${item.wrongCount} Y · ${item.emptyCount} B · ${item.examCount} denemede çıktı
                  </p>
                  <p class="mt-1 text-[13px] font-bold text-emerald-700 dark:text-emerald-300">
                    Tahmini kazanç: +${item.estNetGain.toFixed(1)} net
                  </p>
                </div>
                <div class="mt-3.5">
                  ${actionBtn}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderPlateauHtml(plateau) {
    if (!plateau || !plateau.detected) return '';
    const causeLabel = plateau.primaryCause === 'wrong'
      ? 'Ağırlıklı Kaynak: Yanlışlar (Dikkat / Bilgi)'
      : plateau.primaryCause === 'empty'
        ? 'Ağırlıklı Kaynak: Boşlar (Süre / Eksik Konu)'
        : 'Ağırlıklı Kaynak: Yanlış ve Boş Dengeli';
    const netsText = plateau.lastThree.map((e) => `${Number(e.totalNet || 0).toFixed(2)}`).join(' → ');
    return `
      <div class="mt-5 rounded-2xl border border-amber-300/90 bg-gradient-to-br from-amber-50 to-orange-50/60 p-4 sm:p-5 dark:border-amber-800 dark:from-amber-950/35 dark:to-slate-900">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-extrabold text-amber-950 dark:text-amber-100">🔓 Net Kilidi (Plato) Analizi</h3>
            <p class="mt-1 text-[15px] font-semibold text-amber-900/90 dark:text-amber-200">
              Son 3 deneme dar bantta takıldı: <strong>${escapeHtml(netsText)}</strong> (fark: ${plateau.spread.toFixed(2)} net)
            </p>
          </div>
          <span class="rounded-full border border-amber-300 bg-white px-3 py-1 text-[13px] font-bold text-amber-800 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-300">
            ${escapeHtml(causeLabel)}
          </span>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2.5 sm:max-w-md">
          <div class="rounded-xl bg-white/90 px-3.5 py-2.5 dark:bg-slate-900/80">
            <span class="block text-[13px] font-bold text-rose-700 dark:text-rose-300">Yanlış Sızıntısı</span>
            <span class="text-base font-extrabold text-rose-800 dark:text-rose-200">-${plateau.wrongLossNet.toFixed(2)} net</span>
          </div>
          <div class="rounded-xl bg-white/90 px-3.5 py-2.5 dark:bg-slate-900/80">
            <span class="block text-[13px] font-bold text-slate-600 dark:text-slate-300">Boş Sızıntısı</span>
            <span class="text-base font-extrabold text-slate-800 dark:text-slate-100">-${plateau.emptyLossNet.toFixed(2)} net</span>
          </div>
        </div>
        <ol class="mt-3.5 space-y-2 text-[15px] leading-relaxed text-amber-950 dark:text-amber-100">
          ${plateau.steps.map((s, idx) => `
            <li class="flex items-start gap-2.5 rounded-xl bg-white/75 px-3.5 py-2.5 dark:bg-slate-900/60">
              <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-[13px] font-extrabold text-white">${idx + 1}</span>
              <span class="min-w-0 break-words">${escapeHtml(s)}</span>
            </li>
          `).join('')}
        </ol>
      </div>
    `;
  }

  function renderManualFormHtml() {
    if (!uiState.manualOpen) return '';
    return `
      <div class="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800/50">
        <h3 class="text-base font-extrabold text-slate-900 dark:text-white">✍️ Manuel Karne / Eksik Konu Ekle</h3>
        <p class="mt-1 text-[14px] text-slate-600 dark:text-slate-300">Farklı formatlı bir karnedeki sonucu veya eksik konuları tek seferde ekle.</p>
        <div class="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label class="block">
            <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Sınav Türü</span>
            <select id="karneManType" class="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              <option value="AYT EA">AYT EA</option>
              <option value="TYT">TYT</option>
              <option value="MSÜ">MSÜ</option>
            </select>
          </label>
          <label class="block">
            <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Deneme Adı</span>
            <input id="karneManName" type="text" placeholder="örn. 3D AYT EA-2" class="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </label>
          <label class="block">
            <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Tarih</span>
            <input id="karneManDate" type="date" value="${escapeHtml(getTodayStr())}" class="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </label>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label class="block">
            <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Toplam D</span>
            <input id="karneManD" type="number" min="0" max="120" value="0" class="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </label>
          <label class="block">
            <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Toplam Y</span>
            <input id="karneManY" type="number" min="0" max="120" value="0" class="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </label>
          <label class="block">
            <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Toplam B</span>
            <input id="karneManB" type="number" min="0" max="120" value="0" class="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px] font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </label>
          <div class="flex flex-col justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 dark:border-indigo-900/60 dark:bg-indigo-950/40">
            <span class="text-[12px] font-bold text-indigo-700 dark:text-indigo-300">Canlı Net</span>
            <span id="karneManNetPreview" class="text-lg font-extrabold text-indigo-900 dark:text-white">0.00</span>
          </div>
        </div>
        <label class="mt-3 block">
          <span class="block text-[13px] font-bold text-slate-700 dark:text-slate-200">Eksik Konular (Her satıra: <code>Ders | Konu | yanlış/boş</code>)</span>
          <textarea id="karneManTopics" rows="4" placeholder="AYT Edebiyat | Servet-i Fünun Romanı | yanlış&#10;Türkçe | Yazım Kuralları | yanlış&#10;Matematik | Problemler | boş" class="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-[15px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"></textarea>
        </label>
        <div class="mt-3.5 flex flex-wrap justify-end gap-2">
          <button id="karneManCancelBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Kapat</button>
          <button id="karneManSaveBtn" type="button" class="min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2 text-[15px] font-bold text-white shadow-sm hover:bg-emerald-700">💾 Karneyi Kaydet</button>
        </div>
      </div>
    `;
  }

  function renderWeakTopicsListHtml(allWeak) {
    if (!allWeak || allWeak.length === 0) {
      return `
        <div class="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-[15px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
          Henüz analiz edilecek yanlış/boş konu yok. PDF deneme karnesi yükle veya <strong>Manuel Karne</strong> formundan ilk kaydını ekle.
        </div>
      `;
    }

    const filtered = uiState.statusFilter === 'all'
      ? allWeak
      : allWeak.filter((w) => w.status === uiState.statusFilter);

    const grouped = new Map();
    filtered.forEach((item) => {
      if (!grouped.has(item.subject)) grouped.set(item.subject, []);
      grouped.get(item.subject).push(item);
    });

    if (grouped.size === 0) {
      return `<p class="mt-3 rounded-xl bg-slate-50 px-4 py-4 text-center text-[15px] text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">Bu filtrede konu bulunmuyor.</p>`;
    }

    return Array.from(grouped.entries()).map(([subject, items]) => `
      <div class="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-slate-900 dark:text-white">${escapeHtml(subject)}</h4>
          <span class="rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-slate-600 shadow-sm dark:bg-slate-900 dark:text-slate-300">${items.length} konu</span>
        </div>
        <div class="mt-3 space-y-2.5">
          ${items.map((item) => {
            const st = STATUS_META[item.status] || STATUS_META.red;
            const matchedCnt = item.isVerbalEA ? findRemediationQuestions(item).length : 0;
            const busy = uiState.busyTopicKey === item.key;
            const actionButtons = [];
            if (item.isVerbalEA) {
              if (matchedCnt >= 1) {
                actionButtons.push(`<button type="button" data-karne-quiz="${escapeHtml(item.key)}" class="min-h-[44px] rounded-xl bg-indigo-600 px-3.5 py-2 text-[14px] font-bold text-white transition hover:bg-indigo-700">🎯 Telafi Testi Aç (${matchedCnt})</button>`);
              }
              if (matchedCnt < 5) {
                actionButtons.push(`<button type="button" data-karne-ai="${escapeHtml(item.key)}" ${busy ? 'disabled' : ''} class="min-h-[44px] rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-[14px] font-bold text-white transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60">${busy ? '⏳ Üretiliyor...' : '✨ AI ile 5 Telafi Sorusu Üret'}</button>`);
              }
              actionButtons.push(`<button type="button" data-karne-advance="${escapeHtml(item.key)}" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-[14px] font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">${st.nextLabel}</button>`);
            } else {
              actionButtons.push(`<button type="button" data-karne-advance="${escapeHtml(item.key)}" class="min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2 text-[14px] font-bold text-white transition hover:bg-emerald-700">✅ Çalıştım / İlerlet</button>`);
            }
            return `
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3.5 dark:bg-slate-900 ${st.cardCls}">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-full border px-2.5 py-0.5 text-[13px] font-bold ${st.badgeCls}">${st.emoji} ${st.label}</span>
                    <span class="rounded-md bg-slate-100 px-2 py-0.5 text-[12px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">${item.examLevel}</span>
                    <span class="text-[13px] font-semibold text-slate-500 dark:text-slate-400">${item.wrongCount} Y · ${item.emptyCount} B${item.examCount > 1 ? ` · ${item.examCount}x` : ''}</span>
                  </div>
                  <p class="mt-1.5 break-words text-[15px] font-bold text-slate-900 dark:text-white">${escapeHtml(item.topic)}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  ${actionButtons.join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  function render() {
    const slot = document.getElementById('v18KarneSlot');
    if (!slot) return;
    slot.classList.remove('hidden');

    const exams = getExams();
    const allWeak = getWeakTopics({ includeClosed: true });
    const redCnt = allWeak.filter((w) => w.status === 'red').length;
    const yellowCnt = allWeak.filter((w) => w.status === 'yellow').length;
    const greenCnt = allWeak.filter((w) => w.status === 'green').length;
    const top3 = getTopLeverageTopics(3);
    const plateau = getPlateauStatus();

    const statusBanner = uiState.pdfStatus
      ? `<p class="mt-3 rounded-xl border px-3.5 py-2.5 text-[14px] font-semibold ${
          uiState.pdfTone === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300'
            : uiState.pdfTone === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200'
        }">${escapeHtml(uiState.pdfStatus)}</p>`
      : '';

    const examsListHtml = exams.length > 0
      ? `
        <details ${uiState.examsOpen ? 'open' : ''} id="karneExamsDetails" class="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
          <summary class="cursor-pointer select-none text-[15px] font-bold text-slate-700 dark:text-slate-200">
            Yüklü Karneler (${exams.length})
          </summary>
          <div class="mt-3 space-y-2">
            ${exams.slice().reverse().map((ex) => `
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                <div class="min-w-0">
                  <span class="rounded-md bg-indigo-50 px-2 py-0.5 text-[12px] font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${escapeHtml(ex.examType)}</span>
                  <span class="ml-1.5 text-[15px] font-bold text-slate-900 dark:text-white">${escapeHtml(ex.name)}</span>
                  <span class="ml-1.5 text-[13px] font-semibold text-slate-500 dark:text-slate-400">${escapeHtml(ex.date || '')}</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-[15px] font-extrabold text-indigo-600 dark:text-indigo-300">${Number(ex.totalNet || 0).toFixed(2)} net</span>
                  <button type="button" data-karne-delete="${escapeHtml(ex.id)}" class="min-h-[44px] rounded-xl border border-rose-200 px-3 text-[14px] font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40">Sil</button>
                </div>
              </div>
            `).join('')}
          </div>
        </details>
      `
      : '';

    const filterBtn = (id, label, count) => {
      const active = uiState.statusFilter === id;
      return `<button type="button" data-karne-filter="${id}" class="min-h-[44px] rounded-xl px-3.5 py-2 text-[14px] font-bold transition ${
        active
          ? 'bg-indigo-600 text-white shadow-sm'
          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
      }">${label} (${count})</button>`;
    };

    slot.innerHTML = `
      <div class="w-full min-w-0 rounded-2xl border border-indigo-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-indigo-900/50 dark:bg-slate-900">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">📊 Deneme Karnesi Koçu (0-Token PDF Okuyucu)</h2>
            <p class="mt-1 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              3 sütunlu TYT/AYT karnelerini tarayıcı içinde <strong>0 AI kotası</strong> ile ayrıştır, eksiklerini 🔴→🟡→🟢 takip et ve tek tıkla telafi testi aç.
            </p>
          </div>
          <span class="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-extrabold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/50">
            0 Token · %100 Yerel
          </span>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-2.5">
          <label for="karnePdfFileInput" class="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm transition hover:bg-indigo-700">
            <span>📄 PDF Karne Seç (0-Token)</span>
          </label>
          <input id="karnePdfFileInput" type="file" accept=".pdf,application/pdf" class="hidden" />
          <button id="karneToggleManualBtn" type="button" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
            ✍️ Manuel Karne / Eksik Konu Ekle
          </button>
        </div>

        ${statusBanner}
        ${renderManualFormHtml()}
        ${renderTopLeverageHtml(top3)}
        ${renderPlateauHtml(plateau)}

        <div class="mt-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">🎯 Eksik Konu Takibi (🔴 → 🟡 → 🟢)</h3>
          </div>
          <div class="mt-3 flex flex-wrap gap-2">
            ${filterBtn('all', 'Tümü', allWeak.length)}
            ${filterBtn('red', '🔴 Eksik', redCnt)}
            ${filterBtn('yellow', '🟡 Gelişiyor', yellowCnt)}
            ${filterBtn('green', '🟢 Kapandı', greenCnt)}
          </div>
          ${renderWeakTopicsListHtml(allWeak)}
        </div>

        ${examsListHtml}
      </div>
    `;

    bindEvents(slot, allWeak);
  }

  function bindEvents(slot, allWeak) {
    const byKey = new Map((allWeak || []).map((w) => [w.key, w]));

    const fileInput = slot.querySelector('#karnePdfFileInput');
    if (fileInput) {
      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        uiState.pdfStatus = `PDF okunuyor: ${file.name} (0 API token)...`;
        uiState.pdfTone = 'info';
        render();
        try {
          const parsed = await extractKarneFromPdf(file);
          const missed = parsed.topics.filter((t) => t.outcome === 'wrong' || t.outcome === 'empty').length;
          addExam(parsed);
          uiState.pdfStatus = `✓ "${parsed.name}" (${parsed.examType}) eklendi — Toplam Net: ${parsed.totalNet.toFixed(2)}, ${parsed.topics.length} konu satırı, ${missed} eksik konu ayrıştırıldı.`;
          uiState.pdfTone = 'success';
          notify(`Karne eklendi: ${parsed.name} (${parsed.totalNet.toFixed(2)} net)`, 'success');
          render();
        } catch (err) {
          uiState.pdfStatus = `PDF okunamadı: ${err && err.message ? err.message : 'Bilinmeyen hata'}. Manuel formu kullanabilirsin.`;
          uiState.pdfTone = 'error';
          notify('PDF karne okunamadı.', 'error');
          render();
        }
      });
    }

    const manualToggle = slot.querySelector('#karneToggleManualBtn');
    if (manualToggle) {
      manualToggle.addEventListener('click', () => {
        uiState.manualOpen = !uiState.manualOpen;
        render();
      });
    }

    const manCancel = slot.querySelector('#karneManCancelBtn');
    if (manCancel) {
      manCancel.addEventListener('click', () => {
        uiState.manualOpen = false;
        render();
      });
    }

    const updateManNet = () => {
      const d = Number(slot.querySelector('#karneManD')?.value) || 0;
      const y = Number(slot.querySelector('#karneManY')?.value) || 0;
      const netEl = slot.querySelector('#karneManNetPreview');
      if (netEl) netEl.textContent = round2(d - y / 4).toFixed(2);
    };
    ['#karneManD', '#karneManY'].forEach((sel) => {
      const el = slot.querySelector(sel);
      if (el) el.addEventListener('input', updateManNet);
    });

    const manSave = slot.querySelector('#karneManSaveBtn');
    if (manSave) {
      manSave.addEventListener('click', () => {
        const examType = slot.querySelector('#karneManType')?.value || 'AYT EA';
        const name = (slot.querySelector('#karneManName')?.value || '').trim() || `${examType} Denemesi`;
        const date = slot.querySelector('#karneManDate')?.value || getTodayStr();
        const totalCorrect = Math.max(0, Number(slot.querySelector('#karneManD')?.value) || 0);
        const totalWrong = Math.max(0, Number(slot.querySelector('#karneManY')?.value) || 0);
        const totalEmpty = Math.max(0, Number(slot.querySelector('#karneManB')?.value) || 0);
        const totalNet = round2(totalCorrect - totalWrong / 4);
        const rawTopics = String(slot.querySelector('#karneManTopics')?.value || '');
        const topics = rawTopics.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line, idx) => {
          const parts = line.split('|').map((p) => p.trim());
          const subj = parts[0] || (examType === 'AYT EA' ? 'AYT Edebiyat' : 'Türkçe');
          const topicName = cleanTopicText(parts[1] || parts[0] || '');
          const outRaw = normalizeTrUpper(parts[2] || 'YANLIS');
          const outcome = /BOS|^B$/.test(outRaw) ? 'empty' : (/DOGRU|^D$/.test(outRaw) ? 'correct' : 'wrong');
          return { no: idx + 1, subject: subj, topic: topicName, rawTopic: topicName, outcome };
        }).filter((t) => t.topic);

        addExam({
          name,
          examType,
          date,
          totalCorrect,
          totalWrong,
          totalEmpty,
          totalNet,
          topics,
          source: 'manual'
        });
        uiState.manualOpen = false;
        uiState.pdfStatus = `✓ Manuel karne kaydedildi: "${name}" (${totalNet.toFixed(2)} net, ${topics.length} konu).`;
        uiState.pdfTone = 'success';
        notify(`Manuel karne kaydedildi (${totalNet.toFixed(2)} net).`, 'success');
        render();
      });
    }

    const details = slot.querySelector('#karneExamsDetails');
    if (details) {
      details.addEventListener('toggle', () => {
        uiState.examsOpen = details.open;
      });
    }

    slot.querySelectorAll('[data-karne-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.statusFilter = btn.getAttribute('data-karne-filter') || 'all';
        render();
      });
    });

    slot.querySelectorAll('[data-karne-advance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-karne-advance');
        if (!key) return;
        const st = advanceTopicStatus(key);
        if (st && STATUS_META[st.status]) {
          notify(`Durum güncellendi: ${STATUS_META[st.status].emoji} ${STATUS_META[st.status].label}`, 'success');
        }
      });
    });

    slot.querySelectorAll('[data-karne-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = byKey.get(btn.getAttribute('data-karne-quiz'));
        if (item) startRemediationQuiz(item);
      });
    });

    slot.querySelectorAll('[data-karne-ai]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = byKey.get(btn.getAttribute('data-karne-ai'));
        if (item) generateRemediationQuestions(item);
      });
    });

    slot.querySelectorAll('[data-karne-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-karne-delete');
        if (id && deleteExam(id)) {
          notify('Karne kaydı silindi.', 'info');
        }
      });
    });
  }

  // =========================================================================
  // 6. PUBLIC API & INIT
  // =========================================================================

  window.YksKarne = {
    STORAGE_KEY,
    getExams,
    getWeakTopics,
    getTopLeverageTopics,
    getPlateauStatus,
    parseKarneLines,
    addExam,
    deleteExam,
    advanceTopicStatus,
    setTopicStatus,
    findRemediationQuestions,
    render
  };

  function init() {
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
