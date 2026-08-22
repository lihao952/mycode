@echo off
setlocal
REM ============================================================
REM  DeepSeek Harness Desktop Shell (zero-dependency, Edge App mode)
REM  Double-click to open the running Harness GUI in a standalone window.
REM  Override the URL with an environment variable: set DSH_WEB_URL=http://127.0.0.1:3080
REM ============================================================

set "URL=http://127.0.0.1:3080"
if defined DSH_WEB_URL set "URL=%DSH_WEB_URL%"

REM Locate Microsoft Edge (Chromium); fall back to the generic "start" command.
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" goto run

set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" goto run

set "EDGE=%LocalAppData%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" goto run

set "EDGE="

:run
echo Opening %URL% ...
if defined EDGE (
  start "" "%EDGE%" --app=%URL% --window-size=1440,920
) else (
  start "" "%URL%"
)
endlocal
