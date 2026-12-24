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
# Yon zip pase kote yon .exe bloke; -PC se vèsyon lejè a (HTML + .bat, mwens pase 1 Mo)
(cd release && zip -0q "VITALITY-INC-$VERSION-EXE.zip" "VITALITY-INC-$VERSION.exe")
zip -jq "release/VITALITY-INC-$VERSION-PC.zip" dist/VITALITY-INC.html windows/VITALITY-INC.bat windows/LI-SA.txt
# Ti fichye mizajou a: pwopriyetè a louvri l nan Paramèt > Anliy ak mizajou, epi voye l sou lòt aparèy li yo
node make-update.js "${NOTE:-}"
ls -la release
