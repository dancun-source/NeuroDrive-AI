import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Radio } from 'lucide-react';
import { mqttService, TelemetryData } from '../services/MQTTService';

interface GPSTrackingProps {
  selectedVehicle: string | null;
}

export function GPSTracking({ selectedVehicle }: GPSTrackingProps) {
  const [telemetry, setTelemetry] = useState<Map<string, TelemetryData>>(new Map());
  const [showAll, setShowAll] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const trailRef = useRef<Map<string, { lat: number; lng: number; timestamp: number }[]>>(new Map());

  useEffect(() => {
    mqttService.subscribe('all', (data) => {
      setTelemetry(prev => new Map(prev).set(data.vehicleId, data));

      const trail = trailRef.current.get(data.vehicleId) || [];
      trail.push({ lat: data.gps.lat, lng: data.gps.lng, timestamp: data.timestamp });
      if (trail.length > 50) trail.shift();
      trailRef.current.set(data.vehicleId, trail);
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const mapData = telemetry.get(selectedVehicle || 'EV-001');
      if (!mapData) {
        animationRef.current = requestAnimationFrame(render);
        return;
      }

      const baseLat = 37.7749;
      const baseLng = -122.4194;
      const scale = 5000;

      const toX = (lng: number) => (lng - baseLng) * scale + canvas.width / 2;
      const toY = (lat: number) => -(lat - baseLat) * scale + canvas.height / 2;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const x = (canvas.width / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
        const y = (canvas.height / 10) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      const vehiclesToShow = showAll ? Array.from(telemetry.entries()) : [[selectedVehicle, telemetry.get(selectedVehicle!)]].filter(([, v]) => v) as [string, TelemetryData][];

      vehiclesToShow.forEach(([id, data]) => {
        const x = toX(data.gps.lat);
        const y = toY(data.gps.lng);

        const trail = trailRef.current.get(id) || [];
        if (trail.length > 1) {
          ctx.beginPath();
          ctx.strokeStyle = id === selectedVehicle ? '#06b6d4' : 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          trail.forEach((point, i) => {
            const px = toX(point.lat);
            const py = toY(point.lng);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }

        const heading = (data.gps.heading * Math.PI) / 180;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(heading);

        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, -7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-8, 7);
        ctx.closePath();
        ctx.fillStyle = id === selectedVehicle ? '#06b6d4' : '#ffffff';
        ctx.fill();

        ctx.restore();

        if (id === selectedVehicle) {
          ctx.beginPath();
          ctx.arc(x, y, 20, 0, Math.PI * 2);
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(id, x, y - 18);
      });

      const centerData = telemetry.get(selectedVehicle || 'EV-001');
      if (centerData) {
        ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2 - 40, canvas.height / 2);
        ctx.lineTo(canvas.width / 2 - 20, canvas.height / 2);
        ctx.moveTo(canvas.width / 2 + 20, canvas.height / 2);
        ctx.lineTo(canvas.width / 2 + 40, canvas.height / 2);
        ctx.moveTo(canvas.width / 2, canvas.height / 2 - 40);
        ctx.lineTo(canvas.width / 2, canvas.height / 2 - 20);
        ctx.moveTo(canvas.width / 2, canvas.height / 2 + 20);
        ctx.lineTo(canvas.width / 2, canvas.height / 2 + 40);
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [telemetry, selectedVehicle, showAll]);

  const currentTelemetry = selectedVehicle ? telemetry.get(selectedVehicle) : null;

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-cyan-400" />
          GPS TRACKING
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAll(!showAll)}
            className={`px-2 py-1 rounded text-[10px] ${showAll ? 'bg-cyan-500/30 text-cyan-400' : 'bg-white/10 text-gray-400'}`}
          >
            {showAll ? 'All Vehicles' : 'Selected Only'}
          </button>
        </div>
      </div>

      <div className="relative h-48 rounded-lg overflow-hidden bg-black/50 mb-3">
        <canvas ref={canvasRef} className="w-full h-full" />
        
        <div className="absolute top-2 left-2 bg-black/60 rounded px-2 py-1 text-[10px] text-gray-400">
          San Francisco Area
        </div>

        <div className="absolute bottom-2 right-2 bg-black/60 rounded px-2 py-1 text-[10px] text-gray-400">
          {telemetry.size} vehicles tracked
        </div>
      </div>

      {currentTelemetry && (
        <div className="bg-black/20 rounded-lg p-2">
          <div className="text-[10px] text-gray-500 mb-2 flex items-center gap-1">
            <Navigation className="w-3 h-3" /> CURRENT POSITION
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-500">Latitude:</span>
              <span className="ml-2 font-mono text-cyan-400">{currentTelemetry.gps.lat.toFixed(6)}</span>
            </div>
            <div>
              <span className="text-gray-500">Longitude:</span>
              <span className="ml-2 font-mono text-cyan-400">{currentTelemetry.gps.lng.toFixed(6)}</span>
            </div>
            <div>
              <span className="text-gray-500">Altitude:</span>
              <span className="ml-2 font-mono text-gray-400">{currentTelemetry.gps.altitude.toFixed(0)}m</span>
            </div>
            <div>
              <span className="text-gray-500">Heading:</span>
              <span className="ml-2 font-mono text-gray-400">{currentTelemetry.gps.heading.toFixed(0)}°</span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-2 flex items-center gap-2 text-[10px] text-gray-500">
        <Radio className="w-3 h-3 text-green-400 animate-pulse" />
        <span>Real-time GPS updates via MQTT</span>
      </div>
    </div>
  );
}
