#!/usr/bin/env zsh
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT_DIR="$(pwd)"

if [[ "${1:-}" == "--version" ]]; then
  VER="$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')"
  echo "package-for-friends.sh (Chrome Bible Extension v${VER})"
  exit 0
fi

VER="$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')"
DIST_DIR="${ROOT_DIR}/dist"
STAGE_ROOT="${DIST_DIR}/stage"
PACKAGE_NAME="Chrome-Bible-Extension-v${VER}"
EXT_FOLDER="${STAGE_ROOT}/${PACKAGE_NAME}/Chrome-Bible-Extension"
ZIP_PATH="${DIST_DIR}/${PACKAGE_NAME}.zip"

echo "[Chrome Bible Extension v${VER}] Packaging shareable friend bundle..."

rm -rf "${STAGE_ROOT}" "${ZIP_PATH}"
mkdir -p "${EXT_FOLDER}"

# Copy runtime extension files only (no .git, no scripts, no source PSD/JPG clutter)
cp "${ROOT_DIR}/manifest.json" "${EXT_FOLDER}/"
cp "${ROOT_DIR}/service-worker.js" "${EXT_FOLDER}/"
cp -R "${ROOT_DIR}/icons" "${EXT_FOLDER}/icons"
cp -R "${ROOT_DIR}/sidepanel" "${EXT_FOLDER}/sidepanel"
cp "${ROOT_DIR}/INSTALL-FOR-FRIENDS.md" "${EXT_FOLDER}/HOW-TO-INSTALL.md"

# Also place plain-text + Markdown instructions right at the top of the unzipped folder so friends see it immediately
cp "${ROOT_DIR}/INSTALL-FOR-FRIENDS.md" "${STAGE_ROOT}/${PACKAGE_NAME}/HOW-TO-INSTALL.md"

cat > "${STAGE_ROOT}/${PACKAGE_NAME}/READ-ME-FIRST-HOW-TO-INSTALL.txt" <<EOF
CHROME BIBLE EXTENSION (v${VER}) — QUICK INSTALL GUIDE
======================================================

1. KEEP THIS FOLDER SOMEWHERE PERMANENT
   Move the "Chrome-Bible-Extension" folder inside this download to your
   Documents folder (so it doesn't get deleted from Downloads).

2. LOAD IT IN GOOGLE CHROME (15 SECONDS)
   a) Open Google Chrome, type  chrome://extensions  in the address bar, and press Enter.
   b) Flip ON the "Developer mode" switch in the top-right corner.
   c) Click "Load unpacked" in the top-left corner.
   d) Choose the "Chrome-Bible-Extension" folder inside this package and click Select / Open.

3. PIN & USE
   Click the puzzle-piece icon in Chrome's top-right toolbar, pin "Chrome Bible Extension",
   and click the blue open-Bible icon anytime to search and copy verses from Bible.com!
EOF

# Remove any accidental macOS metadata files
find "${STAGE_ROOT}" -name ".DS_Store" -delete

(
  cd "${STAGE_ROOT}"
  /usr/bin/zip -rq "${ZIP_PATH}" "${PACKAGE_NAME}"
)

rm -rf "${STAGE_ROOT}"

echo "Built friend package:"
echo "  ${ZIP_PATH}"
ls -lh "${ZIP_PATH}"
