@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 知源智学 本地静态服务器...
echo 浏览器访问地址：http://localhost:8080
echo 按 Ctrl+C 可停止服务。
py -m http.server 8080 2>nul || python -m http.server 8080
pause
