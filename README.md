# Chrome Bible Extension

**Current Version:** `v0.2.1` (Verified Live in Chrome + Friend Shareable Package Ready)

A Manifest V3 Chrome Side Panel extension that connects directly to [Bible.com](https://www.bible.com/bible/111/JHN.1.NIV) (YouVersion) so you can search keywords, jump to passages, browse chapters across major English translations, and copy clean, footnote-free verses in one click alongside any webpage.

## Features

- **Persistent Chrome Side Panel**: Stays open next to Google Docs, sermon notes, email, or study pages without closing when you click away.
- **Keyword & Phrase Search**: Searches Bible.com (`Relevance` or `Book Order`, filterable by Old or New Testament) with infinite `Load More Verses` pagination.
- **Direct Reference & URL Jump**: Enter `John 1`, `John 3:16`, `1 Cor 13:4-7`, `PSA.23`, or paste a full `https://www.bible.com/bible/111/JHN.1.NIV` URL to jump straight to that chapter and highlight/pre-select the target verses.
- **Full Chapter Reader**: Browse all 66 books and chapters with `◀` / `▶` chapter navigation and quick translation switching (`NIV`, `ESV`, `NLT`, `KJV`, `NKJV`, `CSB`, `NASB 2020`, `NASB 1995`, `AMP`, `LSB`, `BSB`, `MSG`, `NABRE`, `HCSB`).
- **Clean Single & Multi-Verse Copy**:
  - Strips footnote markers (`#`) and inline study notes automatically so copied verses paste cleanly.
  - Click one verse's **Copy** button, or click multiple verses (`Shift+Click` for a range) and click **Copy Selected** to copy a combined reference like `John 1:1-5 (NIV)`.
  - Configurable **Copy Format Options**: verse-then-reference, reference-then-verse, quoted inline, or text-only, plus optional `[1]` verse numbers and Bible.com URL.
- **Active Tab Sync & Right-Click Search**:
  - **Sync Tab** button (and automatic sync on open if your active tab is on Bible.com) mirrors the chapter or search currently open on `bible.com`.
  - Select any text or verse reference on any webpage, right-click, and choose **Search "..." in Chrome Bible Extension**.
- **Built-in Version & Session Diagnostics**: Displays the running version (`v0.2.1`) in the header and includes a live session status/log footer with a **Copy log** button.

## Verification Status

- **Confirmed by Shane (`2026-12-20`)**: Unpacked installation, custom icon rendering, and live extension operation in Google Chrome.
- **Untested**: Chrome Web Store review submission and unpacked loading on Windows Edge/Brave.

## Loading Unpacked in Your Chrome

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select `/Users/shaneshornock/Github/Chrome Bible Extension`.
4. Click the **Chrome Bible Extension** icon in the toolbar (pin it via the puzzle-piece menu) to open the Side Panel.

## Sending to Friends

A ready-to-share bundle with step-by-step plain-English install instructions is built at:

- **ZIP to send friends:** `dist/Chrome-Bible-Extension-v0.2.1.zip`
- **Instructions included inside the ZIP:** [INSTALL-FOR-FRIENDS.md](INSTALL-FOR-FRIENDS.md) + `READ-ME-FIRST-HOW-TO-INSTALL.txt`

To rebuild the shareable ZIP or regenerate icons after any future edits:

```sh
swift scripts/generate-icons.swift
./scripts/package-for-friends.sh
```
