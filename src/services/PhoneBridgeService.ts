// Phone Bridge Service for IoT Sensor Integration
// Supports: USB (WebADB), Wireless, Browser APIs

export interface PhoneSensors {
  accelerometer: { x: number; y: number; z: number };
  gyroscope: { alpha: number; beta: number; gamma: number };
  magnetometer: { x: number; y: number; z: number };
}

export interface PhoneInfo {
  batteryLevel: number;
  batteryCharging: boolean;
  connection: 'usb' | 'wifi' | 'browser';
  lastUpdate: number;
}

export interface GPSLocation {
  lat: number;
  lng: number;
  accuracy: number;
  altitude: number;
  speed: number;
  heading: number;
}

class PhoneBridgeService {
  private connected: boolean = false;
  private sensors: PhoneSensors = {
    accelerometer: { x: 0, y: 0, z: 0 },
    gyroscope: { alpha: 0, beta: 0, gamma: 0 },
    magnetometer: { x: 0, y: 0, z: 0 },
  };
  private phoneInfo: PhoneInfo = {
    batteryLevel: 100,
    batteryCharging: false,
    connection: 'browser',
    lastUpdate: Date.now(),
  };
  private gpsLocation: GPSLocation | null = null;
  private listeners: Set<(sensors: PhoneSensors) => void> = new Set();
  private gpsListeners: Set<(location: GPSLocation) => void> = new Set();
  private batteryListeners: Set<(info: PhoneInfo) => void> = new Set();
  private permissionGranted: boolean = false;
  private watchId: number | null = null;

  async requestPermissions(): Promise<boolean> {
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        const response = await (DeviceMotionEvent as any).requestPermission();
        this.permissionGranted = response === 'granted';
      } else {
        this.permissionGranted = true;
      }
      
      if ('geolocation' in navigator) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(() => resolve(), () => resolve());
        });
      }

      return this.permissionGranted;
    } catch (error) {
      console.error('Permission request failed:', error);
      return false;
    }
  }

  async connect(): Promise<boolean> {
    const hasPermissions = await this.requestPermissions();
    if (!hasPermissions) {
      console.warn('Sensor permissions not granted');
    }

    this.startSensorListening();
    this.startBatteryMonitoring();
    this.startGPSTracking();
    
    this.connected = true;
    this.phoneInfo.connection = 'browser';
    this.phoneInfo.lastUpdate = Date.now();
    
    return true;
  }

  disconnect() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.connected = false;
    this.listeners.clear();
    this.gpsListeners.clear();
    this.batteryListeners.clear();
  }

  private startSensorListening() {
    window.addEventListener('devicemotion', (event) => {
      if (event.accelerationIncludingGravity) {
        this.sensors.accelerometer = {
          x: event.accelerationIncludingGravity.x || 0,
          y: event.accelerationIncludingGravity.y || 0,
          z: event.accelerationIncludingGravity.z || 0,
        };
      }
      this.phoneInfo.lastUpdate = Date.now();
      this.notifyListeners();
    });

    window.addEventListener('deviceorientation', (event) => {
      this.sensors.gyroscope = {
        alpha: event.alpha || 0,
        beta: event.beta || 0,
        gamma: event.gamma || 0,
      };
      this.phoneInfo.lastUpdate = Date.now();
      this.notifyListeners();
    });

    window.addEventListener('compassneedscalibration', () => {
      console.warn('Compass needs calibration');
    });
  }

  private async startBatteryMonitoring() {
    try {
      if ('getBattery' in navigator) {
        const battery = await (navigator as any).getBattery();
        
        const updateBattery = () => {
          this.phoneInfo.batteryLevel = Math.round(battery.level * 100);
          this.phoneInfo.batteryCharging = battery.charging;
          this.phoneInfo.lastUpdate = Date.now();
          this.batteryListeners.forEach(cb => cb(this.phoneInfo));
        };
        
        updateBattery();
        battery.addEventListener('levelchange', updateBattery);
        battery.addEventListener('chargingchange', updateBattery);
      }
    } catch (error) {
      console.warn('Battery API not available');
    }
  }

  private startGPSTracking() {
    if (!('geolocation' in navigator)) {
      console.warn('Geolocation not available');
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.gpsLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude || 0,
          speed: position.coords.speed || 0,
          heading: position.coords.heading || 0,
        };
        this.gpsListeners.forEach(cb => cb(this.gpsLocation!));
      },
      (error) => {
        console.warn('GPS Error:', error.message);
      },
      options
    );

    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        this.gpsLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude || 0,
          speed: position.coords.speed || 0,
          heading: position.coords.heading || 0,
        };
        this.gpsListeners.forEach(cb => cb(this.gpsLocation!));
      },
      (error) => {
        console.warn('GPS Watch Error:', error.message);
      },
      options
    );
  }

  private notifyListeners() {
    this.listeners.forEach(cb => cb(this.sensors));
  }

  onSensorsChange(callback: (sensors: PhoneSensors) => void) {
    this.listeners.add(callback);
    if (this.connected) {
      callback(this.sensors);
    }
  }

  offSensorsChange(callback: (sensors: PhoneSensors) => void) {
    this.listeners.delete(callback);
  }

  onGPSChange(callback: (location: GPSLocation) => void) {
    this.gpsListeners.add(callback);
    if (this.gpsLocation) {
      callback(this.gpsLocation);
    }
  }

  offGPSChange(callback: (location: GPSLocation) => void) {
    this.gpsListeners.delete(callback);
  }

  onBatteryChange(callback: (info: PhoneInfo) => void) {
    this.batteryListeners.add(callback);
    callback(this.phoneInfo);
  }

  offBatteryChange(callback: (info: PhoneInfo) => void) {
    this.batteryListeners.delete(callback);
  }

  getSensors(): PhoneSensors {
    return { ...this.sensors };
  }

  getPhoneInfo(): PhoneInfo {
    return { ...this.phoneInfo };
  }

  getGPSLocation(): GPSLocation | null {
    return this.gpsLocation ? { ...this.gpsLocation } : null;
  }

  isConnected(): boolean {
    return this.connected;
  }

  // Calculate steering based on phone tilt
  getSteeringValue(): { steer: number; throttle: number } {
    const tilt = this.sensors.gyroscope.gamma; // Left/right tilt (-90 to 90)
    const pitch = this.sensors.gyroscope.beta; // Forward/back tilt
    
    // Map tilt to steering (-1 to 1)
    const steer = Math.max(-1, Math.min(1, tilt / 30));
    
    // Map pitch to throttle (0 to 1)
    // Tilting forward = accelerate, backward = brake
    const pitchOffset = pitch - 45; // Assume 45° is neutral
    const throttle = Math.max(0, Math.min(1, 0.5 - pitchOffset / 90));
    
    return { steer, throttle };
  }
}

export const phoneBridge = new PhoneBridgeService();
