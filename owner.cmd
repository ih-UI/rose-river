@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
node dev.mjs --owner --open
pause
