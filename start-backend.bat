@echo off
echo ================================================
echo   AI Vehicle Ecosystem Backend Server
echo ================================================
echo.

cd /d "%~dp0"

if not exist "backend\__init__.py" (
    echo ERROR: Backend files not found!
    echo Please ensure you are in the project root directory.
    pause
    exit /b 1
)

echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://python.org
    pause
    exit /b 1
)

echo.
echo Installing dependencies...
pip install -r backend\requirements.txt -q

if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ================================================
echo   Starting Backend Server
echo ================================================
echo.
echo API Documentation: http://localhost:8000/docs
echo WebSocket: ws://localhost:8000/ws/simulation
echo.
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000

pause
