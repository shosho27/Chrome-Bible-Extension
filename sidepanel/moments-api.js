import { BIBLE_ORIGIN } from './bible-api.js';

const MOMENTS_BASE = 'https://moments.youversionapi.com/3.1/';
const YV_WEB_CLIENT_ID = '96aa43c822350c765fd177f95ebc5575';
const LOCAL_STORAGE_KEY = 'localStudyLibrary';

// Official Bible.com / YouVersion 5 highlight colors
export const HIGHLIGHT_PALETTE = [
  { hex: 'fffe00', name: 'Yellow', cssLight: '#fff799', cssDark: 'rgba(255, 254, 0, 0.24)', swatch: '#f5df00' },
  { hex: '5dff79', name: 'Green', cssLight: '#c8facc', cssDark: 'rgba(93, 255, 121, 0.24)', swatch: '#35d455' },
  { hex: '00d6ff', name: 'Blue', cssLight: '#c4f1ff', cssDark: 'rgba(0, 214, 255, 0.24)', swatch: '#00b8e6' },
  { hex: 'ffc66f', name: 'Orange', cssLight: '#ffe2b8', cssDark: 'rgba(255, 198, 111, 0.26)', swatch: '#f5a638' },
  { hex: 'ff95ef', name: 'Pink', cssLight: '#ffd4f7', cssDark: 'rgba(255, 149, 239, 0.25)', swatch: '#eb6ad8' }
];

export function getHighlightColorInfo(hex) {
  if (!hex) return null;
  const clean = String(hex).replace(/^#/, '').toLowerCase();
  return (
    HIGHLIGHT_PALETTE.find((c) => c.hex === clean) || {
      hex: clean,
      name: `#${clean}`,
      cssLight: `#${clean}44`,
      cssDark: `#${clean}40`,
      swatch: `#${clean}`
    }
  );
}

function formatMomentsIso(date = new Date()) {
  const iso = date.toISOString();
  return `${iso.slice(0, -5)}+00:00`;
}

function buildMomentsHeaders(accessToken, includeJsonContentType = false) {
  const headers = {
    Accept: 'application/json',
    'X-YouVersion-Client': 'youversion',
    'X-YouVersion-App-Platform': 'web',
    'X-YouVersion-App-Version': '3'
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

/**
 * Builds the official Bible.com web sign-in redirect URL.
 */
export function getBibleComSignInUrl(returnPath = '/bible/111/JHN.1.NIV') {
  const redirectUri = `${BIBLE_ORIGIN}/api/authenticate?from=${encodeURIComponent(returnPath)}`;
  return `https://login.youversion.com/en-US/?client_id=${YV_WEB_CLIENT_ID}&app_ref=bible.com&redirect_uri=${encodeURIComponent(redirectUri)}`;
}

/**
 * Checks whether the user is currently signed into Bible.com in Chrome.
 * Uses browser cookies for https://www.bible.com/api/authenticate.
 */
export async function fetchBibleComSession(signal) {
  try {
    const res = await fetch(`${BIBLE_ORIGIN}/api/authenticate?t=${Date.now()}`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal
    });
    if (!res.ok) {
      return { isSignedIn: false, accessToken: null, user: null };
    }
    const data = await res.json();
    if (data?.accessToken && data?.user) {
      return {
        isSignedIn: true,
        accessToken: data.accessToken,
        user: {
          id: data.user.id || data.user.user_id,
          name:
            data.user.name ||
            [data.user.first_name, data.user.last_name].filter(Boolean).join(' ') ||
            data.user.username ||
            data.user.email ||
            'Bible.com User',
          username: data.user.username || '',
          avatar: data.user.avatar?.url || ''
        }
      };
    }
  } catch {
    // Signed out or offline
  }
  return { isSignedIn: false, accessToken: null, user: null };
}

/**
 * Signs out of Bible.com web session if requested.
 */
export async function signOutBibleComSession() {
  await fetch(`${BIBLE_ORIGIN}/api/authenticate`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' }
  });
}

// ============================================================================
// Local Chrome Storage Study Library (Always persisted + Signed-Out Fallback)
// ============================================================================

async function readLocalLibrary() {
  const { [LOCAL_STORAGE_KEY]: lib } = await chrome.storage.local.get(LOCAL_STORAGE_KEY);
  return {
    highlights: lib?.highlights || {}, // key: `${versionId}:${usfm}` -> { usfm, versionId, versionAbbr, reference, text, color, updatedAt }
    notes: Array.isArray(lib?.notes) ? lib.notes : [] // [{ id, usfms, versionId, versionAbbr, reference, verseText, content, color, createdAt, updatedAt }]
  };
}

async function writeLocalLibrary(lib) {
  await chrome.storage.local.set({ [LOCAL_STORAGE_KEY]: lib });
}

export async function saveLocalHighlight({
  versionId,
  versionAbbr,
  usfm,
  reference,
  text,
  color
}) {
  const lib = await readLocalLibrary();
  const key = `${versionId}:${usfm}`;
  lib.highlights[key] = {
    key,
    usfm,
    versionId,
    versionAbbr,
    reference,
    text,
    color: String(color).replace(/^#/, '').toLowerCase(),
    updatedAt: new Date().toISOString()
  };
  await writeLocalLibrary(lib);
  return lib.highlights[key];
}

export async function removeLocalHighlight({ versionId, usfm }) {
  const lib = await readLocalLibrary();
  delete lib.highlights[`${versionId}:${usfm}`];
  await writeLocalLibrary(lib);
}

export async function getLocalChapterHighlights(versionId, chapterUsfm) {
  const lib = await readLocalLibrary();
  const prefix = `${chapterUsfm}.`;
  const out = [];
  for (const item of Object.values(lib.highlights)) {
    if (Number(item.versionId) === Number(versionId) && item.usfm?.startsWith(prefix)) {
      out.push({ usfm: item.usfm, color: item.color, source: 'local' });
    }
  }
  return out;
}

export async function saveLocalNote({
  id = null,
  usfms,
  versionId,
  versionAbbr,
  reference,
  verseText,
  content,
  color = null
}) {
  const lib = await readLocalLibrary();
  const now = new Date().toISOString();
  if (id) {
    const idx = lib.notes.findIndex((n) => n.id === id);
    if (idx !== -1) {
      lib.notes[idx] = {
        ...lib.notes[idx],
        content,
        color,
        updatedAt: now
      };
      await writeLocalLibrary(lib);
      return lib.notes[idx];
    }
  }
  const entry = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: 'local',
    usfms,
    versionId,
    versionAbbr,
    reference,
    verseText,
    content,
    color,
    privacy: 'private',
    createdAt: now,
    updatedAt: now
  };
  lib.notes.unshift(entry);
  await writeLocalLibrary(lib);
  return entry;
}

export async function deleteLocalNote(noteId) {
  const lib = await readLocalLibrary();
  lib.notes = lib.notes.filter((n) => n.id !== noteId);
  await writeLocalLibrary(lib);
}

export async function getLocalChapterNotes(versionId, chapterUsfm) {
  const lib = await readLocalLibrary();
  const prefix = `${chapterUsfm}.`;
  return lib.notes.filter(
    (n) =>
      Array.isArray(n.usfms) &&
      n.usfms.some((u) => u === chapterUsfm || String(u).startsWith(prefix))
  );
}

export async function getAllLocalSavedItems() {
  const lib = await readLocalLibrary();
  const highlights = Object.values(lib.highlights).sort((a, b) =>
    (b.updatedAt || '').localeCompare(a.updatedAt || '')
  );
  const notes = [...lib.notes].sort((a, b) =>
    (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '')
  );
  return { highlights, notes };
}

// ============================================================================
// Bible.com Cloud Moments API (Highlights & Notes Two-Way Account Sync)
// ============================================================================

export async function fetchCloudChapterHighlights({ accessToken, versionId, chapterUsfm, signal }) {
  const params = new URLSearchParams({
    usfm: chapterUsfm,
    version_id: String(versionId)
  });
  const res = await fetch(`${MOMENTS_BASE}verse_colors.json?${params.toString()}`, {
    method: 'GET',
    headers: buildMomentsHeaders(accessToken),
    signal
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Cloud highlights load failed (HTTP ${res.status})`);
  }
  const json = await res.json();
  const rows = json?.response?.data || [];
  const list = [];
  for (const pair of rows) {
    if (Array.isArray(pair) && pair[0] && pair[1]) {
      list.push({
        usfm: pair[0],
        color: String(pair[1]).replace(/^#/, '').toLowerCase(),
        source: 'cloud'
      });
    }
  }
  return list;
}

export async function saveCloudHighlight({ accessToken, versionId, usfms, color }) {
  const body = {
    color: String(color).replace(/^#/, '').toLowerCase(),
    created_dt: formatMomentsIso(),
    kind: 'highlight',
    references: [
      {
        usfm: Array.isArray(usfms) ? usfms : [usfms],
        version_id: Number(versionId)
      }
    ]
  };
  const res = await fetch(`${MOMENTS_BASE}create.json`, {
    method: 'POST',
    headers: buildMomentsHeaders(accessToken, true),
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    throw new Error(`Bible.com highlight sync failed (HTTP ${res.status})`);
  }
  return await res.json();
}

export async function removeCloudHighlight({ accessToken, versionId, usfms }) {
  const body = {
    usfm: Array.isArray(usfms) ? usfms : [usfms],
    version_id: Number(versionId)
  };
  const res = await fetch(`${MOMENTS_BASE}hide_verse_colors.json`, {
    method: 'POST',
    headers: buildMomentsHeaders(accessToken, true),
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    throw new Error(`Bible.com highlight removal failed (HTTP ${res.status})`);
  }
  return true;
}

function normalizeCloudMoment(moment) {
  const extras = moment?.extras || {};
  const refs = Array.isArray(extras.references) ? extras.references : [];
  const firstRef = refs[0] || {};
  const usfms = Array.isArray(firstRef.usfm)
    ? firstRef.usfm
    : firstRef.usfm
      ? [firstRef.usfm]
      : [];

  return {
    id: String(moment.id),
    source: 'cloud',
    kind: moment.kind_id || extras.kind || 'note',
    color: extras.color ? String(extras.color).replace(/^#/, '').toLowerCase() : null,
    content: extras.content || '',
    title: extras.title || '',
    privacy: extras.user_status || 'private',
    labels: Array.isArray(extras.labels) ? extras.labels : [],
    usfms,
    versionId: firstRef.version_id || 111,
    reference: firstRef.human || usfms.join(', '),
    verseText: extras.body || '',
    createdAt: moment.created_dt || '',
    updatedAt: moment.updated_dt || moment.created_dt || '',
    rawReferences: refs.map((r) => ({
      human: r.human || null,
      usfms: Array.isArray(r.usfm) ? r.usfm : r.usfm ? [r.usfm] : [],
      versionId: r.version_id
    }))
  };
}

export async function fetchCloudNotes({
  accessToken,
  userId,
  chapterUsfm = '',
  versionId = null,
  page = 1,
  signal
}) {
  const params = new URLSearchParams({
    kind: 'note',
    page: String(page),
    user_id: String(userId)
  });
  if (chapterUsfm) params.set('usfm', chapterUsfm);
  if (versionId) params.set('version_id', String(versionId));

  const res = await fetch(`${MOMENTS_BASE}items.json?${params.toString()}`, {
    method: 'GET',
    headers: buildMomentsHeaders(accessToken),
    signal
  });
  if (res.status === 404) return { notes: [], nextPage: null };
  if (!res.ok) {
    throw new Error(`Bible.com notes load failed (HTTP ${res.status})`);
  }
  const json = await res.json();
  const data = json?.response?.data || {};
  const moments = Array.isArray(data.moments) ? data.moments : [];
  const nextPage = data.next_page && data.next_page > page ? data.next_page : null;
  return {
    notes: moments.map(normalizeCloudMoment),
    nextPage
  };
}

export async function fetchCloudHighlightMoments({ accessToken, userId, page = 1, signal }) {
  const params = new URLSearchParams({
    kind: 'highlight',
    page: String(page),
    user_id: String(userId)
  });
  const res = await fetch(`${MOMENTS_BASE}items.json?${params.toString()}`, {
    method: 'GET',
    headers: buildMomentsHeaders(accessToken),
    signal
  });
  if (res.status === 404) return { highlights: [], nextPage: null };
  if (!res.ok) {
    throw new Error(`Bible.com highlights feed failed (HTTP ${res.status})`);
  }
  const json = await res.json();
  const data = json?.response?.data || {};
  const moments = Array.isArray(data.moments) ? data.moments : [];
  const nextPage = data.next_page && data.next_page > page ? data.next_page : null;
  return {
    highlights: moments.map(normalizeCloudMoment),
    nextPage
  };
}

export async function createCloudNote({
  accessToken,
  versionId,
  usfms,
  content,
  color = null,
  privacy = 'private'
}) {
  const body = {
    kind: 'note',
    content: content.trim(),
    created_dt: formatMomentsIso(),
    user_status: privacy,
    references: [
      {
        usfm: Array.isArray(usfms) ? usfms : [usfms],
        version_id: Number(versionId)
      }
    ]
  };
  if (color) {
    body.color = String(color).replace(/^#/, '').toLowerCase();
  }

  const res = await fetch(`${MOMENTS_BASE}create.json`, {
    method: 'POST',
    headers: buildMomentsHeaders(accessToken, true),
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    throw new Error(`Bible.com note save failed (HTTP ${res.status})`);
  }
  const json = await res.json();
  return normalizeCloudMoment(json?.response?.data || {});
}

export async function updateCloudNote({ accessToken, existingNote, content, color = null }) {
  const refs =
    existingNote.rawReferences?.length > 0
      ? existingNote.rawReferences.map((r) => ({
          usfm: r.usfms,
          version_id: r.versionId
        }))
      : [
          {
            usfm: existingNote.usfms,
            version_id: Number(existingNote.versionId)
          }
        ];

  const body = {
    id: existingNote.id,
    kind: 'note',
    content: content.trim(),
    user_status: existingNote.privacy || 'private',
    references: refs
  };
  const nextColor = color ?? existingNote.color;
  if (nextColor) body.color = String(nextColor).replace(/^#/, '').toLowerCase();
  if (existingNote.title) body.title = existingNote.title;
  if (existingNote.labels?.length) body.labels = existingNote.labels;

  const res = await fetch(`${MOMENTS_BASE}update.json`, {
    method: 'POST',
    headers: buildMomentsHeaders(accessToken, true),
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    throw new Error(`Bible.com note update failed (HTTP ${res.status})`);
  }
  const json = await res.json();
  return normalizeCloudMoment(json?.response?.data || {});
}

export async function deleteCloudNote({ accessToken, noteId }) {
  const res = await fetch(`${MOMENTS_BASE}delete.json`, {
    method: 'POST',
    headers: buildMomentsHeaders(accessToken, true),
    body: JSON.stringify({ id: String(noteId) })
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Bible.com note delete failed (HTTP ${res.status})`);
  }
  return true;
}
