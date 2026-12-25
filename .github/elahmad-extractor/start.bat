@echo off
chcp 65001 >nul
title PITA TV - Elahmad Extractor
cd /d "%~dp0\..\.."
echo ============================================================
echo  PITA TV - مستخرج روابط elahmad.ru/tv
echo  ستفتح نافذة Chrome تلقائيا. إن ظهر مربع "التحقق من أنك إنسان"
echo  اضغط عليه مرة واحدة داخل النافذة وانتظر.
echo ============================================================
node .github\elahmad-extractor\extract.js %*
echo.
pause
