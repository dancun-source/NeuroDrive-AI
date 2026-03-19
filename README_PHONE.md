# 🚗 AI Vehicle Ecosystem - Real IoT Phone Bridge

## Overview

This system connects your **Android phone** to the AI Vehicle Ecosystem via **USB ADB** for real-time sensor data.

## What You Need

### Hardware
- Android phone with USB debugging enabled
- USB cable to connect phone to computer
- Computer (Windows/Mac/Linux)

### Software
- Python 3.7+
- Android SDK Platform Tools (ADB)
- Node.js (for the web app)

---

## Quick Start

### Step 1: Set Up Your Android Phone

1. **Enable Developer Options**
   - Go to Settings → About Phone
   - Tap "Build Number" 7 times
   - You'll see "Developer mode enabled"

2. **Enable USB Debugging**
   - Go to Settings → Developer Options
   - Turn ON "USB Debugging"
   - (Optional) Turn ON "Wireless Debugging" for WiFi connection

3. **Connect via USB**
   - Connect your phone to computer via USB cable
   - On your phone, tap "Allow USB debugging" when prompted
   - Check "Always allow from this computer"

### Step 2: Install ADB (If Not Already Installed)

**Windows:**
1. Download Android SDK Platform Tools from:
   https://developer.android.com/studio/releases/platform-tools
2. Extract to a folder (e.g., `C:\adb`)
3. Add to PATH: `set PATH=%PATH%;C:\adb`
4. Or run from that folder

**Mac:**
```bash
brew install --cask android-platform-tools
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install adb
```

### Step 3: Verify Connection

Open a terminal/command prompt and run:
```bash
adb devices
```

You should see something like:
```
List of devices attached
XXXXXXXX    device
```

If you see `unauthorized`, unlock your phone and allow the connection.

### Step 4: Start the Phone Bridge Server

**Windows:**
```bash
run_phone_bridge.bat
```

**Mac/Linux:**
```bash
chmod +x run_phone_bridge.sh
./run_phone_bridge.sh
```

**Or manually:**
```bash
pip3 install websockets
python3 phone_bridge.py
```

### Step 5: Start the Web App

```bash
cd "E:\ai-vehicle-ecosystem-demo (1) (2)"
npm run dev
```

Open `http://localhost:5173` in your browser.

### Step 6: Connect Phone

1. Click the **Smartphone icon** (orange) in the top bar
2. The app will connect to the Python bridge
3. You'll see real data from your phone:
   - Battery level & charging status
   - GPS coordinates (if location enabled)
   - Phone model & Android version
   - Sensor data

---

## How It Works

```
┌─────────────┐     USB/ADB      ┌──────────────┐    WebSocket    ┌─────────────┐
│   Android   │ ─────────────── │  Python App   │ ─────────────── │  Web App    │
│    Phone    │                 │ phone_bridge  │                 │  Browser    │
└─────────────┘                 └──────────────┘                 └─────────────┘
      │                              │                              │
      │  Sensor Data                │  JSON Data                   │
      │  - Battery                  │  - Real GPS coords           │
      │  - GPS Location             │  - Battery status           │
      │  - Accelerometer           │  - Real sensor values       │
      │  - Gyroscope               │  - Phone info               │
      │                             │                              │
      │                             │                              ▼
      │                             │                    ┌─────────────────┐
      │                             │                    │ Simulation uses  │
      │                             │                    │ real data!      │
      │                             │                    └─────────────────┘
```

---

## Real Data You Get

| Data | Source | Description |
|------|--------|-------------|
| **Battery Level** | `dumpsys battery` | Real battery percentage |
| **Battery Temp** | `dumpsys battery` | Battery temperature in °C |
| **Charging State** | `dumpsys battery` | Is phone charging? |
| **GPS Location** | `dumpsys location` | Real latitude/longitude |
| **GPS Accuracy** | `dumpsys location` | Accuracy in meters |
| **Phone Model** | `getprop` | Device model name |
| **Android Version** | `getprop` | Android version |
| **Screen State** | `dumpsys power` | Is screen on? |

---

## Troubleshooting

### "ADB not found"
- Install Android SDK Platform Tools
- Add to PATH environment variable

### "Device not found"
- Connect phone via USB
- Enable USB Debugging
- Allow USB debugging on phone

### "Device unauthorized"
- Unlock your phone
- Accept the USB debugging prompt
- Check "Always allow"

### "Connection refused"
- Make sure `phone_bridge.py` is running
- Check the port (default: 8765)
- Try `adb forward tcp:8765 tcp:8765`

### "WebSocket error"
- Check if Windows Firewall is blocking Python
- Try disabling antivirus temporarily

---

## Customization

### Change WebSocket Port

In `phone_bridge.py`:
```python
WEBSOCKET_PORT = 8765  # Change this
```

In web app, update the PhoneBridge component:
```typescript
realPhoneBridge.setServer('localhost', 8765);
```

### Add More Sensors

In `phone_bridge.py`, add new sensor readings in `get_sensor_data()`:
```python
def get_sensor_data(self):
    # Add your sensor reading here
    return {
        "light": self.get_light_sensor(),
        "proximity": self.get_proximity_sensor(),
        # etc.
    }
```

---

## WiFi Connection (Optional)

If you want to connect without USB:

1. Enable **Wireless Debugging** on your phone
2. Note the IP address and port (e.g., `192.168.1.100:5555`)
3. On computer:
```bash
adb connect 192.168.1.100:5555
adb forward tcp:8765 tcp:8765
```

---

## Project Structure

```
E:\ai-vehicle-ecosystem-demo (1) (2)\
├── phone_bridge.py          # Python ADB bridge
├── run_phone_bridge.bat     # Windows launcher
├── run_phone_bridge.sh      # Mac/Linux launcher
├── README_PHONE.md          # This file
└── src/
    ├── services/
    │   ├── MQTTService.ts         # IoT MQTT (existing)
    │   ├── PhoneBridgeService.ts  # Browser sensors (existing)
    │   └── RealPhoneBridgeService.ts  # NEW: Real ADB connection
    └── components/
        ├── PhoneBridge.tsx        # Updated UI
        └── GPSOverlay.tsx        # Shows real GPS
```

---

## Demo Mode vs Real Mode

| Mode | Data Source | Connection |
|------|-------------|------------|
| **Browser** | Browser APIs | None (works offline) |
| **IoT** | Simulated MQTT | WebSocket to Python |
| **Real USB** | Your Phone! | ADB + WebSocket |

The system automatically detects what's connected and uses the best available data source.

---

## For Hackathon Judges

This demonstrates:
- ✅ Real hardware integration (USB ADB)
- ✅ IoT sensor data collection
- ✅ WebSocket real-time streaming
- ✅ Multi-device coordination
- ✅ Production-ready architecture

**Wow factor:** "This app reads real sensors from my phone via USB and uses them in the simulation!"

---

## Support

For issues, check:
1. `adb devices` - Is phone connected?
2. `phone_bridge.py` - Is server running?
3. Browser console - Any errors?
4. Phone screen - Did you allow debugging?

---

**Enjoy your Real IoT Vehicle Ecosystem! 🚗📱**
