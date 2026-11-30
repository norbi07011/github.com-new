@echo off
rem Uruchamia cala aplikacje na tym komputerze: pomocnika AI i wersje przegladarkowa.
cd /d "%~dp0"
start "Pomocnik AI" cmd /k pomocnik\start.bat
if not exist node_modules (call npm.cmd install)
call npx.cmd expo start --web
