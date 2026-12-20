export const BIBLE_ORIGIN = 'https://www.bible.com';

export const PRESET_VERSIONS = [
  { id: 111, abbr: 'NIV', title: 'New International Version' },
  { id: 59, abbr: 'ESV', title: 'English Standard Version' },
  { id: 116, abbr: 'NLT', title: 'New Living Translation' },
  { id: 1, abbr: 'KJV', title: 'King James Version' },
  { id: 114, abbr: 'NKJV', title: 'New King James Version' },
  { id: 1713, abbr: 'CSB', title: 'Christian Standard Bible' },
  { id: 2692, abbr: 'NASB2020', title: 'New American Standard Bible (2020)' },
  { id: 100, abbr: 'NASB1995', title: 'New American Standard Bible (1995)' },
  { id: 1588, abbr: 'AMP', title: 'Amplified Bible' },
  { id: 3345, abbr: 'LSB', title: 'Legacy Standard Bible' },
  { id: 3034, abbr: 'BSB', title: 'Berean Standard Bible' },
  { id: 97, abbr: 'MSG', title: 'The Message' },
  { id: 463, abbr: 'NABRE', title: 'New American Bible (Revised)' },
  { id: 72, abbr: 'HCSB', title: 'Holman Christian Standard Bible' }
];

// Canonical 66-book USFM aliases for direct reference jumps like "John 1", "JHN.1.NIV", "1 Cor 13:4-7", "Ps 23"
const BOOK_ALIASES = [
  ['GEN', ['genesis', 'gen', 'ge', 'gn']],
  ['EXO', ['exodus', 'exo', 'ex', 'exod']],
  ['LEV', ['leviticus', 'lev', 'le', 'lv']],
  ['NUM', ['numbers', 'num', 'nu', 'nm', 'nb']],
  ['DEU', ['deuteronomy', 'deut', 'deu', 'dt']],
  ['JOS', ['joshua', 'josh', 'jos', 'jsh']],
  ['JDG', ['judges', 'judg', 'jdg', 'jg', 'jdgs']],
  ['RUT', ['ruth', 'rut', 'rth', 'ru']],
  ['1SA', ['1 samuel', '1samuel', '1 sam', '1sam', '1 sa', '1sa', 'i samuel', 'i sam']],
  ['2SA', ['2 samuel', '2samuel', '2 sam', '2sam', '2 sa', '2sa', 'ii samuel', 'ii sam']],
  ['1KI', ['1 kings', '1kings', '1 kgs', '1kgs', '1 ki', '1ki', 'i kings', 'i kgs']],
  ['2KI', ['2 kings', '2kings', '2 kgs', '2kgs', '2 ki', '2ki', 'ii kings', 'ii kgs']],
  ['1CH', ['1 chronicles', '1chronicles', '1 chr', '1chr', '1 ch', '1ch', 'i chronicles', 'i chr']],
  ['2CH', ['2 chronicles', '2chronicles', '2 chr', '2chr', '2 ch', '2ch', 'ii chronicles', 'ii chr']],
  ['EZR', ['ezra', 'ezr', 'ez']],
  ['NEH', ['nehemiah', 'neh', 'ne']],
  ['EST', ['esther', 'esth', 'est', 'es']],
  ['JOB', ['job', 'jb']],
  ['PSA', ['psalms', 'psalm', 'psa', 'ps', 'pss', 'psm']],
  ['PRO', ['proverbs', 'proverb', 'prov', 'pro', 'prv', 'pr']],
  ['ECC', ['ecclesiastes', 'eccles', 'eccle', 'ecc', 'ec', 'qoh']],
  ['SNG', ['song of solomon', 'song of songs', 'songs', 'song', 'sos', 'sng', 'cant']],
  ['ISA', ['isaiah', 'isa', 'is']],
  ['JER', ['jeremiah', 'jer', 'je', 'jr']],
  ['LAM', ['lamentations', 'lam', 'la']],
  ['EZK', ['ezekiel', 'ezek', 'ezk', 'eze']],
  ['DAN', ['daniel', 'dan', 'da', 'dn']],
  ['HOS', ['hosea', 'hos', 'ho']],
  ['JOL', ['joel', 'jol', 'joe', 'jl']],
  ['AMO', ['amos', 'amo', 'am']],
  ['OBA', ['obadiah', 'obad', 'oba', 'ob']],
  ['JON', ['jonah', 'jon', 'jnh']],
  ['MIC', ['micah', 'mic', 'mc']],
  ['NAM', ['nahum', 'nah', 'nam', 'na']],
  ['HAB', ['habakkuk', 'hab', 'hb']],
  ['ZEP', ['zephaniah', 'zeph', 'zep', 'zp']],
  ['HAG', ['haggai', 'hag', 'hg']],
  ['ZEC', ['zechariah', 'zech', 'zec', 'zc']],
  ['MAL', ['malachi', 'mal', 'ml']],
  ['MAT', ['matthew', 'matt', 'mat', 'mt']],
  ['MRK', ['mark', 'mrk', 'mar', 'mk', 'mr']],
  ['LUK', ['luke', 'luk', 'lk']],
  ['JHN', ['john', 'jhn', 'joh', 'jn']],
  ['ACT', ['acts', 'act', 'ac']],
  ['ROM', ['romans', 'rom', 'ro', 'rm']],
  ['1CO', ['1 corinthians', '1corinthians', '1 cor', '1cor', '1 co', '1co', 'i corinthians', 'i cor']],
  ['2CO', ['2 corinthians', '2corinthians', '2 cor', '2cor', '2 co', '2co', 'ii corinthians', 'ii cor']],
  ['GAL', ['galatians', 'gal', 'ga']],
  ['EPH', ['ephesians', 'eph', 'ephes']],
  ['PHP', ['philippians', 'phil', 'php', 'pp']],
  ['COL', ['colossians', 'col', 'co']],
  ['1TH', ['1 thessalonians', '1thessalonians', '1 thess', '1thess', '1 th', '1th', 'i thessalonians']],
  ['2TH', ['2 thessalonians', '2thessalonians', '2 thess', '2thess', '2 th', '2th', 'ii thessalonians']],
  ['1TI', ['1 timothy', '1timothy', '1 tim', '1tim', '1 ti', '1ti', 'i timothy']],
  ['2TI', ['2 timothy', '2timothy', '2 tim', '2tim', '2 ti', '2ti', 'ii timothy']],
  ['TIT', ['titus', 'tit', 'ti']],
  ['PHM', ['philemon', 'phlm', 'phm', 'pm']],
  ['HEB', ['hebrews', 'heb']],
  ['JAS', ['james', 'jas', 'jm']],
  ['1PE', ['1 peter', '1peter', '1 pet', '1pet', '1 pe', '1pe', '1 pt', 'i peter']],
  ['2PE', ['2 peter', '2peter', '2 pet', '2pet', '2 pe', '2pe', '2 pt', 'ii peter']],
  ['1JN', ['1 john', '1john', '1 jhn', '1jhn', '1 jn', '1jn', 'i john']],
  ['2JN', ['2 john', '2john', '2 jhn', '2jhn', '2 jn', '2jn', 'ii john']],
  ['3JN', ['3 john', '3john', '3 jhn', '3jhn', '3 jn', '3jn', 'iii john']],
  ['JUD', ['jude', 'jud', 'jd']],
  ['REV', ['revelation', 'revelations', 'rev', 're', 'rv']]
];

const ALIAS_TO_USFM = new Map();
for (const [usfm, names] of BOOK_ALIASES) {
  ALIAS_TO_USFM.set(usfm.toLowerCase(), usfm);
  for (const name of names) {
    ALIAS_TO_USFM.set(name.toLowerCase(), usfm);
  }
}

/**
 * Parses a Bible.com URL such as:
 * https://www.bible.com/bible/111/JHN.1.NIV
 * https://www.bible.com/bible/59/PSA.23.1-4.ESV
 */
export function parseBibleComUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.endsWith('bible.com')) return null;

    const bibleMatch = url.pathname.match(/^\/bible\/(\d+)\/([A-Z0-9]+)\.(\d+)(?:\.(\d+)(?:-(\d+))?)?(?:\.([A-Z0-9-]+))?/i);
    if (bibleMatch) {
      const versionId = Number(bibleMatch[1]);
      const bookUsfm = bibleMatch[2].toUpperCase();
      const chapter = Number(bibleMatch[3]);
      const verseStart = bibleMatch[4] ? Number(bibleMatch[4]) : null;
      const verseEnd = bibleMatch[5] ? Number(bibleMatch[5]) : verseStart;
      const versionAbbr = bibleMatch[6] ? bibleMatch[6].toUpperCase() : '';
      return {
        type: 'chapter',
        versionId,
        bookUsfm,
        chapterUsfm: `${bookUsfm}.${chapter}`,
        chapter,
        verseStart,
        verseEnd,
        versionAbbr
      };
    }

    const searchQuery = url.searchParams.get('query') || url.searchParams.get('q');
    if (url.pathname.startsWith('/search') && searchQuery) {
      const vid = Number(url.searchParams.get('version_id') || url.searchParams.get('version') || 0);
      return {
        type: 'search',
        query: searchQuery,
        versionId: vid > 0 ? vid : null
      };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Parses user reference input like:
 * - "John 1"
 * - "John 3:16"
 * - "1 Cor 13:4-7"
 * - "JHN.1.NIV"
 * - "https://www.bible.com/bible/111/JHN.1.NIV"
 */
export function parsePassageInput(rawInput, books = []) {
  const input = (rawInput || '').trim();
  if (!input) return null;

  if (/^https?:\/\//i.test(input)) {
    const parsedUrl = parseBibleComUrl(input);
    if (parsedUrl?.type === 'chapter') return parsedUrl;
  }

  // Match USFM format like JHN.1 or JHN.1.14 or JHN.1.NIV
  const usfmMatch = input.match(/^([1-3]?[A-Za-z]{2,3})\.(\d+)(?:\.(\d+)(?:-(\d+))?)?(?:\.([A-Za-z0-9]+))?$/);
  if (usfmMatch) {
    const maybeBook = ALIAS_TO_USFM.get(usfmMatch[1].toLowerCase());
    if (maybeBook) {
      const chapter = Number(usfmMatch[2]);
      const verseStart = usfmMatch[3] ? Number(usfmMatch[3]) : null;
      const verseEnd = usfmMatch[4] ? Number(usfmMatch[4]) : verseStart;
      return {
        type: 'chapter',
        bookUsfm: maybeBook,
        chapterUsfm: `${maybeBook}.${chapter}`,
        chapter,
        verseStart,
        verseEnd,
        versionAbbr: usfmMatch[5] ? usfmMatch[5].toUpperCase() : ''
      };
    }
  }

  // Match human reference like "1 John 3:16-18", "Psalm 23", "Gen 1:1"
  const humanMatch = input.match(/^([1-3]?\s*[A-Za-z][A-Za-z\s.]{0,22}?)\s+(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–—]\s*(\d+))?)?$/);
  if (humanMatch) {
    const rawBook = humanMatch[1].replace(/\./g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    let bookUsfm = ALIAS_TO_USFM.get(rawBook) || null;

    if (!bookUsfm && Array.isArray(books)) {
      const found = books.find(
        (b) =>
          b.human?.toLowerCase() === rawBook ||
          b.human?.toLowerCase().startsWith(rawBook) ||
          b.usfm?.toLowerCase() === rawBook
      );
      if (found) bookUsfm = found.usfm;
    }

    if (bookUsfm) {
      const chapter = Number(humanMatch[2]);
      const verseStart = humanMatch[3] ? Number(humanMatch[3]) : null;
      const verseEnd = humanMatch[4] ? Number(humanMatch[4]) : verseStart;
      return {
        type: 'chapter',
        bookUsfm,
        chapterUsfm: `${bookUsfm}.${chapter}`,
        chapter,
        verseStart,
        verseEnd
      };
    }
  }

  return null;
}

/**
 * Fetches translation metadata and 66-book chapter catalog from Bible.com.
 */
export async function fetchVersionMetadata(versionId, signal) {
  const url = `${BIBLE_ORIGIN}/api/bible/version/${encodeURIComponent(versionId)}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Version ${versionId} failed with HTTP ${response.status}`);
  }
  const data = await response.json();
  return {
    id: data.id,
    abbr: data.local_abbreviation || data.abbreviation || String(versionId),
    title: data.local_title || data.title || `Version ${versionId}`,
    copyright: data.copyright_short?.text || data.reader_footer?.text || '',
    textDirection: data.language?.text_direction || 'ltr',
    books: (data.books || []).map((book) => ({
      usfm: book.usfm,
      human: book.human,
      canon: book.canon,
      chapters: (book.chapters || [])
        .filter((ch) => ch.canonical !== false && !String(ch.usfm).includes('INTRO'))
        .map((ch) => ({
          usfm: ch.usfm,
          human: ch.human
        }))
    }))
  };
}

/**
 * Searches Bible.com verses for a query, with pagination and optional testament/book filter.
 */
export async function searchBibleVerses({
  query,
  versionId,
  page = 1,
  sort = 'popular',
  testament = 'all',
  book = '',
  signal
}) {
  const params = new URLSearchParams({
    query: query.trim(),
    version: String(versionId)
  });
  if (sort && sort !== 'popular') {
    params.set('sort', sort);
  }
  if (testament && testament !== 'all') {
    params.set('testament', testament);
  }
  if (book) {
    params.set('books', book);
  }

  if (page === 1) {
    // Also fetch total count & book matches on page 1 if possible, or direct JSON API
    const apiUrl = `${BIBLE_ORIGIN}/api/search/bible?${params.toString()}&page=1`;
    const response = await fetch(apiUrl, { signal });
    if (!response.ok) {
      throw new Error(`Search failed with HTTP ${response.status}`);
    }
    const json = await response.json();
    return {
      cards: Array.isArray(json.cards) ? json.cards : [],
      nextPage: Boolean(json.nextPage),
      page: 1
    };
  }

  const apiUrl = `${BIBLE_ORIGIN}/api/search/bible?${params.toString()}&page=${page}`;
  const response = await fetch(apiUrl, { signal });
  if (!response.ok) {
    throw new Error(`Search page ${page} failed with HTTP ${response.status}`);
  }
  const json = await response.json();
  return {
    cards: Array.isArray(json.cards) ? json.cards : [],
    nextPage: Boolean(json.nextPage),
    page
  };
}

function hasClassSuffix(el, suffix) {
  for (const cls of el.classList) {
    if (cls === suffix || cls.endsWith(`_${suffix}`)) {
      return true;
    }
  }
  return false;
}

function extractCleanVerseTextFromNode(node) {
  let out = '';
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      out += child.nodeValue;
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      // Skip verse number labels and footnotes/cross-references
      if (hasClassSuffix(child, 'label') || hasClassSuffix(child, 'note')) {
        continue;
      }
      out += extractCleanVerseTextFromNode(child);
    }
  }
  return out;
}

/**
 * Fetches and parses a Bible.com chapter HTML page (e.g. https://www.bible.com/bible/111/JHN.1.NIV)
 * into clean headings, verse objects, and canonical URL.
 */
export async function fetchChapterData({ versionId, chapterUsfm, versionAbbr = '', signal }) {
  const slug = versionAbbr ? `${chapterUsfm}.${versionAbbr}` : chapterUsfm;
  const pageUrl = `${BIBLE_ORIGIN}/bible/${encodeURIComponent(versionId)}/${encodeURIComponent(slug)}`;

  const response = await fetch(pageUrl, { signal });
  if (!response.ok) {
    throw new Error(`Chapter load failed with HTTP ${response.status}`);
  }

  const html = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const chapterEl =
    doc.querySelector(`[data-usfm="${CSS.escape(chapterUsfm)}"]`) ||
    doc.querySelector('[class$="_chapter"]');

  if (!chapterEl) {
    throw new Error(`Could not locate chapter markup for ${chapterUsfm} on Bible.com`);
  }

  const verseMap = new Map();
  const blocks = [];

  for (const block of chapterEl.children) {
    // Skip chapter number big drop-cap label
    if (hasClassSuffix(block, 'label') || hasClassSuffix(block, 'cl')) {
      continue;
    }

    // Section heading (s1, s2, ms, sp, d)
    if (
      hasClassSuffix(block, 's1') ||
      hasClassSuffix(block, 's2') ||
      hasClassSuffix(block, 'ms1') ||
      hasClassSuffix(block, 'd')
    ) {
      const headingText = block.textContent.replace(/\s+/g, ' ').trim();
      if (headingText) {
        blocks.push({
          type: hasClassSuffix(block, 'd') ? 'descriptor' : 'heading',
          text: headingText
        });
      }
      continue;
    }

    const verseSpans = block.querySelectorAll('[data-usfm]');
    if (verseSpans.length === 0) continue;

    const isPoetry =
      hasClassSuffix(block, 'q1') ||
      hasClassSuffix(block, 'q2') ||
      hasClassSuffix(block, 'q3') ||
      hasClassSuffix(block, 'qm1');

    for (const span of verseSpans) {
      const usfm = span.getAttribute('data-usfm');
      if (!usfm || usfm === chapterUsfm) continue;

      const labelEl = Array.from(span.children).find((c) => hasClassSuffix(c, 'label'));
      const verseNumText = labelEl ? labelEl.textContent.trim() : usfm.split('.')[2] || '';
      const rawFragment = extractCleanVerseTextFromNode(span);
      const cleanedFragment = rawFragment.replace(/\s+/g, ' ');

      if (!verseMap.has(usfm)) {
        const entry = {
          usfm,
          number: verseNumText || String(verseMap.size + 1),
          fragments: [],
          headingBefore: null
        };
        // Attach most recent heading if no verse has claimed it yet
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && !lastBlock.claimed) {
          entry.headingBefore = lastBlock;
          lastBlock.claimed = true;
        }
        verseMap.set(usfm, entry);
      }

      if (cleanedFragment.trim()) {
        const entry = verseMap.get(usfm);
        entry.fragments.push({
          text: cleanedFragment,
          isPoetry
        });
      }
    }
  }

  const verses = [];
  for (const entry of verseMap.values()) {
    const joined = entry.fragments
      .map((f) => f.text.trim())
      .filter(Boolean)
      .join(' ')
      .replace(/\s+([,.;:?!’”)])/g, '$1')
      .replace(/([‘“(])\s+/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (joined) {
      verses.push({
        usfm: entry.usfm,
        number: entry.number,
        text: joined,
        headingBefore: entry.headingBefore
          ? { type: entry.headingBefore.type, text: entry.headingBefore.text }
          : null
      });
    }
  }

  const copyrightEl = doc.querySelector('[class$="_version-copyright"]');
  const copyright = copyrightEl
    ? copyrightEl.textContent.replace(/Learn More$/i, '').replace(/\s+/g, ' ').trim()
    : '';

  const pageTitle = (doc.querySelector('title')?.textContent || '').split('|')[0].trim();

  return {
    chapterUsfm,
    versionId,
    versionAbbr,
    pageUrl: response.url || pageUrl,
    title: pageTitle || chapterUsfm,
    verses,
    copyright
  };
}

/**
 * Formats one or more verses into clean clipboard text according to user preferences.
 */
export function formatVersesForCopy({
  bookName,
  chapterNumber,
  versionAbbr,
  pageUrl,
  verses,
  formatStyle = 'reference-after',
  includeVerseNumbers = false,
  includeLink = false
}) {
  if (!verses || verses.length === 0) return '';

  // Compute compact verse range label (e.g. "John 1:1-3, 5 (NIV)")
  const nums = verses.map((v) => Number(v.number)).filter((n) => !Number.isNaN(n));
  let rangeStr = '';
  if (nums.length === verses.length && nums.length > 0) {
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
    rangeStr = ranges.join(', ');
  } else {
    rangeStr = verses.map((v) => v.number).join(', ');
  }

  const refHeader = `${bookName} ${chapterNumber}:${rangeStr}${versionAbbr ? ` (${versionAbbr})` : ''}`;

  const bodyText = verses
    .map((v) => (includeVerseNumbers || verses.length > 1 && includeVerseNumbers ? `[${v.number}] ${v.text}` : v.text))
    .join(' ');

  let formatted = '';
  if (formatStyle === 'reference-before') {
    formatted = `${refHeader}\n${bodyText}`;
  } else if (formatStyle === 'quoted') {
    formatted = `“${bodyText}” — ${refHeader}`;
  } else if (formatStyle === 'text-only') {
    formatted = bodyText;
  } else {
    // default: reference-after
    formatted = `${bodyText}\n— ${refHeader}`;
  }

  if (includeLink && pageUrl) {
    formatted += `\n${pageUrl}`;
  }

  return formatted.trim();
}

/**
 * Fetches discrete verses by USFM list for a translation (used for Parallel Translation Compare & Saved cards).
 */
export async function fetchVersesByUsfm({ versionId, usfms, signal }) {
  const list = Array.isArray(usfms) ? usfms : [usfms];
  const params = new URLSearchParams({
    usfm: list.join(','),
    versionId: String(versionId)
  });
  const res = await fetch(`${BIBLE_ORIGIN}/api/bible/verses?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Verses lookup failed with HTTP ${res.status}`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Fetches chapter audio recordings from Bible.com if available for the translation.
 */
export async function fetchChapterAudio({ versionId, chapterUsfm, signal }) {
  const params = new URLSearchParams({
    usfm: chapterUsfm,
    versionId: String(versionId)
  });
  const res = await fetch(`${BIBLE_ORIGIN}/api/bible/audio?${params.toString()}`, { signal });
  if (!res.ok) return null;
  const data = await res.json();
  const recordings = Array.isArray(data?.recordings) ? data.recordings : [];
  if (recordings.length === 0) return null;
  const chosen = recordings.find((r) => r.isDefault && r.mp3Url) || recordings.find((r) => r.mp3Url);
  if (!chosen) return null;
  return {
    mp3Url: chosen.mp3Url,
    title: chosen.title || `${data.versionAbbreviation || ''} Audio`
  };
}

/**
 * Fetches today's official Bible.com Verse of the Day.
 */
export async function fetchVerseOfTheDay(signal) {
  const res = await fetch(`${BIBLE_ORIGIN}/verse-of-the-day`, { signal });
  if (!res.ok) {
    throw new Error(`Verse of the Day failed with HTTP ${res.status}`);
  }
  const html = await res.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const blockquote = doc.querySelector('blockquote');
  if (!blockquote) return null;
  const text = blockquote.querySelector('p')?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const link = blockquote.querySelector('footer a');
  const reference = link?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const href = link?.getAttribute('href') || '';
  const parsed = href ? parseBibleComUrl(`${BIBLE_ORIGIN}${href}`) : null;
  if (!text || !reference) return null;
  return {
    text,
    reference,
    href: href ? `${BIBLE_ORIGIN}${href}` : `${BIBLE_ORIGIN}/verse-of-the-day`,
    parsed
  };
}

