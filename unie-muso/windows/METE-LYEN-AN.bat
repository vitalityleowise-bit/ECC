@echo off
chcp 65001 >nul
title UNIE-MUSO - Mete lyen an sou Entènèt
cd /d "%~dp0"
echo.
echo   UNIE-MUSO : mete lyen iPhone la sou Entènèt
echo   ------------------------------------------
echo   1. Pwogram Firebase la ap telechaje (yon sèl fwa).
echo   2. Navigatè a ap louvri: chwazi Gmail trezorye a, epi peze Allow / Autoriser.
echo   3. Tounen sou fenèt sa a epi tann.
echo.
pause
if exist firebase.exe goto login
echo Telechajman an ap fèt, tann...
curl.exe -fL --retry 5 -o firebase.tmp https://github.com/firebase/firebase-tools/releases/latest/download/firebase-tools-win.exe
if errorlevel 1 goto net
ren firebase.tmp firebase.exe
:login
firebase.exe login --no-gemini
if errorlevel 1 firebase.exe login
if errorlevel 1 goto err
firebase.exe deploy --only hosting
if errorlevel 1 goto err
echo.
echo   FINI. Lyen an ekri anwo a, apre « Hosting URL ».
echo   Voye lyen sa a bay manm ki gen iPhone yo.
echo.
pause
exit /b 0
:net
del firebase.tmp 2>nul
echo   Telechajman an pa mache. Tcheke Entènèt la, epi relouvri fichye sa a.
pause
exit /b 1
:err
echo.
echo   Sa pa mache. Pran yon foto fenèt sa a epi voye l bay Claude.
pause
exit /b 1
