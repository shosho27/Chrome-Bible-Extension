import {
  BIBLE_ORIGIN,
  PRESET_VERSIONS,
  parseBibleComUrl,
  parsePassageInput,
  fetchVersionMetadata,
  searchBibleVerses,
  fetchChapterData,
  formatVersesForCopy,
  fetchVersesByUsfm,
  fetchChapterAudio,
  fetchVerseOfTheDay
} from './bible-api.js';

import {
  HIGHLIGHT_PALETTE,
  getHighlightColorInfo,
  getBibleComSignInUrl,
  fetchBibleComSession,
  signOutBibleComSession,
  saveLocalHighlight,
  removeLocalHighlight,
  getLocalChapterHighlights,
  saveLocalNote,
  deleteLocalNote,
  getLocalChapterNotes,
  getAllLocalSavedItems,
  fetchCloudChapterHighlights,
  saveCloudHighlight,
  removeCloudHighlight,
  fetchCloudNotes,
  fetchCloudHighlightMoments,
  createCloudNote,
  updateCloudNote,
  deleteCloudNote
} from './moments-api.js';

// ============================================================================
// DOM Elements
// ============================================================================
const brandLogoEl = document.getElementById('brand-logo');
const brandMarkEl = document.getElementById('brand-mark');
const accountSubtitleEl = document.getElementById('account-subtitle');
const accountBtn = document.getElementById('account-btn');
const syncTabBtn = document.getElementById('sync-tab-btn');
const versionBadgeEl = document.getElementById('version-badge');

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const versionSelect = document.getElementById('version-select');
const votdToggleBtn = document.getElementById('votd-toggle-btn');
const openBibleBtn = document.getElementById('open-bible-btn');

const votdCard = document.getElementById('votd-card');
const votdTextEl = document.getElementById('votd-text');
const votdRefEl = document.getElementById('votd-ref');
const votdReadBtn = document.getElementById('votd-read-btn');
const votdCopyBtn = document.getElementById('votd-copy-btn');

const recentChipsEl = document.getElementById('recent-chips');

const copyStyleSelect = document.getElementById('copy-style-select');
const includeNumbersCheck = document.getElementById('include-numbers-check');
const includeLinkCheck = document.getElementById('include-link-check');

const tabReaderBtn = document.getElementById('tab-reader');
const tabSearchBtn = document.getElementById('tab-search');
const tabSavedBtn = document.getElementById('tab-saved');
const searchCountPill = document.getElementById('search-count-pill');
const savedCountPill = document.getElementById('saved-count-pill');

const readerPane = document.getElementById('reader-pane');
const searchPane = document.getElementById('search-pane');
const savedPane = document.getElementById('saved-pane');

const prevChapterBtn = document.getElementById('prev-chapter-btn');
const nextChapterBtn = document.getElementById('next-chapter-btn');
const bookSelect = document.getElementById('book-select');
const chapterSelect = document.getElementById('chapter-select');
const audioToggleBtn = document.getElementById('audio-toggle-btn');
const audioBar = document.getElementById('audio-bar');
const audioLabel = document.getElementById('audio-label');
const chapterAudioEl = document.getElementById('chapter-audio');
const audioCloseBtn = document.getElementById('audio-close-btn');

const selectionBar = document.getElementById('selection-bar');
const selectionSummary = document.getElementById('selection-summary');
const copySelectedBtn = document.getElementById('copy-selected-btn');
const noteSelectedBtn = document.getElementById('note-selected-btn');
const compareSelectedBtn = document.getElementById('compare-selected-btn');
const selectAllBtn = document.getElementById('select-all-btn');
const clearSelectionBtn = document.getElementById('clear-selection-btn');
const swatchGroup = document.getElementById('swatch-group');
const clearHighlightBtn = document.getElementById('clear-highlight-btn');

const noteComposer = document.getElementById('note-composer');
const noteComposerTitle = document.getElementById('note-composer-title');
const noteSyncBadge = document.getElementById('note-sync-badge');
const noteTextarea = document.getElementById('note-textarea');
const noteCancelBtn = document.getElementById('note-cancel-btn');
const noteSaveBtn = document.getElementById('note-save-btn');

const compareDrawer = document.getElementById('compare-drawer');
const compareTitle = document.getElementById('compare-title');
const copyCompareBtn = document.getElementById('copy-compare-btn');
const closeCompareBtn = document.getElementById('close-compare-btn');
const compareList = document.getElementById('compare-list');

const readerStatus = document.getElementById('reader-status');
const versesContainer = document.getElementById('verses-container');
const copyrightFooter = document.getElementById('copyright-footer');

const searchSortSelect = document.getElementById('search-sort-select');
const searchTestamentSelect = document.getElementById('search-testament-select');
const searchStatus = document.getElementById('search-status');
const searchResultsList = document.getElementById('search-results-list');
const loadMoreBtn = document.getElementById('load-more-btn');

const savedAccountText = document.getElementById('saved-account-text');
const refreshSavedBtn = document.getElementById('refresh-saved-btn');
const exportSavedBtn = document.getElementById('export-saved-btn');
const savedKindSelect = document.getElementById('saved-kind-select');
const savedFilterInput = document.getElementById('saved-filter-input');
const savedStatus = document.getElementById('saved-status');
const savedListEl = document.getElementById('saved-list');

const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const copyLogBtn = document.getElementById('copy-log-btn');
const toggleLogBtn = document.getElementById('toggle-log-btn');
const logEntriesEl = document.getElementById('log-entries');

// ============================================================================
// Application State
// ============================================================================
const COMPARE_TRANSLATION_IDS = [111, 59, 116, 1]; // NIV, ESV, NLT, KJV

const state = {
  appVersion: '0.3.0',
  mode: 'reader', // 'reader' | 'search' | 'saved'
  auth: {
    isSignedIn: false,
    accessToken: null,
    user: null
  },
  versionId: 111,
  versionMeta: null,
  bookUsfm: 'JHN',
  chapterUsfm: 'JHN.1',
  chapterData: null,
  chapterAudioInfo: null,
  chapterHighlights: new Map(), // usfm -> colorHex
  chapterNotes: [], // list of notes anchored in current chapter
  selectedVerseUsfms: new Set(),
  lastSelectedIndex: -1,
  highlightedRange: null,
  editingNote: null, // null for new note, or existing note object
  noteTargetUsfms: [],
  noteTargetRef: '',
  noteTargetText: '',
  compareCacheText: '',
  votdData: null,
  recentLookups: [],
  searchQuery: '',
  searchPage: 1,
  searchHasMore: false,
  searchResults: [],
  searchSort: 'popular',
  searchTestament: 'all',
  savedLibrary: {
    notes: [],
    highlights: []
  },
  copySettings: {
    formatStyle: 'reference-after',
    includeVerseNumbers: false,
    includeLink: false
  },
  sessionLogs: []
};

let chapterAbortController = null;
let searchAbortController = null;

// ============================================================================
// Clipboard & Accessible Feedback
// ============================================================================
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

// ============================================================================
// Session Diagnostics Logging
// ============================================================================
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
    for (const item of bgLogs.slice(-12)) {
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
    // Ignore
  }
}

// ============================================================================
// Bible.com Account Session Detection & Sign-In UI
// ============================================================================
function renderAccountUi() {
  if (state.auth.isSignedIn && state.auth.user) {
    accountSubtitleEl.textContent = `Synced: ${state.auth.user.name}`;
    accountSubtitleEl.setAttribute('data-synced', 'true');
    accountBtn.textContent = 'Sign out';
    accountBtn.title = `Signed into Bible.com as ${state.auth.user.name}. Click to sign out.`;
    noteSyncBadge.textContent = 'Bible.com Sync';
    noteSyncBadge.setAttribute('data-cloud', 'true');
    savedAccountText.textContent = `Synced with Bible.com (${state.auth.user.name}) + local Chrome library`;
  } else {
    accountSubtitleEl.textContent = 'Local Mode (Sign in to sync)';
    accountSubtitleEl.removeAttribute('data-synced');
    accountBtn.textContent = 'Sign in';
    accountBtn.title = 'Sign in on Bible.com to sync your YouVersion highlights & notes';
    noteSyncBadge.textContent = 'Saved Locally';
    noteSyncBadge.removeAttribute('data-cloud');
    savedAccountText.textContent =
      'Saved locally in Chrome. Click "Sign in" at top to sync your Bible.com highlights & notes!';
  }
}

async function refreshBibleComAuth({ announce = false } = {}) {
  const prevSigned = state.auth.isSignedIn;
  const session = await fetchBibleComSession();
  state.auth = session;
  renderAccountUi();

  if (session.isSignedIn && (!prevSigned || announce)) {
    logEvent('info', `Connected to Bible.com account (${session.user.name})`);
    setStatus(`Synced with Bible.com (${session.user.name})`, 'ready');
  } else if (!session.isSignedIn && prevSigned) {
    logEvent('info', 'Signed out of Bible.com; using local Chrome storage');
  }
  return session;
}

// ============================================================================
// Preferences & Recent Lookups Persistence
// ============================================================================
async function saveStateToStorage() {
  try {
    await chrome.storage.local.set({
      biblePrefs: {
        versionId: state.versionId,
        bookUsfm: state.bookUsfm,
        chapterUsfm: state.chapterUsfm,
        copySettings: state.copySettings,
        recentLookups: state.recentLookups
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
      if (Array.isArray(biblePrefs.recentLookups)) {
        state.recentLookups = biblePrefs.recentLookups.slice(0, 8);
      }
    }
  } catch (err) {
    logEvent('error', `Failed reading preferences: ${err.message}`);
  }

  copyStyleSelect.value = state.copySettings.formatStyle;
  includeNumbersCheck.checked = Boolean(state.copySettings.includeVerseNumbers);
  includeLinkCheck.checked = Boolean(state.copySettings.includeLink);
  renderRecentChips();
}

function recordRecentLookup(label, rawQuery) {
  if (!label || !rawQuery) return;
  state.recentLookups = [
    { label, query: rawQuery },
    ...state.recentLookups.filter((item) => item.label.toLowerCase() !== label.toLowerCase())
  ].slice(0, 8);
  renderRecentChips();
  saveStateToStorage();
}

function renderRecentChips() {
  recentChipsEl.replaceChildren();
  if (state.recentLookups.length === 0) {
    recentChipsEl.hidden = true;
    return;
  }
  recentChipsEl.hidden = false;
  for (const item of state.recentLookups) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'recent-chip';
    chip.textContent = item.label;
    chip.title = `Jump to ${item.label}`;
    chip.addEventListener('click', async () => {
      searchInput.value = item.query;
      await handleQueryOrReference(item.query);
    });
    recentChipsEl.append(chip);
  }
}

// ============================================================================
// Highlight Color Swatches Initialization
// ============================================================================
function renderHighlightSwatches() {
  swatchGroup.replaceChildren();
  for (const color of HIGHLIGHT_PALETTE) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-swatch';
    btn.style.backgroundColor = color.swatch;
    btn.title = `Highlight ${color.name}`;
    btn.setAttribute('aria-label', `Highlight selected verses ${color.name}`);
    btn.addEventListener('click', async () => {
      await applyHighlightToSelection(color.hex);
    });
    swatchGroup.append(btn);
  }
}

// ============================================================================
// Mode Switching (Reader | Search | Saved & Notes)
// ============================================================================
function setMode(mode) {
  state.mode = mode;
  tabReaderBtn.setAttribute('aria-pressed', String(mode === 'reader'));
  tabSearchBtn.setAttribute('aria-pressed', String(mode === 'search'));
  tabSavedBtn.setAttribute('aria-pressed', String(mode === 'saved'));

  readerPane.hidden = mode !== 'reader';
  searchPane.hidden = mode !== 'search';
  savedPane.hidden = mode !== 'saved';

  if (mode === 'saved') {
    loadSavedLibraryView();
  }
}

// ============================================================================
// Translation, Book & Chapter Controls
// ============================================================================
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

async function ensureVersionLoaded(versionId) {
  if (state.versionMeta && state.versionMeta.id === versionId) {
    return state.versionMeta;
  }
  setStatus(`Loading translation #${versionId}…`, 'busy');
  const meta = await fetchVersionMetadata(versionId);
  state.versionId = meta.id;
  state.versionMeta = meta;
  renderVersionOptions();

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

function getBookAndChapterDisplay() {
  const book = getCurrentBook();
  const bookName = book ? book.human : state.bookUsfm;
  const chapterParts = state.chapterUsfm.split('.');
  const chapterNumber = chapterParts[1] || '1';
  const versionAbbr = state.versionMeta?.abbr || '';
  return { bookName, chapterNumber, versionAbbr };
}

function formatSelectionReferenceLabel(verses) {
  const { bookName, chapterNumber, versionAbbr } = getBookAndChapterDisplay();
  const nums = verses.map((v) => Number(v.number)).filter((n) => !Number.isNaN(n));
  if (nums.length === 0) {
    return `${bookName} ${chapterNumber}${versionAbbr ? ` (${versionAbbr})` : ''}`;
  }
  const sorted = [...nums].sort((a, b) => a - b);
  const ranges = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
  return `${bookName} ${chapterNumber}:${ranges.join(', ')}${versionAbbr ? ` (${versionAbbr})` : ''}`;
}

// ============================================================================
// Multi-Verse Selection, Highlighting, Notes & Parallel Compare
// ============================================================================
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

async function loadChapterAnnotations(signal) {
  state.chapterHighlights.clear();
  state.chapterNotes = [];

  // 1. Always load local Chrome highlights & notes
  const localHls = await getLocalChapterHighlights(state.versionId, state.chapterUsfm);
  for (const h of localHls) {
    state.chapterHighlights.set(h.usfm, h.color);
  }
  const localNotes = await getLocalChapterNotes(state.versionId, state.chapterUsfm);

  // 2. If signed in to Bible.com, merge cloud highlights & notes
  let cloudNotes = [];
  if (state.auth.isSignedIn && state.auth.accessToken) {
    try {
      const [cHighlights, cNotesRes] = await Promise.all([
        fetchCloudChapterHighlights({
          accessToken: state.auth.accessToken,
          versionId: state.versionId,
          chapterUsfm: state.chapterUsfm,
          signal
        }),
        fetchCloudNotes({
          accessToken: state.auth.accessToken,
          userId: state.auth.user.id,
          chapterUsfm: state.chapterUsfm,
          versionId: state.versionId,
          page: 1,
          signal
        })
      ]);
      for (const ch of cHighlights) {
        state.chapterHighlights.set(ch.usfm, ch.color);
      }
      cloudNotes = cNotesRes.notes;
    } catch (err) {
      if (err.name !== 'AbortError') {
        logEvent('error', `Bible.com sync fetch warning: ${err.message}`);
      }
    }
  }

  state.chapterNotes = [...cloudNotes, ...localNotes];
  await refreshSavedCountPill();
}

async function applyHighlightToSelection(colorHex) {
  const selected = getSelectedVersesOrdered();
  if (selected.length === 0) return;

  const { bookName, chapterNumber, versionAbbr } = getBookAndChapterDisplay();
  const usfms = selected.map((v) => v.usfm);

  // Optimistically update UI & local storage immediately
  for (const v of selected) {
    state.chapterHighlights.set(v.usfm, colorHex);
    const row = versesContainer.querySelector(`.verse-row[data-usfm="${CSS.escape(v.usfm)}"]`);
    if (row) row.setAttribute('data-hl', colorHex);

    await saveLocalHighlight({
      versionId: state.versionId,
      versionAbbr,
      usfm: v.usfm,
      reference: `${bookName} ${chapterNumber}:${v.number}`,
      text: v.text,
      color: colorHex
    });
  }

  let syncedCloud = false;
  if (state.auth.isSignedIn && state.auth.accessToken) {
    try {
      await saveCloudHighlight({
        accessToken: state.auth.accessToken,
        versionId: state.versionId,
        usfms,
        color: colorHex
      });
      syncedCloud = true;
    } catch (err) {
      logEvent('error', `Cloud highlight save failed (kept locally): ${err.message}`);
    }
  }

  const colorInfo = getHighlightColorInfo(colorHex);
  const label = formatSelectionReferenceLabel(selected);
  logEvent(
    'info',
    `Highlighted ${label} in ${colorInfo.name}${syncedCloud ? ' (synced to Bible.com)' : ' (saved locally)'}`
  );
  setStatus(
    `Highlighted ${label}${syncedCloud ? ' • Synced to Bible.com' : ' • Saved locally'}`,
    'ready'
  );
  await refreshSavedCountPill();
}

async function clearHighlightOnSelection() {
  const selected = getSelectedVersesOrdered();
  if (selected.length === 0) return;
  const usfms = selected.map((v) => v.usfm);

  for (const v of selected) {
    state.chapterHighlights.delete(v.usfm);
    const row = versesContainer.querySelector(`.verse-row[data-usfm="${CSS.escape(v.usfm)}"]`);
    if (row) row.removeAttribute('data-hl');
    await removeLocalHighlight({ versionId: state.versionId, usfm: v.usfm });
  }

  if (state.auth.isSignedIn && state.auth.accessToken) {
    try {
      await removeCloudHighlight({
        accessToken: state.auth.accessToken,
        versionId: state.versionId,
        usfms
      });
    } catch (err) {
      logEvent('error', `Cloud highlight clear warning: ${err.message}`);
    }
  }

  const label = formatSelectionReferenceLabel(selected);
  logEvent('info', `Cleared highlight on ${label}`);
  setStatus(`Cleared highlight on ${label}`, 'ready');
  await refreshSavedCountPill();
}

// Note Composer Open / Save / Delete
function openNoteComposer({ existingNote = null, verses = [] } = {}) {
  state.editingNote = existingNote;
  compareDrawer.hidden = true;

  if (existingNote) {
    state.noteTargetUsfms = existingNote.usfms;
    state.noteTargetRef = existingNote.reference || existingNote.usfms.join(', ');
    state.noteTargetText = existingNote.verseText || '';
    noteComposerTitle.textContent = `Edit Note — ${state.noteTargetRef}`;
    noteTextarea.value = existingNote.content || '';
  } else {
    const targetVerses = verses.length > 0 ? verses : getSelectedVersesOrdered();
    if (targetVerses.length === 0) return;
    state.noteTargetUsfms = targetVerses.map((v) => v.usfm);
    state.noteTargetRef = formatSelectionReferenceLabel(targetVerses);
    state.noteTargetText = targetVerses.map((v) => v.text).join(' ');
    noteComposerTitle.textContent = `Add Note — ${state.noteTargetRef}`;
    noteTextarea.value = '';
  }

  noteComposer.hidden = false;
  noteTextarea.focus();
}

async function handleSaveNote() {
  const content = noteTextarea.value.trim();
  if (!content) {
    setStatus('Type a note before saving', 'error');
    return;
  }

  noteSaveBtn.disabled = true;
  setStatus('Saving note…', 'busy');

  try {
    const firstUsfm = state.noteTargetUsfms[0];
    const hlColor = state.chapterHighlights.get(firstUsfm) || null;
    const versionAbbr = state.versionMeta?.abbr || '';

    if (state.editingNote) {
      if (state.editingNote.source === 'cloud' && state.auth.isSignedIn) {
        await updateCloudNote({
          accessToken: state.auth.accessToken,
          existingNote: state.editingNote,
          content,
          color: hlColor
        });
        logEvent('info', `Updated Bible.com note on ${state.noteTargetRef}`);
      } else {
        await saveLocalNote({
          id: state.editingNote.id,
          usfms: state.noteTargetUsfms,
          versionId: state.versionId,
          versionAbbr,
          reference: state.noteTargetRef,
          verseText: state.noteTargetText,
          content,
          color: hlColor
        });
        logEvent('info', `Updated local note on ${state.noteTargetRef}`);
      }
    } else if (state.auth.isSignedIn && state.auth.accessToken) {
      await createCloudNote({
        accessToken: state.auth.accessToken,
        versionId: state.versionId,
        usfms: state.noteTargetUsfms,
        content,
        color: hlColor
      });
      logEvent('info', `Saved note to Bible.com on ${state.noteTargetRef}`);
    } else {
      await saveLocalNote({
        usfms: state.noteTargetUsfms,
        versionId: state.versionId,
        versionAbbr,
        reference: state.noteTargetRef,
        verseText: state.noteTargetText,
        content,
        color: hlColor
      });
      logEvent('info', `Saved local note on ${state.noteTargetRef}`);
    }

    noteComposer.hidden = true;
    noteTextarea.value = '';
    state.editingNote = null;

    await loadChapterAnnotations();
    renderChapterVerses();
    if (state.mode === 'saved') {
      await loadSavedLibraryView();
    }

    setStatus(
      `Saved note on ${state.noteTargetRef}${state.auth.isSignedIn ? ' (Bible.com)' : ' (Local)'}`,
      'ready'
    );
  } catch (err) {
    logEvent('error', `Note save failed: ${err.message}`);
  } finally {
    noteSaveBtn.disabled = false;
  }
}

async function handleDeleteNote(note) {
  setStatus('Deleting note…', 'busy');
  try {
    if (note.source === 'cloud' && state.auth.isSignedIn && state.auth.accessToken) {
      await deleteCloudNote({
        accessToken: state.auth.accessToken,
        noteId: note.id
      });
      logEvent('info', `Deleted Bible.com note (${note.reference || note.id})`);
    } else {
      await deleteLocalNote(note.id);
      logEvent('info', `Deleted local note (${note.reference || note.id})`);
    }

    await loadChapterAnnotations();
    if (state.chapterData) renderChapterVerses();
    if (state.mode === 'saved') await loadSavedLibraryView();
    setStatus('Note deleted', 'ready');
  } catch (err) {
    logEvent('error', `Delete note failed: ${err.message}`);
  }
}

// Parallel Translation Compare Drawer
async function openCompareDrawer() {
  const selected = getSelectedVersesOrdered();
  if (selected.length === 0) return;

  noteComposer.hidden = true;
  compareDrawer.hidden = false;
  compareList.replaceChildren();

  const usfms = selected.slice(0, 10).map((v) => v.usfm);
  const baseLabel = formatSelectionReferenceLabel(selected).replace(/\s*\([^)]+\)$/, '');
  compareTitle.textContent = `Compare — ${baseLabel}`;

  const versionIds = Array.from(new Set([state.versionId, ...COMPARE_TRANSLATION_IDS])).slice(0, 4);
  setStatus(`Comparing ${baseLabel} across ${versionIds.length} translations…`, 'busy');

  const linesForCopy = [];

  await Promise.all(
    versionIds.map(async (vid) => {
      const preset = PRESET_VERSIONS.find((p) => p.id === vid);
      const abbr =
        vid === state.versionId
          ? state.versionMeta?.abbr || preset?.abbr || `V${vid}`
          : preset?.abbr || `V${vid}`;

      const card = document.createElement('div');
      card.className = 'compare-item';

      const head = document.createElement('div');
      head.className = 'compare-item-head';
      head.textContent = `${baseLabel} (${abbr})`;

      const body = document.createElement('p');
      body.className = 'compare-item-text';
      body.textContent = 'Loading…';

      card.append(head, body);
      compareList.append(card);

      try {
        const rows = await fetchVersesByUsfm({ versionId: vid, usfms });
        const combined = rows.map((r) => r.content).filter(Boolean).join(' ');
        body.textContent = combined || 'Not available in this translation.';
        if (combined) {
          linesForCopy.push(`${baseLabel} (${abbr})\n${combined}`);
        }
      } catch (err) {
        body.textContent = `Error: ${err.message}`;
      }
    })
  );

  state.compareCacheText = linesForCopy.join('\n\n');
  setStatus(`Compared ${baseLabel} across ${versionIds.length} translations`, 'ready');
}

// ============================================================================
// Chapter Reader Rendering
// ============================================================================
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

  // Map notes to their primary verse USFM so they appear right beneath the verse
  const notesByFirstUsfm = new Map();
  for (const note of state.chapterNotes) {
    const anchorUsfm = note.usfms?.[0];
    if (!anchorUsfm) continue;
    if (!notesByFirstUsfm.has(anchorUsfm)) {
      notesByFirstUsfm.set(anchorUsfm, []);
    }
    notesByFirstUsfm.get(anchorUsfm).push(note);
  }

  data.verses.forEach((verse, idx) => {
    if (verse.headingBefore) {
      const h = document.createElement('div');
      h.className =
        verse.headingBefore.type === 'descriptor' ? 'section-descriptor' : 'section-heading';
      h.textContent = verse.headingBefore.text;
      versesContainer.append(h);
    }

    const block = document.createElement('div');
    block.className = 'verse-block';

    const row = document.createElement('div');
    row.className = 'verse-row';
    row.dataset.usfm = verse.usfm;

    const hlColor = state.chapterHighlights.get(verse.usfm);
    if (hlColor) {
      row.setAttribute('data-hl', hlColor);
    }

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
    selectBtn.title = 'Click to select for Highlight / Note / Multi-Copy (Shift+Click for range)';

    const numSpan = document.createElement('span');
    numSpan.className = 'verse-num';
    numSpan.textContent = verse.number;

    const textSpan = document.createElement('span');
    textSpan.className = 'verse-text';
    textSpan.textContent = verse.text;

    selectBtn.append(numSpan, textSpan);

    selectBtn.addEventListener('click', (event) => {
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
    block.append(row);

    // Render any attached notes directly beneath this verse
    const attachedNotes = notesByFirstUsfm.get(verse.usfm) || [];
    for (const note of attachedNotes) {
      const chip = document.createElement('div');
      chip.className = 'verse-note-chip';

      const body = document.createElement('div');
      body.className = 'verse-note-body';
      body.textContent = `📝 ${note.content}`;

      const actions = document.createElement('div');
      actions.className = 'verse-note-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'ghost-btn tiny-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        openNoteComposer({ existingNote: note });
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ghost-btn tiny-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Delete note';
      delBtn.addEventListener('click', async () => {
        await handleDeleteNote(note);
      });

      actions.append(editBtn, delBtn);
      chip.append(body, actions);
      block.append(chip);
    }

    versesContainer.append(block);
  });

  copyrightFooter.textContent = data.copyright || state.versionMeta?.copyright || '';
  copyrightFooter.title = copyrightFooter.textContent;
  updateSelectionBar();

  if (firstHighlightedEl) {
    requestAnimationFrame(() => {
      firstHighlightedEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    // Consume one-time scroll highlight so re-renders don't hijack scroll
    state.highlightedRange = null;
  }
}

async function refreshChapterAudio(signal) {
  audioToggleBtn.hidden = true;
  state.chapterAudioInfo = null;
  if (!audioBar.hidden) {
    chapterAudioEl.pause();
    audioBar.hidden = true;
  }
  try {
    const audioInfo = await fetchChapterAudio({
      versionId: state.versionId,
      chapterUsfm: state.chapterUsfm,
      signal
    });
    if (audioInfo?.mp3Url) {
      state.chapterAudioInfo = audioInfo;
      audioToggleBtn.hidden = false;
      audioLabel.textContent = audioInfo.title;
      chapterAudioEl.src = audioInfo.mp3Url;
    }
  } catch {
    // Translation has no audio
  }
}

async function loadChapter(chapterUsfm, highlightRange = null) {
  chapterAbortController?.abort();
  chapterAbortController = new AbortController();
  const signal = chapterAbortController.signal;

  const [bookPart] = chapterUsfm.split('.');
  state.bookUsfm = bookPart;
  state.chapterUsfm = chapterUsfm;
  state.selectedVerseUsfms.clear();
  state.lastSelectedIndex = -1;
  state.highlightedRange = highlightRange;
  noteComposer.hidden = true;
  compareDrawer.hidden = true;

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
    const [data] = await Promise.all([
      fetchChapterData({
        versionId: state.versionId,
        chapterUsfm,
        versionAbbr,
        signal
      }),
      loadChapterAnnotations(signal),
      refreshChapterAudio(signal)
    ]);

    state.chapterData = data;
    renderChapterVerses();
    versesContainer.scrollTop = 0;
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

// ============================================================================
// Verse of the Day
// ============================================================================
async function toggleVerseOfTheDay() {
  const willShow = votdCard.hidden;
  votdCard.hidden = !willShow;
  votdToggleBtn.setAttribute('aria-expanded', String(willShow));
  if (!willShow || state.votdData) return;

  votdTextEl.textContent = 'Loading today’s Verse of the Day from Bible.com…';
  votdRefEl.textContent = '';

  try {
    const votd = await fetchVerseOfTheDay();
    if (!votd) {
      votdTextEl.textContent = 'Could not load Verse of the Day right now.';
      return;
    }
    state.votdData = votd;
    votdTextEl.textContent = `“${votd.text}”`;
    votdRefEl.textContent = votd.reference;
    logEvent('info', `Loaded Verse of the Day (${votd.reference})`);
  } catch (err) {
    votdTextEl.textContent = `Error loading Verse of the Day: ${err.message}`;
  }
}

// ============================================================================
// Search Results Pane
// ============================================================================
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
    readChapterBtn.textContent = 'Read & Highlight';
    readChapterBtn.addEventListener('click', openInReader);

    const quickSaveBtn = document.createElement('button');
    quickSaveBtn.type = 'button';
    quickSaveBtn.className = 'ghost-btn tiny-btn';
    quickSaveBtn.textContent = '★ Save Highlight';
    quickSaveBtn.addEventListener('click', async () => {
      await saveLocalHighlight({
        versionId: state.versionId,
        versionAbbr,
        usfm: card.usfm,
        reference: card.reference,
        text: card.content,
        color: 'fffe00'
      });
      if (state.auth.isSignedIn && state.auth.accessToken) {
        try {
          await saveCloudHighlight({
            accessToken: state.auth.accessToken,
            versionId: state.versionId,
            usfms: [card.usfm],
            color: 'fffe00'
          });
        } catch {
          // Kept locally
        }
      }
      quickSaveBtn.textContent = '✓ Saved';
      await refreshSavedCountPill();
      setStatus(`Saved ${card.reference} to Highlights`, 'ready');
    });

    actions.append(readChapterBtn, quickSaveBtn);
    li.append(header, p, actions);
    searchResultsList.append(li);
  }
}

async function performSearch(query, page = 1) {
  const cleanQuery = (query || '').trim();
  if (!cleanQuery) return;

  searchAbortController?.abort();
  searchAbortController = new AbortController();

  state.searchQuery = cleanQuery;
  state.searchPage = page;
  setMode('search');

  if (page === 1) {
    recordRecentLookup(`“${cleanQuery}”`, cleanQuery);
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

    logEvent('info', `Search “${cleanQuery}” (page ${page}) returned ${res.cards.length} verses`);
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

// ============================================================================
// Saved & Notes Library Tab
// ============================================================================
async function refreshSavedCountPill() {
  const local = await getAllLocalSavedItems();
  const count = local.notes.length + local.highlights.length;
  if (count > 0) {
    savedCountPill.textContent = String(count);
    savedCountPill.hidden = false;
  } else if (!state.auth.isSignedIn) {
    savedCountPill.hidden = true;
  }
}

async function loadSavedLibraryView() {
  savedStatus.removeAttribute('data-error');
  savedStatus.textContent = 'Loading your saved highlights and notes…';
  savedStatus.hidden = false;
  savedListEl.replaceChildren();

  try {
    const local = await getAllLocalSavedItems();
    let cloudNotes = [];
    let cloudHighlights = [];

    if (state.auth.isSignedIn && state.auth.accessToken) {
      const [cnRes, chRes] = await Promise.all([
        fetchCloudNotes({
          accessToken: state.auth.accessToken,
          userId: state.auth.user.id,
          page: 1
        }),
        fetchCloudHighlightMoments({
          accessToken: state.auth.accessToken,
          userId: state.auth.user.id,
          page: 1
        })
      ]);
      cloudNotes = cnRes.notes;
      cloudHighlights = chRes.highlights;
    }

    // Deduplicate local highlights that are already represented in cloud highlights
    const cloudHlKeys = new Set(
      cloudHighlights.flatMap((h) => (h.usfms || []).map((u) => `${h.versionId}:${u}`))
    );
    const mergedHighlights = [
      ...cloudHighlights.map((h) => ({
        id: h.id,
        source: 'cloud',
        usfm: h.usfms?.[0] || '',
        usfms: h.usfms || [],
        versionId: h.versionId,
        versionAbbr: PRESET_VERSIONS.find((v) => v.id === h.versionId)?.abbr || '',
        reference: h.reference,
        text: h.verseText || '',
        color: h.color || 'fffe00',
        updatedAt: h.updatedAt
      })),
      ...local.highlights
        .filter((lh) => !cloudHlKeys.has(`${lh.versionId}:${lh.usfm}`))
        .map((lh) => ({
          id: lh.key,
          source: 'local',
          usfm: lh.usfm,
          usfms: [lh.usfm],
          versionId: lh.versionId,
          versionAbbr: lh.versionAbbr || '',
          reference: `${lh.reference}${lh.versionAbbr ? ` (${lh.versionAbbr})` : ''}`,
          text: lh.text || '',
          color: lh.color || 'fffe00',
          updatedAt: lh.updatedAt
        }))
    ];

    // Hydrate missing verse text on cloud items via /api/bible/verses
    const missingTextItems = [...cloudNotes, ...mergedHighlights].filter(
      (item) => !item.text && !item.verseText && item.usfms?.length > 0
    );
    if (missingTextItems.length > 0) {
      const byVersion = new Map();
      for (const item of missingTextItems.slice(0, 20)) {
        const vid = item.versionId || state.versionId;
        if (!byVersion.has(vid)) byVersion.set(vid, new Set());
        for (const u of item.usfms.slice(0, 4)) byVersion.get(vid).add(u);
      }
      const hydratedMap = new Map();
      await Promise.all(
        Array.from(byVersion.entries()).map(async ([vid, usfmSet]) => {
          try {
            const verses = await fetchVersesByUsfm({
              versionId: vid,
              usfms: Array.from(usfmSet).slice(0, 10)
            });
            for (const v of verses) {
              hydratedMap.set(`${vid}:${v.usfm}`, v);
            }
          } catch {
            // Ignore hydration error
          }
        })
      );

      for (const item of [...cloudNotes, ...mergedHighlights]) {
        if (!item.text && !item.verseText && item.usfms?.length > 0) {
          const vid = item.versionId || state.versionId;
          const texts = item.usfms
            .map((u) => hydratedMap.get(`${vid}:${u}`)?.content)
            .filter(Boolean);
          if (texts.length > 0) {
            item.text = texts.join(' ');
            item.verseText = item.text;
          }
          const humanRef = hydratedMap.get(`${vid}:${item.usfms[0]}`)?.reference;
          if (humanRef && (!item.reference || item.reference.includes('.'))) {
            item.reference = humanRef;
          }
        }
      }
    }

    state.savedLibrary = {
      notes: [...cloudNotes, ...local.notes],
      highlights: mergedHighlights
    };

    const totalCount = state.savedLibrary.notes.length + state.savedLibrary.highlights.length;
    savedCountPill.textContent = String(totalCount);
    savedCountPill.hidden = totalCount === 0;

    renderSavedLibraryItems();
  } catch (err) {
    savedStatus.setAttribute('data-error', 'true');
    savedStatus.textContent = `Could not load saved items: ${err.message}`;
    savedStatus.hidden = false;
  }
}

function getFilteredSavedItems() {
  const kindFilter = savedKindSelect.value;
  const q = (savedFilterInput.value || '').trim().toLowerCase();

  const items = [];
  if (kindFilter === 'all' || kindFilter === 'notes') {
    for (const n of state.savedLibrary.notes) {
      items.push({ kind: 'note', data: n, sortTs: n.updatedAt || n.createdAt || '' });
    }
  }
  if (kindFilter === 'all' || kindFilter === 'highlights') {
    for (const h of state.savedLibrary.highlights) {
      items.push({ kind: 'highlight', data: h, sortTs: h.updatedAt || '' });
    }
  }

  items.sort((a, b) => (b.sortTs || '').localeCompare(a.sortTs || ''));

  if (!q) return items;
  return items.filter(({ data }) => {
    const hay = [data.reference, data.content, data.text, data.verseText]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

function renderSavedLibraryItems() {
  savedListEl.replaceChildren();
  const filtered = getFilteredSavedItems();

  if (filtered.length === 0) {
    savedStatus.removeAttribute('data-error');
    savedStatus.textContent =
      'No saved highlights or notes yet. Select any verse in the Reader tab to highlight it in color or add a study note!';
    savedStatus.hidden = false;
    return;
  }

  savedStatus.hidden = true;

  for (const item of filtered) {
    const { kind, data } = item;
    const card = document.createElement('div');
    card.className = 'saved-card';

    const header = document.createElement('div');
    header.className = 'saved-card-header';

    const refBtn = document.createElement('button');
    refBtn.type = 'button';
    refBtn.className = 'search-ref-btn';
    refBtn.textContent = data.reference || data.usfms?.[0] || data.usfm || 'Passage';
    refBtn.addEventListener('click', async () => {
      const firstUsfm = data.usfms?.[0] || data.usfm || '';
      const parts = firstUsfm.split('.');
      if (parts.length >= 2) {
        if (data.versionId && data.versionId !== state.versionId) {
          await ensureVersionLoaded(Number(data.versionId));
        }
        const vNum = parts[2] ? Number(parts[2]) : null;
        await loadChapter(`${parts[0]}.${parts[1]}`, vNum ? { start: vNum, end: vNum } : null);
      }
    });

    const badges = document.createElement('div');
    badges.className = 'saved-meta-badges';

    if (data.color) {
      const dot = document.createElement('span');
      dot.className = 'saved-color-dot';
      dot.style.backgroundColor = getHighlightColorInfo(data.color).swatch;
      badges.append(dot);
    }

    const kindBadge = document.createElement('span');
    kindBadge.className = 'saved-kind-badge';
    kindBadge.textContent = `${kind === 'note' ? 'Note' : 'Highlight'} • ${
      data.source === 'cloud' ? 'Bible.com' : 'Local'
    }`;
    badges.append(kindBadge);

    header.append(refBtn, badges);
    card.append(header);

    const scriptureText = data.text || data.verseText || '';
    if (scriptureText) {
      const p = document.createElement('p');
      p.className = 'search-card-text';
      p.textContent = scriptureText;
      card.append(p);
    }

    if (kind === 'note' && data.content) {
      const noteBox = document.createElement('div');
      noteBox.className = 'saved-note-box';
      noteBox.textContent = data.content;
      card.append(noteBox);
    }

    const actions = document.createElement('div');
    actions.className = 'saved-card-actions';

    const copyWrap = document.createElement('span');
    copyWrap.className = 'copy-wrap';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'ghost-btn tiny-btn';
    copyBtn.textContent = 'Copy';

    const tip = document.createElement('span');
    tip.className = 'tip';
    tip.setAttribute('role', 'status');

    copyBtn.addEventListener('click', async () => {
      const parts = [];
      if (scriptureText) parts.push(`“${scriptureText}” — ${refBtn.textContent}`);
      else parts.push(refBtn.textContent);
      if (kind === 'note' && data.content) parts.push(`Note: ${data.content}`);
      await writeTextToClipboard(parts.join('\n'), copyBtn);
    });
    copyWrap.append(copyBtn, tip);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'ghost-btn tiny-btn';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      if (kind === 'note') {
        await handleDeleteNote(data);
      } else {
        await removeLocalHighlight({ versionId: data.versionId, usfm: data.usfm });
        if (data.source === 'cloud' && state.auth.isSignedIn && state.auth.accessToken) {
          try {
            await removeCloudHighlight({
              accessToken: state.auth.accessToken,
              versionId: data.versionId,
              usfms: data.usfms || [data.usfm]
            });
          } catch {
            // Ignore
          }
        }
        await loadSavedLibraryView();
        if (state.chapterData) {
          await loadChapterAnnotations();
          renderChapterVerses();
        }
      }
    });

    actions.append(copyWrap, delBtn);
    card.append(actions);
    savedListEl.append(card);
  }
}

// ============================================================================
// Unified Query / Reference Jump & Active Tab Sync
// ============================================================================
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

    const bookObj = state.versionMeta?.books?.find((b) => b.usfm === parsed.bookUsfm);
    const prettyBook = bookObj ? bookObj.human : parsed.bookUsfm;
    const chipLabel = `${prettyBook} ${parsed.chapter}${
      range ? `:${range.start}${range.end !== range.start ? `-${range.end}` : ''}` : ''
    }`;
    recordRecentLookup(chipLabel, chipLabel);

    logEvent('info', `Jumping to reference ${chipLabel}`);
    await loadChapter(parsed.chapterUsfm, range);
    return;
  }

  await performSearch(input, 1);
}

async function syncFromActiveTab({ silentIfNotBible = false } = {}) {
  try {
    await refreshBibleComAuth({ announce: !silentIfNotBible });

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) {
      if (!silentIfNotBible) {
        await loadChapter(state.chapterUsfm);
      }
      return false;
    }

    const parsed = parseBibleComUrl(tab.url);
    if (!parsed) {
      if (!silentIfNotBible) {
        await loadChapterAnnotations();
        if (state.chapterData) renderChapterVerses();
        if (state.mode === 'saved') await loadSavedLibraryView();
        setStatus(
          state.auth.isSignedIn
            ? `Account synced (${state.auth.user.name})`
            : 'Refreshed study data',
          'ready'
        );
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
    logEvent('error', `Sync failed: ${err.message}`);
  }
  return false;
}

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

// ============================================================================
// Event Listeners
// ============================================================================
accountBtn.addEventListener('click', async () => {
  if (state.auth.isSignedIn) {
    try {
      await signOutBibleComSession();
    } catch {
      // Ignore
    }
    await refreshBibleComAuth();
    await loadChapterAnnotations();
    if (state.chapterData) renderChapterVerses();
    if (state.mode === 'saved') await loadSavedLibraryView();
    setStatus('Signed out of Bible.com (Local Mode active)', 'ready');
    return;
  }

  const abbr = state.versionMeta?.abbr || 'NIV';
  const signInUrl = getBibleComSignInUrl(`/bible/${state.versionId}/${state.chapterUsfm}.${abbr}`);
  await chrome.tabs.create({ url: signInUrl });
  logEvent('info', 'Opened official Bible.com sign-in tab');
  setStatus('Sign in on the Bible.com tab, then click Sync!', 'busy');
});

// Automatically detect Bible.com sign-in completion when the tab finishes navigating back to bible.com
chrome.tabs.onUpdated.addListener(async (_tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab?.url?.includes('bible.com') && !state.auth.isSignedIn) {
    const session = await refreshBibleComAuth({ announce: true });
    if (session.isSignedIn) {
      await loadChapterAnnotations();
      if (state.chapterData) renderChapterVerses();
      if (state.mode === 'saved') await loadSavedLibraryView();
    }
  }
});

syncTabBtn.addEventListener('click', async () => {
  await syncFromActiveTab({ silentIfNotBible: false });
});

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

votdToggleBtn.addEventListener('click', toggleVerseOfTheDay);

votdReadBtn.addEventListener('click', async () => {
  if (!state.votdData) return;
  if (state.votdData.parsed?.type === 'chapter') {
    const p = state.votdData.parsed;
    if (p.versionId && p.versionId !== state.versionId) {
      await ensureVersionLoaded(p.versionId);
    }
    const range = p.verseStart ? { start: p.verseStart, end: p.verseEnd || p.verseStart } : null;
    await loadChapter(p.chapterUsfm, range);
  } else {
    await handleQueryOrReference(state.votdData.reference);
  }
});

votdCopyBtn.addEventListener('click', async () => {
  if (!state.votdData) return;
  const out = `“${state.votdData.text}” — ${state.votdData.reference}`;
  await writeTextToClipboard(out, votdCopyBtn);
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

copyStyleSelect.addEventListener('change', async () => {
  state.copySettings.formatStyle = copyStyleSelect.value;
  await saveStateToStorage();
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
tabSavedBtn.addEventListener('click', () => setMode('saved'));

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

audioToggleBtn.addEventListener('click', async () => {
  if (!state.chapterAudioInfo) return;
  audioBar.hidden = !audioBar.hidden;
  if (!audioBar.hidden) {
    try {
      await chapterAudioEl.play();
    } catch {
      // User can press play on audio element
    }
  } else {
    chapterAudioEl.pause();
  }
});

audioCloseBtn.addEventListener('click', () => {
  chapterAudioEl.pause();
  audioBar.hidden = true;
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

noteSelectedBtn.addEventListener('click', () => {
  openNoteComposer({ verses: getSelectedVersesOrdered() });
});

compareSelectedBtn.addEventListener('click', openCompareDrawer);

clearHighlightBtn.addEventListener('click', clearHighlightOnSelection);

noteCancelBtn.addEventListener('click', () => {
  noteComposer.hidden = true;
  state.editingNote = null;
});

noteSaveBtn.addEventListener('click', handleSaveNote);

closeCompareBtn.addEventListener('click', () => {
  compareDrawer.hidden = true;
});

copyCompareBtn.addEventListener('click', async () => {
  if (state.compareCacheText) {
    await writeTextToClipboard(state.compareCacheText, copyCompareBtn);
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
  noteComposer.hidden = true;
  compareDrawer.hidden = true;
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

refreshSavedBtn.addEventListener('click', async () => {
  await refreshBibleComAuth({ announce: true });
  await loadSavedLibraryView();
});

exportSavedBtn.addEventListener('click', async () => {
  const items = getFilteredSavedItems();
  if (items.length === 0) return;

  const lines = [`# Bible Study Notes & Highlights`, `Exported: ${new Date().toLocaleString()}`, ''];
  for (const { kind, data } of items) {
    const ref = data.reference || data.usfms?.[0] || data.usfm || 'Passage';
    const text = data.text || data.verseText || '';
    lines.push(`## ${ref} (${kind === 'note' ? 'Note' : 'Highlight'})`);
    if (text) lines.push(`> ${text}`);
    if (kind === 'note' && data.content) lines.push(`\n${data.content}`);
    lines.push('');
  }

  const ok = await writeTextToClipboard(lines.join('\n').trim(), exportSavedBtn, 'Markdown copied');
  if (ok) {
    logEvent('info', `Exported ${items.length} saved items as Markdown to clipboard`);
  }
});

savedKindSelect.addEventListener('change', renderSavedLibraryItems);
savedFilterInput.addEventListener('input', renderSavedLibraryItems);

copyLogBtn.addEventListener('click', async () => {
  const header = [
    `Chrome Bible Extension v${state.appVersion}`,
    `Exported: ${new Date().toISOString()}`,
    `Account: ${state.auth.isSignedIn ? `Signed in (${state.auth.user?.name})` : 'Local Mode'}`,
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

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName === 'session' && changes.pendingContextSearch?.newValue?.query) {
    await checkPendingContextSearch();
  }
});

// ============================================================================
// Initialize Application
// ============================================================================
async function init() {
  const manifest = chrome.runtime.getManifest();
  state.appVersion = manifest.version || '0.3.0';
  versionBadgeEl.textContent = `v${state.appVersion}`;

  renderHighlightSwatches();
  await loadBackgroundLogs();
  logEvent('info', `Side panel started (v${state.appVersion})`);

  await restoreStateFromStorage();
  renderVersionOptions();

  try {
    await Promise.all([
      ensureVersionLoaded(state.versionId),
      refreshBibleComAuth(),
      refreshSavedCountPill()
    ]);

    const handledContext = await checkPendingContextSearch();
    if (handledContext) return;

    const syncedTab = await syncFromActiveTab({ silentIfNotBible: true });
    if (syncedTab) return;

    await loadChapter(state.chapterUsfm);
  } catch (err) {
    logEvent('error', `Initialization error: ${err.message}`);
    readerStatus.setAttribute('data-error', 'true');
    readerStatus.textContent = `Initialization error: ${err.message}`;
    readerStatus.hidden = false;
  }
}

init();
