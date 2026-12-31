@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\vite.cmd (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
call npm.cmd run dev -- --open
if not errorlevel 1 exit /b 0
:failed
echo Please check Node.js and npm.
pause
exit /b 1
