#!/bin/bash
# Phone Bridge - Quick Start Script
# Usage: ./run_phone_bridge.sh

echo "==================================="
echo "  IoT Phone Bridge Setup"
echo "==================================="

# Check for Python
if ! command -v python3 &> /dev/null; then
    echo "Python3 not found. Installing..."
    # Install based on OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install python3
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt-get install python3
    fi
fi

# Check for pip
if ! command -v pip3 &> /dev/null; then
    echo "Installing pip..."
    python3 -m ensurepip --default-pip
fi

# Install dependencies
echo "Installing Python dependencies..."
pip3 install websockets asyncio -q 2>/dev/null

# Check for ADB
if ! command -v adb &> /dev/null; then
    echo ""
    echo "==================================="
    echo "  WARNING: ADB not found!"
    echo "==================================="
    echo ""
    echo "Please install Android SDK Platform Tools:"
    echo "  macOS: brew install --cask android-platform-tools"
    echo "  Ubuntu: sudo apt install adb"
    echo "  Windows: Download from https://developer.android.com/studio/releases/platform-tools"
    echo ""
fi

# Check connected devices
echo "Checking connected devices..."
adb devices 2>/dev/null || echo "ADB not available"

echo ""
echo "==================================="
echo "  Starting Phone Bridge..."
echo "==================================="
echo ""
echo "Make sure:"
echo "  1. Your phone is connected via USB"
echo "  2. USB Debugging is enabled"
echo "  3. You authorized this computer on your phone"
echo ""
echo "Starting in 3 seconds..."
sleep 3

python3 phone_bridge.py
