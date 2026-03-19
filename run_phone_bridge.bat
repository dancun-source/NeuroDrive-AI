@echo off
REM Phone Bridge - Windows Quick Start
REM Usage: run_phone_bridge.bat

echo ========================================
echo   IoT Phone Bridge Setup
echo ========================================

REM Check for Python
python --version >nul 2>&1
if errorlevel 1 (
    echo Python not found!
    echo Please install Python from https://python.org
    pause
    exit /b 1
)

REM Install dependencies
echo Installing Python dependencies...
pip install websockets -q

REM Check for ADB
where adb >nul 2>&1
if errorlevel 1 (
    echo.
    echo ========================================
    echo   WARNING: ADB not found!
    echo ========================================
    echo.
    echo Please install Android SDK Platform Tools:
    echo   1. Download from:
    echo      https://developer.android.com/studio/releases/platform-tools
    echo   2. Add to PATH environment variable
    echo.
    pause
)

REM Check connected devices
echo.
echo Checking connected devices...
adb devices

echo.
echo ========================================
echo   Starting Phone Bridge...
echo ========================================
echo.
echo Make sure:
echo   1. Your phone is connected via USB
echo   2. USB Debugging is enabled
echo   3. You authorized this computer on your phone
echo.

python phone_bridge.py

pause
