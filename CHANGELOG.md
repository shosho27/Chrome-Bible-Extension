# Changelog

All notable changes to **Chrome Bible Extension** are recorded here.

## [0.3.0] - 2026-12-20

### Added
- **Bible.com Account Sign-In & Two-Way Sync** (`sidepanel/moments-api.js`): Detects signed-in Bible.com sessions (`/api/authenticate`) and syncs 5-color verse highlights and private study notes directly with YouVersion's Moments API (`https://moments.youversionapi.com/3.1/`), with automatic local Chrome storage fallback when signed out.
- **5-Color Verse Highlighting & Inline Study Notes**: Multi-verse highlight swatch bar (Yellow, Green, Blue, Orange, Pink) and inline note composer/editor rendered directly beneath annotated verses.
- **Saved & Notes Library Tab**: Dedicated third tab to view, filter, jump to, delete, or **Copy All Markdown** across saved notes and highlights.
- **Parallel Translation Compare, Audio Player, VOTD & Recent Chips**: Side-by-side translation comparison (`NIV`, `ESV`, `NLT`, `KJV`), embedded Bible.com chapter audio player (`🔊`), collapsible Verse of the Day card (`VOTD`), and recent lookup history chips.

## [0.2.1] - 2026-12-20

### Verified
- Confirmed live unpacked Chrome installation, custom toolbar/side-panel icon rendering, and extension operation with Shane; refreshed shareable friend bundle.

## [0.2.0] - 2026-12-20

### Added
- Applied user-supplied open-Bible app icon across `icons/icon-16.png`, `icons/icon-32.png`, `icons/icon-48.png`, `icons/icon-128.png`, and `sidepanel/assets/logo.png` via `scripts/generate-icons.swift`.
- Added step-by-step friend installation guide (`INSTALL-FOR-FRIENDS.md`) and shareable packaging script (`scripts/package-for-friends.sh`).

## [0.1.0] - 2026-12-20

### Added
- Manifest V3 Chrome Side Panel architecture (`manifest.json`, `service-worker.js`, `sidepanel/*`).
- Direct integration with `https://www.bible.com` for translation metadata, full-text keyword search, and clean USFM chapter parsing (defaulting to `John 1 NIV`).
- Reference jump parser supporting human references (`John 3:16`, `1 Cor 13:4-7`), USFM codes (`JHN.1.NIV`), and full `bible.com` URLs.
- Single-verse and `Shift+Click` multi-verse range selection with customizable clipboard formatting and footnote stripping.
- Active `bible.com` tab sync and right-click selection context menu search.
- Header version badge and session diagnostics log panel with **Copy log** button.
