@echo off
rem VITALITY INC. : louvri aplikasyon an nan Edge oswa Chrome, san ba adres.
rem Done yo chifre epi yo rete nan %LocalAppData%\VITALITY-INC (apa de navigate a).
setlocal
set "APP=%~dp0VITALITY-INC.html"
set "PROFILE=%LocalAppData%\VITALITY-INC"
set "URL=file:///%APP:\=/%"
if not exist "%APP%" (
  echo Dekonprese zip la anvan: klike dwat sou li, "Extraire tout", epi louvri fichye sa a nan nouvo dosye a.
  pause
  exit /b 1
)
if not exist "%PROFILE%" mkdir "%PROFILE%"

set "BROWSER="
for %%P in (
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
) do if not defined BROWSER if exist %%P set "BROWSER=%%~P"

if not defined BROWSER (
  echo Edge ak Chrome pa la. Ap louvri ak lot navigate a...
  start "" "%APP%"
  exit /b 0
)
start "" "%BROWSER%" --app="%URL%" --user-data-dir="%PROFILE%" --no-first-run --no-default-browser-check --window-size=1320,860
exit /b 0
