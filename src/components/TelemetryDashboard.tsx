import { useState, useEffect, useRef } from 'react';
import { Activity, Thermometer, Gauge, Battery, Clock } from 'lucide-react';
import { mqttService, TelemetryData } from '../services/MQTTService';

interface TelemetryDashboardProps {
  vehicleId: string;
}

export function TelemetryDashboard({ vehicleId }: TelemetryDashboardProps) {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [history, setHistory] = useState<TelemetryData[]>([]);
  const chartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    mqttService.subscribe('all', (data) => {
      if (data.vehicleId === vehicleId) {
        setTelemetry(data);
        setHistory(prev => [...prev.slice(-30), data]);
      }
    });

    const initialHistory = mqttService.getTelemetryHistory(vehicleId).slice(-30);
    if (initialHistory.length > 0) {
      setHistory(initialHistory);
      setTelemetry(initialHistory[initialHistory.length - 1]);
    }

    return () => {
      mqttService.unsubscribe('all', () => {});
    };
  }, [vehicleId]);

  useEffect(() => {
    if (!chartRef.current || history.length < 2) return;
    
    const canvas = chartRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 280;
    canvas.height = 80;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const maxSpeed = Math.max(...history.map(h => h.gps.speed), 100);
    const minSpeed = Math.min(...history.map(h => h.gps.speed), 0);
    const range = maxSpeed - minSpeed || 1;

    ctx.beginPath();
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;

    history.forEach((h, i) => {
      const x = (i / (history.length - 1)) * canvas.width;
      const y = canvas.height - ((h.gps.speed - minSpeed) / range) * canvas.height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = '#06b6d4';
    history.forEach((h, i) => {
      const x = (i / (history.length - 1)) * canvas.width;
      const y = canvas.height - ((h.gps.speed - minSpeed) / range) * canvas.height;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [history]);

  if (!telemetry) {
    return (
      <div className="glass-card p-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-cyan-400" />
          TELEMETRY
        </h3>
        <div className="text-center text-gray-500 py-4">Loading telemetry data...</div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'critical': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getGaugeColor = (value: number, max: number) => {
    const percentage = (value / max) * 100;
    if (percentage > 70) return 'text-green-400';
    if (percentage > 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          LIVE TELEMETRY
        </h3>
        <div className={`flex items-center gap-1 text-xs ${getStatusColor(telemetry.status)}`}>
          <span className={`w-2 h-2 rounded-full ${telemetry.status === 'online' ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
          {telemetry.status.toUpperCase()}
        </div>
      </div>

      {/* GPS Data */}
      <div className="bg-black/20 rounded-lg p-2 mb-3">
        <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
          <Gauge className="w-3 h-3" /> GPS & SPEED
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-gray-500">Speed:</span>
            <span className={`ml-2 font-mono ${getGaugeColor(telemetry.gps.speed, 150)}`}>
              {telemetry.gps.speed.toFixed(0)} km/h
            </span>
          </div>
          <div>
            <span className="text-gray-500">Heading:</span>
            <span className="ml-2 font-mono text-cyan-400">
              {telemetry.gps.heading.toFixed(0)}°
            </span>
          </div>
          <div className="col-span-2">
            <span className="text-gray-500">Position:</span>
            <span className="ml-2 font-mono text-xs text-gray-400">
              {telemetry.gps.lat.toFixed(4)}, {telemetry.gps.lng.toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* Speed Chart */}
      <div className="bg-black/20 rounded-lg p-2 mb-3">
        <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
          <Activity className="w-3 h-3" /> SPEED HISTORY
        </div>
        <canvas ref={chartRef} className="w-full h-20" />
      </div>

      {/* Engine Data */}
      <div className="bg-black/20 rounded-lg p-2 mb-3">
        <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
          <Thermometer className="w-3 h-3" /> ENGINE
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-gray-500">RPM:</span>
            <span className="ml-2 font-mono text-cyan-400">
              {telemetry.engine.rpm.toFixed(0)}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Temp:</span>
            <span className={`ml-2 font-mono ${getGaugeColor(100 - telemetry.engine.temperature, 100)}`}>
              {telemetry.engine.temperature.toFixed(0)}°C
            </span>
          </div>
          <div>
            <span className="text-gray-500">Oil:</span>
            <span className="ml-2 font-mono text-green-400">
              {telemetry.engine.oilPressure.toFixed(0)} PSI
            </span>
          </div>
          <div>
            <span className="text-gray-500">Fuel:</span>
            <span className={`ml-2 font-mono ${getGaugeColor(telemetry.engine.fuelLevel, 100)}`}>
              {telemetry.engine.fuelLevel.toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* Sensors */}
      <div className="bg-black/20 rounded-lg p-2 mb-3">
        <div className="text-[10px] text-gray-500 mb-1 flex items-center gap-1">
          <Battery className="w-3 h-3" /> SENSORS
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-gray-500">Battery:</span>
            <span className={`ml-2 font-mono ${getGaugeColor(telemetry.sensors.batteryVoltage, 14)}`}>
              {telemetry.sensors.batteryVoltage.toFixed(1)}V
            </span>
          </div>
          <div>
            <span className="text-gray-500">Odometer:</span>
            <span className="ml-2 font-mono text-gray-400">
              {(telemetry.sensors.odometer / 1000).toFixed(1)}k km
            </span>
          </div>
          <div className="col-span-2">
            <span className="text-gray-500">Tires:</span>
            <div className="inline-flex gap-1 ml-2">
              {[
                telemetry.sensors.tirePressureFL,
                telemetry.sensors.tirePressureFR,
                telemetry.sensors.tirePressureRL,
                telemetry.sensors.tirePressureRR
              ].map((psi, i) => (
                <span key={i} className={`font-mono ${psi < 30 ? 'text-red-400' : psi < 32 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {psi.toFixed(0)}
                </span>
              ))}
              <span className="text-gray-500">PSI</span>
            </div>
          </div>
        </div>
      </div>

      {/* Last Update */}
      <div className="flex items-center justify-between text-[10px] text-gray-500">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Last update: {new Date(telemetry.timestamp).toLocaleTimeString()}
        </span>
        <span>Topic: vehicles/{vehicleId}/telemetry</span>
      </div>
    </div>
  );
}
