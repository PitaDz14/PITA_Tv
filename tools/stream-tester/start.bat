@echo off
chcp 65001 >nul
title PITA Stream Tester
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Download Node.js LTS from https://nodejs.org/ then run this file again.
  echo.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo   PITA Stream Tester - Local Stream Probe ^& MPD Generator
echo   Browser opens automatically at http://127.0.0.1:8799/
echo   Press Ctrl+C or close this window to stop.
echo ============================================================
echo.

node server.js %*
pause
