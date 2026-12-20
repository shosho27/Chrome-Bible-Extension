# Changelog

All notable changes to **Chrome Bible Extension** are recorded here.

## [0.1.0] - 2026-12-20

### Added
- Manifest V3 Chrome Side Panel architecture (`manifest.json`, `service-worker.js`, `sidepanel/*`).
- Direct integration with `https://www.bible.com` for translation metadata, full-text keyword search, and clean USFM chapter parsing (defaulting to `John 1 NIV`).
- Reference jump parser supporting human references (`John 3:16`, `1 Cor 13:4-7`), USFM codes (`JHN.1.NIV`), and full `bible.com` URLs.
- Single-verse and `Shift+Click` multi-verse range selection with customizable clipboard formatting and footnote stripping.
- Active `bible.com` tab sync and right-click selection context menu search.
- Header version badge (`v0.1.0`) and session diagnostics log panel with **Copy log** button.
