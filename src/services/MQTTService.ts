// Simulated MQTT Service for IoT Communication
// In production, connect to: test.mosquitto.org:1883 or AWS IoT Core

export interface TelemetryData {
  vehicleId: string;
  timestamp: number;
  gps: {
    lat: number;
    lng: number;
    altitude: number;
    speed: number;
    heading: number;
  };
  engine: {
    rpm: number;
    temperature: number;
    oilPressure: number;
    fuelLevel: number;
  };
  sensors: {
    tirePressureFL: number;
    tirePressureFR: number;
    tirePressureRL: number;
    tirePressureRR: number;
    batteryVoltage: number;
    odometer: number;
  };
  status: 'online' | 'offline' | 'warning' | 'critical';
}

export interface AlertRule {
  id: string;
  name: string;
  condition: 'fuel_low' | 'speed_high' | 'temp_high' | 'tire_low' | 'battery_low' | 'custom';
  threshold: number;
  enabled: boolean;
  notify: boolean;
  severity: 'info' | 'warning' | 'critical';
}

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'vehicle' | 'sensor' | 'gateway';
  lastSeen: number;
  status: 'online' | 'offline';
  firmware: string;
  ipAddress: string;
}

class MQTTService {
  private connected: boolean = false;
  private subscribers: Map<string, Set<(data: TelemetryData) => void>> = new Map();
  private devices: Map<string, DeviceInfo> = new Map();
  private telemetryHistory: TelemetryData[] = [];
  private alertRules: AlertRule[] = [];
  private alerts: { id: string; vehicleId: string; message: string; severity: string; timestamp: number; acknowledged: boolean }[] = [];
  private intervalIds: number[] = [];

  constructor() {
    this.initializeDevices();
    this.initializeAlertRules();
  }

  private initializeDevices() {
    const vehicleIds = [
      'EV-001', 'TRK-001', 'AMB-911', 'BUS-42', 'DEL-001', 'EV-002',
      'SUV-001', 'TAX-001', 'SPR-001', 'SUV-002', 'TRK-002', 'LUX-001',
      'EV-003', 'POL-101', 'DEL-002', 'LUX-002', 'SUV-003', 'BUS-15',
      'EV-004', 'TRK-003', 'VAN-001', 'SUV-004', 'EV-005', 'DEL-003',
      'LUX-003', 'SUV-005', 'TRK-004', 'EV-006', 'VAN-002', 'SUV-006'
    ];

    vehicleIds.forEach((id, idx) => {
      this.devices.set(id, {
        id,
        name: this.getVehicleName(id),
        type: 'vehicle',
        lastSeen: Date.now(),
        status: Math.random() > 0.1 ? 'online' : 'offline',
        firmware: `v2.${idx % 3}.${idx % 10}`,
        ipAddress: `192.168.1.${100 + idx}`,
      });
    });
  }

  private initializeAlertRules() {
    this.alertRules = [
      { id: 'rule-1', name: 'Low Fuel Warning', condition: 'fuel_low', threshold: 15, enabled: true, notify: true, severity: 'warning' },
      { id: 'rule-2', name: 'Critical Fuel', condition: 'fuel_low', threshold: 5, enabled: true, notify: true, severity: 'critical' },
      { id: 'rule-3', name: 'Speed Limit', condition: 'speed_high', threshold: 120, enabled: true, notify: true, severity: 'warning' },
      { id: 'rule-4', name: 'Engine Overheat', condition: 'temp_high', threshold: 95, enabled: true, notify: true, severity: 'critical' },
      { id: 'rule-5', name: 'Low Tire Pressure', condition: 'tire_low', threshold: 28, enabled: true, notify: true, severity: 'warning' },
      { id: 'rule-6', name: 'Low Battery', condition: 'battery_low', threshold: 11.5, enabled: true, notify: true, severity: 'warning' },
    ];
  }

  private getVehicleName(id: string): string {
    const names: Record<string, string> = {
      'EV-001': 'Tesla Model 3',
      'TRK-001': 'Ford F-150 Lightning',
      'AMB-911': 'Ford Ambulance',
      'BUS-42': 'Thomas School Bus',
      'DEL-001': 'Amazon Sprinter',
      'EV-002': 'Hyundai Ioniq 6',
      'SUV-001': 'BMW X5 xDrive',
      'TAX-001': 'Toyota Camry',
      'SPR-001': 'Mercedes C63 AMG',
      'SUV-002': 'Jeep Wrangler',
      'TRK-002': 'Toyota Hilux',
      'LUX-001': 'Hummer H2',
    };
    return names[id] || `${id} Vehicle`;
  }

  connect(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connected = true;
        this.startTelemetrySimulation();
        resolve(true);
      }, 500);
    });
  }

  disconnect() {
    this.connected = false;
    this.intervalIds.forEach(id => clearInterval(id));
    this.intervalIds = [];
  }

  private startTelemetrySimulation() {
    const intervalId = window.setInterval(() => {
      this.devices.forEach((device, id) => {
        if (device.status === 'online') {
          const telemetry = this.generateTelemetry(id);
          this.publishTelemetry(telemetry);
          this.checkAlertRules(telemetry);
        }
      });
    }, 1000);
    this.intervalIds.push(intervalId);
  }

  private generateTelemetry(vehicleId: string): TelemetryData {
    const baseData = this.getBaseTelemetry(vehicleId);
    return {
      vehicleId,
      timestamp: Date.now(),
      ...baseData,
    };
  }

  private getBaseTelemetry(vehicleId: string): Omit<TelemetryData, 'vehicleId' | 'timestamp'> {
    const hash = vehicleId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    const rand = (offset: number) => Math.abs(Math.sin(Date.now() / 1000 + hash + offset));

    return {
      gps: {
        lat: 37.7749 + (rand(1) - 0.5) * 0.01,
        lng: -122.4194 + (rand(2) - 0.5) * 0.01,
        altitude: 50 + rand(3) * 20,
        speed: 30 + rand(4) * 60,
        heading: rand(5) * 360,
      },
      engine: {
        rpm: 1500 + rand(6) * 3000,
        temperature: 85 + rand(7) * 20,
        oilPressure: 25 + rand(8) * 15,
        fuelLevel: 20 + rand(9) * 80,
      },
      sensors: {
        tirePressureFL: 32 + rand(10) * 4,
        tirePressureFR: 32 + rand(11) * 4,
        tirePressureRL: 32 + rand(12) * 4,
        tirePressureRR: 32 + rand(13) * 4,
        batteryVoltage: 12 + rand(14) * 1.5,
        odometer: 50000 + rand(15) * 100000,
      },
      status: 'online',
    };
  }

  private publishTelemetry(telemetry: TelemetryData) {
    const topic = `vehicles/${telemetry.vehicleId}/telemetry`;
    const subscribers = this.subscribers.get(topic);
    if (subscribers) {
      subscribers.forEach(callback => callback(telemetry));
    }
    this.subscribers.get('all')?.forEach(callback => callback(telemetry));

    this.telemetryHistory.push(telemetry);
    if (this.telemetryHistory.length > 1000) {
      this.telemetryHistory = this.telemetryHistory.slice(-500);
    }
  }

  subscribe(topic: string, callback: (data: TelemetryData) => void) {
    if (!this.subscribers.has(topic)) {
      this.subscribers.set(topic, new Set());
    }
    this.subscribers.get(topic)!.add(callback);
  }

  unsubscribe(topic: string, callback: (data: TelemetryData) => void) {
    this.subscribers.get(topic)?.delete(callback);
  }

  private checkAlertRules(telemetry: TelemetryData) {
    this.alertRules.forEach(rule => {
      if (!rule.enabled) return;

      let triggered = false;
      let message = '';

      switch (rule.condition) {
        case 'fuel_low':
          if (telemetry.engine.fuelLevel < rule.threshold) {
            triggered = true;
            message = `Fuel level critical: ${telemetry.engine.fuelLevel.toFixed(1)}%`;
          }
          break;
        case 'speed_high':
          if (telemetry.gps.speed > rule.threshold) {
            triggered = true;
            message = `Speed violation: ${telemetry.gps.speed.toFixed(0)} km/h`;
          }
          break;
        case 'temp_high':
          if (telemetry.engine.temperature > rule.threshold) {
            triggered = true;
            message = `Engine overheating: ${telemetry.engine.temperature.toFixed(0)}°C`;
          }
          break;
        case 'tire_low':
          if (telemetry.sensors.tirePressureFL < rule.threshold) {
            triggered = true;
            message = `Low tire pressure: ${telemetry.sensors.tirePressureFL.toFixed(0)} PSI`;
          }
          break;
        case 'battery_low':
          if (telemetry.sensors.batteryVoltage < rule.threshold) {
            triggered = true;
            message = `Low battery: ${telemetry.sensors.batteryVoltage.toFixed(1)}V`;
          }
          break;
      }

      if (triggered && rule.notify) {
        this.addAlert(telemetry.vehicleId, message, rule.severity);
      }
    });
  }

  private addAlert(vehicleId: string, message: string, severity: string) {
    const existingAlert = this.alerts.find(
      a => a.vehicleId === vehicleId && a.message === message && !a.acknowledged
    );
    
    if (!existingAlert) {
      this.alerts.unshift({
        id: `alert-${Date.now()}-${Math.random()}`,
        vehicleId,
        message,
        severity,
        timestamp: Date.now(),
        acknowledged: false,
      });
      if (this.alerts.length > 100) {
        this.alerts = this.alerts.slice(0, 50);
      }
    }
  }

  acknowledgeAlert(alertId: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  getDevices(): DeviceInfo[] {
    return Array.from(this.devices.values());
  }

  getDevice(id: string): DeviceInfo | undefined {
    return this.devices.get(id);
  }

  getTelemetryHistory(vehicleId?: string): TelemetryData[] {
    if (vehicleId) {
      return this.telemetryHistory.filter(t => t.vehicleId === vehicleId);
    }
    return this.telemetryHistory;
  }

  getAlerts(unacknowledgedOnly = false): typeof this.alerts {
    if (unacknowledgedOnly) {
      return this.alerts.filter(a => !a.acknowledged);
    }
    return this.alerts;
  }

  getAlertRules(): AlertRule[] {
    return this.alertRules;
  }

  updateAlertRule(ruleId: string, updates: Partial<AlertRule>) {
    const rule = this.alertRules.find(r => r.id === ruleId);
    if (rule) {
      Object.assign(rule, updates);
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  getStats() {
    const devices = this.getDevices();
    return {
      totalDevices: devices.length,
      onlineDevices: devices.filter(d => d.status === 'online').length,
      offlineDevices: devices.filter(d => d.status === 'offline').length,
      totalMessages: this.telemetryHistory.length,
      activeAlerts: this.alerts.filter(a => !a.acknowledged).length,
      rulesEnabled: this.alertRules.filter(r => r.enabled).length,
    };
  }
}

export const mqttService = new MQTTService();
