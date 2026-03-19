// Real Phone Bridge Service - Connects to Python ADB Bridge
// Reads real sensors from Android phone via USB

export interface RealPhoneData {
  timestamp: string;
  connected: boolean;
  device_id?: string;
  connection_type?: 'usb' | 'wifi' | 'browser';
  battery: {
    level: number;
    charging: boolean;
    temp: number;
  };
  sensors: {
    accelerometer: { x: number; y: number; z: number };
    gyroscope: { alpha: number; beta: number; gamma: number };
    magnetometer: { x: number; y: number; z: number };
  };
  gps: {
    lat: number;
    lng: number;
    altitude: number;
    accuracy: number;
    speed: number;
    heading: number;
  };
  phone?: {
    model: string;
    android_version: string;
    screen_on: boolean;
  };
  steering?: {
    steer: number;
    throttle: number;
    brake: number;
  };
  error?: string;
}

class RealPhoneBridgeService {
  private ws: WebSocket | null = null;
  private connected: boolean = false;
  private data: RealPhoneData | null = null;
  private listeners: Set<(data: RealPhoneData) => void> = new Set();
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 10;
  private reconnectDelay: number = 2000;
  private host: string = 'localhost';
  private port: number = 8765;

  setServer(host: string, port: number) {
    this.host = host;
    this.port = port;
  }

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        console.log(`Connecting to Phone Bridge at ws://${this.host}:${this.port}...`);
        
        this.ws = new WebSocket(`ws://${this.host}:${this.port}`);

        this.ws.onopen = () => {
          console.log('Connected to Phone Bridge!');
          this.connected = true;
          this.reconnectAttempts = 0;
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.data = data;
            this.notifyListeners();
          } catch (e) {
            console.warn('Failed to parse phone data:', e);
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        this.ws.onclose = () => {
          console.log('Disconnected from Phone Bridge');
          this.connected = false;
          this.attemptReconnect();
        };

        // Give it a moment to connect
        setTimeout(() => {
          resolve(this.connected);
        }, 1000);

      } catch (error) {
        console.error('Failed to connect:', error);
        resolve(false);
      }
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.reconnectAttempts = this.maxReconnectAttempts; // Prevent auto-reconnect
  }

  onData(callback: (data: RealPhoneData) => void) {
    this.listeners.add(callback);
    if (this.data) {
      callback(this.data);
    }
  }

  offData(callback: (data: RealPhoneData) => void) {
    this.listeners.delete(callback);
  }

  private notifyListeners() {
    if (this.data) {
      this.listeners.forEach(cb => cb(this.data!));
    }
  }

  getData(): RealPhoneData | null {
    return this.data;
  }

  isConnected(): boolean {
    return this.connected;
  }

  getConnectionType(): string {
    return this.data?.connection_type || 'unknown';
  }

  getSteering(): { steer: number; throttle: number; brake: number } {
    return this.data?.steering || { steer: 0, throttle: 0, brake: 0 };
  }

  getBattery(): { level: number; charging: boolean; temp: number } {
    return this.data?.battery || { level: 0, charging: false, temp: 0 };
  }

  getGPS(): { lat: number; lng: number; accuracy: number } {
    const gps = this.data?.gps;
    return {
      lat: gps?.lat || 0,
      lng: gps?.lng || 0,
      accuracy: gps?.accuracy || 0
    };
  }

  getSensors() {
    return this.data?.sensors || {
      accelerometer: { x: 0, y: 0, z: 0 },
      gyroscope: { alpha: 0, beta: 0, gamma: 0 },
      magnetometer: { x: 0, y: 0, z: 0 }
    };
  }
}

export const realPhoneBridge = new RealPhoneBridgeService();
