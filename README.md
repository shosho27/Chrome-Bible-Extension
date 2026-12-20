# Chrome Bible Extension

**Current Version:** `v0.3.0` (Highlights, Study Notes, Bible.com Account Sync, Audio, Compare & Saved Library — Pending Visual Confirmation of `v0.3.0` Study Features)

A Manifest V3 Chrome Side Panel extension that connects directly to [Bible.com](https://www.bible.com/bible/111/JHN.1.NIV) (YouVersion) so you can search keywords, browse chapters across major translations, highlight verses in 5 colors, write and sync private study notes with your Bible.com account, listen to chapter audio, compare translations side-by-side, and copy clean verses alongside any webpage.

Repository: [https://github.com/shosho27/Chrome-Bible-Extension](https://github.com/shosho27/Chrome-Bible-Extension)

## Features

- **Persistent Chrome Side Panel**: Stays open next to Google Docs, sermon notes, email, or study pages without closing when you click away.
- **Bible.com Account Sign-In & Two-Way Sync (with Local Fallback)**:
  - Click **Sign in** in the header to log into your official Bible.com / YouVersion account — your **5-color verse highlights** and **private study notes** automatically sync two-way with Bible.com and the YouVersion mobile app.
  - Works out of the box even **without signing in**: highlights and notes save locally inside Chrome (`chrome.storage.local`) so anyone can start studying right away.
- **Color Highlighting & Inline Study Notes**:
  - Select one or multiple verses (`Shift+Click` for a range) and click any of the **5 YouVersion highlight color swatches** (Yellow, Green, Blue, Orange, Pink) or click **+ Note** to attach a study note right below the verse.
- **Saved & Notes Library Tab**:
  - Browse, search, filter (`All`, `Notes Only`, `Highlights Only`), jump back to chapters, or click **Copy All Markdown** to export all your highlights and notes cleanly into sermon/study documents.
- **Parallel Translation Compare, Audio Chapters & Verse of the Day**:
  - Select any verse(s) and click **Compare** to view and copy `NIV`, `ESV`, `NLT`, and `KJV` side-by-side.
  - Click **🔊** in the chapter bar to listen to official Bible.com chapter audio.
  - Click **VOTD** in the translation bar to read and copy today's official Bible.com Verse of the Day, plus one-click **Recent Lookup** chips.
- **Clean Single & Multi-Verse Copy**:
  - Strips footnote markers (`#`) and inline study notes automatically so copied verses paste cleanly.
  - Configurable **Copy Format Options**: verse-then-reference, reference-then-verse, quoted inline, or text-only, plus optional `[1]` verse numbers and Bible.com URL.
- **Active Tab Sync & Right-Click Search**:
  - **Sync** button mirrors the chapter or search currently open on `bible.com` and refreshes your signed-in session.
  - Highlight any text or verse reference on any webpage, right-click, and choose **Search "..." in Chrome Bible Extension**.
- **Built-in Version & Session Diagnostics**: Displays the running version (`v0.3.0`) in the header and includes a live session status/log footer with a **Copy log** button.

## Verification Status

- **Confirmed by Shane (`v0.2.1`, `2026-12-20`)**: Unpacked installation, custom icon rendering, and live side panel operation in Google Chrome.
- **Pending Live Confirmation (`v0.3.0`)**: Two-way Bible.com account highlight/note sync, Saved & Notes library export, Compare drawer, and Chapter Audio player.

## Installing in Google Chrome (For Friends & New Users)

You can download the code directly from [https://github.com/shosho27/Chrome-Bible-Extension](https://github.com/shosho27/Chrome-Bible-Extension) (**Code → Download ZIP**) or use the packaged `Chrome-Bible-Extension-v0.3.0.zip`:

1. Unzip the download and move the folder to a permanent location (such as your **Documents** folder).
2. Open `chrome://extensions` in Google Chrome.
3. Turn ON **Developer mode** in the top-right corner.
4. Click **Load unpacked** (top-left) and select the **`Chrome-Bible-Extension`** folder (the folder containing `manifest.json`).
5. Click the puzzle-piece icon in Chrome's toolbar, pin **Chrome Bible Extension**, and click the blue open-Bible icon anytime!

Full friend instructions: [INSTALL-FOR-FRIENDS.md](INSTALL-FOR-FRIENDS.md)

## Building the Friend Package

```sh
swift scripts/generate-icons.swift
./scripts/package-for-friends.sh
```
