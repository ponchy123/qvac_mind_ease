@echo off
echo MindEase - 本地心理健康助手
echo ===========================
echo.

REM 检查Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到Node.js
    echo 请先安装Node.js: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到npm
    echo 请先安装npm
    pause
    exit /b 1
)

echo 正在安装依赖...
call npm install

if errorlevel 1 (
    echo 依赖安装失败
    pause
    exit /b 1
)

echo.
echo 启动服务器...
echo 应用将运行在: http://localhost:3000
echo 按 Ctrl+C 停止服务器
echo.

call node server.js

pause