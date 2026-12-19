(function () {
  'use strict';

  const STORAGE_KEYS = {
    apiKey: 'yks_ea_gemini_api_key_v1',
    model: 'yks_ea_gemini_model_v1',
    quota: 'yks_ea_ai_quota_v1',
    autoRead: 'yks_ea_voice_autoread_v1',
    voicePrefs: 'yks_ea_voice_prefs_v1',
    pinnedNotes: 'yks_ea_pinned_notes_v1'
  };

  const FREE_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  const DEFAULT_MODEL = 'gemini-3.8-flash';
  const IPHONE_DICTATION_HINT = "iPhone'da klavyedeki mikrofon (dikte) tuşuyla doğrudan konuşabilirsin.";
  const MAX_ATTEMPTS_PER_MODEL = 2;
  const RETRY_DELAY_MS = 450;

  const FEATURE_LABELS = {
    voice_tutor: 'Sesli & Yazılı Hoca',
    quiz_gen: 'AI Soru Üretimi',
    marathon: 'Soru Maratonu',
    pdf_parse: 'PDF Ayrıştırma',
    genel: 'Genel'
  };

  const SYSTEM_INSTRUCTION = [
    'Sen 2027 YKS Eşit Ağırlık (AYT Edebiyat, AYT Tarih-1, AYT Coğrafya-1, TYT Dil Bilgisi, TYT Sosyal) için uzman bir MEB müfredatı ve güncel TDK kuralları hocasısın.',
    'Kuralların:',
    '- Yalnızca Türkçe, net, kısa ve sınav mantığını öğreten açıklamalar ver.',
    '- 2027 YKS MEB müfredatına ve güncel TDK Yazım/Sözlük kurallarına bağlı kal.',
    '- Gereksiz giriş cümleleri kurma; doğrudan sorunun püf noktasına, doğru cevabın nedenine ve çeldiricilerin neden elendiğine odaklan.',
    '- Emin olmadığın tartışmalı bir noktada öğrencinin TDK veya MEB/OGM kaynağından doğrulamasını hatırlat.',
    '- Metni kolay okunur ve sesli okumaya uygun tut; gereksiz karmaşık tablo veya uzun süslemeler kullanma.'
  ].join('\n');

  function getLocalDateStr() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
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

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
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
    if (typeof window.showToast === 'function') {
      try {
        window.showToast(message, type || 'info');
      } catch (e) {}
    }
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function hashString(str) {
    let h = 5381;
    const s = String(str || '').trim();
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) + h) ^ s.charCodeAt(i);
    }
    return (h >>> 0).toString(36);
  }

  function formatAnswerHtml(text) {
    const escaped = escapeHtml(String(text || '').trim());
    return escaped
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-200/80 px-1 py-0.5 text-[14px] dark:bg-slate-700">$1</code>')
      .replace(/\n{2,}/g, '</p><p class="mt-2.5">')
      .replace(/\n/g, '<br>');
  }

  // =========================================================================
  // 1. COMMON AI ENGINE (window.YksAI) + DAILY QUOTA CARD (#v17AiQuotaSlot)
  // =========================================================================

  function createEmptyQuota(dateStr) {
    return {
      date: dateStr || getLocalDateStr(),
      total: 0,
      byModel: {},
      byFeature: {}
    };
  }

  function getQuotaStats() {
    const today = getLocalDateStr();
    const raw = safeParseJSON(safeGetStorage(STORAGE_KEYS.quota), null);
    if (!raw || raw.date !== today) {
      const fresh = createEmptyQuota(today);
      safeSetStorage(STORAGE_KEYS.quota, JSON.stringify(fresh));
      return fresh;
    }
    return {
      date: today,
      total: Number(raw.total) > 0 ? Math.floor(Number(raw.total)) : 0,
      byModel: raw.byModel && typeof raw.byModel === 'object' ? { ...raw.byModel } : {},
      byFeature: raw.byFeature && typeof raw.byFeature === 'object' ? { ...raw.byFeature } : {}
    };
  }

  function recordCall(model, feature) {
    const stats = getQuotaStats();
    const safeModel = String(model || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
    const safeFeature = String(feature || 'genel').trim() || 'genel';
    stats.total += 1;
    stats.byModel[safeModel] = (Number(stats.byModel[safeModel]) || 0) + 1;
    stats.byFeature[safeFeature] = (Number(stats.byFeature[safeFeature]) || 0) + 1;
    safeSetStorage(STORAGE_KEYS.quota, JSON.stringify(stats));
    renderQuotaCard();
    return stats;
  }

  function resetQuota() {
    const fresh = createEmptyQuota(getLocalDateStr());
    safeSetStorage(STORAGE_KEYS.quota, JSON.stringify(fresh));
    renderQuotaCard();
    notify('Bugünkü AI kullanım sayacı sıfırlandı.', 'info');
    return fresh;
  }

  function getStoredApiKey() {
    return String(safeGetStorage(STORAGE_KEYS.apiKey) || '').trim();
  }

  function resolveModelOrder(preferredModel) {
    const storedModel = String(safeGetStorage(STORAGE_KEYS.model) || '').trim();
    let primary = DEFAULT_MODEL;
    if (FREE_MODELS.includes(preferredModel)) {
      primary = preferredModel;
    } else if (FREE_MODELS.includes(storedModel)) {
      primary = storedModel;
    }
    const fallback = FREE_MODELS.find((m) => m !== primary) || 'gemini-3.5-flash-lite';
    return [primary, fallback];
  }

  function formatSafeGeminiError(status, serverMessage, model) {
    const cleanMsg = String(serverMessage || '').replace(/AIza[0-9A-Za-z\-_]+/g, '[gizli]').trim();
    if (status === 429) {
      return `Kota sınırına ulaşıldı (429, ${model}). Diğer ücretsiz model de yoğun olabilir; biraz bekleyip tekrar dene.`;
    }
    if (status === 503) {
      return `Gemini sunucusu geçici olarak yoğun (503, ${model}).`;
    }
    if (status === 400 || status === 401 || status === 403) {
      return `API anahtarı veya istek reddedildi (${status}). Ayarlar & Bulut sekmesinden anahtarını kontrol et.${cleanMsg ? ' ' + cleanMsg : ''}`;
    }
    if (status === 404) {
      return `Seçili model (${model}) bulunamadı (404).`;
    }
    return `Gemini isteği başarısız oldu (${status || 'ağ'}).${cleanMsg ? ' ' + cleanMsg : ''}`;
  }

  function isRetryableError(err) {
    if (!err) return false;
    if (err.retryable === true) return true;
    if (err.name === 'AbortError') return true;
    if (err.status === 429 || err.status === 503) return true;
    if (err.code === 'EMPTY_RESPONSE') return true;
    if (err instanceof TypeError) return true;
    return false;
  }

  async function callSingleModel({ apiKey, model, body, timeoutMs }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        const timeoutErr = new Error(`İstek zaman aşımına uğradı (${Math.round(timeoutMs / 1000)} sn, ${model}).`);
        timeoutErr.name = 'AbortError';
        timeoutErr.retryable = true;
        throw timeoutErr;
      }
      if (err instanceof TypeError) {
        err.retryable = true;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }

    let data = null;
    try {
      data = await res.json();
    } catch (e) {}

    if (!res.ok) {
      const apiErr = new Error(formatSafeGeminiError(res.status, data && data.error && data.error.message, model));
      apiErr.status = res.status;
      apiErr.retryable = res.status === 429 || res.status === 503;
      throw apiErr;
    }

    const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const text = parts.map((p) => (p && typeof p.text === 'string' ? p.text : '')).join('').trim();
    if (!text) {
      const emptyErr = new Error(`Gemini API boş yanıt döndürdü (${model}).`);
      emptyErr.code = 'EMPTY_RESPONSE';
      emptyErr.retryable = true;
      throw emptyErr;
    }
    return text;
  }

  async function generate({
    prompt,
    parts,
    systemInstruction,
    preferredModel,
    feature = 'genel',
    temperature = 0.4,
    maxOutputTokens = 700,
    timeoutMs = 45000
  } = {}) {
    const apiKey = getStoredApiKey();
    if (!apiKey) {
      const keyErr = new Error('Önce Ayarlar & Bulut sekmesinden Gemini API anahtarını kaydet.');
      keyErr.code = 'MISSING_API_KEY';
      throw keyErr;
    }

    const normalizedParts = Array.isArray(parts) && parts.length > 0
      ? parts
      : [{ text: String(prompt || '').trim() }];

    const hasContent = normalizedParts.some((p) => p && ((typeof p.text === 'string' && p.text.trim()) || p.inlineData));
    if (!hasContent) {
      throw new Error('Gönderilecek bir soru veya içerik gir.');
    }

    const body = {
      contents: [{ role: 'user', parts: normalizedParts }],
      generationConfig: {
        temperature: typeof temperature === 'number' ? temperature : 0.4,
        maxOutputTokens: typeof maxOutputTokens === 'number' ? maxOutputTokens : 700
      }
    };

    if (typeof systemInstruction === 'string' && systemInstruction.trim()) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction.trim() }]
      };
    }

    const effectiveTimeout = Number(timeoutMs) > 0 ? Number(timeoutMs) : 45000;
    const modelOrder = resolveModelOrder(preferredModel);
    let lastErr = null;

    for (let mIdx = 0; mIdx < modelOrder.length; mIdx++) {
      const model = modelOrder[mIdx];
      for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
        try {
          const text = await callSingleModel({ apiKey, model, body, timeoutMs: effectiveTimeout });
          recordCall(model, feature);
          return { text, modelUsed: model };
        } catch (err) {
          lastErr = err;
          if (!isRetryableError(err)) {
            throw err;
          }
          const isLastAttemptOnModel = attempt === MAX_ATTEMPTS_PER_MODEL;
          const isLastModel = mIdx === modelOrder.length - 1;
          if (!isLastAttemptOnModel || !isLastModel) {
            await sleep(RETRY_DELAY_MS);
          }
        }
      }
    }

    throw lastErr || new Error('AI yanıtı alınamadı. Lütfen tekrar dene.');
  }

  function renderQuotaCard() {
    const slot = document.getElementById('v17AiQuotaSlot');
    if (!slot) return;
    slot.classList.remove('hidden');

    const stats = getQuotaStats();
    const modelKeys = Array.from(new Set([...FREE_MODELS, ...Object.keys(stats.byModel)]));
    const featureEntries = Object.entries(stats.byFeature).filter(([, count]) => Number(count) > 0);

    const modelRowsHtml = modelKeys.map((modelName) => {
      const count = Number(stats.byModel[modelName]) || 0;
      const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
      const isPrimary = modelName === 'gemini-3.8-flash';
      return `
        <div class="min-w-0 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="min-w-0 break-all text-[15px] font-bold text-slate-800 dark:text-slate-100">${escapeHtml(modelName)}</span>
            <span class="shrink-0 rounded-lg ${isPrimary ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'} px-2.5 py-1 text-[15px] font-extrabold">${count}</span>
          </div>
          <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div class="h-full rounded-full ${isPrimary ? 'bg-indigo-500' : 'bg-emerald-500'} transition-all duration-300" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    const featurePillsHtml = featureEntries.length > 0
      ? `
        <div class="mt-4">
          <p class="text-[14px] font-bold text-slate-600 dark:text-slate-300">Özellik kırılımı</p>
          <div class="mt-2 flex flex-wrap gap-2">
            ${featureEntries.map(([key, count]) => `
              <span class="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[14px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <span>${escapeHtml(FEATURE_LABELS[key] || key)}</span>
                <strong class="text-indigo-600 dark:text-indigo-300">${Number(count) || 0}</strong>
              </span>
            `).join('')}
          </div>
        </div>
      `
      : '';

    slot.innerHTML = `
      <div class="w-full min-w-0 rounded-2xl border border-indigo-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-indigo-900/50 dark:bg-slate-900">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">📊 Bugünkü AI Kullanım Sayacı</h2>
            <p class="mt-1 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
              Tarih: <strong class="text-slate-800 dark:text-slate-200">${escapeHtml(stats.date)}</strong> • Gün değişince otomatik sıfırlanır.
            </p>
          </div>
          <button id="v17ResetQuotaBtn" type="button" class="min-h-[44px] shrink-0 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[15px] font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70">
            Sayacı Sıfırla
          </button>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div class="flex flex-col justify-center rounded-xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/40">
            <span class="text-[14px] font-bold text-indigo-700 dark:text-indigo-300">Bugünkü Toplam Çağrı</span>
            <span id="v17QuotaTotalValue" class="mt-1 text-3xl font-extrabold text-indigo-900 dark:text-white">${stats.total}</span>
          </div>
          <div class="sm:col-span-2 grid grid-cols-1 gap-3 sm:grid-cols-2 min-w-0">
            ${modelRowsHtml}
          </div>
        </div>
        ${featurePillsHtml}
        <p class="mt-4 text-[14px] leading-relaxed text-slate-500 dark:text-slate-400">
          Yalnızca ücretsiz katman modelleri (<code>gemini-3.8-flash</code> ↔ <code>gemini-3.5-flash-lite</code>) kullanılır; 429/503/zaman aşımı durumunda otomatik yedek modele geçilir.
        </p>
      </div>
    `;

    const resetBtn = document.getElementById('v17ResetQuotaBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetQuota();
      });
    }
  }

  window.YksAI = {
    FREE_MODELS: [...FREE_MODELS],
    generate,
    getQuotaStats,
    recordCall,
    resetQuota,
    renderQuotaCard
  };

  // =========================================================================
  // 2. COMMON VOICE ENGINE (window.YksVoice)
  // =========================================================================

  const AUDIO_MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  let activeRecognition = null;
  let cachedTurkishVoice = null;
  let activeUtterances = [];
  let speakSessionId = 0;
  let speakDelayTimer = null;
  let speakingActive = false;
  let onSpeakingChangeCb = null;

  const DEFAULT_SPEECH_RATE = 1.02;
  const DEFAULT_SPEECH_PITCH = 1.0;
  const DEFAULT_SPEECH_MAX_LEN = 280;
  let onVoicesUpdateCb = null;

  function setSpeakingActive(next) {
    const val = !!next;
    if (speakingActive === val) return;
    speakingActive = val;
    if (typeof onSpeakingChangeCb === 'function') {
      try { onSpeakingChangeCb(val); } catch (e) {}
    }
  }

  function normalizeSpeechRate(rate) {
    const num = Number(rate);
    if (!Number.isFinite(num) || num <= 0) return DEFAULT_SPEECH_RATE;
    return Math.min(2.0, Math.max(0.5, Math.round(num * 100) / 100));
  }

  function getVoicePrefs() {
    const raw = safeParseJSON(safeGetStorage(STORAGE_KEYS.voicePrefs), null);
    const voiceName = raw && typeof raw.voiceName === 'string' ? raw.voiceName.trim() : '';
    const rate = raw && raw.rate != null ? normalizeSpeechRate(raw.rate) : DEFAULT_SPEECH_RATE;
    return { voiceName, rate };
  }

  function setVoicePrefs(partial) {
    const current = getVoicePrefs();
    const next = {
      voiceName: partial && typeof partial.voiceName === 'string' ? partial.voiceName.trim() : current.voiceName,
      rate: partial && partial.rate != null ? normalizeSpeechRate(partial.rate) : current.rate
    };
    safeSetStorage(STORAGE_KEYS.voicePrefs, JSON.stringify(next));
    return next;
  }

  function isTurkishVoice(voice) {
    if (!voice || typeof voice.lang !== 'string') return false;
    const lang = voice.lang.trim().toLowerCase().replace('_', '-');
    return lang === 'tr' || lang.startsWith('tr-');
  }

  function scoreTurkishVoice(voice) {
    if (!isTurkishVoice(voice)) return -9999;
    const name = String(voice.name || '').trim();
    const uri = String(voice.voiceURI || '').trim();
    const label = `${name} ${uri}`.toLowerCase();
    const lang = String(voice.lang || '').trim().toLowerCase().replace('_', '-');

    let score = lang === 'tr-tr' ? 10 : 5;
    let hasHighPriority = false;

    const highKeywords = [
      ['natural', 45],
      ['neural', 45],
      ['online', 35],
      ['premium', 35],
      ['enhanced', 35],
      ['gelişmiş', 35],
      ['gelismis', 35],
      ['siri', 30],
      ['google türkçe', 30],
      ['google turkce', 30],
      ['emel', 25],
      ['yelda', 25]
    ];

    for (let i = 0; i < highKeywords.length; i++) {
      const [kw, pts] = highKeywords[i];
      if (label.includes(kw)) {
        score += pts;
        hasHighPriority = true;
      }
    }

    if (!hasHighPriority && label.includes('google')) {
      score += 20;
      hasHighPriority = true;
    }

    if (label.includes('compact')) score -= 60;
    if (label.includes('espeak')) score -= 80;
    if (label.includes('robotic')) score -= 80;

    if (!name) {
      score -= 40;
    } else if (!hasHighPriority && voice.localService === true) {
      score -= 5;
    }

    if (voice.localService === false && !label.includes('compact') && !label.includes('espeak')) {
      score += 5;
    }
    if (voice.default === true) score += 2;

    return score;
  }

  function rankTurkishVoices(voicesInput) {
    let voices = Array.isArray(voicesInput) ? voicesInput : null;
    if (!voices) {
      if (!('speechSynthesis' in window) || typeof window.speechSynthesis.getVoices !== 'function') {
        return [];
      }
      voices = window.speechSynthesis.getVoices() || [];
    }
    return voices
      .filter(isTurkishVoice)
      .map((voice, idx) => ({ voice, score: scoreTurkishVoice(voice), idx }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const nameA = String((a.voice && a.voice.name) || '');
        const nameB = String((b.voice && b.voice.name) || '');
        const cmp = nameA.localeCompare(nameB, 'tr');
        return cmp !== 0 ? cmp : a.idx - b.idx;
      })
      .map((entry) => entry.voice);
  }

  function getTurkishVoices(voicesInput) {
    return rankTurkishVoices(voicesInput);
  }

  function hasHighQualityTurkishVoice(voicesInput) {
    const ranked = rankTurkishVoices(voicesInput);
    return ranked.some((v) => scoreTurkishVoice(v) >= 25);
  }

  function pickBestTurkishVoice(voicesInput) {
    const ranked = rankTurkishVoices(voicesInput);
    if (ranked.length === 0) {
      cachedTurkishVoice = null;
      return null;
    }
    const prefs = getVoicePrefs();
    let chosen = null;
    if (prefs.voiceName) {
      chosen = ranked.find((v) => String((v && v.name) || '').trim() === prefs.voiceName) || null;
    }
    if (!chosen) {
      chosen = ranked[0];
    }
    cachedTurkishVoice = chosen;
    return chosen;
  }

  function handleVoicesChanged() {
    pickBestTurkishVoice();
    if (typeof onVoicesUpdateCb === 'function') {
      try { onVoicesUpdateCb(); } catch (e) {}
    }
  }

  function setupVoicesListener() {
    if (!('speechSynthesis' in window)) return;
    pickBestTurkishVoice();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
      } else if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
      }
    } catch (e) {}
  }

  setupVoicesListener();

  function pickSupportedAudioMimeType() {
    if (typeof window.MediaRecorder !== 'function') return '';
    if (typeof window.MediaRecorder.isTypeSupported !== 'function') return '';
    for (let i = 0; i < AUDIO_MIME_CANDIDATES.length; i++) {
      const candidate = AUDIO_MIME_CANDIDATES[i];
      try {
        if (window.MediaRecorder.isTypeSupported(candidate)) {
          return candidate;
        }
      } catch (e) {}
    }
    return '';
  }

  function supportsAudioRecording() {
    return Boolean(
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      typeof window.MediaRecorder === 'function'
    );
  }

  function normalizeAudioMimeType(rawMime) {
    const clean = String(rawMime || '').split(';')[0].trim().toLowerCase();
    return clean || 'audio/webm';
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const idx = result.indexOf(',');
        const payload = idx >= 0 ? result.slice(idx + 1) : '';
        if (!payload) {
          reject(new Error('Ses verisi okunamadı.'));
          return;
        }
        resolve(payload);
      };
      reader.onerror = () => reject(new Error('Ses verisi dönüştürülemedi.'));
      reader.readAsDataURL(blob);
    });
  }

  function startAudioRecording({ onStart, onTick, onComplete, onCancel, onError, fallbackInputEl } = {}) {
    const focusFallback = () => {
      if (fallbackInputEl && typeof fallbackInputEl.focus === 'function') {
        try { fallbackInputEl.focus(); } catch (e) {}
      }
    };

    if (!supportsAudioRecording()) {
      focusFallback();
      if (typeof onError === 'function') {
        onError({
          code: 'unsupported',
          message: `Bu tarayıcıda ses kaydı desteklenmiyor. ${IPHONE_DICTATION_HINT}`
        });
      }
      return { supported: false, stop() {}, cancel() {} };
    }

    let recorder = null;
    let stream = null;
    let tickTimer = null;
    let cancelled = false;
    let stopped = false;
    let startedAt = 0;
    const chunks = [];

    const cleanup = () => {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      if (stream && typeof stream.getTracks === 'function') {
        stream.getTracks().forEach((track) => {
          try { track.stop(); } catch (e) {}
        });
      }
      stream = null;
    };

    const stop = () => {
      if (stopped) return;
      stopped = true;
      if (recorder && recorder.state && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (e) { cleanup(); }
      } else {
        cleanup();
      }
    };

    const cancel = () => {
      cancelled = true;
      if (stopped) {
        cleanup();
        return;
      }
      stopped = true;
      if (recorder && recorder.state && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (e) { cleanup(); }
      } else {
        cleanup();
        if (typeof onCancel === 'function') onCancel();
      }
    };

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then((acquiredStream) => {
        if (cancelled) {
          acquiredStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
          if (typeof onCancel === 'function') onCancel();
          return;
        }
        stream = acquiredStream;
        const selectedMime = pickSupportedAudioMimeType();
        try {
          recorder = selectedMime
            ? new window.MediaRecorder(stream, { mimeType: selectedMime })
            : new window.MediaRecorder(stream);
        } catch (err) {
          recorder = new window.MediaRecorder(stream);
        }

        recorder.ondataavailable = (event) => {
          if (event && event.data && event.data.size > 0) {
            chunks.push(event.data);
          }
        };

        recorder.onerror = (event) => {
          cleanup();
          focusFallback();
          if (typeof onError === 'function') {
            onError({
              code: (event && event.error && event.error.name) || 'recorder_error',
              message: 'Ses kaydı sırasında hata oluştu. Aşağıya klavye veya dikte ile yazabilirsin.'
            });
          }
        };

        recorder.onstop = () => {
          const durationSec = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
          const rawMime = (recorder && recorder.mimeType) || selectedMime || 'audio/webm';
          cleanup();
          if (cancelled) {
            if (typeof onCancel === 'function') onCancel();
            return;
          }
          const blob = new Blob(chunks, { type: rawMime });
          if (!blob.size) {
            if (typeof onError === 'function') {
              onError({
                code: 'empty_audio',
                message: 'Ses kaydı boş görünüyor. Tekrar dene veya yazarak sor.'
              });
            }
            return;
          }
          const mimeType = normalizeAudioMimeType(rawMime || blob.type);
          blobToBase64(blob)
            .then((base64Data) => {
              if (typeof onComplete === 'function') {
                onComplete({ base64Data, mimeType, durationSec });
              }
            })
            .catch(() => {
              if (typeof onError === 'function') {
                onError({
                  code: 'encode_failed',
                  message: 'Ses kaydı işlenemedi. Tekrar dene veya yazarak sor.'
                });
              }
            });
        };

        startedAt = Date.now();
        recorder.start();
        if (typeof onStart === 'function') onStart();
        if (typeof onTick === 'function') {
          onTick(0);
          tickTimer = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startedAt) / 1000);
            onTick(elapsed);
          }, 1000);
        }
      })
      .catch((err) => {
        cleanup();
        focusFallback();
        const code = (err && err.name) || 'mic_error';
        let message = 'Mikrofon başlatılamadı. Aşağıya klavye veya dikte ile yazabilirsin.';
        if (code === 'NotAllowedError' || code === 'PermissionDeniedError' || code === 'SecurityError') {
          message = 'Mikrofon izni reddedildi. Tarayıcı adres çubuğundan mikrofon izni ver veya aşağıya klavye/dikte ile yaz.';
        } else if (code === 'NotFoundError' || code === 'DevicesNotFoundError') {
          message = 'Mikrofon bulunamadı. Aşağıya klavye veya dikte ile yazabilirsin.';
        }
        if (typeof onError === 'function') {
          onError({ code, message });
        }
      });

    return { supported: true, stop, cancel };
  }

  function supportsRecognition() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function startListening({ lang = 'tr-TR', onResult, onEnd, onError, fallbackInputEl } = {}) {
    if (!supportsRecognition()) {
      if (fallbackInputEl && typeof fallbackInputEl.focus === 'function') {
        try { fallbackInputEl.focus(); } catch (e) {}
      }
      if (typeof onError === 'function') {
        onError({ code: 'unsupported', message: IPHONE_DICTATION_HINT });
      }
      return { supported: false, stop() {} };
    }

    if (activeRecognition) {
      try { activeRecognition.abort(); } catch (e) {}
      activeRecognition = null;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    try {
      recognition = new SpeechRec();
    } catch (err) {
      if (fallbackInputEl && typeof fallbackInputEl.focus === 'function') {
        try { fallbackInputEl.focus(); } catch (e) {}
      }
      if (typeof onError === 'function') {
        onError({ code: 'init_failed', message: IPHONE_DICTATION_HINT });
      }
      return { supported: false, stop() {} };
    }

    activeRecognition = recognition;
    recognition.lang = lang || 'tr-TR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      try {
        const res = event && event.results && event.results[0] && event.results[0][0];
        const transcript = res && typeof res.transcript === 'string' ? res.transcript.trim() : '';
        if (transcript && typeof onResult === 'function') {
          onResult(transcript, event);
        }
      } catch (e) {}
    };

    recognition.onerror = (event) => {
      const code = (event && event.error) || 'error';
      if (fallbackInputEl && typeof fallbackInputEl.focus === 'function') {
        try { fallbackInputEl.focus(); } catch (e) {}
      }
      let message = IPHONE_DICTATION_HINT;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        message = `Mikrofon izni verilmedi. ${IPHONE_DICTATION_HINT}`;
      } else if (code === 'no-speech') {
        message = 'Ses algılanamadı. Tekrar deneyebilir veya yazarak sorabilirsin.';
      }
      if (typeof onError === 'function') {
        onError({ code, message });
      }
    };

    recognition.onend = () => {
      if (activeRecognition === recognition) {
        activeRecognition = null;
      }
      if (typeof onEnd === 'function') {
        onEnd();
      }
    };

    try {
      recognition.start();
    } catch (err) {
      activeRecognition = null;
      if (fallbackInputEl && typeof fallbackInputEl.focus === 'function') {
        try { fallbackInputEl.focus(); } catch (e) {}
      }
      if (typeof onError === 'function') {
        onError({ code: 'start_failed', message: IPHONE_DICTATION_HINT });
      }
      return { supported: false, stop() {} };
    }

    return {
      supported: true,
      stop() {
        try {
          recognition.stop();
        } catch (e) {}
      }
    };
  }

  function prepareTextForSpeech(text) {
    let s = String(text || '');
    if (!s.trim()) return '';

    s = s
      .replace(/\r\n?/g, '\n')
      // Remove "Anladığım soru:" prefix (with or without microphone emoji)
      .replace(/^\s*(?:🎙️?\s*)?Anladığım soru\s*:\s*/i, '')
      // Remove fenced code blocks and inline code backticks
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`]*)`/g, '$1')
      // Remove URLs
      .replace(/https?:\/\/[^\s)]+/gi, ' ')
      .replace(/\bwww\.[^\s)]+/gi, ' ')
      // Convert markdown links/images to label text
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      // Remove markdown headings, blockquotes, list bullets, arrows, emphasis
      .replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/^\s*>\s?/gm, '')
      .replace(/^\s*[-*+•]\s+/gm, '')
      .replace(/[•→]/g, ' ')
      .replace(/\*\*|__|~~/g, '')
      .replace(/[*_#]/g, '')
      .replace(/\|/g, ', ');

    // Remove emojis and variation selectors / ZWJ
    try {
      s = s.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, ' ');
    } catch (e) {
      s = s.replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, ' ');
    }
    s = s.replace(/[\uFE0E\uFE0F\u200D]/g, '');

    // Expand common Turkish abbreviations and option labels
    s = s
      .replace(/(^|[\s(\["'])([A-E])\)\s*/g, '$1$2 şıkkı, ')
      .replace(/(^|[\s(\["',;:])vb\./gi, '$1ve benzeri')
      .replace(/(^|[\s(\["',;:])[öo]rn\./gi, '$1örneğin')
      .replace(/(^|[\s(\["',;:])dk\./gi, '$1dakika')
      .replace(/(^|[\s(\["',;:])sn\./gi, '$1saniye')
      .replace(/(^|[\s(\["',;:])vs\./gi, '$1vesaire')
      .replace(/(^|[\s(\["',;:])bkz\./gi, '$1bakınız');

    // Convert newlines into natural pauses without choppy mid-sentence breaks
    s = s
      .replace(/\n{2,}/g, (match, offset, full) => {
        const prev = full.slice(0, offset).trimEnd();
        const lastChar = prev.slice(-1);
        return /[.!?…,:;]/.test(lastChar) ? ' ' : '. ';
      })
      .replace(/\n/g, (match, offset, full) => {
        const prev = full.slice(0, offset).trimEnd();
        const lastChar = prev.slice(-1);
        return /[.!?…,:;]/.test(lastChar) ? ' ' : ', ';
      });

    return s
      .replace(/\s+([.,!?;:])/g, '$1')
      .replace(/,\s*,+/g, ',')
      .replace(/\.\s*\.+/g, '.')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripMarkdownForSpeech(text) {
    return prepareTextForSpeech(text);
  }

  function unlockSpeech() {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
      return false;
    }
    try {
      const utter = new window.SpeechSynthesisUtterance(' ');
      utter.volume = 0;
      utter.lang = 'tr-TR';
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
      if (window.speechSynthesis.paused && typeof window.speechSynthesis.resume === 'function') {
        window.speechSynthesis.resume();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function splitLongSegment(segment, maxLen) {
    const out = [];
    const text = String(segment || '').trim();
    if (!text) return out;
    if (text.length <= maxLen) {
      out.push(text);
      return out;
    }

    const clauseParts = text.match(/[^,;:]+(?:[,;:]+|$)/g) || [text];
    let current = '';

    const pushWords = (part) => {
      const words = part.trim().split(/\s+/).filter(Boolean);
      for (let w = 0; w < words.length; w++) {
        const word = words[w];
        if (!current) {
          if (word.length <= maxLen) {
            current = word;
          } else {
            for (let i = 0; i < word.length; i += maxLen) {
              out.push(word.slice(i, i + maxLen));
            }
          }
        } else if ((current + ' ' + word).length <= maxLen) {
          current += ' ' + word;
        } else {
          out.push(current);
          if (word.length <= maxLen) {
            current = word;
          } else {
            current = '';
            for (let i = 0; i < word.length; i += maxLen) {
              out.push(word.slice(i, i + maxLen));
            }
          }
        }
      }
    };

    for (let i = 0; i < clauseParts.length; i++) {
      const part = clauseParts[i].trim();
      if (!part) continue;
      if (!current) {
        if (part.length <= maxLen) {
          current = part;
        } else {
          pushWords(part);
        }
      } else if ((current + ' ' + part).length <= maxLen) {
        current += ' ' + part;
      } else {
        out.push(current);
        current = '';
        if (part.length <= maxLen) {
          current = part;
        } else {
          pushWords(part);
        }
      }
    }
    if (current) out.push(current);
    return out;
  }

  function splitTextForSpeech(text, maxLen = DEFAULT_SPEECH_MAX_LEN) {
    const cleaned = prepareTextForSpeech(text);
    if (!cleaned) return [];
    const limit = Number(maxLen) > 20 ? Math.floor(Number(maxLen)) : DEFAULT_SPEECH_MAX_LEN;
    if (cleaned.length <= limit) return [cleaned];

    const sentences = cleaned.match(/[^.!?…]+(?:[.!?…]+|$)/g) || [cleaned];
    const chunks = [];
    let current = '';

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim();
      if (!sentence) continue;
      if (!current) {
        if (sentence.length <= limit) {
          current = sentence;
        } else {
          chunks.push(...splitLongSegment(sentence, limit));
        }
      } else if ((current + ' ' + sentence).length <= limit) {
        current += ' ' + sentence;
      } else {
        chunks.push(current);
        current = '';
        if (sentence.length <= limit) {
          current = sentence;
        } else {
          chunks.push(...splitLongSegment(sentence, limit));
        }
      }
    }
    if (current) chunks.push(current);
    return chunks.filter(Boolean);
  }

  function stopSpeaking() {
    speakSessionId += 1;
    if (speakDelayTimer) {
      clearTimeout(speakDelayTimer);
      speakDelayTimer = null;
    }
    activeUtterances = [];
    setSpeakingActive(false);
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function speak(text, { rate, pitch, onEnd, onStart } = {}) {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    const chunks = splitTextForSpeech(text, DEFAULT_SPEECH_MAX_LEN);
    if (chunks.length === 0) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }

    stopSpeaking();
    const mySession = ++speakSessionId;
    const prefs = getVoicePrefs();
    const effectiveRate = Number(rate) > 0 ? normalizeSpeechRate(rate) : prefs.rate;
    const effectivePitch = Number(pitch) > 0 ? Number(pitch) : DEFAULT_SPEECH_PITCH;

    setSpeakingActive(true);
    if (typeof onStart === 'function') {
      try { onStart(); } catch (e) {}
    }

    const speakChunkAt = (index) => {
      if (mySession !== speakSessionId) return;
      if (index >= chunks.length) {
        activeUtterances = [];
        setSpeakingActive(false);
        if (typeof onEnd === 'function') onEnd();
        return;
      }

      try {
        const utter = new window.SpeechSynthesisUtterance(chunks[index]);
        const trVoice = pickBestTurkishVoice() || cachedTurkishVoice;
        utter.lang = (trVoice && trVoice.lang) ? trVoice.lang : 'tr-TR';
        utter.rate = effectiveRate;
        utter.pitch = effectivePitch;
        if (trVoice) utter.voice = trVoice;

        activeUtterances.push(utter);

        utter.onend = () => {
          if (mySession !== speakSessionId) return;
          speakChunkAt(index + 1);
        };
        utter.onerror = () => {
          if (mySession !== speakSessionId) return;
          activeUtterances = [];
          setSpeakingActive(false);
          if (typeof onEnd === 'function') onEnd();
        };

        window.speechSynthesis.speak(utter);
      } catch (e) {
        if (mySession !== speakSessionId) return;
        activeUtterances = [];
        setSpeakingActive(false);
        if (typeof onEnd === 'function') onEnd();
      }
    };

    speakDelayTimer = setTimeout(() => {
      speakDelayTimer = null;
      if (mySession !== speakSessionId) return;
      speakChunkAt(0);
    }, 60);

    return true;
  }

  function isSpeaking() {
    return speakingActive;
  }

  function getAutoRead() {
    const raw = safeGetStorage(STORAGE_KEYS.autoRead);
    if (raw === null || raw === undefined || raw === '') return true;
    return raw !== '0';
  }

  function setAutoRead(enabled) {
    const on = !!enabled;
    safeSetStorage(STORAGE_KEYS.autoRead, on ? '1' : '0');
    return on;
  }

  window.YksVoice = {
    supportsRecognition,
    startListening,
    supportsAudioRecording,
    pickSupportedAudioMimeType,
    startAudioRecording,
    unlockSpeech,
    prepareTextForSpeech,
    splitTextForSpeech,
    speak,
    stopSpeaking,
    isSpeaking,
    stripMarkdownForSpeech,
    getTurkishVoices,
    rankTurkishVoices,
    pickBestTurkishVoice,
    hasHighQualityTurkishVoice,
    getVoicePrefs,
    setVoicePrefs,
    getAutoRead,
    setAutoRead
  };

  // =========================================================================
  // 3. VOICE & TEXT MEB / TDK TUTOR (#v17VoiceTutorSlot)
  // =========================================================================

  let tutorState = {
    expanded: true,
    loading: false,
    listening: false,
    recording: false,
    recordingSec: 0,
    activeListener: null,
    activeRecorder: null,
    lastAnswerText: '',
    lastModelUsed: '',
    lastPrompt: '',
    lastContextKey: null,
    homeParent: null,
    homeAnchor: null,
    dockedInQuiz: false,
    domRendered: false
  };

  function loadPinnedNotes() {
    return safeParseJSON(safeGetStorage(STORAGE_KEYS.pinnedNotes), {});
  }

  function savePinnedNotes(notesObj) {
    return safeSetStorage(STORAGE_KEYS.pinnedNotes, JSON.stringify(notesObj || {}));
  }

  function getPinnedNote(questionKey) {
    if (!questionKey) return null;
    const all = loadPinnedNotes();
    return all[questionKey] || null;
  }

  function setPinnedNote(questionKey, note, ctx) {
    if (!questionKey || !note) return false;
    const all = loadPinnedNotes();
    all[questionKey] = {
      note: String(note).trim(),
      updatedAt: new Date().toISOString(),
      subject: ctx && ctx.ders ? ctx.ders : '',
      topic: ctx && ctx.konu ? ctx.konu : ''
    };
    return savePinnedNotes(all);
  }

  function deletePinnedNote(questionKey) {
    if (!questionKey) return false;
    const all = loadPinnedNotes();
    if (!(questionKey in all)) return false;
    delete all[questionKey];
    return savePinnedNotes(all);
  }

  function isQuizCardActive() {
    const viewQuiz = document.getElementById('view-quiz');
    const card = document.getElementById('quizCardContainer');
    if (!viewQuiz || !card) return false;
    if (viewQuiz.classList.contains('hidden')) return false;
    if (card.classList.contains('hidden')) return false;
    const viewStudy = document.getElementById('view-study');
    if (viewStudy && viewStudy.classList.contains('hidden')) return false;
    return true;
  }

  function getActiveQuestionContext() {
    if (!isQuizCardActive()) {
      return {
        isQuestion: false,
        key: null,
        sinav: '',
        ders: '',
        konu: '',
        soru: '',
        siklar: [],
        aciklama: ''
      };
    }

    const qTextEl = document.getElementById('qText');
    const soru = qTextEl ? qTextEl.textContent.trim() : '';
    if (!soru) {
      return {
        isQuestion: false,
        key: null,
        sinav: '',
        ders: '',
        konu: '',
        soru: '',
        siklar: [],
        aciklama: ''
      };
    }

    const imgWrap = document.getElementById('qImageWrap');
    const rawId = imgWrap && imgWrap.dataset ? String(imgWrap.dataset.activeQid || '').trim() : '';
    const key = rawId || `q_${hashString(soru)}`;

    const sinav = (document.getElementById('qSinavBadge')?.textContent || '').trim();
    const ders = (document.getElementById('qDersBadge')?.textContent || '').trim();
    const konu = (document.getElementById('qKonuBadge')?.textContent || '').trim();

    const optButtons = Array.from(document.querySelectorAll('#qOptionsList [data-opt]'));
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const siklar = optButtons.map((btn, idx) => {
      const letter = letters[idx] || String(idx + 1);
      const spans = btn.querySelectorAll('span');
      const text = spans.length >= 2 ? spans[1].textContent.trim() : btn.textContent.trim();
      const cls = btn.className || '';
      let stateTag = '';
      if (cls.includes('border-emerald-500')) stateTag = ' [DOĞRU ŞIK]';
      else if (cls.includes('border-rose-500')) stateTag = ' [ÖĞRENCİNİN YANLIŞ SEÇİMİ]';
      else if (cls.includes('border-indigo-500')) stateTag = ' [SEÇİLİ]';
      return `${letter}) ${text}${stateTag}`;
    });

    const fbEl = document.getElementById('qFeedbackArea');
    const aciklama = fbEl && !fbEl.classList.contains('hidden')
      ? fbEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 1200)
      : '';

    return {
      isQuestion: true,
      key,
      sinav,
      ders,
      konu,
      soru,
      siklar,
      aciklama
    };
  }

  function buildTutorPrompt(userQuestion, ctx) {
    if (!ctx.isQuestion) {
      return `Öğrenci sorusu (Genel YKS 2027 EA Hocası):\n${userQuestion}`;
    }
    const lines = [
      'Aşağıdaki YKS sorusu üzerinde çalışan öğrenciye yardımcı ol:',
      `Ders/Konu: ${[ctx.sinav, ctx.ders, ctx.konu].filter(Boolean).join(' • ') || 'YKS EA'}`,
      `Soru: ${ctx.soru}`
    ];
    if (ctx.siklar.length > 0) {
      lines.push('Şıklar:');
      ctx.siklar.forEach((s) => lines.push(`- ${s}`));
    }
    if (ctx.aciklama) {
      lines.push(`Mevcut çözüm notu: ${ctx.aciklama}`);
    }
    lines.push('');
    lines.push(`Öğrencinin isteği: ${userQuestion}`);
    return lines.join('\n');
  }

  function buildAudioTutorPrompt(ctx) {
    const lines = [];
    if (ctx && ctx.isQuestion) {
      lines.push('Aşağıdaki YKS sorusu üzerinde çalışan öğrenci sana sesli bir soru sordu:');
      lines.push(`Ders/Konu: ${[ctx.sinav, ctx.ders, ctx.konu].filter(Boolean).join(' • ') || 'YKS EA'}`);
      lines.push(`Soru: ${ctx.soru}`);
      if (ctx.siklar.length > 0) {
        lines.push('Şıklar:');
        ctx.siklar.forEach((s) => lines.push(`- ${s}`));
      }
      if (ctx.aciklama) {
        lines.push(`Mevcut çözüm notu: ${ctx.aciklama}`);
      }
      lines.push('');
    } else {
      lines.push('Öğrenci Genel YKS 2027 EA Hocasına sesli bir soru sordu.');
    }
    lines.push('Öğrenci sorusunu ekteki Türkçe ses kaydıyla sordu. Önce "🎙️ Anladığım soru: ..." şeklinde 1 satırla ne sorduğunu kısaca özetle, ardından doğrudan net, kısa ve sesli okumaya uygun Türkçe cevabı ver.');
    return lines.join('\n');
  }

  function formatRecDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mins = Math.floor(s / 60);
    const rem = String(s % 60).padStart(2, '0');
    return `${mins}:${rem}`;
  }

  function buildYouTubeSearchUrl(ctx, userPrompt) {
    const baseParts = [];
    if (ctx && ctx.isQuestion) {
      if (ctx.ders) baseParts.push(ctx.ders);
      if (ctx.konu) baseParts.push(ctx.konu);
      else if (ctx.soru) baseParts.push(ctx.soru.slice(0, 60));
    } else if (userPrompt) {
      baseParts.push(userPrompt.slice(0, 70));
    } else {
      baseParts.push('YKS 2027 Edebiyat Tarih Coğrafya');
    }
    baseParts.push('YKS MEB');
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(baseParts.join(' '))}`;
  }

  function setTutorStatus(message, tone) {
    const el = document.getElementById('v17TutorStatus');
    if (!el) return;
    if (!message) {
      el.textContent = '';
      el.className = 'hidden text-[14px] leading-snug';
      return;
    }
    let colorCls = 'text-slate-600 dark:text-slate-300';
    if (tone === 'error') colorCls = 'text-rose-700 dark:text-rose-300 font-semibold';
    else if (tone === 'success') colorCls = 'text-emerald-700 dark:text-emerald-300 font-semibold';
    else if (tone === 'active') colorCls = 'text-indigo-700 dark:text-indigo-300 font-semibold';
    el.className = `text-[14px] leading-snug ${colorCls}`;
    el.textContent = message;
  }

  function updateAutoReadButtonUI() {
    const btn = document.getElementById('v17AutoReadToggle');
    if (!btn) return;
    const on = window.YksVoice.getAutoRead();
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.className = on
      ? 'min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-[15px] font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
      : 'min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';
    btn.textContent = on ? '🔊 Otomatik Oku: Açık' : '🔊 Otomatik Sesli Oku';
  }

  function updateMicButtonUI() {
    const btn = document.getElementById('v17MicBtn');
    if (!btn) return;
    if (tutorState.recording) {
      btn.className = 'min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-rose-700';
      btn.textContent = `⏹️ Kaydı Bitir & Gönder (${formatRecDuration(tutorState.recordingSec)})`;
    } else if (tutorState.listening) {
      btn.className = 'min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-rose-700';
      btn.textContent = '🔴 Dinleniyor...';
    } else {
      btn.className = 'min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-[15px] font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:bg-indigo-900/60';
      btn.textContent = '🎙️ Konuş';
    }
  }

  function updateAnswerSpeakButtonUI() {
    const btn = document.getElementById('v17SpeakAnswerBtn');
    if (!btn) return;
    if (window.YksVoice.isSpeaking()) {
      btn.className = 'min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-rose-700';
      btn.textContent = '⏹️ Durdur';
    } else {
      btn.className = 'min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-emerald-700';
      btn.textContent = '🔊 Cevabı Sesli Dinle';
    }
  }

  onSpeakingChangeCb = () => {
    updateAnswerSpeakButtonUI();
  };

  function updateTutorContextUI() {
    const ctx = getActiveQuestionContext();
    const badge = document.getElementById('v17TutorContextBadge');
    if (badge) {
      if (ctx.isQuestion) {
        const label = [ctx.ders, ctx.konu].filter(Boolean).join(' • ') || 'Aktif Soru';
        badge.textContent = `📌 ${label}`;
        badge.className = 'inline-flex max-w-full items-center rounded-full bg-indigo-100 px-3 py-1 text-[13px] font-bold text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 break-words';
      } else {
        badge.textContent = 'Genel YKS 2027 EA Hocası';
        badge.className = 'inline-flex max-w-full items-center rounded-full bg-slate-100 px-3 py-1 text-[13px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      }
    }

    const ytBtn = document.getElementById('v17ShortcutYoutube');
    if (ytBtn) {
      ytBtn.href = buildYouTubeSearchUrl(ctx, tutorState.lastPrompt);
    }

    const pinBtn = document.getElementById('v17ShortcutPin');
    if (pinBtn) {
      pinBtn.disabled = !ctx.isQuestion || !tutorState.lastAnswerText;
      pinBtn.title = ctx.isQuestion
        ? 'Bu açıklamayı aktif soruya sabitler'
        : 'Not sabitlemek için bir soru açık olmalı';
    }

    const pinnedBox = document.getElementById('v17PinnedNoteBox');
    const pinnedText = document.getElementById('v17PinnedNoteText');
    if (pinnedBox && pinnedText) {
      const saved = ctx.isQuestion ? getPinnedNote(ctx.key) : null;
      if (saved && saved.note) {
        pinnedText.innerHTML = formatAnswerHtml(saved.note);
        pinnedBox.classList.remove('hidden');
      } else {
        pinnedText.innerHTML = '';
        pinnedBox.classList.add('hidden');
      }
    }

    if (tutorState.lastContextKey !== ctx.key) {
      tutorState.lastContextKey = ctx.key;
    }
  }

  function renderTutorShell() {
    const slot = document.getElementById('v17VoiceTutorSlot');
    if (!slot) return;
    slot.classList.remove('hidden');

    if (!tutorState.homeParent) {
      tutorState.homeParent = slot.parentNode;
      tutorState.homeAnchor = slot.nextSibling;
    }

    if (tutorState.domRendered) {
      updateTutorContextUI();
      return;
    }

    slot.innerHTML = `
      <div class="w-full min-w-0 rounded-2xl border border-violet-200/80 bg-white shadow-sm dark:border-violet-900/50 dark:bg-slate-900">
        <button id="v17TutorHeaderBtn" type="button" aria-expanded="true" class="flex min-h-[56px] w-full flex-wrap items-center justify-between gap-2.5 px-5 py-4 text-left transition hover:bg-violet-50/50 dark:hover:bg-slate-800/60 rounded-t-2xl">
          <div class="flex min-w-0 flex-wrap items-center gap-2.5">
            <span class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">🎙️ Sesli &amp; Yazılı MEB / TDK Hocası</span>
            <span id="v17TutorContextBadge" class="inline-flex max-w-full items-center rounded-full bg-slate-100 px-3 py-1 text-[13px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">Genel YKS 2027 EA Hocası</span>
          </div>
          <span id="v17TutorChevron" class="shrink-0 text-[15px] font-bold text-violet-700 dark:text-violet-300">Gizle ▲</span>
        </button>

        <div id="v17TutorBody" class="space-y-4 border-t border-slate-100 px-5 pb-5 pt-4 dark:border-slate-800">
          <!-- Pinned Note Display (auto-shown when active question has a pinned note) -->
          <div id="v17PinnedNoteBox" class="hidden rounded-xl border border-amber-300/80 bg-amber-50/90 p-4 dark:border-amber-800/70 dark:bg-amber-950/40">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[15px] font-extrabold text-amber-900 dark:text-amber-200">📌 Bu Soruya Sabitlenen Hoca Notu</span>
              <button id="v17DeletePinnedBtn" type="button" class="min-h-[38px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-[14px] font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200">
                Notu Kaldır
              </button>
            </div>
            <div id="v17PinnedNoteText" class="mt-2 text-[15px] sm:text-base leading-relaxed text-amber-950 dark:text-amber-100 break-words"></div>
          </div>

          <!-- Preset Prompt Chips -->
          <div class="flex flex-wrap gap-2">
            <button type="button" data-v17-chip="Neden bu şık doğru? Kısa ve net açıkla." class="v17-chip min-h-[44px] rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-2 text-[15px] font-bold text-violet-800 transition hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200 dark:hover:bg-violet-900/60">
              Neden bu şık doğru?
            </button>
            <button type="button" data-v17-chip="Diğer şıklar neden yanlış? Her birini kısaca ayırt et." class="v17-chip min-h-[44px] rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-2 text-[15px] font-bold text-violet-800 transition hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200 dark:hover:bg-violet-900/60">
              Diğer şıklar neden yanlış?
            </button>
            <button type="button" data-v17-chip="Bu sorunun mantığını 2 cümlede özetle." class="v17-chip min-h-[44px] rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-2 text-[15px] font-bold text-violet-800 transition hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200 dark:hover:bg-violet-900/60">
              2 cümlede özetle
            </button>
          </div>

          <!-- Input Box -->
          <div>
            <label for="v17TutorInput" class="block text-[14px] font-bold text-slate-600 dark:text-slate-300">
              Sorunu yaz veya mikrofonla söyle
            </label>
            <textarea id="v17TutorInput" rows="2" placeholder="Örn: Bu sorudaki yazım kuralını TDK'ye göre açıklar mısın?" class="mt-1.5 min-h-[60px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] sm:text-base leading-relaxed text-slate-900 placeholder-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"></textarea>
          </div>

          <p id="v17TutorStatus" class="hidden text-[14px] leading-snug"></p>

          <!-- Action Controls -->
          <div class="flex flex-wrap items-center gap-2">
            <button id="v17MicBtn" type="button" class="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-[15px] font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
              🎙️ Konuş
            </button>
            <button id="v17SendBtn" type="button" class="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60">
              Gönder
            </button>
            <button id="v17AutoReadToggle" type="button" aria-pressed="false" class="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              🔊 Otomatik Sesli Oku
            </button>
            <button id="v17StopBtn" type="button" class="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              ⏹️ Durdur
            </button>
          </div>

          <!-- Voice & Speed Toolbar -->
          <div class="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
            <div class="flex flex-wrap items-center gap-2">
              <select id="v17VoiceSelect" aria-label="Türkçe Ses Seçimi" class="min-h-[44px] min-w-0 flex-1 basis-[180px] max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[14px] font-semibold text-slate-800 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="">Varsayılan Türkçe Ses</option>
              </select>
              <div class="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900" role="group" aria-label="Okuma Hızı">
                <button type="button" data-v17-rate="0.9" class="v17-rate-btn min-h-[44px] rounded-lg px-3 text-[14px] font-bold transition">0.9x</button>
                <button type="button" data-v17-rate="1.0" class="v17-rate-btn min-h-[44px] rounded-lg px-3 text-[14px] font-bold transition">1.0x</button>
                <button type="button" data-v17-rate="1.15" class="v17-rate-btn min-h-[44px] rounded-lg px-3 text-[14px] font-bold transition">1.15x</button>
              </div>
              <button id="v17TestVoiceBtn" type="button" class="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-[14px] font-bold text-violet-800 transition hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200">
                🔊 Sesi Dene
              </button>
            </div>
            <p id="v17VoiceQualityHint" class="hidden mt-2 text-[12px] leading-snug text-slate-500 dark:text-slate-400">
              Daha akıcı ses için iPhone'da Ayarlar → Erişilebilirlik → Sesli İçerik → Sesler → Türkçe → Yelda (Gelişmiş) indirebilirsin.
            </p>
          </div>

          <!-- Answer Area -->
          <div id="v17TutorAnswerWrap" class="hidden space-y-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 sm:p-5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[15px] font-extrabold text-emerald-900 dark:text-emerald-200">MEB / TDK Hoca Yanıtı</span>
              <span id="v17TutorModelBadge" class="rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-slate-600 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"></span>
            </div>
            <div>
              <button id="v17SpeakAnswerBtn" type="button" class="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-emerald-700">
                🔊 Cevabı Sesli Dinle
              </button>
            </div>
            <div id="v17TutorAnswerText" class="text-[15px] sm:text-base leading-relaxed text-slate-900 dark:text-slate-100 break-words"></div>

            <!-- 4 Shortcut Buttons -->
            <div class="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
              <a id="v17ShortcutTdk" href="https://sozluk.gov.tr/" target="_blank" rel="noopener noreferrer" class="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
                📖 TDK'de Doğrula
              </a>
              <a id="v17ShortcutMeb" href="https://ogmmateryal.eba.gov.tr/YKSHazirlik" target="_blank" rel="noopener noreferrer" class="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
                🏫 MEB/OGM'de Ara
              </a>
              <a id="v17ShortcutYoutube" href="https://www.youtube.com/results?search_query=YKS+2027+MEB" target="_blank" rel="noopener noreferrer" class="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[15px] font-bold text-rose-800 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                🎬 YouTube / MEB Video
              </a>
              <button id="v17ShortcutPin" type="button" class="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-[15px] font-bold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                📌 Notu Soruya Sabitle
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    tutorState.domRendered = true;
    onVoicesUpdateCb = updateVoiceControlsUI;
    bindTutorEvents();
    updateAutoReadButtonUI();
    updateVoiceControlsUI();
    updateMicButtonUI();
    updateAnswerSpeakButtonUI();
    updateTutorContextUI();
  }

  function updateVoiceControlsUI() {
    const selectEl = document.getElementById('v17VoiceSelect');
    const hintEl = document.getElementById('v17VoiceQualityHint');
    const prefs = window.YksVoice.getVoicePrefs();
    const voices = window.YksVoice.getTurkishVoices();
    const bestVoice = window.YksVoice.pickBestTurkishVoice();

    if (selectEl) {
      if (voices.length === 0) {
        selectEl.innerHTML = '<option value="">Varsayılan Türkçe Ses</option>';
      } else {
        selectEl.innerHTML = voices
          .map((v) => {
            const name = String(v.name || 'Türkçe Ses');
            const lang = String(v.lang || 'tr-TR');
            return `<option value="${escapeHtml(name)}">${escapeHtml(name)} (${escapeHtml(lang)})</option>`;
          })
          .join('');
        const targetName = (prefs.voiceName && voices.some((v) => v.name === prefs.voiceName))
          ? prefs.voiceName
          : (bestVoice && bestVoice.name ? bestVoice.name : voices[0].name);
        if (targetName) selectEl.value = targetName;
      }
    }

    const activeRate = Number(prefs.rate) || DEFAULT_SPEECH_RATE;
    document.querySelectorAll('.v17-rate-btn').forEach((btn) => {
      const btnRate = Number(btn.getAttribute('data-v17-rate'));
      const isSelected = Math.abs(activeRate - btnRate) < 0.04;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.className = 'v17-rate-btn min-h-[44px] rounded-lg px-3 text-[14px] font-bold transition bg-violet-600 text-white shadow-sm';
      } else {
        btn.className = 'v17-rate-btn min-h-[44px] rounded-lg px-3 text-[14px] font-bold transition text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800';
      }
    });

    if (hintEl) {
      const hasQuality = window.YksVoice.hasHighQualityTurkishVoice();
      hintEl.classList.toggle('hidden', hasQuality);
    }
  }

  function showTutorAnswer(text, modelUsed, userPrompt) {
    const wrap = document.getElementById('v17TutorAnswerWrap');
    const textEl = document.getElementById('v17TutorAnswerText');
    const modelEl = document.getElementById('v17TutorModelBadge');
    if (!wrap || !textEl) return;

    tutorState.lastAnswerText = String(text || '').trim();
    tutorState.lastModelUsed = String(modelUsed || '');
    tutorState.lastPrompt = String(userPrompt || '');

    textEl.innerHTML = `<p>${formatAnswerHtml(tutorState.lastAnswerText)}</p>`;
    if (modelEl) {
      modelEl.textContent = tutorState.lastModelUsed || '';
    }
    wrap.classList.remove('hidden');
    updateTutorContextUI();

    if (window.YksVoice.getAutoRead() && tutorState.lastAnswerText) {
      window.YksVoice.speak(tutorState.lastAnswerText);
    }
  }

  async function askTutor(rawPrompt) {
    const input = document.getElementById('v17TutorInput');
    const sendBtn = document.getElementById('v17SendBtn');
    const questionText = String(rawPrompt != null ? rawPrompt : (input ? input.value : '')).trim();
    if (!questionText) {
      setTutorStatus('Önce bir soru yaz veya hazır çiplerden birine dokun.', 'error');
      if (input) input.focus();
      return;
    }

    if (input && rawPrompt != null) {
      input.value = questionText;
    }

    if (tutorState.loading) return;
    tutorState.loading = true;
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Düşünüyor...';
    }
    setTutorStatus('MEB / TDK Hocası yanıt hazırlıyor...', 'active');

    const ctx = getActiveQuestionContext();
    try {
      const result = await window.YksAI.generate({
        prompt: buildTutorPrompt(questionText, ctx),
        systemInstruction: SYSTEM_INSTRUCTION,
        feature: 'voice_tutor',
        temperature: 0.35,
        maxOutputTokens: 700,
        timeoutMs: 45000
      });
      showTutorAnswer(result.text, result.modelUsed, questionText);
      setTutorStatus(`Yanıt hazır (${result.modelUsed}).`, 'success');
    } catch (err) {
      setTutorStatus((err && err.message) || 'Yanıt alınamadı. Tekrar dene.', 'error');
    } finally {
      tutorState.loading = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Gönder';
      }
    }
  }

  async function askTutorWithAudio({ base64Data, mimeType }) {
    if (tutorState.loading) return;
    if (!base64Data) {
      setTutorStatus('Ses kaydı verisi boş. Tekrar dene veya yazarak sor.', 'error');
      return;
    }

    const sendBtn = document.getElementById('v17SendBtn');
    tutorState.loading = true;
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Dinliyor & Düşünüyor...';
    }
    setTutorStatus('🎧 Ses kaydın hocaya gönderiliyor...', 'active');

    const ctx = getActiveQuestionContext();
    try {
      const result = await window.YksAI.generate({
        parts: [
          { inlineData: { mimeType: mimeType || 'audio/webm', data: base64Data } },
          { text: buildAudioTutorPrompt(ctx) }
        ],
        systemInstruction: SYSTEM_INSTRUCTION,
        feature: 'voice_tutor',
        temperature: 0.35,
        maxOutputTokens: 700,
        timeoutMs: 45000
      });
      showTutorAnswer(result.text, result.modelUsed, 'Sesli soru');
      setTutorStatus(`Sesli sorun yanıtlandı (${result.modelUsed}).`, 'success');
    } catch (err) {
      setTutorStatus((err && err.message) || 'Sesli soru yanıtlanamadı. Tekrar dene.', 'error');
    } finally {
      tutorState.loading = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Gönder';
      }
    }
  }

  function bindTutorEvents() {
    const headerBtn = document.getElementById('v17TutorHeaderBtn');
    const bodyEl = document.getElementById('v17TutorBody');
    const chevronEl = document.getElementById('v17TutorChevron');
    const inputEl = document.getElementById('v17TutorInput');
    const micBtn = document.getElementById('v17MicBtn');
    const sendBtn = document.getElementById('v17SendBtn');
    const speakAnswerBtn = document.getElementById('v17SpeakAnswerBtn');
    const autoReadBtn = document.getElementById('v17AutoReadToggle');
    const stopBtn = document.getElementById('v17StopBtn');
    const voiceSelect = document.getElementById('v17VoiceSelect');
    const testVoiceBtn = document.getElementById('v17TestVoiceBtn');
    const pinBtn = document.getElementById('v17ShortcutPin');
    const deletePinBtn = document.getElementById('v17DeletePinnedBtn');

    if (headerBtn && bodyEl && chevronEl) {
      headerBtn.addEventListener('click', () => {
        tutorState.expanded = !tutorState.expanded;
        bodyEl.classList.toggle('hidden', !tutorState.expanded);
        headerBtn.setAttribute('aria-expanded', tutorState.expanded ? 'true' : 'false');
        chevronEl.textContent = tutorState.expanded ? 'Gizle ▲' : 'Aç ▼';
      });
    }

    document.querySelectorAll('.v17-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        window.YksVoice.unlockSpeech();
        const prompt = chip.getAttribute('data-v17-chip') || '';
        askTutor(prompt);
      });
    });

    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        window.YksVoice.unlockSpeech();
        askTutor();
      });
    }

    if (speakAnswerBtn) {
      speakAnswerBtn.addEventListener('click', () => {
        if (window.YksVoice.isSpeaking()) {
          window.YksVoice.stopSpeaking();
          setTutorStatus('Sesli okuma durduruldu.', 'info');
          return;
        }
        if (!tutorState.lastAnswerText) return;
        window.YksVoice.unlockSpeech();
        window.YksVoice.speak(tutorState.lastAnswerText);
      });
    }

    if (inputEl) {
      inputEl.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          window.YksVoice.unlockSpeech();
          askTutor();
        }
      });
    }

    if (micBtn) {
      micBtn.addEventListener('click', () => {
        window.YksVoice.unlockSpeech();

        if (tutorState.recording && tutorState.activeRecorder) {
          setTutorStatus('Ses kaydı işleniyor...', 'active');
          tutorState.activeRecorder.stop();
          return;
        }

        if (tutorState.listening && tutorState.activeListener) {
          tutorState.activeListener.stop();
          return;
        }

        if (window.YksVoice.supportsAudioRecording()) {
          window.YksVoice.stopSpeaking();
          setTutorStatus('Mikrofon izni isteniyor...', 'active');

          const handle = window.YksVoice.startAudioRecording({
            fallbackInputEl: inputEl,
            onStart: () => {
              tutorState.recording = true;
              tutorState.recordingSec = 0;
              updateMicButtonUI();
              setTutorStatus('🎙️ Kayıt başladı! Sorunu konuş, bitince "Kaydı Bitir & Gönder" butonuna bas.', 'active');
            },
            onTick: (sec) => {
              tutorState.recordingSec = sec;
              updateMicButtonUI();
            },
            onComplete: ({ base64Data, mimeType }) => {
              tutorState.recording = false;
              tutorState.recordingSec = 0;
              tutorState.activeRecorder = null;
              updateMicButtonUI();
              askTutorWithAudio({ base64Data, mimeType });
            },
            onCancel: () => {
              tutorState.recording = false;
              tutorState.recordingSec = 0;
              tutorState.activeRecorder = null;
              updateMicButtonUI();
              setTutorStatus('Ses kaydı iptal edildi.', 'info');
            },
            onError: ({ message }) => {
              tutorState.recording = false;
              tutorState.recordingSec = 0;
              tutorState.activeRecorder = null;
              updateMicButtonUI();
              setTutorStatus(message || IPHONE_DICTATION_HINT, 'error');
            }
          });

          if (handle && handle.supported) {
            tutorState.activeRecorder = handle;
          } else {
            tutorState.recording = false;
            tutorState.recordingSec = 0;
            tutorState.activeRecorder = null;
            updateMicButtonUI();
          }
          return;
        }

        tutorState.listening = true;
        updateMicButtonUI();
        setTutorStatus('Seni dinliyorum... Sorunu Türkçe olarak söyle.', 'active');

        const handle = window.YksVoice.startListening({
          lang: 'tr-TR',
          fallbackInputEl: inputEl,
          onResult: (transcript) => {
            if (inputEl) {
              inputEl.value = transcript;
              inputEl.focus();
            }
            setTutorStatus('Ses metne çevrildi. Gönder butonuna basabilirsin.', 'success');
          },
          onError: ({ message }) => {
            tutorState.listening = false;
            tutorState.activeListener = null;
            updateMicButtonUI();
            setTutorStatus(message || IPHONE_DICTATION_HINT, 'error');
          },
          onEnd: () => {
            tutorState.listening = false;
            tutorState.activeListener = null;
            updateMicButtonUI();
          }
        });

        if (handle && handle.supported) {
          tutorState.activeListener = handle;
        } else {
          tutorState.listening = false;
          tutorState.activeListener = null;
          updateMicButtonUI();
        }
      });
    }

    if (autoReadBtn) {
      autoReadBtn.addEventListener('click', () => {
        const next = window.YksVoice.setAutoRead(!window.YksVoice.getAutoRead());
        if (next) window.YksVoice.unlockSpeech();
        updateAutoReadButtonUI();
        notify(next ? 'Otomatik sesli okuma açıldı.' : 'Otomatik sesli okuma kapatıldı.', 'info');
      });
    }

    if (voiceSelect) {
      voiceSelect.addEventListener('change', () => {
        window.YksVoice.setVoicePrefs({ voiceName: voiceSelect.value || '' });
        window.YksVoice.pickBestTurkishVoice();
      });
    }

    document.querySelectorAll('.v17-rate-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextRate = Number(btn.getAttribute('data-v17-rate'));
        if (Number.isFinite(nextRate) && nextRate > 0) {
          window.YksVoice.setVoicePrefs({ rate: nextRate });
          updateVoiceControlsUI();
        }
      });
    });

    if (testVoiceBtn) {
      testVoiceBtn.addEventListener('click', () => {
        window.YksVoice.unlockSpeech();
        window.YksVoice.speak('Merhaba! Ben YKS Eşit Ağırlık hocan. Sorularını ve çözümlerini bu sesle akıcı şekilde okuyacağım.');
      });
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        window.YksVoice.stopSpeaking();
        if (tutorState.recording && tutorState.activeRecorder) {
          tutorState.activeRecorder.cancel();
        }
        if (tutorState.listening && tutorState.activeListener) {
          tutorState.activeListener.stop();
        }
        tutorState.recording = false;
        tutorState.recordingSec = 0;
        tutorState.activeRecorder = null;
        tutorState.listening = false;
        tutorState.activeListener = null;
        updateMicButtonUI();
        setTutorStatus('Ses durduruldu.', 'info');
      });
    }

    if (pinBtn) {
      pinBtn.addEventListener('click', () => {
        const ctx = getActiveQuestionContext();
        if (!ctx.isQuestion) {
          setTutorStatus('Not sabitlemek için bir quiz sorusu açık olmalı.', 'error');
          return;
        }
        if (!tutorState.lastAnswerText) {
          setTutorStatus('Önce hocadan bir açıklama al.', 'error');
          return;
        }
        const ok = setPinnedNote(ctx.key, tutorState.lastAnswerText, ctx);
        if (ok) {
          updateTutorContextUI();
          setTutorStatus('📌 Not bu soruya sabitlendi.', 'success');
          notify('Not soruya sabitlendi.', 'success');
        } else {
          setTutorStatus('Not kaydedilemedi (depolama dolu olabilir).', 'error');
        }
      });
    }

    if (deletePinBtn) {
      deletePinBtn.addEventListener('click', () => {
        const ctx = getActiveQuestionContext();
        if (ctx.isQuestion && deletePinnedNote(ctx.key)) {
          updateTutorContextUI();
          setTutorStatus('Sabitlenen not kaldırıldı.', 'info');
        }
      });
    }
  }

  let syncPending = false;
  function syncTutorDocking() {
    if (syncPending) return;
    syncPending = true;
    requestAnimationFrame(() => {
      syncPending = false;
      const slot = document.getElementById('v17VoiceTutorSlot');
      if (!slot) return;

      const quizActive = isQuizCardActive();
      const card = document.getElementById('quizCardContainer');
      const viewQuiz = document.getElementById('view-quiz');

      if (quizActive && card && viewQuiz) {
        if (slot.parentNode !== viewQuiz || slot.previousElementSibling !== card) {
          viewQuiz.insertBefore(slot, card.nextSibling);
          tutorState.dockedInQuiz = true;
        }
      } else if (tutorState.homeParent && slot.parentNode !== tutorState.homeParent) {
        const v20 = document.getElementById('v20ExamTimerSlot');
        if (v20 && v20.parentNode === tutorState.homeParent) {
          tutorState.homeParent.insertBefore(slot, v20);
        } else if (tutorState.homeAnchor && tutorState.homeAnchor.parentNode === tutorState.homeParent) {
          tutorState.homeParent.insertBefore(slot, tutorState.homeAnchor);
        } else {
          tutorState.homeParent.appendChild(slot);
        }
        tutorState.dockedInQuiz = false;
      }

      updateTutorContextUI();
    });
  }

  function setupObservers() {
    if (typeof MutationObserver !== 'function') return;
    const observer = new MutationObserver(() => {
      syncTutorDocking();
    });

    const targets = [
      { id: 'view-study', opts: { attributes: true, attributeFilter: ['class'] } },
      { id: 'view-quiz', opts: { attributes: true, attributeFilter: ['class'] } },
      { id: 'quizCardContainer', opts: { attributes: true, attributeFilter: ['class'] } },
      { id: 'qText', opts: { childList: true, characterData: true, subtree: true } },
      { id: 'qFeedbackArea', opts: { attributes: true, attributeFilter: ['class'], childList: true } }
    ];

    targets.forEach(({ id, opts }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el, opts);
    });
  }

  window.YksVoiceTutor = {
    ask: askTutor,
    getActiveQuestionContext,
    getPinnedNote,
    setPinnedNote,
    deletePinnedNote,
    refresh: syncTutorDocking,
    showAnswer: showTutorAnswer
  };

  function init() {
    renderQuotaCard();
    renderTutorShell();
    syncTutorDocking();
    setupObservers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
