# Chrome Web Store Listing — Chrome Bible Extension

> Last Updated: 2026-12-20

## Store Listing

**Extension Name** [REQUIRED]
Chrome Bible Extension

**Short Description** [REQUIRED]
Search Bible.com verses, browse chapters across translations, and copy clean Scripture passages from the Chrome side panel.

**Detailed Description** [REQUIRED]
Search and read Scripture from Bible.com alongside any webpage without switching tabs, and copy clean, formatted verses in one click.

Key Features:
Open a persistent side panel next to your notes, documents, or study pages.
Search Bible.com by keyword, phrase, or Bible reference (such as John 1, Psalm 23:1-4, or 1 Corinthians 13).
Switch seamlessly among popular translations including NIV, ESV, NLT, KJV, NKJV, CSB, NASB, AMP, LSB, BSB, and MSG.
Copy individual verses or select multiple verses at once with clean formatting that omits inline footnote clutter.
Customize how verses copy to your clipboard: reference before or after, quoted inline, optional verse numbers, and optional Bible.com link.
Highlight text on any webpage and right-click to look it up immediately in the side panel, or sync with an open Bible.com tab.

How to Use:
1. Click the extension icon in your Chrome toolbar to open the Bible side panel.
2. Type a keyword or verse reference into the search box, or pick any book and chapter from the dropdown menus.
3. Click Copy next to any verse, or click several verses to copy a combined passage to your clipboard.

Privacy:
Your translation and copy-formatting preferences are stored locally in your browser. No personal data, browsing history, or analytics are collected or transmitted to third parties.

**Category** [REQUIRED]
Search Tools

**Single Purpose** [REQUIRED]
Searches, displays, and copies Bible verses from Bible.com in a Chrome side panel.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Header Brand Logo | 64×64 PNG | ✅ Ready | `sidepanel/assets/logo.png` |
| Screenshot 1 [REQUIRED] | 1280×800 | ⬜ Not created | |
| Screenshot 2 [RECOMMENDED] | 1280×800 | ⬜ Not created | |

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `sidePanel` | permissions | Displays the persistent Bible reader and verse search interface in Chrome's side panel alongside the user's open tabs. |
| `storage` | permissions | Saves the user's selected Bible translation, last-read chapter, copy formatting preferences, and session diagnostics locally. |
| `tabs` | permissions | Allows the user to sync the side panel with an open Bible.com passage tab and open the current verse or search page directly on Bible.com. |
| `contextMenus` | permissions | Adds a right-click menu item on selected webpage text so users can search highlighted words or Bible references directly in the side panel. |
| `https://www.bible.com/*` | host_permissions | Fetches Bible chapters, translation metadata, audio recordings, Verse of the Day, verse search results, and active Bible.com sign-in status on the user's behalf. |
| `https://moments.youversionapi.com/*` | host_permissions | Syncs the signed-in user's Bible.com verse highlight colors and private study notes directly with their YouVersion account. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.3.0 | 2026-12-20 | Added 5-color verse highlighting, inline study notes, two-way Bible.com account sync (with local fallback), Saved & Notes library tab, parallel translation compare, chapter audio, and Verse of the Day. | Draft |
| 0.2.1 | 2026-12-20 | Confirmed live unpacked Chrome operation with custom icon set and refreshed friend distribution bundle. | Verified Local |
| 0.2.0 | 2026-12-20 | Applied custom open-Bible icon set (`16`, `32`, `48`, `128`) and side panel brand mark, plus friend distribution packaging. | Draft |
| 0.1.0 | 2026-12-20 | Initial side panel reader, Bible.com search, reference parser, multi-verse clean copy, tab sync, and diagnostic log. | Draft |
