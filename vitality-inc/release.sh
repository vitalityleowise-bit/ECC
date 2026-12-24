#!/usr/bin/env bash
# Bati HTML, APK ak Windows nan release/. Li pa efase anyen: si vèsyon an deja la, li kanpe.
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$(node -p "require('./electron/package.json').version")
APK="release/VITALITY-INC-$VERSION.apk"
EXE="release/VITALITY-INC-$VERSION.exe"
if [ -e "$EXE" ]; then echo "$EXE deja la. Deplase l oswa chanje vèsyon an."; exit 1; fi

node build.js
mkdir -p release android/app/src/main/assets electron/app
cp dist/VITALITY-INC.html android/app/src/main/assets/
cp dist/VITALITY-INC.html electron/app/

export VITALITY_KEYSTORE="$PWD/private/vitality.keystore"
VITALITY_KEYSTORE_PASS="$(cat private/keystore-pass.txt)"
export VITALITY_KEYSTORE_PASS
(cd android && "${GRADLE:-gradle}" --no-daemon -q assembleRelease)
cp android/app/build/outputs/apk/release/app-release.apk "$APK"

(cd electron && npx electron-builder --win portable --x64)
cp "electron/release/VITALITY-INC-$VERSION.exe" "$EXE"
ls -la release
