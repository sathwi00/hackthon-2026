@echo off
title Digital Notice Board - Backend Server
color 0A

echo.
echo  ============================================
echo    Digital Notice Board - Backend Launcher
echo  ============================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
  echo  [ERROR] Node.js is NOT installed!
  echo.
  echo  Please download and install Node.js from:
  echo  https://nodejs.org
  echo.
  echo  Then run this file again.
  pause
  exit /b
)

echo  [OK] Node.js found!

:: Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
  echo.
  echo  Installing dependencies (first time only)...
  npm install
  echo.
)

echo.
echo  Starting backend server...
echo  Open your browser at: http://localhost:3001
echo.
echo  Press Ctrl+C to stop the server.
echo.

node server.js

pause
