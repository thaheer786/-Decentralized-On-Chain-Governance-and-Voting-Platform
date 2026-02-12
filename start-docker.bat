@echo off
REM Docker startup check script for Windows

echo Checking Docker status...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running. Please:
    echo 1. Open Docker Desktop application
    echo 2. Wait for it to fully start (may take 30-60 seconds^)
    echo 3. Run this script again
    pause
    exit /b 1
)

echo Docker is running.
echo.
echo Starting Docker Compose services...
cd /d "%~dp0"
docker-compose up --build

