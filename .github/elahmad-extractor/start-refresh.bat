@echo off
chcp 65001 >nul
title PITA TV - Elahmad Extractor (Refresh All)
cd /d "%~dp0\..\.."
echo ============================================================
echo  PITA TV - إعادة فحص كل صفحات elahmad.ru/tv
echo  استعمل هذا الملف دوريا لتجديد الروابط المؤقتة (Alkass وغيرها).
echo ============================================================
node .github\elahmad-extractor\extract.js --refresh %*
echo.
pause
