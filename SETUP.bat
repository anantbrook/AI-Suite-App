@echo off
title AI Suite - Setup
color 0A

echo ==========================================
echo  AI Suite - Auto Setup
echo ==========================================
echo.

:: Create project in a clean location
set PROJECT=C:\AI-Suite-App

echo [1] Creating project folder at %PROJECT%...
mkdir "%PROJECT%" 2>nul
mkdir "%PROJECT%\public" 2>nul
echo     Done.

echo.
echo [2] Creating package.json...
(
echo {
echo   "name": "ai-suite",
echo   "version": "1.0.0",
echo   "main": "server.js",
echo   "scripts": { "start": "node server.js" },
echo   "dependencies": { "express": "^4.18.2", "cors": "^2.8.5" }
echo }
) > "%PROJECT%\package.json"
echo     Done.

echo.
echo [3] Copying files...
copy /Y "%~dp0server.js" "%PROJECT%\server.js" >nul 2>&1
copy /Y "%~dp0index.html" "%PROJECT%\public\index.html" >nul 2>&1
copy /Y "%~dp0public\index.html" "%PROJECT%\public\index.html" >nul 2>&1

echo     Done.

echo.
echo [4] Installing npm packages...
cd /d "%PROJECT%"
call npm install
echo     Done.

echo.
echo [5] Creating launch shortcut...
(
echo @echo off
echo cd /d "%PROJECT%"
echo start http://localhost:8000
echo node server.js
echo pause
) > "%PROJECT%\launch.bat"
echo     Done.

echo.
echo ==========================================
echo  Setup complete!
echo  Project is at: %PROJECT%
echo  
echo  Press any key to LAUNCH the app now...
echo ==========================================
pause

cd /d "%PROJECT%"
start http://localhost:8000
node server.js
pause
