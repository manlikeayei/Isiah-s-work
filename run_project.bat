@echo off
REM Network Intrusion Detection System - Windows Runner Script
REM This script starts both the backend and frontend servers

chcp 65001 >nul
title Network Intrusion Detection System

REM Print banner
echo.
echo ╔══════════════════════════════════════════════════════════╗
echo ║    Network Intrusion Detection System                    ║
echo ║    ML-Powered Cybersecurity Solution                     ║
echo ╚══════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16+
    pause
    exit /b 1
)

REM Check if requirements.txt exists
if not exist "requirements.txt" (
    echo ❌ requirements.txt not found
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found
    pause
    exit /b 1
)

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo 📦 Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Install Python dependencies
echo 📦 Installing Python dependencies...
pip install -q -r requirements.txt

REM Install Node dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo 📦 Installing Node dependencies...
    call npm install
)

REM Create necessary directories
if not exist "models" mkdir models
if not exist "temp_uploads" mkdir temp_uploads
if not exist "logs" mkdir logs

REM Start backend in new window
echo 🚀 Starting Flask Backend Server...
start "Backend Server" cmd /k "python api_server.py & echo Backend PID: %SPID%"

REM Wait for backend to start
echo ⏳ Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

REM Test backend health
:check_backend
for /l %%i in (1,1,10) do (
    curl -s http://localhost:5000/api/health >nul 2>&1
    if errorlevel 1 (
        if %%i lss 10 (
            timeout /t 1 /nobreak >nul
            goto check_backend
        ) else (
            echo ❌ Backend health check failed
            pause
            exit /b 1
        )
    ) else (
        echo ✅ Backend is ready!
        goto backend_ready
    )
)
:backend_ready

REM Start frontend in new window
echo 🚀 Starting React Frontend Server...
start "Frontend Server" cmd /k "npm run dev -- --host 0.0.0.0 & echo Frontend started"

REM Wait for frontend to start
echo ⏳ Waiting for frontend to initialize...
timeout /t 5 /nobreak >nul

REM Print success message
echo.
echo ╔══════════════════════════════════════════════════════════╗
echo ║              ✅ SUCCESSFULLY STARTED                     ║
echo ╚══════════════════════════════════════════════════════════╝
echo.

echo 📍 Access Points:
echo    🌐 Frontend:  http://localhost:5173
echo    🔌 Backend:   http://localhost:5000
echo    🏥 Health:    http://localhost:5000/api/health
echo.
echo 📝 Logs:
echo    Backend:  logs\backend.log
echo    Frontend: logs\frontend.log
echo.
echo 💡 Close the backend and frontend windows to stop servers
echo.
echo Servers are running in separate windows.
echo.
pause
