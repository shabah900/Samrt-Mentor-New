@echo off
echo Starting Smart Mentor Server on http://localhost:8080...
cd /d "%~dp0"
node server\server.js
pause
