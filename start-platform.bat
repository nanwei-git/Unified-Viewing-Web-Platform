@echo off
chcp 65001 >nul
setlocal EnableExtensions

set "YAN_ROOT=%~dp0"
set "YAN_BACKEND=%YAN_ROOT%backend"
set "YAN_PORT=8509"
set "YAN_URL=http://localhost:%YAN_PORT%/index.html"

echo ============================================================
echo  Unified View Platform - One-Click Start
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js 18 or newer, then run this file again.
  echo.
  pause
  exit /b 1
)

if not exist "%YAN_BACKEND%\node_modules\express\package.json" (
  echo Dependencies are missing. Installing npm packages...
  pushd "%YAN_BACKEND%"
  call npm install
  popd
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    echo Please run "npm install" inside the backend folder manually.
    echo.
    pause
    exit /b 1
  )
)

if not exist "%YAN_BACKEND%\.env" (
  echo [WARNING] backend\.env is missing.
  echo Copy backend\.env.example to backend\.env and fill in local DB settings.
  echo.
)

netstat -ano | findstr ":%YAN_PORT% " | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo Server is already running on port %YAN_PORT%.
  echo Opening %YAN_URL%
  start "" "%YAN_URL%"
  echo.
  echo You can close this window now.
  exit /b 0
)

echo Starting backend server on port %YAN_PORT% ...
start "Yan Platform Server" /D "%YAN_BACKEND%" cmd /k "chcp 65001 >nul && node server.js"

set /a YAN_TRIES=0
:yan_wait
netstat -ano | findstr ":%YAN_PORT% " | findstr "LISTENING" >nul
if not errorlevel 1 goto :yan_ready
set /a YAN_TRIES+=1
if %YAN_TRIES% GEQ 20 (
  echo [ERROR] Server did not start within 20 seconds.
  echo Check the "Yan Platform Server" window for details.
  echo.
  pause
  exit /b 1
)
ping -n 2 127.0.0.1 >nul
goto :yan_wait

:yan_ready
echo Server is running. Opening %YAN_URL%
start "" "%YAN_URL%"
echo.
echo Done. You can close this window now.
echo Keep the "Yan Platform Server" window open while using the platform.
exit /b 0
