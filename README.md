# Chrome Bible Extension

**Current Version:** `v0.1.0` (Initial Side Panel Build — Pending Visual Confirmation & Custom Assets)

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
- **Built-in Version & Session Diagnostics**: Displays the running version (`v0.1.0`) in the header and includes a live session status/log footer with a **Copy log** button.

## Loading Unpacked in Chrome

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select `/Users/shaneshornock/Github/Chrome Bible Extension`.
4. Click the **Chrome Bible Extension** action button in the toolbar (pin it if desired) to open the Side Panel.

## Applying Your Supplied Logo & App Icon

Per project setup, generated placeholder icons are omitted so Chrome uses its clean default badge until your custom assets are supplied:

- **Brand Logo (Header UI)**: Place your logo at `sidepanel/assets/logo.svg` or `sidepanel/assets/logo.png` (or provide the path and we will wire it in). The side panel automatically detects and displays it in the top-left brand header.
- **App / Toolbar Icon**: Supply your icon source (PNG/SVG) and we will slice exact `16×16`, `32×32`, `48×48`, and `128×128` PNGs into `icons/` and wire `"icons"` and `"action.default_icon"` in `manifest.json`.
