#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="$1"
REPO_ROOT="${BR2_EXTERNAL_GENZOS_PATH}"
ELECTRON_VERSION="33.2.1"
ELECTRON_ZIP="/tmp/electron-v${ELECTRON_VERSION}-linux-x64.zip"
ELECTRON_URL="https://github.com/electron/electron/releases/download/v${ELECTRON_VERSION}/electron-v${ELECTRON_VERSION}-linux-x64.zip"

echo "[GenZ OS] Installing Liquid Glass Shell into ${TARGET_DIR}/opt/genz-shell ..."
mkdir -p "${TARGET_DIR}/opt/genz-shell" "${TARGET_DIR}/opt/electron"

# Copy GenZ OS Shell files
cp -r "${REPO_ROOT}/shell/"* "${TARGET_DIR}/opt/genz-shell/"

# Download precompiled Electron x64 binary (avoids 5-hour Chromium build)
if [ ! -f "${ELECTRON_ZIP}" ]; then
  echo "[GenZ OS] Downloading Electron v${ELECTRON_VERSION} (linux-x64)..."
  curl -fsSL -o "${ELECTRON_ZIP}" "${ELECTRON_URL}"
fi

unzip -q -o "${ELECTRON_ZIP}" -d "${TARGET_DIR}/opt/electron"
chmod +x "${TARGET_DIR}/opt/electron/electron"

# Ensure init script and CLI tools are executable
chmod +x "${TARGET_DIR}/etc/init.d/S99genzshell"
chmod +x "${TARGET_DIR}/usr/bin/genzfetch"

echo "[GenZ OS] Post-build completed successfully."
