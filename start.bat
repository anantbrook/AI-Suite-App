@echo off
title AI Suite Server
color 0A

echo ==========================================
echo  AI Suite Server
echo ==========================================
echo.

cd /d "%~dp0"
echo Current folder: %CD%
echo.

echo Checking Node.js...
node --version
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Node.js not found!
    echo Please install from https://nodejs.org
    echo.
    pause
    exit /b
)

echo.
echo Checking express...
if not exist "node_modules\express" (
    echo Installing packages...
    call npm install
    echo npm install exit code: %errorlevel%
)

echo.
echo Starting server...
start http://localhost:8000
echo.
node server.js
echo.
echo Server exited with code: %errorlevel%
echo.
pause
