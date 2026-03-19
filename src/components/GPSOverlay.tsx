import { useState, useEffect } from 'react';
import { MapPin, Clock } from 'lucide-react';
import { phoneBridge, GPSLocation } from '../services/PhoneBridgeService';

interface GPSOverlayProps {
  showGPS: boolean;
}

export function GPSOverlay({ showGPS }: GPSOverlayProps) {
  const [location, setLocation] = useState<GPSLocation | null>(null);
  const [accuracy, setAccuracy] = useState<'high' | 'medium' | 'low'>('high');
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    if (showGPS) {
      phoneBridge.onGPSChange((loc) => {
        setLocation(loc);
        if (loc.accuracy < 10) setAccuracy('high');
        else if (loc.accuracy < 50) setAccuracy('medium');
        else setAccuracy('low');
        setTracking(true);
      });
    }
  }, [showGPS]);

  if (!showGPS || !location) return null;

  return (
    <div className="absolute top-16 left-4 z-20 glass-card p-3 w-56">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-semibold text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-cyan-400" />
          REAL GPS
        </h4>
        <div className={`flex items-center gap-1 text-[10px] ${
          accuracy === 'high' ? 'text-green-400' : accuracy === 'medium' ? 'text-yellow-400' : 'text-red-400'
        }`}>
          {tracking && <span className="w-2 h-2 rounded-full bg-current animate-pulse" />}
          {accuracy === 'high' ? 'High' : accuracy === 'medium' ? 'Medium' : 'Low'}
        </div>
      </div>

      <div className="space-y-2">
        <div className="bg-black/30 rounded p-2">
          <div className="text-[10px] text-gray-500 mb-1">Coordinates</div>
          <div className="font-mono text-xs">
            <div className="text-cyan-400">{location.lat.toFixed(6)}, {location.lng.toFixed(6)}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-black/30 rounded p-2">
            <div className="text-[10px] text-gray-500">Speed</div>
            <div className="font-mono text-sm text-green-400">
              {(location.speed * 3.6).toFixed(1)} km/h
            </div>
          </div>
          <div className="bg-black/30 rounded p-2">
            <div className="text-[10px] text-gray-500">Altitude</div>
            <div className="font-mono text-sm text-white">
              {location.altitude.toFixed(0)}m
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-gray-500">
          <span>Accuracy: ±{location.accuracy.toFixed(0)}m</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
}
