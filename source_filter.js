(function () {
  'use strict';

  const STORAGE_KEY = 'yks_ea_source_filter_v1';
  const QUESTIONS_KEY = 'yks_ea_questions_v1';
  const MISTAKES_KEY = 'yks_ea_mistakes_v1';
  const STARRED_KEY = 'yks_ea_starred_v1';
  const NOTES_KEY = 'yks_ea_notes_v1';

  const DEFAULT_STATE = {
    activeTab: 'pdf',
    pdfSolveModes: {},
    aiSubjectFilter: 'all',
    aiSolveMode: 'unsolved',
    builtinSubjectFilter: 'all',
    builtinSolveMode: 'unsolved',
    solvedIds: {}
  };

  let editingGroupName = null;

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadState() {
    const saved = safeReadJSON(STORAGE_KEY, {});
    return {
      activeTab: ['pdf', 'ai', 'all'].includes(saved.activeTab) ? saved.activeTab : DEFAULT_STATE.activeTab,
      pdfSolveModes: (saved.pdfSolveModes && typeof saved.pdfSolveModes === 'object') ? saved.pdfSolveModes : {},
      aiSubjectFilter: typeof saved.aiSubjectFilter === 'string' ? saved.aiSubjectFilter : 'all',
      aiSolveMode: ['unsolved', 'all', 'wrong'].includes(saved.aiSolveMode) ? saved.aiSolveMode : 'unsolved',
      builtinSubjectFilter: typeof saved.builtinSubjectFilter === 'string' ? saved.builtinSubjectFilter : 'all',
      builtinSolveMode: ['unsolved', 'all', 'wrong'].includes(saved.builtinSolveMode) ? saved.builtinSolveMode : 'unsolved',
      solvedIds: (saved.solvedIds && typeof saved.solvedIds === 'object') ? saved.solvedIds : {}
    };
  }

  function saveState(state) {
    return safeWriteJSON(STORAGE_KEY, state);
  }

  function getQuestionsList(overrideList) {
    if (Array.isArray(overrideList)) return overrideList;
    const stored = safeReadJSON(QUESTIONS_KEY, null);
    if (Array.isArray(stored)) return stored;
    if (typeof window !== 'undefined' && Array.isArray(window.questions)) return window.questions;
    return [];
  }

  function getMistakesMap() {
    const m = safeReadJSON(MISTAKES_KEY, null);
    if (m && typeof m === 'object' && !Array.isArray(m)) return m;
    if (typeof window !== 'undefined' && window.mistakes && typeof window.mistakes === 'object') return window.mistakes;
    return {};
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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

  function notifyToast(msg, type) {
    if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
      window.showToast(msg, type || 'info');
    }
  }

  function classifyQuestionSource(q) {
    if (!q || typeof q !== 'object') return 'builtin';
    const kaynak = String(q.kaynak || q.source || q.origin || '').toLowerCase().trim();
    const id = String(q.id || '').trim();
    const note = String(q.kaynak_not || '').toLowerCase();

    if (
      kaynak === 'cikmis' ||
      kaynak === 'pdf' ||
      q.isPastExam === true ||
      q.is_pdf === true ||
      id.startsWith('cikmis_') ||
      id.startsWith('pdf_')
    ) {
      return 'pdf';
    }

    if (
      kaynak === 'ai' ||
      q.ai === true ||
      id.startsWith('ai_') ||
      note.includes('gemini ai') ||
      note.includes('soru maratonu')
    ) {
      return 'ai';
    }

    return 'builtin';
  }

  function getPdfGroupName(q) {
    if (!q || typeof q !== 'object') return 'Çıkmış / PDF Sınavı';
    const candidates = [q.kaynak_not, q.pdfName, q.exam, q.sinav];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim()) return c.trim();
    }
    return 'Çıkmış / PDF Sınavı';
  }

  function getPdfIcon(groupName) {
    const lower = String(groupName || '').toLowerCase();
    if (/msü|ösym|tyt|ayt|yks|kpss|ales/.test(lower)) return '🏛️';
    return '📘';
  }

  function computeBucketStats(items, solvedIds, mistakesMap) {
    const bySubject = {};
    let solvedCount = 0;
    let wrongCount = 0;

    for (const q of items) {
      const qid = String(q.id || '');
      const ders = (typeof q.ders === 'string' && q.ders.trim()) ? q.ders.trim() : 'Diğer';
      if (!bySubject[ders]) {
        bySubject[ders] = { total: 0, solved: 0, remaining: 0, wrong: 0 };
      }
      bySubject[ders].total++;

      const isWrong = Boolean(qid && mistakesMap[qid]);
      const isSolved = Boolean(qid && (solvedIds[qid] || isWrong));

      if (isSolved) {
        solvedCount++;
        bySubject[ders].solved++;
      } else {
        bySubject[ders].remaining++;
      }
      if (isWrong) {
        wrongCount++;
        bySubject[ders].wrong++;
      }
    }

    return {
      total: items.length,
      solvedCount,
      remainingCount: Math.max(0, items.length - solvedCount),
      wrongCount,
      bySubject
    };
  }

  function getGroupedSources(questionsList) {
    const list = getQuestionsList(questionsList);
    const state = loadState();
    const solvedIds = state.solvedIds;
    const mistakesMap = getMistakesMap();

    const pdfMap = new Map();
    const aiItems = [];
    const builtinItems = [];

    for (const q of list) {
      const kind = classifyQuestionSource(q);
      if (kind === 'pdf') {
        const gName = getPdfGroupName(q);
        if (!pdfMap.has(gName)) pdfMap.set(gName, []);
        pdfMap.get(gName).push(q);
      } else if (kind === 'ai') {
        aiItems.push(q);
      } else {
        builtinItems.push(q);
      }
    }

    const pdfGroups = [];
    for (const [name, items] of pdfMap.entries()) {
      const stats = computeBucketStats(items, solvedIds, mistakesMap);
      pdfGroups.push({
        name,
        icon: getPdfIcon(name),
        questions: items,
        ...stats
      });
    }
    pdfGroups.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'tr'));

    const aiStats = computeBucketStats(aiItems, solvedIds, mistakesMap);
    const builtinStats = computeBucketStats(builtinItems, solvedIds, mistakesMap);
    const pdfTotal = pdfGroups.reduce((sum, g) => sum + g.total, 0);

    return {
      pdfGroups,
      pdfTotal,
      ai: {
        questions: aiItems,
        ...aiStats
      },
      builtin: {
        questions: builtinItems,
        ...builtinStats
      },
      allTotal: list.length
    };
  }

  function launchSourceQuiz(arg1, arg2, arg3) {
    const opts = (typeof arg1 === 'object' && arg1 !== null)
      ? arg1
      : { sourceType: arg1, groupName: arg2, solveMode: arg3 || 'unsolved' };

    const sourceType = opts.sourceType || 'pdf';
    const groupName = opts.groupName || '';
    const subject = opts.subject || 'all';
    const solveMode = opts.solveMode || 'unsolved';

    const list = getQuestionsList();
    const state = loadState();
    const solvedIds = state.solvedIds;
    const mistakesMap = getMistakesMap();

    let pool = list.filter((q) => {
      if (sourceType === 'all') return true;
      const kind = classifyQuestionSource(q);
      if (kind !== sourceType) return false;
      if (sourceType === 'pdf' && groupName && getPdfGroupName(q) !== groupName) return false;
      return true;
    });

    if (subject && subject !== 'all') {
      pool = pool.filter((q) => q.ders === subject);
    }

    if (solveMode === 'unsolved') {
      pool = pool.filter((q) => {
        const qid = String(q.id || '');
        return !qid || (!solvedIds[qid] && !mistakesMap[qid]);
      });
      if (pool.length === 0) {
        notifyToast('Bu gruptaki tüm soruları çözdün! "Tümü" seçeneğiyle tekrar çözebilirsin.', 'info');
        return false;
      }
    } else if (solveMode === 'wrong') {
      pool = pool.filter((q) => {
        const qid = String(q.id || '');
        return Boolean(qid && mistakesMap[qid]);
      });
      if (pool.length === 0) {
        notifyToast('Bu grupta kayıtlı yanlış sorun yok.', 'info');
        return false;
      }
    }

    if (pool.length === 0) {
      notifyToast('Seçilen kaynakta çözülecek soru bulunamadı.', 'info');
      return false;
    }

    let quizTitle = opts.title;
    if (!quizTitle) {
      if (sourceType === 'pdf') {
        quizTitle = `${getPdfIcon(groupName)} ${groupName || 'PDF Soruları'}`;
      } else if (sourceType === 'ai') {
        quizTitle = subject !== 'all' ? `🤖 AI · ${subject}` : '🤖 Yapay Zekâ Soruları';
      } else {
        quizTitle = subject !== 'all' ? `📚 Yerleşik · ${subject}` : '📚 Yerleşik Sorular';
      }
      if (solveMode === 'wrong') quizTitle += ' (Yanlışlar)';
    }

    if (typeof window === 'undefined' || typeof window.startQuiz !== 'function') {
      notifyToast('Quiz motoru henüz hazır değil.', 'error');
      return false;
    }

    window.startQuiz({
      mode: solveMode === 'wrong' ? 'mistakes' : 'practice',
      title: quizTitle,
      items: shuffleArray(pool),
      durationMin: 0
    });
    return true;
  }

  function renamePdfGroup(oldName, newName) {
    const cleanOld = String(oldName || '').trim();
    const cleanNew = String(newName || '').trim();
    if (!cleanOld || !cleanNew || cleanOld === cleanNew) {
      return { ok: false, updatedCount: 0 };
    }

    const list = getQuestionsList();
    let updatedCount = 0;
    const nextList = list.map((q) => {
      if (classifyQuestionSource(q) === 'pdf' && getPdfGroupName(q) === cleanOld) {
        updatedCount++;
        return Object.assign({}, q, { kaynak_not: cleanNew });
      }
      return q;
    });

    if (updatedCount === 0) {
      return { ok: false, updatedCount: 0 };
    }

    safeWriteJSON(QUESTIONS_KEY, nextList);

    const state = loadState();
    if (state.pdfSolveModes[cleanOld]) {
      state.pdfSolveModes[cleanNew] = state.pdfSolveModes[cleanOld];
      delete state.pdfSolveModes[cleanOld];
      saveState(state);
    }

    editingGroupName = null;
    if (typeof window !== 'undefined' && typeof window.reloadYksAppStateFromStorage === 'function') {
      window.reloadYksAppStateFromStorage();
    }
    render();
    notifyToast(`"${cleanOld}" adı "${cleanNew}" olarak güncellendi (${updatedCount} soru).`, 'success');
    return { ok: true, updatedCount };
  }

  function deletePdfGroup(groupName) {
    const cleanName = String(groupName || '').trim();
    if (!cleanName) return { ok: false, deletedCount: 0 };

    const list = getQuestionsList();
    const deletedIds = [];
    const remaining = [];

    for (const q of list) {
      if (classifyQuestionSource(q) === 'pdf' && getPdfGroupName(q) === cleanName) {
        if (q.id !== undefined && q.id !== null) deletedIds.push(String(q.id));
      } else {
        remaining.push(q);
      }
    }

    if (deletedIds.length === 0) {
      return { ok: false, deletedCount: 0 };
    }

    safeWriteJSON(QUESTIONS_KEY, remaining);

    const idSet = new Set(deletedIds);
    for (const storeKey of [MISTAKES_KEY, STARRED_KEY, NOTES_KEY]) {
      const map = safeReadJSON(storeKey, null);
      if (map && typeof map === 'object' && !Array.isArray(map)) {
        let changed = false;
        for (const id of idSet) {
          if (id in map) {
            delete map[id];
            changed = true;
          }
        }
        if (changed) safeWriteJSON(storeKey, map);
      }
    }

    const state = loadState();
    let stateChanged = false;
    for (const id of idSet) {
      if (id in state.solvedIds) {
        delete state.solvedIds[id];
        stateChanged = true;
      }
    }
    if (cleanName in state.pdfSolveModes) {
      delete state.pdfSolveModes[cleanName];
      stateChanged = true;
    }
    if (stateChanged) saveState(state);

    if (typeof window !== 'undefined' && typeof window.deleteQuestionImage === 'function') {
      for (const id of deletedIds) {
        try {
          Promise.resolve(window.deleteQuestionImage(id)).catch(() => {});
        } catch (e) {}
      }
    }

    if (editingGroupName === cleanName) editingGroupName = null;
    if (typeof window !== 'undefined' && typeof window.reloadYksAppStateFromStorage === 'function') {
      window.reloadYksAppStateFromStorage();
    }
    render();
    notifyToast(`"${cleanName}" grubundan ${deletedIds.length} soru silindi.`, 'info');
    return { ok: true, deletedCount: deletedIds.length };
  }

  function renderSubjectPills(bySubject) {
    const entries = Object.entries(bySubject || {}).sort((a, b) => b[1].total - a[1].total);
    if (entries.length === 0) return '';
    return entries.map(([subj, info]) => (
      `<span class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">${escapeHtml(subj)}: <strong>${info.total}</strong></span>`
    )).join('');
  }

  function renderSolveModeSelector(currentMode, attrName, attrValue) {
    const modes = [
      { id: 'unsolved', label: 'Sadece Çözülmemişler' },
      { id: 'all', label: 'Tümü' },
      { id: 'wrong', label: 'Yanlışlarım' }
    ];
    return modes.map((m) => {
      const active = currentMode === m.id;
      const cls = active
        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800';
      return `<button type="button" data-sf-mode="${m.id}" data-${attrName}="${escapeHtml(attrValue)}" class="sf-mode-btn min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-bold transition ${cls}">${m.label}</button>`;
    }).join('');
  }

  function renderPdfSection(grouped, state) {
    if (grouped.pdfGroups.length === 0) {
      return `
        <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p class="text-[15px] font-semibold text-slate-700 dark:text-slate-200">Henüz PDF / çıkmış soru kitapçığı yüklemedin.</p>
          <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Ayarlar bölümündeki PDF İçe Aktarıcı ile kendi deneme veya çıkmış kitapçıklarını ekleyebilirsin.</p>
          <button type="button" id="sfOpenPdfImportBtn" class="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-sm hover:bg-amber-700 transition">
            📄 PDF İçe Aktarıcıyı Aç
          </button>
        </div>
      `;
    }

    return `<div class="grid grid-cols-1 gap-4 lg:grid-cols-2">` + grouped.pdfGroups.map((g) => {
      const pct = g.total > 0 ? Math.round((g.solvedCount / g.total) * 100) : 0;
      const mode = state.pdfSolveModes[g.name] || 'unsolved';
      const isEditing = editingGroupName === g.name;

      return `
        <article class="min-w-0 rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-800/40 space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <h3 class="break-words text-base font-extrabold text-slate-900 dark:text-white">
                ${g.icon} ${escapeHtml(g.name)} <span class="font-bold text-indigo-600 dark:text-indigo-400">· ${g.total} soru</span>
              </h3>
              <p class="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
                Çözülen: <strong>${g.solvedCount}</strong> · Kalan: <strong>${g.remainingCount}</strong>${g.wrongCount > 0 ? ` · Yanlış: <strong class="text-rose-600 dark:text-rose-400">${g.wrongCount}</strong>` : ''}
              </p>
            </div>
            <span class="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">%${pct}</span>
          </div>

          <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div class="h-full rounded-full bg-indigo-600 transition-all" style="width: ${pct}%"></div>
          </div>

          <div class="flex flex-wrap gap-1.5">
            ${renderSubjectPills(g.bySubject)}
          </div>

          ${isEditing ? `
            <div class="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-200 bg-white p-3 dark:border-indigo-800 dark:bg-slate-900">
              <input type="text" id="sfRenameInput" value="${escapeHtml(g.name)}" class="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-[15px] font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Yeni PDF adı..." />
              <button type="button" data-sf-rename-save="${escapeHtml(g.name)}" class="sf-rename-save-btn min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 transition">Kaydet</button>
              <button type="button" class="sf-rename-cancel-btn min-h-[44px] rounded-xl bg-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 transition">İptal</button>
            </div>
          ` : ''}

          <div class="space-y-2">
            <div class="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Çözüm Modu</div>
            <div class="flex flex-wrap gap-2">
              ${renderSolveModeSelector(mode, 'sf-pdf', g.name)}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" data-sf-launch-pdf="${escapeHtml(g.name)}" class="sf-launch-pdf-btn min-h-[48px] flex-1 basis-[180px] rounded-xl bg-indigo-600 px-4 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-indigo-700 transition">
              ▶️ Bu PDF'i Çöz
            </button>
            <button type="button" data-sf-edit-pdf="${escapeHtml(g.name)}" class="sf-edit-pdf-btn min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition">
              ✏️ Adını Düzenle
            </button>
            <button type="button" data-sf-del-pdf="${escapeHtml(g.name)}" class="sf-del-pdf-btn min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70 transition">
              🗑️ Bu PDF'i Sil
            </button>
          </div>
        </article>
      `;
    }).join('') + `</div>`;
  }

  function renderAiSection(grouped, state) {
    const ai = grouped.ai;
    if (ai.total === 0) {
      return `
        <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p class="text-[15px] font-semibold text-slate-700 dark:text-slate-200">Henüz Yapay Zekâ ile üretilmiş soru yok.</p>
          <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">AI Soru Üret veya Soru Maratonu ile 2027 MEB müfredatına uygun sorular üretebilirsin.</p>
          <button type="button" id="sfOpenAiGenBtn" class="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-[15px] font-bold text-white shadow-sm hover:bg-violet-700 transition">
            ✨ AI Soru Üret
          </button>
        </div>
      `;
    }

    const subjects = Object.keys(ai.bySubject).sort((a, b) => a.localeCompare(b, 'tr'));
    const selectedSubj = (state.aiSubjectFilter === 'all' || subjects.includes(state.aiSubjectFilter))
      ? state.aiSubjectFilter
      : 'all';
    const pct = ai.total > 0 ? Math.round((ai.solvedCount / ai.total) * 100) : 0;

    return `
      <div class="rounded-2xl border border-violet-200/80 bg-violet-50/40 p-4 sm:p-5 dark:border-violet-900/50 dark:bg-violet-950/20 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">🤖 Yapay Zekâ Soru Havuzu · ${ai.total} soru</h3>
            <p class="mt-0.5 text-[15px] text-slate-600 dark:text-slate-300">
              Çözülen: <strong>${ai.solvedCount}</strong> · Kalan: <strong>${ai.remainingCount}</strong>${ai.wrongCount > 0 ? ` · Yanlış: <strong class="text-rose-600 dark:text-rose-400">${ai.wrongCount}</strong>` : ''}
            </p>
          </div>
          <span class="rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-700 dark:bg-violet-950 dark:text-violet-300">%${pct}</span>
        </div>

        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          ${subjects.map((subj) => {
            const info = ai.bySubject[subj];
            return `
              <div class="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                <div class="min-w-0">
                  <div class="truncate text-[15px] font-bold text-slate-800 dark:text-slate-100">${escapeHtml(subj)}</div>
                  <div class="text-xs text-slate-500 dark:text-slate-400">${info.total} soru · ${info.remaining} kalan</div>
                </div>
                <button type="button" data-sf-ai-subj="${escapeHtml(subj)}" class="sf-ai-quick-btn min-h-[44px] shrink-0 rounded-xl bg-violet-100 px-3 py-2 text-xs font-extrabold text-violet-700 hover:bg-violet-200 dark:bg-violet-950/70 dark:text-violet-300 transition">
                  Çöz
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <select id="sfAiSubjectSelect" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <option value="all"${selectedSubj === 'all' ? ' selected' : ''}>Tüm Dersler (Karışık)</option>
            ${subjects.map((s) => `<option value="${escapeHtml(s)}"${selectedSubj === s ? ' selected' : ''}>${escapeHtml(s)} (${ai.bySubject[s].total})</option>`).join('')}
          </select>
          <div class="flex flex-wrap gap-2">
            ${renderSolveModeSelector(state.aiSolveMode, 'sf-ai', 'ai')}
          </div>
          <button type="button" id="sfLaunchAiBtn" class="min-h-[48px] flex-1 basis-[210px] rounded-xl bg-violet-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-violet-700 transition">
            🤖 Sadece AI Sorularını Çöz
          </button>
        </div>
      </div>
    `;
  }

  function renderBuiltinSection(grouped, state) {
    const b = grouped.builtin;
    const subjects = Object.keys(b.bySubject).sort((a, bName) => a.localeCompare(bName, 'tr'));
    const selectedSubj = (state.builtinSubjectFilter === 'all' || subjects.includes(state.builtinSubjectFilter))
      ? state.builtinSubjectFilter
      : 'all';

    return `
      <div class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800/40 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">📚 Yerleşik &amp; Özgün Havuz · ${b.total} soru</h3>
            <p class="mt-0.5 text-[15px] text-slate-600 dark:text-slate-300">
              Toplam tüm kaynaklar: <strong>${grouped.allTotal}</strong> soru (PDF: ${grouped.pdfTotal} · AI: ${grouped.ai.total} · Yerleşik: ${b.total})
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${renderSubjectPills(b.bySubject)}
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <select id="sfBuiltinSubjectSelect" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <option value="all"${selectedSubj === 'all' ? ' selected' : ''}>Tüm Yerleşik Dersler</option>
            ${subjects.map((s) => `<option value="${escapeHtml(s)}"${selectedSubj === s ? ' selected' : ''}>${escapeHtml(s)} (${b.bySubject[s].total})</option>`).join('')}
          </select>
          <div class="flex flex-wrap gap-2">
            ${renderSolveModeSelector(state.builtinSolveMode, 'sf-builtin', 'builtin')}
          </div>
          <button type="button" id="sfLaunchBuiltinBtn" class="min-h-[48px] flex-1 basis-[210px] rounded-xl bg-slate-800 px-5 py-2.5 text-[15px] font-extrabold text-white shadow-sm hover:bg-slate-900 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition">
            📚 Yerleşik Soruları Çöz
          </button>
        </div>
      </div>
    `;
  }

  function ensureContainer() {
    if (typeof document === 'undefined') return null;
    let panel = document.getElementById('sourceFilterLibraryPanel');
    if (panel) return panel;

    const lobby = document.getElementById('studyLobby');
    if (!lobby) return null;

    panel = document.createElement('section');
    panel.id = 'sourceFilterLibraryPanel';
    panel.className = 'min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4';
    lobby.insertBefore(panel, lobby.firstChild);
    return panel;
  }

  function bindPanelEvents(panel) {
    panel.querySelectorAll('[data-sf-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = loadState();
        st.activeTab = btn.dataset.sfTab;
        saveState(st);
        render();
      });
    });

    panel.querySelectorAll('.sf-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.sfMode;
        const st = loadState();
        if (btn.dataset.sfPdf) {
          st.pdfSolveModes[btn.dataset.sfPdf] = mode;
        } else if (btn.dataset.sfAi) {
          st.aiSolveMode = mode;
        } else if (btn.dataset.sfBuiltin) {
          st.builtinSolveMode = mode;
        }
        saveState(st);
        render();
      });
    });

    panel.querySelectorAll('.sf-launch-pdf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const groupName = btn.dataset.sfLaunchPdf;
        const st = loadState();
        const mode = st.pdfSolveModes[groupName] || 'unsolved';
        launchSourceQuiz({ sourceType: 'pdf', groupName, solveMode: mode });
      });
    });

    panel.querySelectorAll('.sf-edit-pdf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const groupName = btn.dataset.sfEditPdf;
        editingGroupName = editingGroupName === groupName ? null : groupName;
        render();
        const inp = document.getElementById('sfRenameInput');
        if (inp) {
          inp.focus();
          inp.select();
        }
      });
    });

    panel.querySelectorAll('.sf-rename-cancel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingGroupName = null;
        render();
      });
    });

    panel.querySelectorAll('.sf-rename-save-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const oldName = btn.dataset.sfRenameSave;
        const inp = document.getElementById('sfRenameInput');
        const newName = inp ? inp.value.trim() : '';
        if (!newName) {
          notifyToast('Lütfen geçerli bir PDF adı gir.', 'info');
          return;
        }
        renamePdfGroup(oldName, newName);
      });
    });

    panel.querySelectorAll('.sf-del-pdf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const groupName = btn.dataset.sfDelPdf;
        const doDelete = () => deletePdfGroup(groupName);
        if (typeof window !== 'undefined' && typeof window.openConfirm === 'function') {
          window.openConfirm(
            'PDF Grubunu Sil',
            `"${groupName}" grubundaki tüm sorular ve bunlara ait kayıtlı görseller kalıcı olarak silinecek. Diğer sorularına dokunulmayacak. Onaylıyor musun?`,
            doDelete
          );
        } else if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
          if (window.confirm(`"${groupName}" grubundaki tüm sorular silinsin mi?`)) doDelete();
        } else {
          doDelete();
        }
      });
    });

    const openPdfBtn = document.getElementById('sfOpenPdfImportBtn');
    if (openPdfBtn) {
      openPdfBtn.addEventListener('click', () => {
        const trigger = document.getElementById('pastPdfToggleBtn');
        if (trigger) {
          trigger.click();
        } else if (typeof window.switchTab === 'function') {
          window.switchTab('settings');
        }
      });
    }

    const openAiBtn = document.getElementById('sfOpenAiGenBtn');
    if (openAiBtn) {
      openAiBtn.addEventListener('click', () => {
        const trigger = document.getElementById('studyOpenAiGenBtn');
        if (trigger) trigger.click();
      });
    }

    const aiSel = document.getElementById('sfAiSubjectSelect');
    if (aiSel) {
      aiSel.addEventListener('change', () => {
        const st = loadState();
        st.aiSubjectFilter = aiSel.value;
        saveState(st);
      });
    }

    const launchAiBtn = document.getElementById('sfLaunchAiBtn');
    if (launchAiBtn) {
      launchAiBtn.addEventListener('click', () => {
        const st = loadState();
        launchSourceQuiz({
          sourceType: 'ai',
          subject: st.aiSubjectFilter || 'all',
          solveMode: st.aiSolveMode || 'unsolved'
        });
      });
    }

    panel.querySelectorAll('.sf-ai-quick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = loadState();
        launchSourceQuiz({
          sourceType: 'ai',
          subject: btn.dataset.sfAiSubj,
          solveMode: st.aiSolveMode || 'unsolved'
        });
      });
    });

    const builtinSel = document.getElementById('sfBuiltinSubjectSelect');
    if (builtinSel) {
      builtinSel.addEventListener('change', () => {
        const st = loadState();
        st.builtinSubjectFilter = builtinSel.value;
        saveState(st);
      });
    }

    const launchBuiltinBtn = document.getElementById('sfLaunchBuiltinBtn');
    if (launchBuiltinBtn) {
      launchBuiltinBtn.addEventListener('click', () => {
        const st = loadState();
        launchSourceQuiz({
          sourceType: 'builtin',
          subject: st.builtinSubjectFilter || 'all',
          solveMode: st.builtinSolveMode || 'unsolved'
        });
      });
    }
  }

  function render() {
    const panel = ensureContainer();
    if (!panel) return;

    const state = loadState();
    const grouped = getGroupedSources();

    const tabs = [
      { id: 'pdf', label: `📄 PDF'lerim (${grouped.pdfTotal} soru)` },
      { id: 'ai', label: `🤖 Yapay Zekâ (${grouped.ai.total} soru)` },
      { id: 'all', label: `📚 Yerleşik / Tümü (${grouped.builtin.total} / ${grouped.allTotal} soru)` }
    ];

    let bodyHtml = '';
    if (state.activeTab === 'pdf') {
      bodyHtml = renderPdfSection(grouped, state);
    } else if (state.activeTab === 'ai') {
      bodyHtml = renderAiSection(grouped, state);
    } else {
      bodyHtml = renderBuiltinSection(grouped, state);
    }

    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">📂 Kaynak &amp; PDF Kütüphanem</h2>
          <p class="mt-0.5 text-[15px] text-slate-500 dark:text-slate-400">PDF kitapçıklarını, Yapay Zekâ sorularını ve yerleşik havuzu ayrı ayrı seçip tek tıkla çöz.</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2.5" role="tablist" aria-label="Kaynak Filtreleri">
        ${tabs.map((t) => {
          const active = state.activeTab === t.id;
          const cls = active
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700';
          return `<button type="button" role="tab" aria-selected="${active}" data-sf-tab="${t.id}" class="min-h-[48px] rounded-xl border px-4 py-2.5 text-[15px] font-extrabold transition ${cls}">${t.label}</button>`;
        }).join('')}
      </div>

      <div>
        ${bodyHtml}
      </div>
    `;

    bindPanelEvents(panel);
  }

  function installHooks() {
    if (typeof window === 'undefined') return;

    if (typeof window.recordAnswerOutcome === 'function' && !window.recordAnswerOutcome._sfWrapped) {
      const origRecord = window.recordAnswerOutcome;
      const wrapped = function (q, optIdx, silent) {
        const res = origRecord.apply(this, arguments);
        try {
          if (q && q.id !== undefined && q.id !== null) {
            const st = loadState();
            st.solvedIds[String(q.id)] = Date.now();
            saveState(st);
          }
        } catch (e) {}
        return res;
      };
      wrapped._sfWrapped = true;
      window.recordAnswerOutcome = wrapped;
    }

    if (typeof window.renderHome === 'function' && !window.renderHome._sfWrapped) {
      const origRenderHome = window.renderHome;
      const wrappedHome = function () {
        const res = origRenderHome.apply(this, arguments);
        try { render(); } catch (e) {}
        return res;
      };
      wrappedHome._sfWrapped = true;
      window.renderHome = wrappedHome;
    }

    if (typeof window.setActiveView === 'function' && !window.setActiveView._sfWrapped) {
      const origSetView = window.setActiveView;
      const wrappedView = function (view) {
        const res = origSetView.apply(this, arguments);
        if (view === 'study') {
          try { render(); } catch (e) {}
        }
        return res;
      };
      wrappedView._sfWrapped = true;
      window.setActiveView = wrappedView;
    }

    window.addEventListener('yks-cloud-sync-complete', () => {
      try { render(); } catch (e) {}
    });

    window.addEventListener('storage', (e) => {
      if (e && (e.key === QUESTIONS_KEY || e.key === MISTAKES_KEY || e.key === STORAGE_KEY)) {
        try { render(); } catch (err) {}
      }
    });
  }

  if (typeof window !== 'undefined') {
    window.YksSourceFilter = {
      classifyQuestionSource,
      getGroupedSources,
      launchSourceQuiz,
      renamePdfGroup,
      deletePdfGroup,
      render
    };

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          installHooks();
          render();
        });
      } else {
        installHooks();
        render();
      }
    }
  }
})();
