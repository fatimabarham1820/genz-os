#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="$1"
REPO_ROOT="${BR2_EXTERNAL_GENZOS_PATH}"
ELECTRON_VERSION="33.2.1"
ELECTRON_ZIP="/tmp/electron-v${ELECTRON_VERSION}-linux-x64.zip"
ELECTRON_URL="https://github.com/electron/electron/releases/download/v${ELECTRON_VERSION}/electron-v${ELECTRON_VERSION}-linux-x64.zip"

mkdir -p "${TARGET_DIR}/opt/genz-shell/vendor" "${TARGET_DIR}/opt/electron"
cp -r "${REPO_ROOT}/shell/"* "${TARGET_DIR}/opt/genz-shell/"

# 1. Bundle Tailwind & Lucide locally for 100% offline UI
curl -fsSL -o "${TARGET_DIR}/opt/genz-shell/vendor/tailwind.js" "https://cdn.tailwindcss.com/3.4.17"
curl -fsSL -o "${TARGET_DIR}/opt/genz-shell/vendor/lucide.min.js" "https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js"
sed -i 's|https://cdn.tailwindcss.com/3.4.17|vendor/tailwind.js|g' "${TARGET_DIR}/opt/genz-shell/index.html"
sed -i 's|https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js|vendor/lucide.min.js|g' "${TARGET_DIR}/opt/genz-shell/index.html"

# 2. Precompiled Electron x64 runtime
if [ ! -f "${ELECTRON_ZIP}" ]; then
  curl -fsSL -o "${ELECTRON_ZIP}" "${ELECTRON_URL}"
fi
unzip -q -o "${ELECTRON_ZIP}" -d "${TARGET_DIR}/opt/electron"
chmod +x "${TARGET_DIR}/opt/electron/electron"

# 3. On-demand .exe engine installer (keeps ISO fast & lightweight!)
cat << 'WWRAP' > "${TARGET_DIR}/usr/bin/genz-run-exe"
#!/bin/sh
export DISPLAY=:0
export WINEPREFIX=/root/.genz-wine
export WINEDEBUG=-all
if [ ! -x /opt/wine/bin/wine ]; then
  mkdir -p /opt/wine
  curl -fsSL -o /tmp/wine.tar.xz "https://github.com/Kron4ek/Wine-Builds/releases/download/proton-11.0-3/wine-proton-11.0-3-amd64-wow64.tar.xz" && \
  tar -xf /tmp/wine.tar.xz --strip-components=1 -C /opt/wine && \
  rm -f /tmp/wine.tar.xz
fi
exec /opt/wine/bin/wine "$@"
WWRAP
chmod +x "${TARGET_DIR}/usr/bin/genz-run-exe" "${TARGET_DIR}/etc/init.d/S99genzshell" "${TARGET_DIR}/usr/bin/genzfetch"
rm -f "${TARGET_DIR}/etc/init.d/S40xorg"
