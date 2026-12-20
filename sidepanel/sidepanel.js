import {
  BIBLE_ORIGIN,
  PRESET_VERSIONS,
  parseBibleComUrl,
  parsePassageInput,
  fetchVersionMetadata,
  searchBibleVerses,
  fetchChapterData,
  formatVersesForCopy
} from './bible-api.js';

// DOM Elements
const brandLogoEl = document.getElementById('brand-logo');
const brandMarkEl = document.getElementById('brand-mark');
const versionBadgeEl = document.getElementById('version-badge');
const syncTabBtn = document.getElementById('sync-tab-btn');

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const versionSelect = document.getElementById('version-select');
const openBibleBtn = document.getElementById('open-bible-btn');

const copyStyleSelect = document.getElementById('copy-style-select');
const includeNumbersCheck = document.getElementById('include-numbers-check');
const includeLinkCheck = document.getElementById('include-link-check');

const tabReaderBtn = document.getElementById('tab-reader');
const tabSearchBtn = document.getElementById('tab-search');
const searchCountPill = document.getElementById('search-count-pill');

const readerPane = document.getElementById('reader-pane');
const searchPane = document.getElementById('search-pane');

const prevChapterBtn = document.getElementById('prev-chapter-btn');
const nextChapterBtn = document.getElementById('next-chapter-btn');
const bookSelect = document.getElementById('book-select');
const chapterSelect = document.getElementById('chapter-select');

const selectionBar = document.getElementById('selection-bar');
const selectionSummary = document.getElementById('selection-summary');
const copySelectedBtn = document.getElementById('copy-selected-btn');
const selectAllBtn = document.getElementById('select-all-btn');
const clearSelectionBtn = document.getElementById('clear-selection-btn');

const readerStatus = document.getElementById('reader-status');
const versesContainer = document.getElementById('verses-container');
const copyrightFooter = document.getElementById('copyright-footer');

const searchSortSelect = document.getElementById('search-sort-select');
const searchTestamentSelect = document.getElementById('search-testament-select');
const searchStatus = document.getElementById('search-status');
const searchResultsList = document.getElementById('search-results-list');
const loadMoreBtn = document.getElementById('load-more-btn');

const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const copyLogBtn = document.getElementById('copy-log-btn');
const toggleLogBtn = document.getElementById('toggle-log-btn');
const logEntriesEl = document.getElementById('log-entries');

// State
const state = {
  appVersion: '0.2.0',
  mode: 'reader', // 'reader' | 'search'
  versionId: 111,
  versionMeta: null, // { id, abbr, title, books: [...] }
  bookUsfm: 'JHN',
  chapterUsfm: 'JHN.1',
  chapterData: null, // { chapterUsfm, pageUrl, verses, copyright }
  selectedVerseUsfms: new Set(),
  lastSelectedIndex: -1,
  highlightedRange: null, // { start, end }
  searchQuery: '',
  searchPage: 1,
  searchHasMore: false,
  searchResults: [],
  searchSort: 'popular',
  searchTestament: 'all',
  copySettings: {
    formatStyle: 'reference-after',
    includeVerseNumbers: false,
    includeLink: false
  },
  sessionLogs: []
};

let chapterAbortController = null;
let searchAbortController = null;

// Accessible copy feedback timers & VoiceOver dedupe
const feedbackTimers = new WeakMap();
let lastAnnouncedMessage = '';

function reportCopyFeedback(button, ok, customSuccess = 'Copied') {
  const tip = button.parentElement?.querySelector('.tip');
  clearTimeout(feedbackTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? customSuccess : 'Copy failed';
  if (message === lastAnnouncedMessage) {
    message += '\u00A0';
  }
  lastAnnouncedMessage = message;

  if (tip) tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  if (tip) {
    requestAnimationFrame(() => {
      tip.textContent = message;
    });
  }

  feedbackTimers.set(
    button,
    setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (tip) tip.textContent = '';
    }, 1800)
  );
}

async function writeTextToClipboard(text, button, customSuccess = 'Copied') {
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    if (button) reportCopyFeedback(button, true, customSuccess);
    return true;
  } catch (err) {
    logEvent('error', `Clipboard write failed: ${err.message}`);
    if (button) reportCopyFeedback(button, false);
    return false;
  }
}

// Session Logging
function formatTimestamp(date = new Date()) {
  return date.toTimeString().slice(0, 8);
}

function setStatus(label, statusKind = 'ready') {
  statusDot.setAttribute('data-state', statusKind);
  statusText.textContent = label;
}

function logEvent(level, message) {
  const time = formatTimestamp();
  const entry = { ts: new Date().toISOString(), time, level, message };
  state.sessionLogs.push(entry);
  if (state.sessionLogs.length > 250) {
    state.sessionLogs.shift();
  }

  const line = document.createElement('div');
  line.className = 'log-line';
  line.setAttribute('data-level', level);
  line.textContent = `[${time}] ${level.toUpperCase()}: ${message}`;
  logEntriesEl.append(line);
  logEntriesEl.scrollTop = logEntriesEl.scrollHeight;

  if (level === 'error') {
    setStatus(message, 'error');
  }
}

async function loadBackgroundLogs() {
  try {
    const { bgLogs = [] } = await chrome.storage.session.get('bgLogs');
    for (const item of bgLogs.slice(-15)) {
      const d = new Date(item.ts);
      const t = Number.isNaN(d.getTime()) ? formatTimestamp() : formatTimestamp(d);
      state.sessionLogs.push({
        ts: item.ts,
        time: t,
        level: item.level || 'info',
        message: `[SW] ${item.message}`
      });
      const line = document.createElement('div');
      line.className = 'log-line';
      line.setAttribute('data-level', item.level || 'info');
      line.textContent = `[${t}] ${(item.level || 'info').toUpperCase()}: [SW] ${item.message}`;
      logEntriesEl.append(line);
    }
    logEntriesEl.scrollTop = logEntriesEl.scrollHeight;
  } catch {
    // Ignore if session storage unavailable
  }
}

// Optional Custom Brand Logo Detection (when user supplies assets/logo.png or assets/logo.svg)
async function checkSuppliedLogo() {
  for (const relPath of ['assets/logo.svg', 'assets/logo.png', 'assets/logo.webp']) {
    try {
      const url = chrome.runtime.getURL(relPath);
      const res = await fetch(url, { method: 'HEAD' });
      if (res.ok) {
        brandLogoEl.src = url;
        brandLogoEl.hidden = false;
        brandMarkEl.hidden = true;
        logEvent('info', `Loaded custom brand logo (${relPath})`);
        return;
      }
    } catch {
      // Logo file not present yet; keep clean fallback mark
    }
  }
}

// Storage Persistence
async function saveStateToStorage() {
  try {
    await chrome.storage.local.set({
      biblePrefs: {
        versionId: state.versionId,
        bookUsfm: state.bookUsfm,
        chapterUsfm: state.chapterUsfm,
        copySettings: state.copySettings
      }
    });
  } catch (err) {
    logEvent('error', `Failed saving preferences: ${err.message}`);
  }
}

async function restoreStateFromStorage() {
  try {
    const { biblePrefs } = await chrome.storage.local.get('biblePrefs');
    if (biblePrefs) {
      if (biblePrefs.versionId) state.versionId = Number(biblePrefs.versionId);
      if (biblePrefs.bookUsfm) state.bookUsfm = biblePrefs.bookUsfm;
      if (biblePrefs.chapterUsfm) state.chapterUsfm = biblePrefs.chapterUsfm;
      if (biblePrefs.copySettings) {
        state.copySettings = { ...state.copySettings, ...biblePrefs.copySettings };
      }
    }
  } catch (err) {
    logEvent('error', `Failed reading preferences: ${err.message}`);
  }

  copyStyleSelect.value = state.copySettings.formatStyle;
  includeNumbersCheck.checked = Boolean(state.copySettings.includeVerseNumbers);
  includeLinkCheck.checked = Boolean(state.copySettings.includeLink);
}

// Populate Translation Dropdown
function renderVersionOptions() {
  versionSelect.replaceChildren();
  const hasCurrent = PRESET_VERSIONS.some((v) => v.id === state.versionId);
  const list = hasCurrent
    ? PRESET_VERSIONS
    : [
        {
          id: state.versionId,
          abbr: state.versionMeta?.abbr || `V${state.versionId}`,
          title: state.versionMeta?.title || `Bible.com Version #${state.versionId}`
        },
        ...PRESET_VERSIONS
      ];

  for (const v of list) {
    const opt = document.createElement('option');
    opt.value = String(v.id);
    opt.textContent = `${v.abbr} — ${v.title}`;
    if (v.id === state.versionId) opt.selected = true;
    versionSelect.append(opt);
  }
}

// Mode Switching
function setMode(mode) {
  state.mode = mode;
  const isReader = mode === 'reader';
  tabReaderBtn.setAttribute('aria-pressed', String(isReader));
  tabSearchBtn.setAttribute('aria-pressed', String(!isReader));
  readerPane.hidden = !isReader;
  searchPane.hidden = isReader;
}

// Book & Chapter Selectors
function getCurrentBook() {
  const books = state.versionMeta?.books || [];
  return books.find((b) => b.usfm === state.bookUsfm) || books[0] || null;
}

function renderBookAndChapterSelectors() {
  const books = state.versionMeta?.books || [];
  bookSelect.replaceChildren();

  for (const book of books) {
    const opt = document.createElement('option');
    opt.value = book.usfm;
    opt.textContent = book.human;
    if (book.usfm === state.bookUsfm) opt.selected = true;
    bookSelect.append(opt);
  }

  renderChapterOptions();
  updatePrevNextButtons();
}

function renderChapterOptions() {
  chapterSelect.replaceChildren();
  const book = getCurrentBook();
  if (!book) return;

  for (const ch of book.chapters) {
    const opt = document.createElement('option');
    opt.value = ch.usfm;
    opt.textContent = ch.human;
    if (ch.usfm === state.chapterUsfm) opt.selected = true;
    chapterSelect.append(opt);
  }
}

function getAdjacentChapterUsfm(offset) {
  const books = state.versionMeta?.books || [];
  if (books.length === 0) return null;

  const flatChapters = [];
  for (const b of books) {
    for (const c of b.chapters) {
      flatChapters.push({ bookUsfm: b.usfm, chapterUsfm: c.usfm });
    }
  }
  const idx = flatChapters.findIndex((item) => item.chapterUsfm === state.chapterUsfm);
  if (idx === -1) return null;
  return flatChapters[idx + offset] || null;
}

function updatePrevNextButtons() {
  prevChapterBtn.disabled = !getAdjacentChapterUsfm(-1);
  nextChapterBtn.disabled = !getAdjacentChapterUsfm(1);
}

// Load Version Metadata
async function ensureVersionLoaded(versionId) {
  if (state.versionMeta && state.versionMeta.id === versionId) {
    return state.versionMeta;
  }
  setStatus(`Loading translation #${versionId}…`, 'busy');
  const meta = await fetchVersionMetadata(versionId);
  state.versionId = meta.id;
  state.versionMeta = meta;
  renderVersionOptions();

  // Ensure current book/chapter exists in this translation
  const matchedBook = meta.books.find((b) => b.usfm === state.bookUsfm) || meta.books[0];
  if (matchedBook) {
    state.bookUsfm = matchedBook.usfm;
    const matchedCh =
      matchedBook.chapters.find((c) => c.usfm === state.chapterUsfm) || matchedBook.chapters[0];
    if (matchedCh) {
      state.chapterUsfm = matchedCh.usfm;
    }
  }

  renderBookAndChapterSelectors();
  logEvent('info', `Loaded translation ${meta.abbr} (${meta.title})`);
  return meta;
}

// Multi-Verse Selection Management
function updateSelectionBar() {
  const count = state.selectedVerseUsfms.size;
  if (count === 0) {
    selectionBar.hidden = true;
    return;
  }
  selectionBar.hidden = false;
  selectionSummary.textContent = count === 1 ? '1 verse selected' : `${count} verses selected`;
}

function clearSelection() {
  state.selectedVerseUsfms.clear();
  state.lastSelectedIndex = -1;
  for (const row of versesContainer.querySelectorAll('.verse-row[data-selected="true"]')) {
    row.setAttribute('data-selected', 'false');
  }
  updateSelectionBar();
}

function getSelectedVersesOrdered() {
  if (!state.chapterData?.verses) return [];
  return state.chapterData.verses.filter((v) => state.selectedVerseUsfms.has(v.usfm));
}

function getBookAndChapterDisplay() {
  const book = getCurrentBook();
  const bookName = book ? book.human : state.bookUsfm;
  const chapterParts = state.chapterUsfm.split('.');
  const chapterNumber = chapterParts[1] || '1';
  const versionAbbr = state.versionMeta?.abbr || '';
  return { bookName, chapterNumber, versionAbbr };
}

// Render Chapter Verses
function renderChapterVerses() {
  versesContainer.replaceChildren();
  const data = state.chapterData;
  if (!data || data.verses.length === 0) {
    readerStatus.textContent = 'No verses found for this chapter.';
    readerStatus.removeAttribute('data-error');
    readerStatus.hidden = false;
    return;
  }

  readerStatus.hidden = true;
  const { bookName, chapterNumber, versionAbbr } = getBookAndChapterDisplay();
  let firstHighlightedEl = null;

  data.verses.forEach((verse, idx) => {
    if (verse.headingBefore) {
      const h = document.createElement('div');
      h.className =
        verse.headingBefore.type === 'descriptor' ? 'section-descriptor' : 'section-heading';
      h.textContent = verse.headingBefore.text;
      versesContainer.append(h);
    }

    const row = document.createElement('div');
    row.className = 'verse-row';
    row.dataset.usfm = verse.usfm;

    const vNum = Number(verse.number);
    if (
      state.highlightedRange &&
      !Number.isNaN(vNum) &&
      vNum >= state.highlightedRange.start &&
      vNum <= state.highlightedRange.end
    ) {
      row.setAttribute('data-highlighted', 'true');
      state.selectedVerseUsfms.add(verse.usfm);
      if (!firstHighlightedEl) firstHighlightedEl = row;
    }

    if (state.selectedVerseUsfms.has(verse.usfm)) {
      row.setAttribute('data-selected', 'true');
    }

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'verse-select-btn';
    selectBtn.title = 'Click to select verse (Shift+Click for range)';

    const numSpan = document.createElement('span');
    numSpan.className = 'verse-num';
    numSpan.textContent = verse.number;

    const textSpan = document.createElement('span');
    textSpan.className = 'verse-text';
    textSpan.textContent = verse.text;

    selectBtn.append(numSpan, textSpan);

    selectBtn.addEventListener('click', (event) => {
      // Allow normal drag text selection without toggling row state
      const activeSel = window.getSelection();
      if (activeSel && !activeSel.isCollapsed) return;

      if (event.shiftKey && state.lastSelectedIndex !== -1) {
        const start = Math.min(state.lastSelectedIndex, idx);
        const end = Math.max(state.lastSelectedIndex, idx);
        for (let i = start; i <= end; i++) {
          const u = data.verses[i].usfm;
          state.selectedVerseUsfms.add(u);
          const targetRow = versesContainer.querySelector(
            `.verse-row[data-usfm="${CSS.escape(u)}"]`
          );
          if (targetRow) targetRow.setAttribute('data-selected', 'true');
        }
      } else if (state.selectedVerseUsfms.has(verse.usfm)) {
        state.selectedVerseUsfms.delete(verse.usfm);
        row.setAttribute('data-selected', 'false');
        state.lastSelectedIndex = idx;
      } else {
        state.selectedVerseUsfms.add(verse.usfm);
        row.setAttribute('data-selected', 'true');
        state.lastSelectedIndex = idx;
      }
      updateSelectionBar();
    });

    const copyWrap = document.createElement('span');
    copyWrap.className = 'copy-wrap';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'verse-copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute(
      'aria-label',
      `Copy ${bookName} ${chapterNumber}:${verse.number} (${versionAbbr})`
    );

    const tip = document.createElement('span');
    tip.className = 'tip';
    tip.setAttribute('role', 'status');

    copyBtn.addEventListener('click', async () => {
      const formatted = formatVersesForCopy({
        bookName,
        chapterNumber,
        versionAbbr,
        pageUrl: data.pageUrl,
        verses: [verse],
        ...state.copySettings
      });
      const ok = await writeTextToClipboard(formatted, copyBtn);
      if (ok) {
        const label = `${bookName} ${chapterNumber}:${verse.number} (${versionAbbr})`;
        logEvent('info', `Copied ${label}`);
        setStatus(`Copied ${label}`, 'ready');
      }
    });

    copyWrap.append(copyBtn, tip);
    row.append(selectBtn, copyWrap);
    versesContainer.append(row);
  });

  copyrightFooter.textContent = data.copyright || state.versionMeta?.copyright || '';
  copyrightFooter.title = copyrightFooter.textContent;
  updateSelectionBar();

  if (firstHighlightedEl) {
    requestAnimationFrame(() => {
      firstHighlightedEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  } else {
    versesContainer.scrollTop = 0;
  }
}

// Load Chapter from Bible.com
async function loadChapter(chapterUsfm, highlightRange = null) {
  chapterAbortController?.abort();
  chapterAbortController = new AbortController();

  const [bookPart] = chapterUsfm.split('.');
  state.bookUsfm = bookPart;
  state.chapterUsfm = chapterUsfm;
  state.selectedVerseUsfms.clear();
  state.lastSelectedIndex = -1;
  state.highlightedRange = highlightRange;

  renderBookAndChapterSelectors();
  updateSelectionBar();
  setMode('reader');

  const { bookName, chapterNumber, versionAbbr } = getBookAndChapterDisplay();
  const displayRef = `${bookName} ${chapterNumber}${versionAbbr ? ` (${versionAbbr})` : ''}`;

  readerStatus.removeAttribute('data-error');
  readerStatus.textContent = `Loading ${displayRef} from Bible.com…`;
  readerStatus.hidden = false;
  versesContainer.replaceChildren();
  setStatus(`Loading ${displayRef}…`, 'busy');

  try {
    const data = await fetchChapterData({
      versionId: state.versionId,
      chapterUsfm,
      versionAbbr,
      signal: chapterAbortController.signal
    });
    state.chapterData = data;
    renderChapterVerses();
    await saveStateToStorage();
    logEvent('info', `Loaded ${displayRef} (${data.verses.length} verses)`);
    setStatus(`Viewing ${displayRef}`, 'ready');
  } catch (err) {
    if (err.name === 'AbortError') return;
    readerStatus.setAttribute('data-error', 'true');
    readerStatus.textContent = `Could not load ${displayRef}: ${err.message}`;
    readerStatus.hidden = false;
    logEvent('error', `Chapter load failed (${chapterUsfm}): ${err.message}`);
  }
}

// Highlight query keywords inside search cards safely without innerHTML
function appendHighlightedText(container, text, query) {
  const words = (query || '')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (words.length === 0) {
    container.textContent = text;
    return;
  }

  const regex = new RegExp(`(${words.join('|')})`, 'gi');
  const parts = text.split(regex);
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    if (i % 2 === 1) {
      const mark = document.createElement('mark');
      mark.textContent = parts[i];
      container.append(mark);
    } else {
      container.append(document.createTextNode(parts[i]));
    }
  }
}

// Render Search Result Cards
function renderSearchCards(cards, append = false) {
  if (!append) {
    searchResultsList.replaceChildren();
  }
  const versionAbbr = state.versionMeta?.abbr || '';

  for (const card of cards) {
    const li = document.createElement('li');
    li.className = 'search-card';

    const header = document.createElement('div');
    header.className = 'search-card-header';

    const refBtn = document.createElement('button');
    refBtn.type = 'button';
    refBtn.className = 'search-ref-btn';
    refBtn.textContent = `${card.reference}${versionAbbr ? ` (${versionAbbr})` : ''}`;
    refBtn.title = 'Open chapter at this verse';

    const openInReader = async () => {
      const parts = (card.usfm || '').split('.');
      if (parts.length >= 2) {
        const chUsfm = `${parts[0]}.${parts[1]}`;
        const vNum = parts[2] ? Number(parts[2]) : null;
        await loadChapter(chUsfm, vNum ? { start: vNum, end: vNum } : null);
      }
    };
    refBtn.addEventListener('click', openInReader);

    const copyWrap = document.createElement('span');
    copyWrap.className = 'copy-wrap';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'verse-copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', `Copy ${card.reference}`);

    const tip = document.createElement('span');
    tip.className = 'tip';
    tip.setAttribute('role', 'status');

    copyBtn.addEventListener('click', async () => {
      const verseUrl = `${BIBLE_ORIGIN}/bible/${state.versionId}/${card.usfm}${versionAbbr ? `.${versionAbbr}` : ''}`;
      const refWithVer = `${card.reference}${versionAbbr ? ` (${versionAbbr})` : ''}`;
      let out = '';
      if (state.copySettings.formatStyle === 'reference-before') {
        out = `${refWithVer}\n${card.content}`;
      } else if (state.copySettings.formatStyle === 'quoted') {
        out = `“${card.content}” — ${refWithVer}`;
      } else if (state.copySettings.formatStyle === 'text-only') {
        out = card.content;
      } else {
        out = `${card.content}\n— ${refWithVer}`;
      }
      if (state.copySettings.includeLink) {
        out += `\n${verseUrl}`;
      }

      const ok = await writeTextToClipboard(out.trim(), copyBtn);
      if (ok) {
        logEvent('info', `Copied search result ${refWithVer}`);
        setStatus(`Copied ${refWithVer}`, 'ready');
      }
    });

    copyWrap.append(copyBtn, tip);
    header.append(refBtn, copyWrap);

    const p = document.createElement('p');
    p.className = 'search-card-text';
    appendHighlightedText(p, card.content || '', state.searchQuery);

    const actions = document.createElement('div');
    actions.className = 'search-card-actions';

    const readChapterBtn = document.createElement('button');
    readChapterBtn.type = 'button';
    readChapterBtn.className = 'ghost-btn tiny-btn';
    readChapterBtn.textContent = 'Read in Chapter';
    readChapterBtn.addEventListener('click', openInReader);

    actions.append(readChapterBtn);
    li.append(header, p, actions);
    searchResultsList.append(li);
  }
}

// Execute Search on Bible.com
async function performSearch(query, page = 1) {
  const cleanQuery = (query || '').trim();
  if (!cleanQuery) return;

  searchAbortController?.abort();
  searchAbortController = new AbortController();

  state.searchQuery = cleanQuery;
  state.searchPage = page;
  setMode('search');

  if (page === 1) {
    searchResultsList.replaceChildren();
    loadMoreBtn.hidden = true;
    searchStatus.removeAttribute('data-error');
    searchStatus.textContent = `Searching Bible.com for “${cleanQuery}”…`;
    searchStatus.hidden = false;
  } else {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = 'Loading…';
  }

  setStatus(`Searching “${cleanQuery}”…`, 'busy');

  try {
    const res = await searchBibleVerses({
      query: cleanQuery,
      versionId: state.versionId,
      page,
      sort: state.searchSort,
      testament: state.searchTestament,
      signal: searchAbortController.signal
    });

    if (page === 1) {
      state.searchResults = res.cards;
    } else {
      const existing = new Set(state.searchResults.map((c) => c.usfm));
      const fresh = res.cards.filter((c) => !existing.has(c.usfm));
      state.searchResults.push(...fresh);
    }

    state.searchHasMore = res.nextPage;
    searchCountPill.textContent = `${state.searchResults.length}${res.nextPage ? '+' : ''}`;
    searchCountPill.hidden = false;

    if (state.searchResults.length === 0) {
      searchStatus.removeAttribute('data-error');
      searchStatus.textContent = `No verses matched “${cleanQuery}” in ${state.versionMeta?.abbr || 'this translation'}.`;
      searchStatus.hidden = false;
    } else {
      searchStatus.hidden = true;
      renderSearchCards(res.cards, page > 1);
    }

    loadMoreBtn.hidden = !res.nextPage;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = 'Load More Verses';

    logEvent(
      'info',
      `Search “${cleanQuery}” (page ${page}) returned ${res.cards.length} verses`
    );
    setStatus(
      `Found ${state.searchResults.length}${res.nextPage ? '+' : ''} verses for “${cleanQuery}”`,
      'ready'
    );
  } catch (err) {
    if (err.name === 'AbortError') return;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = 'Load More Verses';
    searchStatus.setAttribute('data-error', 'true');
    searchStatus.textContent = `Search error: ${err.message}`;
    searchStatus.hidden = false;
    logEvent('error', `Search failed for “${cleanQuery}”: ${err.message}`);
  }
}

// Unified Query / Reference Handler
async function handleQueryOrReference(rawInput) {
  const input = (rawInput || '').trim();
  if (!input) return;

  const parsed = parsePassageInput(input, state.versionMeta?.books || []);
  if (parsed && parsed.type === 'chapter') {
    if (parsed.versionId && parsed.versionId !== state.versionId) {
      await ensureVersionLoaded(parsed.versionId);
    } else if (parsed.versionAbbr) {
      const preset = PRESET_VERSIONS.find(
        (v) => v.abbr.toUpperCase() === parsed.versionAbbr.toUpperCase()
      );
      if (preset && preset.id !== state.versionId) {
        await ensureVersionLoaded(preset.id);
      }
    }
    const range = parsed.verseStart
      ? { start: parsed.verseStart, end: parsed.verseEnd || parsed.verseStart }
      : null;
    logEvent('info', `Jumping to reference ${parsed.chapterUsfm}${range ? `:${range.start}-${range.end}` : ''}`);
    await loadChapter(parsed.chapterUsfm, range);
    return;
  }

  await performSearch(input, 1);
}

// Sync with Active Chrome Tab if on Bible.com
async function syncFromActiveTab({ silentIfNotBible = false } = {}) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) {
      if (!silentIfNotBible) {
        setStatus('Active tab is not a Bible.com page', 'ready');
        logEvent('info', 'Sync Tab clicked: active tab has no accessible URL');
      }
      return false;
    }

    const parsed = parseBibleComUrl(tab.url);
    if (!parsed) {
      if (!silentIfNotBible) {
        setStatus('Active tab is not a Bible.com passage or search', 'ready');
        logEvent('info', `Sync Tab skipped: ${new URL(tab.url).hostname} is not bible.com`);
      }
      return false;
    }

    if (parsed.versionId && parsed.versionId !== state.versionId) {
      await ensureVersionLoaded(parsed.versionId);
    }

    if (parsed.type === 'chapter') {
      const range = parsed.verseStart
        ? { start: parsed.verseStart, end: parsed.verseEnd || parsed.verseStart }
        : null;
      logEvent('info', `Synced with Bible.com tab: ${parsed.chapterUsfm}`);
      await loadChapter(parsed.chapterUsfm, range);
      return true;
    }

    if (parsed.type === 'search' && parsed.query) {
      searchInput.value = parsed.query;
      logEvent('info', `Synced search from Bible.com tab: “${parsed.query}”`);
      await performSearch(parsed.query, 1);
      return true;
    }
  } catch (err) {
    logEvent('error', `Tab sync failed: ${err.message}`);
  }
  return false;
}

// Consume Pending Right-Click Context Menu Search
async function checkPendingContextSearch() {
  try {
    const { pendingContextSearch } = await chrome.storage.session.get('pendingContextSearch');
    if (pendingContextSearch?.query) {
      await chrome.storage.session.remove('pendingContextSearch');
      searchInput.value = pendingContextSearch.query;
      await handleQueryOrReference(pendingContextSearch.query);
      return true;
    }
  } catch {
    // Ignore
  }
  return false;
}

// Event Listeners
searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  await handleQueryOrReference(searchInput.value);
});

versionSelect.addEventListener('change', async () => {
  const nextVid = Number(versionSelect.value);
  if (!nextVid || nextVid === state.versionId) return;
  try {
    await ensureVersionLoaded(nextVid);
    await saveStateToStorage();
    if (state.mode === 'search' && state.searchQuery) {
      await performSearch(state.searchQuery, 1);
    } else {
      await loadChapter(state.chapterUsfm);
    }
  } catch (err) {
    logEvent('error', `Failed switching translation: ${err.message}`);
  }
});

openBibleBtn.addEventListener('click', async () => {
  const abbr = state.versionMeta?.abbr || 'NIV';
  let targetUrl = `${BIBLE_ORIGIN}/bible/${state.versionId}/${state.chapterUsfm}.${abbr}`;
  if (state.mode === 'search' && state.searchQuery) {
    const params = new URLSearchParams({
      query: state.searchQuery,
      version_id: String(state.versionId)
    });
    targetUrl = `${BIBLE_ORIGIN}/search/bible?${params.toString()}`;
  }
  await chrome.tabs.create({ url: targetUrl });
  logEvent('info', `Opened on Bible.com: ${targetUrl}`);
});

syncTabBtn.addEventListener('click', async () => {
  await syncFromActiveTab({ silentIfNotBible: false });
});

copyStyleSelect.addEventListener('change', async () => {
  state.copySettings.formatStyle = copyStyleSelect.value;
  await saveStateToStorage();
  logEvent('info', `Copy layout set to "${copyStyleSelect.value}"`);
});

includeNumbersCheck.addEventListener('change', async () => {
  state.copySettings.includeVerseNumbers = includeNumbersCheck.checked;
  await saveStateToStorage();
});

includeLinkCheck.addEventListener('change', async () => {
  state.copySettings.includeLink = includeLinkCheck.checked;
  await saveStateToStorage();
});

tabReaderBtn.addEventListener('click', () => setMode('reader'));
tabSearchBtn.addEventListener('click', () => setMode('search'));

bookSelect.addEventListener('change', async () => {
  state.bookUsfm = bookSelect.value;
  const book = getCurrentBook();
  const firstChapter = book?.chapters[0]?.usfm || `${state.bookUsfm}.1`;
  renderChapterOptions();
  await loadChapter(firstChapter);
});

chapterSelect.addEventListener('change', async () => {
  if (chapterSelect.value) {
    await loadChapter(chapterSelect.value);
  }
});

prevChapterBtn.addEventListener('click', async () => {
  const prev = getAdjacentChapterUsfm(-1);
  if (prev) await loadChapter(prev.chapterUsfm);
});

nextChapterBtn.addEventListener('click', async () => {
  const next = getAdjacentChapterUsfm(1);
  if (next) await loadChapter(next.chapterUsfm);
});

copySelectedBtn.addEventListener('click', async () => {
  const selected = getSelectedVersesOrdered();
  if (selected.length === 0) return;

  const { bookName, chapterNumber, versionAbbr } = getBookAndChapterDisplay();
  const formatted = formatVersesForCopy({
    bookName,
    chapterNumber,
    versionAbbr,
    pageUrl: state.chapterData?.pageUrl || '',
    verses: selected,
    ...state.copySettings
  });

  const ok = await writeTextToClipboard(formatted, copySelectedBtn);
  if (ok) {
    const countLabel = selected.length === 1 ? '1 verse' : `${selected.length} verses`;
    logEvent('info', `Copied ${countLabel} from ${bookName} ${chapterNumber} (${versionAbbr})`);
    setStatus(`Copied ${countLabel} from ${bookName} ${chapterNumber}`, 'ready');
  }
});

selectAllBtn.addEventListener('click', () => {
  if (!state.chapterData?.verses) return;
  for (const v of state.chapterData.verses) {
    state.selectedVerseUsfms.add(v.usfm);
  }
  for (const row of versesContainer.querySelectorAll('.verse-row')) {
    row.setAttribute('data-selected', 'true');
  }
  updateSelectionBar();
});

clearSelectionBtn.addEventListener('click', () => {
  clearSelection();
});

searchSortSelect.addEventListener('change', async () => {
  state.searchSort = searchSortSelect.value;
  if (state.searchQuery) await performSearch(state.searchQuery, 1);
});

searchTestamentSelect.addEventListener('change', async () => {
  state.searchTestament = searchTestamentSelect.value;
  if (state.searchQuery) await performSearch(state.searchQuery, 1);
});

loadMoreBtn.addEventListener('click', async () => {
  if (state.searchHasMore && state.searchQuery) {
    await performSearch(state.searchQuery, state.searchPage + 1);
  }
});

copyLogBtn.addEventListener('click', async () => {
  const header = [
    `Chrome Bible Extension v${state.appVersion}`,
    `Exported: ${new Date().toISOString()}`,
    `Translation: ${state.versionMeta?.abbr || state.versionId} (#${state.versionId})`,
    `Passage: ${state.chapterUsfm} | Mode: ${state.mode}`,
    '---'
  ].join('\n');

  const lines = state.sessionLogs
    .map((e) => `[${e.ts}] ${e.level.toUpperCase()}: ${e.message}`)
    .join('\n');

  await writeTextToClipboard(`${header}\n${lines}`, copyLogBtn, 'Log copied');
});

toggleLogBtn.addEventListener('click', () => {
  const isHidden = logEntriesEl.hidden;
  logEntriesEl.hidden = !isHidden;
  toggleLogBtn.setAttribute('aria-expanded', String(isHidden));
  toggleLogBtn.textContent = isHidden ? 'Hide' : 'Show';
});

// Listen for dynamic context menu searches while side panel is already open
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName === 'session' && changes.pendingContextSearch?.newValue?.query) {
    await checkPendingContextSearch();
  }
});

// Initialize App
async function init() {
  const manifest = chrome.runtime.getManifest();
  state.appVersion = manifest.version || '0.1.0';
  versionBadgeEl.textContent = `v${state.appVersion}`;

  await loadBackgroundLogs();
  logEvent('info', `Side panel started (v${state.appVersion})`);

  await checkSuppliedLogo();
  await restoreStateFromStorage();
  renderVersionOptions();

  try {
    await ensureVersionLoaded(state.versionId);

    // 1. Check if launched via right-click context menu search
    const handledContext = await checkPendingContextSearch();
    if (handledContext) return;

    // 2. If active tab is already a Bible.com chapter/search (e.g. JHN.1.NIV), sync automatically
    const syncedTab = await syncFromActiveTab({ silentIfNotBible: true });
    if (syncedTab) return;

    // 3. Otherwise load saved/default passage (defaults to John 1 NIV: 111 / JHN.1)
    await loadChapter(state.chapterUsfm);
  } catch (err) {
    logEvent('error', `Initialization error: ${err.message}`);
    readerStatus.setAttribute('data-error', 'true');
    readerStatus.textContent = `Initialization error: ${err.message}`;
    readerStatus.hidden = false;
  }
}

init();
