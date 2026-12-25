@echo off
chcp 65001 >nul
title PITA TV - Renew Expiring Streams
cd /d "%~dp0\..\.."
echo ============================================================
echo  PITA TV - تجديد الروابط المؤقتة فقط (games*.elahmad.store و Alkass ...)
echo  نحو 93 صفحة (~11-13 دقيقة). بعد انتهائه ارفع elahmad-streams.js المحدّث إلى GitHub.
echo ============================================================
node .github\elahmad-extractor\extract.js --expiring %*
echo.
pause
