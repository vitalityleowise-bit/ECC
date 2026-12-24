#!/usr/bin/env bash
# Bati HTML, APK ak Windows nan release/. Li pa efase anyen: si vèsyon an deja la, li kanpe.
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$(node -p "require('./electron/package.json').version")
APK="release/VITALITY-INC-$VERSION.apk"
ZIP="release/VITALITY-INC-$VERSION-Windows.zip"
if [ -e "$ZIP" ]; then echo "$ZIP deja la. Deplase l oswa chanje vèsyon an."; exit 1; fi

node build.js
mkdir -p release android/app/src/main/assets electron/app
cp dist/VITALITY-INC.html android/app/src/main/assets/
cp dist/VITALITY-INC.html electron/app/

export VITALITY_KEYSTORE="$PWD/private/vitality.keystore"
VITALITY_KEYSTORE_PASS="$(cat private/keystore-pass.txt)"
export VITALITY_KEYSTORE_PASS
(cd android && "${GRADLE:-gradle}" --no-daemon -q assembleRelease)
cp android/app/build/outputs/apk/release/app-release.apk "$APK"

(cd electron && npx electron-builder --win dir --x64 && node set-icon.js)
ln -sfn ../electron/release/win-unpacked "release/VITALITY-INC-Windows"
(cd release && zip -qr "../$ZIP" VITALITY-INC-Windows)
ls -la release
