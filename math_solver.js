(function () {
  'use strict';

  const FORMULAS_KEY = 'yks_ea_formulas_v1';
  const RADAR_KEY = 'yks_ea_math_radar_v1';
  const MAX_RADAR_HISTORY = 200;

  const STORAGE_KEYS = {
    formulas: FORMULAS_KEY,
    radar: RADAR_KEY
  };

  const SUBJECTS = ['TYT Matematik', 'AYT Matematik', 'Geometri'];

  const STUCK_REASONS = [
    'Formül Eksiği',
    'Denklem Kuramadım',
    'İşlem Hatası',
    'Ek Çizimi Göremedim'
  ];

  const STUCK_REASON_META = {
    'Formül Eksiği': { icon: '📐', bar: 'bg-indigo-600 dark:bg-indigo-500', chip: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200' },
    'Denklem Kuramadım': { icon: '🧮', bar: 'bg-violet-600 dark:bg-violet-500', chip: 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200' },
    'İşlem Hatası': { icon: '➗', bar: 'bg-amber-500 dark:bg-amber-400', chip: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200' },
    'Ek Çizimi Göremedim': { icon: '📏', bar: 'bg-rose-600 dark:bg-rose-500', chip: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200' }
  };

  const MODES = {
    hint: {
      id: 'hint',
      label: '💡 İpucu Ver',
      shortLabel: 'İpucu',
      desc: 'Cevabı söylemeden kuralı / ek çizimi gösterir.'
    },
    debug: {
      id: 'debug',
      label: '🔍 Kendi Çözümümde Hata Bul',
      shortLabel: 'Hata Bul',
      desc: 'Fotoğraftaki karalamanı inceleyip hatalı satırı söyler.'
    },
    full: {
      id: 'full',
      label: '✍️ Adım Adım Tam Çöz',
      shortLabel: 'Tam Çözüm',
      desc: 'KaTeX adımlı çözüm + sonda sağlama yapar.'
    }
  };

  const SUPERSCRIPT_MAP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ', 'y': 'ʸ'
  };

  const SUBSCRIPT_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
    's': 'ₛ', 't': 'ₜ', 'x': 'ₓ'
  };

  const uiState = {
    subject: 'TYT Matematik',
    imageDataUrl: '',
    imageWidth: 0,
    imageHeight: 0,
    activeMode: 'full',
    busy: false,
    busyAction: '',
    error: '',
    modelUsed: '',
    solution: null, // { givenData, topic, keyFormula, body, raw, mode }
    givenDataDraft: '',
    shortcutText: '',
    shortcutBusy: false,
    shortcutError: '',
    similar: null, // { question, options: {A,B,C,D,E}, answer, solution, selected }
    similarBusy: false,
    similarError: '',
    followUpOpen: false,
    followUpInput: '',
    followUpBusy: false,
    followUpError: '',
    followUpAnswer: '',
    followUpModel: '',
    listening: false,
    activeListener: null,
    lastRadarReason: '',
    formulaFormOpen: false,
    formulaDraftSubject: 'TYT Matematik',
    formulaDraftTitle: '',
    formulaDraftLatex: '',
    formulaDraftNote: ''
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
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function stripDataUrlPrefix(dataUrl) {
    const s = String(dataUrl || '');
    const idx = s.indexOf(',');
    return idx >= 0 ? s.slice(idx + 1) : s;
  }

  function normalizeSubject(raw) {
    const val = String(raw || '').trim();
    if (SUBJECTS.includes(val)) return val;
    const low = val.toLocaleLowerCase('tr-TR');
    if (low.includes('geo')) return 'Geometri';
    if (low.includes('ayt')) return 'AYT Matematik';
    return 'TYT Matematik';
  }

  function mapToErrorVaultSubject(mathSubject) {
    if (normalizeSubject(mathSubject) === 'Geometri') return 'Geometri';
    return 'TYT/AYT Matematik';
  }

  function extractBracedGroup(str, startIndex) {
    if (startIndex >= str.length || str[startIndex] !== '{') return null;
    let depth = 0;
    for (let i = startIndex; i < str.length; i++) {
      const ch = str[i];
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          return {
            content: str.slice(startIndex + 1, i),
            endIndex: i + 1
          };
        }
      }
    }
    return null;
  }

  function mapChars(text, mapObj) {
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (!(ch in mapObj)) return null;
      out += mapObj[ch];
    }
    return out;
  }

  function replaceFracCommands(str) {
    let out = '';
    let i = 0;
    while (i < str.length) {
      if (str.startsWith('\\dfrac', i) || str.startsWith('\\tfrac', i) || str.startsWith('\\frac', i)) {
        const cmdLen = str.startsWith('\\frac', i) ? 5 : 6;
        const afterCmd = str[i + cmdLen] || '';
        if (!/[a-zA-Z]/.test(afterCmd)) {
          let cursor = i + cmdLen;
          while (cursor < str.length && /\s/.test(str[cursor])) cursor += 1;
          const num = extractBracedGroup(str, cursor);
          if (num) {
            cursor = num.endIndex;
            while (cursor < str.length && /\s/.test(str[cursor])) cursor += 1;
            const den = extractBracedGroup(str, cursor);
            if (den) {
              const numClean = replaceLatexMacros(num.content).trim();
              const denClean = replaceLatexMacros(den.content).trim();
              const numWrap = /^[0-9a-zA-ZπθΔ]+$/.test(numClean) ? numClean : `(${numClean})`;
              const denWrap = /^[0-9a-zA-ZπθΔ]+$/.test(denClean) ? denClean : `(${denClean})`;
              out += `${numWrap}/${denWrap}`;
              i = den.endIndex;
              continue;
            }
          }
        }
      }
      out += str[i];
      i += 1;
    }
    return out;
  }

  function replaceSqrtCommands(str) {
    let out = '';
    let i = 0;
    while (i < str.length) {
      if (str.startsWith('\\sqrt', i) && !/[a-zA-Z]/.test(str[i + 5] || '')) {
        let cursor = i + 5;
        while (cursor < str.length && /\s/.test(str[cursor])) cursor += 1;
        let degree = '';
        if (str[cursor] === '[') {
          const closeIdx = str.indexOf(']', cursor + 1);
          if (closeIdx > cursor) {
            degree = str.slice(cursor + 1, closeIdx).trim();
            cursor = closeIdx + 1;
            while (cursor < str.length && /\s/.test(str[cursor])) cursor += 1;
          }
        }
        const rad = extractBracedGroup(str, cursor);
        if (rad) {
          const inner = replaceLatexMacros(rad.content).trim();
          const degSup = degree ? (mapChars(degree, SUPERSCRIPT_MAP) || `(${degree})`) : '';
          out += `${degSup}√(${inner})`;
          i = rad.endIndex;
          continue;
        }
      }
      out += str[i];
      i += 1;
    }
    return out;
  }

  function replaceTextWrapper(str, command) {
    let out = '';
    let i = 0;
    while (i < str.length) {
      if (str.startsWith(command, i) && !/[a-zA-Z]/.test(str[i + command.length] || '')) {
        let cursor = i + command.length;
        while (cursor < str.length && /\s/.test(str[cursor])) cursor += 1;
        const grp = extractBracedGroup(str, cursor);
        if (grp) {
          const inner = command === '\\overline' ? `${grp.content}\u0304` : grp.content;
          out += inner;
          i = grp.endIndex;
          continue;
        }
      }
      out += str[i];
      i += 1;
    }
    return out;
  }

  function replaceScripts(str, marker, mapObj) {
    let out = '';
    let i = 0;
    while (i < str.length) {
      if (str[i] === marker && i + 1 < str.length) {
        if (str[i + 1] === '{') {
          const grp = extractBracedGroup(str, i + 1);
          if (grp) {
            const inner = replaceLatexMacros(grp.content).trim();
            if (marker === '^' && (inner === '°' || inner === '\\circ')) {
              out += '°';
            } else {
              const mapped = mapChars(inner, mapObj);
              out += mapped !== null ? mapped : `${marker}(${inner})`;
            }
            i = grp.endIndex;
            continue;
          }
        } else {
          const nextCh = str[i + 1];
          const mapped = mapObj[nextCh];
          if (mapped !== undefined) {
            out += mapped;
            i += 2;
            continue;
          }
        }
      }
      out += str[i];
      i += 1;
    }
    return out;
  }

  function replaceLatexMacros(expr) {
    let s = String(expr || '');
    s = s.replace(/\^\s*\\circ\b/g, '°');
    s = s.replace(/\^\s*\{\s*\\circ\s*\}/g, '°');
    s = s.replace(/\^\s*\\degree\b/g, '°');

    s = replaceFracCommands(s);
    s = replaceSqrtCommands(s);
    s = replaceTextWrapper(s, '\\text');
    s = replaceTextWrapper(s, '\\mathrm');
    s = replaceTextWrapper(s, '\\mathbf');
    s = replaceTextWrapper(s, '\\boldsymbol');
    s = replaceTextWrapper(s, '\\operatorname');
    s = replaceTextWrapper(s, '\\overline');

    const symbolRules = [
      [/\\left(?=[(\[{|.])/g, ''],
      [/\\right(?=[)\]}|.])/g, ''],
      [/\\qquad/g, '  '],
      [/\\quad/g, ' '],
      [/\\[,;:!]/g, ' '],
      [/\\pi\b/g, 'π'],
      [/\\theta\b/g, 'θ'],
      [/\\alpha\b/g, 'α'],
      [/\\beta\b/g, 'β'],
      [/\\gamma\b/g, 'γ'],
      [/\\delta\b/g, 'δ'],
      [/\\Delta\b/g, 'Δ'],
      [/\\lambda\b/g, 'λ'],
      [/\\sigma\b/g, 'σ'],
      [/\\angle\b/g, '∠'],
      [/\\measuredangle\b/g, '∠'],
      [/\\perp\b/g, '⊥'],
      [/\\parallel\b/g, '∥'],
      [/\\triangle\b/g, '△'],
      [/\\cong\b/g, '≅'],
      [/\\sim\b/g, '∼'],
      [/\\infty\b/g, '∞'],
      [/\\leq\b/g, '≤'],
      [/\\le\b/g, '≤'],
      [/\\geq\b/g, '≥'],
      [/\\ge\b/g, '≥'],
      [/\\neq\b/g, '≠'],
      [/\\ne\b/g, '≠'],
      [/\\approx\b/g, '≈'],
      [/\\equiv\b/g, '≡'],
      [/\\pm\b/g, '±'],
      [/\\mp\b/g, '∓'],
      [/\\times\b/g, '×'],
      [/\\cdot\b/g, '·'],
      [/\\div\b/g, '÷'],
      [/\\Rightarrow\b/g, '⇒'],
      [/\\Leftrightarrow\b/g, '⇔'],
      [/\\rightarrow\b/g, '→'],
      [/\\to\b/g, '→'],
      [/\\leftarrow\b/g, '←'],
      [/\\circ\b/g, '°'],
      [/\\degree\b/g, '°'],
      [/\\in\b/g, '∈'],
      [/\\notin\b/g, '∉'],
      [/\\subset\b/g, '⊂'],
      [/\\subseteq\b/g, '⊆'],
      [/\\cup\b/g, '∪'],
      [/\\cap\b/g, '∩'],
      [/\\emptyset\b/g, '∅'],
      [/\\varnothing\b/g, '∅'],
      [/\\forall\b/g, '∀'],
      [/\\exists\b/g, '∃'],
      [/\\therefore\b/g, '∴'],
      [/\\because\b/g, '∵'],
      [/\\ldots\b|\\cdots\b|\\dots\b/g, '…'],
      [/\\\{/g, '{'],
      [/\\\}/g, '}'],
      [/\\%/g, '%'],
      [/\\_/g, '_'],
      [/\\\\/g, '\n']
    ];

    for (let i = 0; i < symbolRules.length; i++) {
      s = s.replace(symbolRules[i][0], symbolRules[i][1]);
    }

    s = replaceScripts(s, '^', SUPERSCRIPT_MAP);
    s = replaceScripts(s, '_', SUBSCRIPT_MAP);
    s = s.replace(/[ \t]+/g, ' ').trim();
    return s;
  }

  function latexToUnicodeFallback(expr) {
    return replaceLatexMacros(expr);
  }

  // =========================================================================
  // 2. OFFLINE KaTeX + CLEAN UNICODE FALLBACK (renderMathHtml)
  // =========================================================================

  function renderSingleMathExpr(expr, displayMode) {
    const cleanExpr = String(expr || '').trim();
    if (!cleanExpr) return '';

    const g = getGlobalScope();
    if (g && g.katex && typeof g.katex.renderToString === 'function') {
      try {
        const rendered = g.katex.renderToString(cleanExpr, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: false
        });
        if (displayMode) {
          return `<div class="v23-katex-block my-2 max-w-full overflow-x-auto py-1 text-center">${rendered}</div>`;
        }
        return `<span class="v23-katex-inline">${rendered}</span>`;
      } catch (e) {}
    }

    const fallback = escapeHtml(latexToUnicodeFallback(cleanExpr)).replace(/\n/g, '<br>');
    if (displayMode) {
      return `<div class="v23-math-fallback-block my-2 max-w-full overflow-x-auto rounded-lg border border-slate-200/80 bg-slate-100/90 px-3 py-2 text-center font-serif text-[17px] font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100">${fallback}</div>`;
    }
    return `<span class="v23-math-fallback font-serif font-medium text-indigo-950 dark:text-indigo-100">${fallback}</span>`;
  }

  function formatProseSegment(text) {
    let html = escapeHtml(text);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/`([^`]+)`/g, '<code class="rounded bg-slate-200/80 px-1 py-0.5 text-[14px] dark:bg-slate-700">$1</code>');
    html = html.replace(/^[\t ]*[•*-]\s+/gm, '• ');
    html = html.replace(/\n{2,}/g, '</p><p class="mt-2.5">');
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  function tokenizeMath(input) {
    const str = String(input == null ? '' : input);
    const tokens = [];
    let buffer = '';
    let i = 0;

    const flushText = () => {
      if (buffer) {
        tokens.push({ type: 'text', value: buffer });
        buffer = '';
      }
    };

    while (i < str.length) {
      // Escaped dollar \$
      if (str[i] === '\\' && str[i + 1] === '$') {
        buffer += '$';
        i += 2;
        continue;
      }

      // Display math $$...$$
      if (str[i] === '$' && str[i + 1] === '$') {
        const end = str.indexOf('$$', i + 2);
        if (end > i + 2) {
          flushText();
          tokens.push({ type: 'math', display: true, value: str.slice(i + 2, end) });
          i = end + 2;
          continue;
        }
      }

      // Display math \[...\]
      if (str[i] === '\\' && str[i + 1] === '[') {
        const end = str.indexOf('\\]', i + 2);
        if (end > i + 2) {
          flushText();
          tokens.push({ type: 'math', display: true, value: str.slice(i + 2, end) });
          i = end + 2;
          continue;
        }
      }

      // Inline math \(...\)
      if (str[i] === '\\' && str[i + 1] === '(') {
        const end = str.indexOf('\\)', i + 2);
        if (end > i + 2) {
          flushText();
          tokens.push({ type: 'math', display: false, value: str.slice(i + 2, end) });
          i = end + 2;
          continue;
        }
      }

      // Inline math $...$ (skip currency-like "$ 5" or unclosed "$")
      if (str[i] === '$') {
        const nextChar = str[i + 1];
        if (nextChar && !/\s/.test(nextChar) && nextChar !== '$') {
          let end = -1;
          for (let j = i + 1; j < str.length; j++) {
            if (str[j] === '\\' && str[j + 1] === '$') {
              j += 1;
              continue;
            }
            if (str[j] === '\n') break;
            if (str[j] === '$') {
              end = j;
              break;
            }
          }
          if (end > i + 1) {
            const inner = str.slice(i + 1, end);
            const endsWithSpace = /\s$/.test(inner);
            const afterClose = str[end + 1] || '';
            const looksLikeCurrency = /^\d+([.,]\d+)?$/.test(inner.trim()) && /[a-zA-Z0-9]/.test(afterClose);
            if (!endsWithSpace && !looksLikeCurrency) {
              flushText();
              tokens.push({ type: 'math', display: false, value: inner });
              i = end + 1;
              continue;
            }
          }
        }
      }

      buffer += str[i];
      i += 1;
    }

    flushText();
    return tokens;
  }

  function renderMathHtml(input) {
    const raw = String(input == null ? '' : input);
    if (!raw.trim()) return '';
    const tokens = tokenizeMath(raw);
    const bodyHtml = tokens.map((tok) => {
      if (tok.type === 'math') {
        return renderSingleMathExpr(tok.value, tok.display);
      }
      return formatProseSegment(tok.value);
    }).join('');
    return `<p class="leading-relaxed break-words">${bodyHtml}</p>`;
  }

  // =========================================================================
  // 3. STRUCTURED SOLUTION PARSER (parseStructuredSolution)
  // =========================================================================

  function stripLabelDecorations(line) {
    return String(line || '')
      .replace(/^\s*(?:[-*•]+|\d+[.)])\s*/, '')
      .replace(/\*\*/g, '')
      .replace(/__/g, '')
      .trim();
  }

  function parseStructuredSolution(rawText) {
    const raw = String(rawText == null ? '' : rawText).replace(/\r\n/g, '\n').trim();
    const result = {
      givenData: '',
      topic: '',
      keyFormula: '',
      body: '',
      raw
    };
    if (!raw) return result;

    const lines = raw.split('\n');
    const bodyLines = [];
    let inBody = false;
    let currentTag = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const cleaned = stripLabelDecorations(line);

      const givenMatch = cleaned.match(/^(?:OKUNAN[_\s]*VER[İI]LER)\s*:\s*(.*)$/i);
      const topicMatch = cleaned.match(/^(?:KONU)\s*:\s*(.*)$/i);
      const formulaMatch = cleaned.match(/^(?:KR[İI]T[İI]K[_\s]*FORM[ÜU]L)\s*:\s*(.*)$/i);
      const bodyMatch = cleaned.match(/^(?:[ÇC][ÖO]Z[ÜU]M|İPUCU|IPUCU|HATA[_\s]*ANAL[İI]Z[İI])\s*:\s*(.*)$/i);

      if (!inBody && givenMatch) {
        result.givenData = givenMatch[1].trim();
        currentTag = 'givenData';
        continue;
      }
      if (!inBody && topicMatch) {
        result.topic = topicMatch[1].trim();
        currentTag = 'topic';
        continue;
      }
      if (!inBody && formulaMatch) {
        result.keyFormula = formulaMatch[1].trim();
        currentTag = 'keyFormula';
        continue;
      }
      if (bodyMatch) {
        inBody = true;
        currentTag = 'body';
        const rest = bodyMatch[1].trim();
        if (rest) bodyLines.push(rest);
        continue;
      }

      if (inBody) {
        bodyLines.push(line);
      } else if (currentTag === 'keyFormula' && !result.keyFormula && line.trim()) {
        result.keyFormula = line.trim();
      } else if (currentTag === 'givenData' && !result.givenData && line.trim()) {
        result.givenData = line.trim();
      } else if (line.trim()) {
        bodyLines.push(line);
      }
    }

    result.body = bodyLines.join('\n').trim();
    if (!result.body) {
      result.body = raw;
    }
    return result;
  }

  // =========================================================================
  // 4. FORMULAS CRUD (yks_ea_formulas_v1)
  // =========================================================================

  function normalizeFormula(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const formula = String(raw.formula || '').trim();
    if (!formula) return null;
    const id = String(raw.id || '').trim() || generateId('frm');
    const createdAt = Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now();
    return {
      id,
      subject: normalizeSubject(raw.subject),
      title: String(raw.title || 'Önemli Formül / Kural').trim().slice(0, 120),
      formula,
      note: String(raw.note || '').trim().slice(0, 300),
      createdAt
    };
  }

  function getFormulas() {
    const ls = getLocalStorage();
    if (!ls) return [];
    try {
      const parsed = JSON.parse(ls.getItem(FORMULAS_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(normalizeFormula)
        .filter(Boolean)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch (e) {
      return [];
    }
  }

  function writeFormulas(list) {
    const ls = getLocalStorage();
    if (!ls) return false;
    try {
      ls.setItem(FORMULAS_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  function addFormula(input) {
    const data = input && typeof input === 'object' ? input : {};
    const formulaText = String(data.formula || '').trim();
    if (!formulaText) return null;

    const list = getFormulas();
    const existingIdx = list.findIndex((f) => f.formula === formulaText);
    const item = normalizeFormula({
      id: existingIdx >= 0 ? list[existingIdx].id : (data.id || generateId('frm')),
      subject: data.subject || uiState.subject,
      title: data.title || 'Önemli Formül / Kural',
      formula: formulaText,
      note: data.note || '',
      createdAt: Date.now()
    });

    if (existingIdx >= 0) {
      list.splice(existingIdx, 1);
    }
    list.unshift(item);
    writeFormulas(list);
    render();
    return item;
  }

  function deleteFormula(id) {
    const targetId = String(id || '').trim();
    if (!targetId) return false;
    const list = getFormulas();
    const next = list.filter((f) => f.id !== targetId);
    if (next.length === list.length) return false;
    writeFormulas(next);
    render();
    return true;
  }

  // =========================================================================
  // 5. STUCK RADAR (yks_ea_math_radar_v1)
  // =========================================================================

  function createEmptyRadar() {
    const counts = {};
    STUCK_REASONS.forEach((r) => { counts[r] = 0; });
    return {
      total: 0,
      counts,
      bySubject: {},
      history: []
    };
  }

  function normalizeRadar(raw) {
    const base = createEmptyRadar();
    if (!raw || typeof raw !== 'object') return base;

    const countsRaw = raw.counts && typeof raw.counts === 'object' ? raw.counts : {};
    let sum = 0;
    STUCK_REASONS.forEach((r) => {
      const val = Math.max(0, Math.floor(Number(countsRaw[r]) || 0));
      base.counts[r] = val;
      sum += val;
    });
    base.total = sum;

    if (raw.bySubject && typeof raw.bySubject === 'object') {
      Object.keys(raw.bySubject).forEach((subj) => {
        const subObj = raw.bySubject[subj];
        if (subObj && typeof subObj === 'object') {
          base.bySubject[subj] = {};
          STUCK_REASONS.forEach((r) => {
            const v = Math.max(0, Math.floor(Number(subObj[r]) || 0));
            if (v > 0) base.bySubject[subj][r] = v;
          });
        }
      });
    }

    if (Array.isArray(raw.history)) {
      base.history = raw.history
        .filter((h) => h && STUCK_REASONS.includes(h.reason))
        .slice(-MAX_RADAR_HISTORY)
        .map((h) => ({
          reason: h.reason,
          subject: normalizeSubject(h.subject),
          createdAt: Number.isFinite(Number(h.createdAt)) ? Number(h.createdAt) : Date.now()
        }));
    }

    return base;
  }

  function getMathRadar() {
    const ls = getLocalStorage();
    if (!ls) return createEmptyRadar();
    try {
      const raw = JSON.parse(ls.getItem(RADAR_KEY) || 'null');
      return normalizeRadar(raw);
    } catch (e) {
      return createEmptyRadar();
    }
  }

  function writeRadar(radar) {
    const ls = getLocalStorage();
    if (!ls) return false;
    try {
      ls.setItem(RADAR_KEY, JSON.stringify(radar));
      return true;
    } catch (e) {
      return false;
    }
  }

  function recordStuckReason(reason, subject) {
    const cleanReason = String(reason || '').trim();
    if (!STUCK_REASONS.includes(cleanReason)) return getMathRadar();
    const safeSubject = normalizeSubject(subject || uiState.subject);

    const radar = getMathRadar();
    radar.counts[cleanReason] = (Number(radar.counts[cleanReason]) || 0) + 1;
    radar.total = STUCK_REASONS.reduce((acc, r) => acc + (Number(radar.counts[r]) || 0), 0);

    if (!radar.bySubject[safeSubject]) radar.bySubject[safeSubject] = {};
    radar.bySubject[safeSubject][cleanReason] = (Number(radar.bySubject[safeSubject][cleanReason]) || 0) + 1;

    radar.history.push({
      reason: cleanReason,
      subject: safeSubject,
      createdAt: Date.now()
    });
    if (radar.history.length > MAX_RADAR_HISTORY) {
      radar.history = radar.history.slice(-MAX_RADAR_HISTORY);
    }

    writeRadar(radar);
    uiState.lastRadarReason = cleanReason;
    render();
    return radar;
  }

  // =========================================================================
  // 6. SIMILAR QUESTION PARSER
  // =========================================================================

  function parseSimilarQuestion(rawText) {
    const raw = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return null;

    const lines = raw.split('\n');
    const qLines = [];
    const options = {};
    const solLines = [];
    let answer = '';
    let section = 'none';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const cleaned = stripLabelDecorations(line);

      const qMatch = cleaned.match(/^SORU\s*:\s*(.*)$/i);
      const ansMatch = cleaned.match(/^(?:DO[ĞG]RU|CEVAP)\s*:\s*([A-E])\b/i);
      const solMatch = cleaned.match(/^(?:[ÇC][ÖO]Z[ÜU]M)\s*:\s*(.*)$/i);
      const optMatch = line.match(/^\s*(?:\*\*)?([A-E])(?:\*\*)?\s*[).:-]\s*(.+)$/);

      if (qMatch && section === 'none') {
        section = 'q';
        if (qMatch[1].trim()) qLines.push(qMatch[1].trim());
        continue;
      }
      if (ansMatch) {
        answer = ansMatch[1].toUpperCase();
        section = 'ans';
        continue;
      }
      if (solMatch) {
        section = 'sol';
        if (solMatch[1].trim()) solLines.push(solMatch[1].trim());
        continue;
      }
      if (optMatch && section !== 'sol') {
        section = 'opt';
        options[optMatch[1].toUpperCase()] = optMatch[2].trim();
        continue;
      }

      if (section === 'q') qLines.push(line);
      else if (section === 'sol') solLines.push(line);
      else if (section === 'none' && line.trim()) qLines.push(line);
    }

    const question = qLines.join('\n').trim();
    const hasOptions = ['A', 'B', 'C', 'D', 'E'].every((k) => Boolean(options[k]));
    if (!question || !hasOptions || !answer) return null;

    return {
      question,
      options,
      answer,
      solution: solLines.join('\n').trim() || `Doğru cevap: **${answer}**`,
      selected: ''
    };
  }

  // =========================================================================
  // 7. AI WORKFLOWS (exclusively via window.YksAI.generate)
  // =========================================================================

  function buildSolvePrompt(mode, subject, correctedGivenData) {
    const modeRules = {
      hint: [
        'GÖREV: İPUCU VER (kesinlikle final cevabı veya son sayıyı YAZMA).',
        '- Sadece kullanılacak kuralı, formülü ve ilk başlangıç adımını açıkla.',
        subject === 'Geometri'
          ? '- GEOMETRİ ÖZEL KURALI: Özellikle hangi köşeden hangi kenara/noktaya ek çizim (dikme, paralel, kenarortay, açıortay, yarıçap vb.) yapılacağını net söyle.'
          : '- Öğrencinin soruyu kendi başına çözebilmesi için kritik dönüşümü işaret et.'
      ].join('\n'),
      debug: [
        'GÖREV: ÖĞRENCİNİN KENDİ ÇÖZÜMÜNDE HATA BUL.',
        '- Fotoğraftaki el yazısı / karalama çözüm adımlarını satır satır incele.',
        '- Tam olarak hangi adımda/satırda işaret, işlem, formül veya mantık hatası yapıldığını alıntılayarak belirt ve nasıl düzeltileceğini göster.',
        '- Eğer fotoğrafta öğrenci çözümü yoksa bunu nazikçe söyle ve temel yaklaşımı özetle.'
      ].join('\n'),
      full: [
        'GÖREV: ADIM ADIM TAM ÇÖZ.',
        '- Her adımı numaralandırarak (1., 2., 3. ...) anlaşılır ve sade biçimde KaTeX ($...$ / $$...$$) ile çöz.',
        '- En son adımda mutlaka **Sağlama:** başlığıyla bulunan cevabı denklemde/şekilde yerine koyarak doğrula.'
      ].join('\n')
    };

    const parts = [
      `Sen YKS 2027 ${subject} konusunda uzman, sabırlı bir öğretmensin.`,
      'Matematiksel ifadeleri mutlaka LaTeX formatında yaz: satır içi için $...$, ayrı satır için $$...$$ kullan.',
      modeRules[mode] || modeRules.full
    ];

    if (correctedGivenData) {
      parts.push(
        `ÖNEMLİ DÜZELTME: Öğrenci sorudan okunan verileri şu şekilde düzeltti. Görseldeki sayı/açı/uzunluk yerine BU BİLGİLERİ KESİN DOĞRU kabul et:\n${correctedGivenData}`
      );
    }

    parts.push(
      'Yanıtını TAM OLARAK şu etiket düzeniyle ver (markdown başlık kullanma):',
      'OKUNAN_VERILER: |AB|=6, ∠C=90°, x=? gibi tek satırlık özet',
      'KONU: Kısa konu adı',
      'KRITIK_FORMUL: $...$ biçiminde 1 adet temel formül/kural',
      'COZUM:',
      '(Yukarıdaki moda göre açıklama/çözüm)'
    );

    return parts.join('\n\n');
  }

  async function solveWithMode(mode, correctedGivenData) {
    const safeMode = MODES[mode] ? mode : 'full';
    uiState.activeMode = safeMode;

    if (!uiState.imageDataUrl && !correctedGivenData) {
      notify('Önce bir matematik / geometri sorusu fotoğrafı yükle ve kırp.', 'info');
      uiState.error = 'Önce bir soru fotoğrafı yüklemen gerekiyor.';
      render();
      return;
    }

    const g = getGlobalScope();
    if (!g.YksAI || typeof g.YksAI.generate !== 'function') {
      uiState.error = 'AI motoru (window.YksAI) henüz hazır değil. Ayarlar & Bulut sekmesinden Gemini anahtarını kontrol et.';
      render();
      return;
    }

    uiState.busy = true;
    uiState.busyAction = safeMode;
    uiState.error = '';
    if (!correctedGivenData) {
      uiState.shortcutText = '';
      uiState.shortcutError = '';
      uiState.similar = null;
      uiState.similarError = '';
      uiState.followUpAnswer = '';
      uiState.followUpError = '';
    }
    render();

    const promptText = buildSolvePrompt(safeMode, uiState.subject, correctedGivenData);
    const reqParts = [];
    if (uiState.imageDataUrl) {
      reqParts.push({ inlineData: { mimeType: 'image/jpeg', data: stripDataUrlPrefix(uiState.imageDataUrl) } });
    }
    reqParts.push({ text: promptText });

    try {
      const { text, modelUsed } = await g.YksAI.generate({
        parts: reqParts,
        feature: `math_solver_${safeMode}`,
        temperature: 0.2,
        maxOutputTokens: 1600,
        timeoutMs: 60000
      });

      const parsed = parseStructuredSolution(text);
      uiState.solution = {
        ...parsed,
        givenData: correctedGivenData || parsed.givenData,
        mode: safeMode
      };
      uiState.givenDataDraft = uiState.solution.givenData;
      uiState.modelUsed = modelUsed || '';
      notify(correctedGivenData ? 'Düzeltilen verilerle yeniden çözüldü ✓' : `${MODES[safeMode].shortLabel} hazır ✓`, 'success');
    } catch (err) {
      uiState.error = (err && err.message) || 'Çözüm alınamadı. Tekrar dene.';
      notify(uiState.error, 'error');
    } finally {
      uiState.busy = false;
      uiState.busyAction = '';
      render();
    }
  }

  async function fetchShortcut() {
    if (!uiState.solution) return;
    const g = getGlobalScope();
    if (!g.YksAI || typeof g.YksAI.generate !== 'function') {
      uiState.shortcutError = 'AI motoru hazır değil.';
      render();
      return;
    }

    uiState.shortcutBusy = true;
    uiState.shortcutError = '';
    render();

    const prompt = [
      `Ders: ${uiState.subject}`,
      `Okunan Veriler: ${uiState.givenDataDraft || uiState.solution.givenData || 'Görselde'}`,
      `Mevcut Çözüm Özeti:\n${uiState.solution.body.slice(0, 1200)}`,
      'Soru: Bu soruda YKS sınavında 20 saniyede çözdürecek pratik / kısa yol (değer verme, özel üçgen, grafik veya şık eleme, oran-orantı sezgisi) var mı?',
      'Varsa KaTeX ($...$) ile en kısa yolu adım adım göster. Yoksa bunu açıkça söyle ve en az hata yaptıran hızlı kontrol taktiğini yaz.'
    ].join('\n\n');

    const parts = [];
    if (uiState.imageDataUrl) {
      parts.push({ inlineData: { mimeType: 'image/jpeg', data: stripDataUrlPrefix(uiState.imageDataUrl) } });
    }
    parts.push({ text: prompt });

    try {
      const { text } = await g.YksAI.generate({
        parts,
        feature: 'math_solver_shortcut',
        temperature: 0.3,
        maxOutputTokens: 700,
        timeoutMs: 45000
      });
      uiState.shortcutText = String(text || '').trim();
    } catch (err) {
      uiState.shortcutError = (err && err.message) || 'Pratik yol alınamadı.';
    } finally {
      uiState.shortcutBusy = false;
      render();
    }
  }

  async function generateSimilarPractice() {
    if (!uiState.solution) return;
    const g = getGlobalScope();
    if (!g.YksAI || typeof g.YksAI.generate !== 'function') {
      uiState.similarError = 'AI motoru hazır değil.';
      render();
      return;
    }

    uiState.similarBusy = true;
    uiState.similarError = '';
    uiState.similar = null;
    render();

    const prompt = [
      `Ders: ${uiState.subject}`,
      `Konu: ${uiState.solution.topic || uiState.subject}`,
      `Orijinal Okunan Veriler: ${uiState.givenDataDraft || uiState.solution.givenData || 'Görselde'}`,
      `Orijinal Çözüm Mantığı:\n${uiState.solution.body.slice(0, 1000)}`,
      'Aynı mantıkta fakat FARKLI SAYILARLA 1 adet YKS ayarında A–E şıklı özgün soru üret. Matematiksel ifadeleri $...$ KaTeX formatında yaz.',
      'TAM OLARAK şu formatta döndür (başka metin ekleme):',
      'SORU: (soru metni)',
      'A) (şık)',
      'B) (şık)',
      'C) (şık)',
      'D) (şık)',
      'E) (şık)',
      'DOGRU: (tek harf A, B, C, D veya E)',
      'COZUM: (kısa ve net KaTeX çözüm + sağlama)'
    ].join('\n');

    const parts = [];
    if (uiState.imageDataUrl) {
      parts.push({ inlineData: { mimeType: 'image/jpeg', data: stripDataUrlPrefix(uiState.imageDataUrl) } });
    }
    parts.push({ text: prompt });

    try {
      const { text } = await g.YksAI.generate({
        parts,
        feature: 'math_solver_similar',
        temperature: 0.45,
        maxOutputTokens: 900,
        timeoutMs: 45000
      });
      const parsed = parseSimilarQuestion(text);
      if (parsed) {
        uiState.similar = parsed;
      } else {
        uiState.similarError = 'Benzer soru formatı tam ayrıştırılamadı. Tekrar deneyebilirsin.';
      }
    } catch (err) {
      uiState.similarError = (err && err.message) || 'Benzer soru üretilemedi.';
    } finally {
      uiState.similarBusy = false;
      render();
    }
  }

  async function askFollowUpQuestion() {
    const q = String(uiState.followUpInput || '').trim();
    if (!q) {
      uiState.followUpError = 'Önce takıldığın adımı yaz veya mikrofonla sor.';
      render();
      return;
    }
    const g = getGlobalScope();
    if (!g.YksAI || typeof g.YksAI.generate !== 'function') {
      uiState.followUpError = 'AI motoru hazır değil.';
      render();
      return;
    }

    uiState.followUpBusy = true;
    uiState.followUpError = '';
    render();

    const prompt = [
      `Ders: ${uiState.subject}`,
      `Okunan Veriler: ${uiState.givenDataDraft || (uiState.solution && uiState.solution.givenData) || 'Belirtilmedi'}`,
      `Mevcut Çözüm:\n${uiState.solution ? uiState.solution.body.slice(0, 1400) : ''}`,
      `Öğrencinin Takıldığı Adım / Sorusu: "${q}"`,
      'Bu adımı çok sade, sabırlı ve anlaşılır bir dille, küçük bir örnekle açıkla. Formülleri $...$ KaTeX formatında yaz.'
    ].join('\n\n');

    const parts = [];
    if (uiState.imageDataUrl) {
      parts.push({ inlineData: { mimeType: 'image/jpeg', data: stripDataUrlPrefix(uiState.imageDataUrl) } });
    }
    parts.push({ text: prompt });

    try {
      const { text, modelUsed } = await g.YksAI.generate({
        parts,
        feature: 'math_solver_followup',
        temperature: 0.35,
        maxOutputTokens: 700,
        timeoutMs: 45000
      });
      uiState.followUpAnswer = String(text || '').trim();
      uiState.followUpModel = modelUsed || '';
      if (g.YksVoice && typeof g.YksVoice.getAutoRead === 'function' && g.YksVoice.getAutoRead()) {
        g.YksVoice.speak(uiState.followUpAnswer);
      }
    } catch (err) {
      uiState.followUpError = (err && err.message) || 'Takip yanıtı alınamadı.';
    } finally {
      uiState.followUpBusy = false;
      render();
    }
  }

  function handleSaveToErrorVault() {
    const g = getGlobalScope();
    if (!g.YksErrorVault || typeof g.YksErrorVault.saveItem !== 'function') {
      notify('Hata Defteri (window.YksErrorVault) henüz hazır değil.', 'error');
      return;
    }
    const sol = uiState.solution;
    const combinedSolution = [
      uiState.givenDataDraft || (sol && sol.givenData) ? `Okunan Veriler: ${uiState.givenDataDraft || sol.givenData}` : '',
      sol && sol.keyFormula ? `Kritik Formül: ${sol.keyFormula}` : '',
      sol ? sol.body : ''
    ].filter(Boolean).join('\n\n');

    g.YksErrorVault.saveItem({
      subject: mapToErrorVaultSubject(uiState.subject),
      topic: (sol && sol.topic) || uiState.subject,
      solution: combinedSolution,
      note: uiState.lastRadarReason ? `Takılma Sebebi: ${uiState.lastRadarReason}` : 'v23 Matematik Çözücü kaydı',
      imageDataUrl: uiState.imageDataUrl || '',
      aiGenerated: Boolean(sol)
    });
    notify('Hata Defterine kaydedildi! İlk tekrar +3 gün sonra planlandı.', 'success');
  }

  function openCropper(sourceOrNull) {
    const g = getGlobalScope();
    if (!g.YksErrorVault || typeof g.YksErrorVault.openCropperForCallback !== 'function') {
      notify('Kırpıcı aracı (window.YksErrorVault) hazır değil.', 'error');
      return;
    }
    const cb = (res) => {
      if (!res || !res.dataUrl) return;
      uiState.imageDataUrl = res.dataUrl;
      uiState.imageWidth = res.width || 0;
      uiState.imageHeight = res.height || 0;
      uiState.error = '';
      render();
      notify('Soru kırpıldı! Şimdi çözüm modunu seç.', 'success');
    };
    if (sourceOrNull) {
      g.YksErrorVault.openCropperForCallback(sourceOrNull, cb);
    } else {
      g.YksErrorVault.openCropperForCallback(cb);
    }
  }

  // =========================================================================
  // 8. UI RENDERING (#v23MathSolverSlot)
  // =========================================================================

  function renderSimilarCardHtml() {
    if (uiState.similarBusy) {
      return `<div class="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-[15px] font-bold text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">🧪 Aynı mantıkta farklı sayılarla benzer soru üretiliyor...</div>`;
    }
    if (uiState.similarError) {
      return `<div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-[15px] font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">${escapeHtml(uiState.similarError)}</div>`;
    }
    if (!uiState.similar) return '';

    const sim = uiState.similar;
    const isAnswered = Boolean(sim.selected);
    const isCorrect = isAnswered && sim.selected === sim.answer;

    return `
      <div id="v23SimilarCard" class="min-w-0 space-y-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-4 sm:p-5 dark:border-teal-900/60 dark:bg-teal-950/25">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-teal-900 dark:text-teal-200">🧪 Benzer 1 Soru (Kâğıtta Çöz &amp; Kontrol Et)</h4>
          <button id="v23SimilarCloseBtn" type="button" class="min-h-[44px] rounded-xl border border-teal-200 bg-white px-3 py-1.5 text-[14px] font-bold text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-200">Kapat</button>
        </div>
        <div class="text-[15px] sm:text-base text-slate-900 dark:text-slate-100">${renderMathHtml(sim.question)}</div>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          ${['A', 'B', 'C', 'D', 'E'].map((letter) => {
            let cls = 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';
            if (isAnswered) {
              if (letter === sim.answer) {
                cls = 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
              } else if (letter === sim.selected) {
                cls = 'border-rose-500 bg-rose-100 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
              } else {
                cls = 'border-slate-200 bg-white/60 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400';
              }
            }
            return `<button type="button" data-v23-sim-opt="${letter}" class="min-h-[48px] flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-[15px] font-semibold transition ${cls}">
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900/10 text-[14px] font-extrabold dark:bg-white/10">${letter}</span>
              <span class="min-w-0 break-words">${renderMathHtml(sim.options[letter]).replace(/^<p[^>]*>|<\/p>$/g, '')}</span>
            </button>`;
          }).join('')}
        </div>
        ${isAnswered ? `
          <div class="rounded-xl border ${isCorrect ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100' : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'} p-4 space-y-2">
            <p class="text-[15px] font-extrabold">${isCorrect ? '✅ Doğru! Aynı mantığı kaptın.' : `❌ Olmadı. Doğru cevap: ${sim.answer} şıkkı.`}</p>
            <div class="text-[15px]">${renderMathHtml(sim.solution)}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderFollowUpCardHtml() {
    if (!uiState.followUpOpen) return '';
    return `
      <div id="v23FollowUpCard" class="min-w-0 space-y-3 rounded-2xl border border-violet-200 bg-violet-50/50 p-4 sm:p-5 dark:border-violet-900/60 dark:bg-violet-950/25">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="text-base font-extrabold text-violet-900 dark:text-violet-200">🎙️ "Bu Adımı Anlamadım" Takip Sorusu</h4>
          <button id="v23FollowUpCloseBtn" type="button" class="min-h-[44px] rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-[14px] font-bold text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-slate-800 dark:text-violet-200">Gizle</button>
        </div>
        <textarea id="v23FollowUpInput" rows="2" placeholder="Örn: 2. adımda neden 2 ile böldük? veya mikrofon tuşuna basıp konuş..." class="w-full rounded-xl border border-slate-300 bg-white p-3 text-[15px] text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white">${escapeHtml(uiState.followUpInput)}</textarea>
        <div class="flex flex-wrap gap-2">
          <button id="v23FollowUpMicBtn" type="button" class="min-h-[48px] rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-[15px] font-bold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">${uiState.listening ? '🛑 Dinleniyor...' : '🎙️ Konuş'}</button>
          <button id="v23FollowUpSendBtn" type="button" ${uiState.followUpBusy ? 'disabled' : ''} class="min-h-[48px] rounded-xl bg-violet-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow hover:bg-violet-700 disabled:opacity-50">${uiState.followUpBusy ? 'Açıklanıyor...' : 'Gönder'}</button>
          <button id="v23FollowUpSpeakBtn" type="button" ${!uiState.followUpAnswer ? 'disabled' : ''} class="min-h-[48px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">🔊 Sesli Oku</button>
          <button id="v23FollowUpStopSpeakBtn" type="button" class="min-h-[48px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-[15px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">⏹️ Durdur</button>
        </div>
        ${uiState.followUpError ? `<p class="text-[15px] font-semibold text-rose-700 dark:text-rose-300">${escapeHtml(uiState.followUpError)}</p>` : ''}
        ${uiState.followUpAnswer ? `
          <div class="rounded-xl border border-emerald-200 bg-white p-4 dark:border-emerald-900/60 dark:bg-slate-900">
            <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span class="text-[14px] font-extrabold text-emerald-800 dark:text-emerald-300">Adım Açıklaması</span>
              ${uiState.followUpModel ? `<span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-[12px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">${escapeHtml(uiState.followUpModel)}</span>` : ''}
            </div>
            <div class="text-[15px] sm:text-base text-slate-900 dark:text-slate-100">${renderMathHtml(uiState.followUpAnswer)}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderSolutionSectionHtml() {
    if (uiState.busy) {
      const m = MODES[uiState.busyAction] || MODES.full;
      return `
        <div class="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 text-[16px] font-bold text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
          ⏳ ${escapeHtml(m.shortLabel)} hazırlanıyor (${escapeHtml(uiState.subject)})... KaTeX formülleri ve sağlama kontrol ediliyor.
        </div>
      `;
    }

    if (!uiState.solution) return '';
    const sol = uiState.solution;
    const modeInfo = MODES[sol.mode] || MODES.full;

    return `
      <div id="v23SolutionCard" class="min-w-0 space-y-4 rounded-2xl border border-indigo-200/80 bg-slate-50/70 p-4 sm:p-5 dark:border-indigo-900/60 dark:bg-slate-800/45">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-indigo-600 px-3 py-1 text-[13px] font-extrabold text-white">${escapeHtml(modeInfo.label)}</span>
            ${sol.topic ? `<span class="rounded-full border border-slate-200 bg-white px-3 py-1 text-[13px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">${escapeHtml(sol.topic)}</span>` : ''}
          </div>
          ${uiState.modelUsed ? `<span class="rounded-full bg-white px-2.5 py-1 text-[12px] font-bold text-slate-500 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">${escapeHtml(uiState.modelUsed)}</span>` : ''}
        </div>

        <!-- Editable Given Data Bar -->
        <div class="rounded-xl border border-amber-300/90 bg-amber-50/80 p-3.5 dark:border-amber-800 dark:bg-amber-950/35">
          <label for="v23GivenDataInput" class="block text-[14px] font-extrabold text-amber-900 dark:text-amber-200">
            🛡️ Okunan Veriler (Yanlış okunan sayı/açı varsa düzelt)
          </label>
          <div class="mt-2 flex flex-col gap-2 sm:flex-row">
            <input id="v23GivenDataInput" type="text" value="${escapeHtml(uiState.givenDataDraft)}" placeholder="Örn: |AB|=6, ∠C=90°, x=?" class="min-h-[46px] min-w-0 flex-1 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-700 dark:bg-slate-900 dark:text-white" />
            <button id="v23ReSolveBtn" type="button" class="min-h-[48px] shrink-0 rounded-xl bg-amber-600 px-4 py-2.5 text-[15px] font-extrabold text-white shadow hover:bg-amber-700 transition">
              🔄 Düzelterek Yeniden Çöz
            </button>
          </div>
        </div>

        <!-- Critical Formula Highlight -->
        ${sol.keyFormula ? `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-white p-3.5 dark:border-indigo-900/60 dark:bg-slate-900">
            <div class="min-w-0 flex-1">
              <p class="text-[13px] font-extrabold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">Kritik Formül / Kural</p>
              <div class="mt-1 text-[16px] text-slate-900 dark:text-white">${renderMathHtml(sol.keyFormula)}</div>
            </div>
            <button id="v23AddKeyFormulaBtn" type="button" class="min-h-[46px] shrink-0 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-[14px] font-extrabold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200">
              📌 Formül Defterime Ekle
            </button>
          </div>
        ` : ''}

        <!-- KaTeX Solution Body -->
        <div id="v23SolutionBody" class="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 text-[15.5px] sm:text-base text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          ${renderMathHtml(sol.body)}
        </div>

        <!-- Follow-up Action Buttons -->
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button id="v23ShortcutBtn" type="button" ${uiState.shortcutBusy ? 'disabled' : ''} class="min-h-[48px] rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-[15px] font-extrabold text-amber-900 hover:bg-amber-100 disabled:opacity-50 transition dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            ⚡ Sınavda Pratik / Kısa Yol Var mı?
          </button>
          <button id="v23SimilarBtn" type="button" ${uiState.similarBusy ? 'disabled' : ''} class="min-h-[48px] rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 text-[15px] font-extrabold text-teal-900 hover:bg-teal-100 disabled:opacity-50 transition dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200">
            🧪 Sayıları Değiştirip Benzer 1 Soru Üret
          </button>
          <button id="v23FollowUpToggleBtn" type="button" class="min-h-[48px] rounded-xl border border-violet-300 bg-violet-50 px-4 py-2.5 text-[15px] font-extrabold text-violet-900 hover:bg-violet-100 transition dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200">
            🎙️ "Bu Adımı Anlamadım" Takip Sorusu
          </button>
        </div>

        ${uiState.shortcutBusy ? `<div class="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-[15px] font-bold text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">⚡ 20 saniyelik kısa yol aranıyor...</div>` : ''}
        ${uiState.shortcutError ? `<div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-[15px] font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">${escapeHtml(uiState.shortcutError)}</div>` : ''}
        ${uiState.shortcutText ? `
          <div class="rounded-xl border border-amber-300 bg-white p-4 dark:border-amber-800 dark:bg-slate-900">
            <h4 class="mb-2 text-[15px] font-extrabold text-amber-800 dark:text-amber-300">⚡ Sınavda Pratik / Kısa Yol</h4>
            <div class="text-[15px] sm:text-base text-slate-900 dark:text-slate-100">${renderMathHtml(uiState.shortcutText)}</div>
          </div>
        ` : ''}

        ${renderSimilarCardHtml()}
        ${renderFollowUpCardHtml()}

        <!-- Save to Error Vault & Pin Formula Fallback -->
        <div class="flex flex-wrap gap-2 pt-1">
          ${!sol.keyFormula ? `
            <button id="v23AddKeyFormulaBtn" type="button" class="min-h-[48px] flex-1 sm:flex-none rounded-xl border border-indigo-300 bg-white px-4 py-2.5 text-[15px] font-extrabold text-indigo-800 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200">
              📌 Formül Defterime Ekle
            </button>
          ` : ''}
          <button id="v23SaveToVaultBtn" type="button" class="min-h-[48px] flex-1 rounded-xl bg-emerald-600 px-5 py-2.5 text-[15px] font-extrabold text-white shadow hover:bg-emerald-700 transition">
            💾 Hata Defterine Kaydet (+3 Gün Gizli Tekrar)
          </button>
        </div>
      </div>
    `;
  }

  function renderRadarSectionHtml(radar) {
    return `
      <div id="v23RadarSection" class="min-w-0 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800/40">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">🧭 Takılma Radarı</h3>
            <p class="text-[14.5px] text-slate-600 dark:text-slate-300">Bu soruda nerede takıldığını tek dokunuşla işaretle; zayıf halkanı net gör.</p>
          </div>
          <span class="rounded-full bg-white px-3 py-1 text-[13px] font-extrabold text-slate-700 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Toplam: ${radar.total}</span>
        </div>

        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          ${STUCK_REASONS.map((reason) => {
            const meta = STUCK_REASON_META[reason];
            const isRecent = uiState.lastRadarReason === reason;
            return `<button type="button" data-v23-radar="${escapeHtml(reason)}" class="min-h-[48px] rounded-xl border px-3.5 py-2.5 text-[15px] font-extrabold transition ${meta.chip} ${isRecent ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900' : ''}">
              ${meta.icon} ${escapeHtml(reason)}
            </button>`;
          }).join('')}
        </div>

        <div class="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
          ${STUCK_REASONS.map((reason) => {
            const count = Number(radar.counts[reason]) || 0;
            const pct = radar.total > 0 ? Math.round((count / radar.total) * 100) : 0;
            const meta = STUCK_REASON_META[reason];
            return `
              <div class="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <div class="flex items-center justify-between gap-2 text-[14px] font-bold text-slate-800 dark:text-slate-100">
                  <span class="truncate">${meta.icon} ${escapeHtml(reason)}</span>
                  <span class="shrink-0 tabular-nums text-slate-600 dark:text-slate-300">${count} (%${pct})</span>
                </div>
                <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div class="h-full rounded-full ${meta.bar} transition-all duration-300" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderFormulasSectionHtml(formulas) {
    return `
      <div id="v23FormulasSection" class="min-w-0 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800/40">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">📐 Formül &amp; Kural Defterim (${formulas.length})</h3>
            <p class="text-[14.5px] text-slate-600 dark:text-slate-300">Kritik formülleri tek tıkla kaydet; çevrimdışı KaTeX kartları olarak saklansın.</p>
          </div>
          <button id="v23ToggleFormulaFormBtn" type="button" class="min-h-[44px] rounded-xl border border-indigo-300 bg-white px-4 py-2 text-[14.5px] font-extrabold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200">
            ${uiState.formulaFormOpen ? '✕ Formu Kapat' : '+ Manuel Formül Ekle'}
          </button>
        </div>

        ${uiState.formulaFormOpen ? `
          <div class="space-y-2.5 rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-900/60 dark:bg-slate-900">
            <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <select id="v23FormulaSubjectInput" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                ${SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${uiState.formulaDraftSubject === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
              </select>
              <input id="v23FormulaTitleInput" type="text" value="${escapeHtml(uiState.formulaDraftTitle)}" placeholder="Başlık (örn. İkinci Derece Kök Formülü)" class="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </div>
            <input id="v23FormulaLatexInput" type="text" value="${escapeHtml(uiState.formulaDraftLatex)}" placeholder="Formül (örn. $\\frac{-b \\pm \\sqrt{\\Delta}}{2a}$ veya a^2 + b^2 = c^2)" class="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <input id="v23FormulaNoteInput" type="text" value="${escapeHtml(uiState.formulaDraftNote)}" placeholder="Kısa not (isteğe bağlı)" class="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            <button id="v23FormulaSaveBtn" type="button" class="min-h-[48px] w-full sm:w-auto rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-indigo-700 transition">
              💾 Formülü Kaydet
            </button>
          </div>
        ` : ''}

        ${formulas.length === 0 ? `
          <div class="rounded-xl border border-dashed border-slate-300 bg-white/80 p-5 text-center text-[15px] text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
            Henüz kayıtlı formül yok. Çözüm içinden <strong>"📌 Formül Defterime Ekle"</strong> butonuna basabilir veya yukarıdan manuel ekleyebilirsin.
          </div>
        ` : `
          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            ${formulas.map((f) => {
              const displayFormula = f.formula.includes('$') ? f.formula : `$${f.formula}$`;
              return `
                <article class="v23-formula-card min-w-0 flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-start justify-between gap-2">
                      <div class="min-w-0">
                        <span class="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[12px] font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">${escapeHtml(f.subject)}</span>
                        <h4 class="mt-1 text-[15px] font-extrabold text-slate-900 dark:text-white break-words">${escapeHtml(f.title)}</h4>
                      </div>
                      <button type="button" data-v23-del-formula="${escapeHtml(f.id)}" aria-label="Formülü Sil" class="min-h-[44px] min-w-[44px] shrink-0 rounded-xl border border-rose-200 bg-rose-50 px-3 text-[14px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                        Sil
                      </button>
                    </div>
                    <div class="mt-2 overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 text-[16px] text-slate-900 dark:bg-slate-800/80 dark:text-slate-100">
                      ${renderMathHtml(displayFormula)}
                    </div>
                    ${f.note ? `<p class="mt-2 text-[14px] text-slate-600 dark:text-slate-300 break-words">${escapeHtml(f.note)}</p>` : ''}
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  }

  function render() {
    if (typeof document === 'undefined') return;
    const slot = document.getElementById('v23MathSolverSlot');
    if (!slot) return;
    slot.classList.remove('hidden');

    const formulas = getFormulas();
    const radar = getMathRadar();

    slot.innerHTML = `
      <div class="min-w-0 space-y-5 rounded-2xl border border-indigo-200/80 bg-white p-4 sm:p-6 shadow-sm dark:border-indigo-900/50 dark:bg-slate-900">
        <!-- Header -->
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 space-y-1">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-[13px] font-extrabold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">v23 • KaTeX &amp; 3 Modlu Matematik/Geometri Çözücü</span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">🧮 Gelişmiş Matematik &amp; Geometri Çözücü</h2>
            <p class="text-[15px] text-slate-600 dark:text-slate-300">Soruyu kırp; <strong>İpucu</strong>, <strong>Hata Bulma</strong> veya <strong>Sağlamalı Tam Çözüm</strong> al. Okunan verileri düzelterek yeniden çözdür.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${SUBJECTS.map((subj) => {
              const active = uiState.subject === subj;
              return `<button type="button" data-v23-subject="${escapeHtml(subj)}" class="min-h-[44px] rounded-xl px-3.5 py-2 text-[14.5px] font-extrabold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }">${escapeHtml(subj)}</button>`;
            }).join('')}
          </div>
        </div>

        <!-- Upload & Crop -->
        <div class="space-y-3">
          <button id="v23PickCropBtn" type="button" class="min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-base font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 transition">
            📸 Matematik / Geometri Sorusu Yükle &amp; Kırp
          </button>

          ${uiState.imageDataUrl ? `
            <div class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/60">
              <img id="v23PreviewImg" src="${uiState.imageDataUrl}" alt="Kırpılan soru" class="max-h-44 w-full sm:w-56 rounded-xl border border-slate-200 bg-white object-contain dark:border-slate-700" />
              <div class="flex flex-1 flex-wrap gap-2">
                <span class="w-full text-[14px] font-semibold text-slate-600 dark:text-slate-300">Kırpılan görsel hazır (${uiState.imageWidth || '?'}×${uiState.imageHeight || '?'}px). Aşağıdan çözüm modunu seç:</span>
                <button id="v23RecropBtn" type="button" class="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-[14.5px] font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">✂️ Yeniden Kırp</button>
                <button id="v23ClearImgBtn" type="button" class="min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-[14.5px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">✕ Görseli Kaldır</button>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- 3 Solve Mode Buttons -->
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          ${Object.values(MODES).map((m) => `
            <button type="button" data-v23-mode="${m.id}" ${uiState.busy ? 'disabled' : ''} class="min-h-[60px] flex flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition disabled:opacity-50 ${
              uiState.activeMode === m.id && uiState.solution
                ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-100'
                : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:hover:border-indigo-500'
            }">
              <span class="text-[15.5px] font-extrabold">${escapeHtml(m.label)}</span>
              <span class="mt-0.5 text-[13px] font-medium text-slate-600 dark:text-slate-300">${escapeHtml(m.desc)}</span>
            </button>
          `).join('')}
        </div>

        ${uiState.error ? `<div class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-[15px] font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">${escapeHtml(uiState.error)}</div>` : ''}

        <!-- Solution Output -->
        ${renderSolutionSectionHtml()}

        <!-- Stuck Radar -->
        ${renderRadarSectionHtml(radar)}

        <!-- Formulas Notebook -->
        ${renderFormulasSectionHtml(formulas)}
      </div>
    `;

    bindEvents(slot);
  }

  function bindEvents(slot) {
    slot.querySelectorAll('[data-v23-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.subject = normalizeSubject(btn.getAttribute('data-v23-subject'));
        uiState.formulaDraftSubject = uiState.subject;
        render();
      });
    });

    const pickBtn = slot.querySelector('#v23PickCropBtn');
    if (pickBtn) pickBtn.addEventListener('click', () => openCropper(null));

    const recropBtn = slot.querySelector('#v23RecropBtn');
    if (recropBtn && uiState.imageDataUrl) {
      recropBtn.addEventListener('click', () => openCropper(uiState.imageDataUrl));
    }

    const clearImgBtn = slot.querySelector('#v23ClearImgBtn');
    if (clearImgBtn) {
      clearImgBtn.addEventListener('click', () => {
        uiState.imageDataUrl = '';
        uiState.imageWidth = 0;
        uiState.imageHeight = 0;
        uiState.solution = null;
        uiState.givenDataDraft = '';
        uiState.shortcutText = '';
        uiState.similar = null;
        uiState.followUpAnswer = '';
        uiState.error = '';
        render();
      });
    }

    slot.querySelectorAll('[data-v23-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-v23-mode');
        solveWithMode(mode, '');
      });
    });

    const givenInput = slot.querySelector('#v23GivenDataInput');
    if (givenInput) {
      givenInput.addEventListener('input', () => {
        uiState.givenDataDraft = givenInput.value;
      });
    }

    const reSolveBtn = slot.querySelector('#v23ReSolveBtn');
    if (reSolveBtn) {
      reSolveBtn.addEventListener('click', () => {
        const val = givenInput ? givenInput.value.trim() : uiState.givenDataDraft.trim();
        if (!val) {
          notify('Yeniden çözmek için Okunan Veriler kutusuna düzeltilmiş bilgiyi yaz.', 'info');
          if (givenInput) givenInput.focus();
          return;
        }
        uiState.givenDataDraft = val;
        solveWithMode(uiState.activeMode, val);
      });
    }

    const addKeyFormulaBtn = slot.querySelector('#v23AddKeyFormulaBtn');
    if (addKeyFormulaBtn && uiState.solution) {
      addKeyFormulaBtn.addEventListener('click', () => {
        const sol = uiState.solution;
        const candidate = (sol.keyFormula || '').trim();
        if (candidate) {
          addFormula({
            subject: uiState.subject,
            title: sol.topic || `${uiState.subject} Kuralı`,
            formula: candidate,
            note: uiState.givenDataDraft || sol.givenData || ''
          });
          notify('Formül Defterime eklendi 📌', 'success');
        } else {
          uiState.formulaFormOpen = true;
          uiState.formulaDraftSubject = uiState.subject;
          uiState.formulaDraftTitle = sol.topic || '';
          uiState.formulaDraftLatex = '';
          render();
          notify('Formül alanını doldurup kaydedebilirsin.', 'info');
        }
      });
    }

    const shortcutBtn = slot.querySelector('#v23ShortcutBtn');
    if (shortcutBtn) shortcutBtn.addEventListener('click', fetchShortcut);

    const similarBtn = slot.querySelector('#v23SimilarBtn');
    if (similarBtn) similarBtn.addEventListener('click', generateSimilarPractice);

    const similarCloseBtn = slot.querySelector('#v23SimilarCloseBtn');
    if (similarCloseBtn) {
      similarCloseBtn.addEventListener('click', () => {
        uiState.similar = null;
        render();
      });
    }

    slot.querySelectorAll('[data-v23-sim-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!uiState.similar) return;
        const opt = btn.getAttribute('data-v23-sim-opt');
        if (!opt) return;
        uiState.similar.selected = opt;
        render();
      });
    });

    const followUpToggleBtn = slot.querySelector('#v23FollowUpToggleBtn');
    if (followUpToggleBtn) {
      followUpToggleBtn.addEventListener('click', () => {
        uiState.followUpOpen = !uiState.followUpOpen;
        render();
      });
    }

    const followUpCloseBtn = slot.querySelector('#v23FollowUpCloseBtn');
    if (followUpCloseBtn) {
      followUpCloseBtn.addEventListener('click', () => {
        uiState.followUpOpen = false;
        render();
      });
    }

    const followUpInput = slot.querySelector('#v23FollowUpInput');
    if (followUpInput) {
      followUpInput.addEventListener('input', () => {
        uiState.followUpInput = followUpInput.value;
      });
    }

    const followUpMicBtn = slot.querySelector('#v23FollowUpMicBtn');
    if (followUpMicBtn) {
      followUpMicBtn.addEventListener('click', () => {
        const g = getGlobalScope();
        if (!g.YksVoice || typeof g.YksVoice.startListening !== 'function') {
          notify('Ses motoru (window.YksVoice) hazır değil.', 'error');
          return;
        }
        if (uiState.listening && uiState.activeListener) {
          uiState.activeListener.stop();
          return;
        }
        uiState.listening = true;
        uiState.followUpError = '';
        render();

        const liveInput = slot.querySelector('#v23FollowUpInput');
        const handle = g.YksVoice.startListening({
          lang: 'tr-TR',
          fallbackInputEl: liveInput,
          onResult: (transcript) => {
            uiState.followUpInput = transcript;
            render();
            notify('Ses metne çevrildi. Gönder butonuna basabilirsin.', 'success');
          },
          onError: ({ message }) => {
            uiState.listening = false;
            uiState.activeListener = null;
            uiState.followUpError = message || "iPhone'da klavyedeki mikrofon tuşunu kullanabilirsin.";
            render();
          },
          onEnd: () => {
            uiState.listening = false;
            uiState.activeListener = null;
            render();
          }
        });

        if (handle && handle.supported) {
          uiState.activeListener = handle;
        } else {
          uiState.listening = false;
          uiState.activeListener = null;
          render();
        }
      });
    }

    const followUpSendBtn = slot.querySelector('#v23FollowUpSendBtn');
    if (followUpSendBtn) followUpSendBtn.addEventListener('click', askFollowUpQuestion);

    const followUpSpeakBtn = slot.querySelector('#v23FollowUpSpeakBtn');
    if (followUpSpeakBtn) {
      followUpSpeakBtn.addEventListener('click', () => {
        const g = getGlobalScope();
        if (g.YksVoice && typeof g.YksVoice.speak === 'function' && uiState.followUpAnswer) {
          g.YksVoice.speak(uiState.followUpAnswer);
        }
      });
    }

    const followUpStopSpeakBtn = slot.querySelector('#v23FollowUpStopSpeakBtn');
    if (followUpStopSpeakBtn) {
      followUpStopSpeakBtn.addEventListener('click', () => {
        const g = getGlobalScope();
        if (g.YksVoice && typeof g.YksVoice.stopSpeaking === 'function') {
          g.YksVoice.stopSpeaking();
        }
      });
    }

    const saveVaultBtn = slot.querySelector('#v23SaveToVaultBtn');
    if (saveVaultBtn) saveVaultBtn.addEventListener('click', handleSaveToErrorVault);

    slot.querySelectorAll('[data-v23-radar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const reason = btn.getAttribute('data-v23-radar');
        if (!reason) return;
        recordStuckReason(reason, uiState.subject);
        notify(`Takılma Radarına kaydedildi: ${reason}`, 'info');
      });
    });

    const toggleFormulaFormBtn = slot.querySelector('#v23ToggleFormulaFormBtn');
    if (toggleFormulaFormBtn) {
      toggleFormulaFormBtn.addEventListener('click', () => {
        uiState.formulaFormOpen = !uiState.formulaFormOpen;
        render();
      });
    }

    const fSubj = slot.querySelector('#v23FormulaSubjectInput');
    const fTitle = slot.querySelector('#v23FormulaTitleInput');
    const fLatex = slot.querySelector('#v23FormulaLatexInput');
    const fNote = slot.querySelector('#v23FormulaNoteInput');
    if (fSubj) fSubj.addEventListener('change', () => { uiState.formulaDraftSubject = fSubj.value; });
    if (fTitle) fTitle.addEventListener('input', () => { uiState.formulaDraftTitle = fTitle.value; });
    if (fLatex) fLatex.addEventListener('input', () => { uiState.formulaDraftLatex = fLatex.value; });
    if (fNote) fNote.addEventListener('input', () => { uiState.formulaDraftNote = fNote.value; });

    const fSaveBtn = slot.querySelector('#v23FormulaSaveBtn');
    if (fSaveBtn) {
      fSaveBtn.addEventListener('click', () => {
        const formulaText = fLatex ? fLatex.value.trim() : uiState.formulaDraftLatex.trim();
        if (!formulaText) {
          notify('Lütfen bir formül veya kural yaz.', 'info');
          if (fLatex) fLatex.focus();
          return;
        }
        addFormula({
          subject: fSubj ? fSubj.value : uiState.formulaDraftSubject,
          title: (fTitle ? fTitle.value : uiState.formulaDraftTitle).trim() || 'Önemli Formül / Kural',
          formula: formulaText,
          note: (fNote ? fNote.value : uiState.formulaDraftNote).trim()
        });
        uiState.formulaDraftTitle = '';
        uiState.formulaDraftLatex = '';
        uiState.formulaDraftNote = '';
        uiState.formulaFormOpen = false;
        render();
        notify('Formül Defterime kaydedildi 📌', 'success');
      });
    }

    slot.querySelectorAll('[data-v23-del-formula]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-v23-del-formula');
        if (!id) return;
        if (deleteFormula(id)) {
          notify('Formül silindi.', 'info');
        }
      });
    });
  }

  // =========================================================================
  // 9. PUBLIC API (window.YksMathSolver) & INIT
  // =========================================================================

  const api = {
    STORAGE_KEYS,
    STUCK_REASONS: [...STUCK_REASONS],
    getFormulas,
    addFormula,
    deleteFormula,
    getMathRadar,
    recordStuckReason,
    renderMathHtml,
    parseStructuredSolution,
    render
  };

  const g = getGlobalScope();
  if (g) g.YksMathSolver = api;

  function init() {
    render();
    if (typeof document !== 'undefined') {
      const katexScript = document.getElementById('katexScript');
      if (katexScript && !(g && g.katex)) {
        katexScript.addEventListener('load', () => render(), { once: true });
      }
    }
    if (typeof window !== 'undefined' && !(g && g.katex)) {
      window.addEventListener('load', () => {
        if (window.katex) render();
      }, { once: true });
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
