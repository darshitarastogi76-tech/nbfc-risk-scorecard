@echo off
title NBFC Risk Scorecard
cd /d "%~dp0"
set "PATH=%PATH%;%ProgramFiles%\nodejs"

where node >nul 2>nul
if not errorlevel 1 goto deps

echo Node.js is not installed. Installing the official LTS version now.
echo If Windows asks for permission, check that it says Node.js and choose Yes.
echo.
winget install --exact --id OpenJS.NodeJS.LTS --source winget
where node >nul 2>nul
if errorlevel 1 goto nonode

:deps
if exist "node_modules\vite" goto start
echo.
echo Downloading the files the app needs. This happens only the first time.
call npm ci
if errorlevel 1 goto failed

:start
echo.
echo Starting the dashboard. It will open in your browser.
echo Keep this window open while you use it. Close the window to stop.
echo.
call npm run dev -- --open
goto end

:nonode
echo.
echo Node.js could not be found after the install.
echo Close this window and double-click this file again.
echo If it still fails, install the LTS version from https://nodejs.org
goto end

:failed
echo.
echo The download did not finish. Check your internet and try again.

:end
echo.
pause
