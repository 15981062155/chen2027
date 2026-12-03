@echo off
chcp 65001 >nul
title 陈曦的课程项目 - 启动脚本

echo ========================================
echo   陈曦的课程项目 - 启动中...
echo   学号：24001010121
echo ========================================
echo.

cd /d "%~dp0backend"

echo [1/2] 启动 Node.js 后端（端口 9121）...
start "chenxi-backend" cmd /k "node server.js"

echo [2/2] 等待后端就绪并打开浏览器...
timeout /t 3 /nobreak >nul

start http://localhost:9121/

echo.
echo ========================================
echo   前端首页已在浏览器中打开
echo   后端健康检查：http://localhost:9121/api/ping
echo   关闭本窗口不会停止后端
echo   如需停止，请关闭 "chenxi-backend" 窗口
echo ========================================
pause
