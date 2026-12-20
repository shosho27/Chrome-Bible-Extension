# Changelog

All notable changes to **Chrome Bible Extension** are recorded here.

## [0.2.1] - 2026-12-20

### Verified
- Confirmed live unpacked Chrome installation, custom toolbar/side-panel icon rendering, and extension operation with Shane; refreshed shareable friend bundle (`dist/Chrome-Bible-Extension-v0.2.1.zip`).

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
