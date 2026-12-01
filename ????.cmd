@echo off
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo 首次使用，正在构建...
  call npm run build
)
start "" http://127.0.0.1:5188/
node scripts\serve.mjs
pause
