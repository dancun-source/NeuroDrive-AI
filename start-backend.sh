#!/bin/bash

echo "================================================"
echo "  AI Vehicle Ecosystem Backend Server"
echo "================================================"
echo ""

cd "$(dirname "$0")"

if [ ! -f "backend/__init__.py" ]; then
    echo "ERROR: Backend files not found!"
    echo "Please ensure you are in the project root directory."
    exit 1
fi

echo "Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python is not installed"
    echo "Please install Python 3.8+ from https://python.org"
    exit 1
fi

echo ""
echo "Installing dependencies..."
pip3 install -r backend/requirements.txt -q

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi

echo ""
echo "================================================"
echo "  Starting Backend Server"
echo "================================================"
echo ""
echo "API Documentation: http://localhost:8000/docs"
echo "WebSocket: ws://localhost:8000/ws/simulation"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
