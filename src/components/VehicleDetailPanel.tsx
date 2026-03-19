import { Vehicle, FuelStation } from '../types';
import { X, Navigation, Fuel, Gauge, Clock, Users, Route, Target, TrendingUp, AlertTriangle } from 'lucide-react';

interface VehicleDetailPanelProps {
  vehicle: Vehicle | null;
  fuelStations: FuelStation[];
  onClose: () => void;
}

export function VehicleDetailPanel({ vehicle, fuelStations, onClose }: VehicleDetailPanelProps) {
  if (!vehicle) return null;

  // Find nearest station
  const nearestStation = fuelStations.reduce((nearest, station) => {
    const dx = station.location.x! - vehicle.location.x!;
    const dy = station.location.y! - vehicle.location.y!;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (!nearest || dist < nearest.dist) {
      return { station, dist };
    }
    return nearest;
  }, null as { station: FuelStation; dist: number } | null);

  const estimatedFuelKm = (vehicle.fuelLevel / 100) * 500; // Simplified calculation
  const willReachDestination = estimatedFuelKm > 100;

  return (
    <div className="absolute top-4 right-4 w-80 glass-card p-4 z-20 slide-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-orbitron text-lg font-bold text-cyan-400">
          {vehicle.name}
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Status Badge */}
      <div className={`status-badge mb-4 inline-block status-${vehicle.status}`}>
        {vehicle.status.toUpperCase()}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-black/30 rounded-lg p-2 text-center">
          <Gauge className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
          <div className="text-lg font-bold">{vehicle.speed}</div>
          <div className="text-[10px] text-gray-400">km/h</div>
        </div>
        <div className="bg-black/30 rounded-lg p-2 text-center">
          <Fuel className="w-4 h-4 mx-auto mb-1 text-orange-400" />
          <div className={`text-lg font-bold ${
            vehicle.fuelLevel > 50 ? 'text-green-400' :
            vehicle.fuelLevel > 20 ? 'text-orange-400' : 'text-red-400'
          }`}>{vehicle.fuelLevel.toFixed(0)}%</div>
          <div className="text-[10px] text-gray-400">fuel</div>
        </div>
        <div className="bg-black/30 rounded-lg p-2 text-center">
          <Clock className="w-4 h-4 mx-auto mb-1 text-purple-400" />
          <div className="text-lg font-bold">{vehicle.eta.toFixed(0)}</div>
          <div className="text-[10px] text-gray-400">min</div>
        </div>
      </div>

      {/* Detailed Info */}
      <div className="space-y-2 mb-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-400">
            <Users className="w-3 h-3" /> Passengers
          </span>
          <span>{vehicle.passengerCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-400">
            <Route className="w-3 h-3" /> Route Segments
          </span>
          <span>{vehicle.route.length} remaining</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-400">
            <Target className="w-3 h-3" /> Current Segment
          </span>
          <span>Seg {vehicle.currentSegment}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-gray-400">
            <TrendingUp className="w-3 h-3" /> Urgency
          </span>
          <span className={`font-bold ${
            vehicle.urgency >= 8 ? 'text-red-400' :
            vehicle.urgency >= 5 ? 'text-orange-400' : 'text-cyan-400'
          }`}>{vehicle.urgency}/10</span>
        </div>
      </div>

      {/* AI Recommendation */}
      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-3 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Navigation className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-cyan-400">AI RECOMMENDATION</span>
        </div>
        <p className="text-xs text-gray-300">
          {vehicle.speed > vehicle.recommendedSpeed
            ? `Reduce speed to ${vehicle.recommendedSpeed} km/h for optimal fuel efficiency`
            : vehicle.speed < vehicle.recommendedSpeed
            ? `Current speed is optimal. Can increase to ${vehicle.recommendedSpeed} km/h if needed`
            : 'Maintaining optimal speed. No adjustments needed.'}
        </p>
      </div>

      {/* Fuel Warning */}
      {vehicle.fuelLevel < 30 && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-bold text-orange-400">FUEL ALERT</span>
          </div>
          <p className="text-xs text-gray-300">
            Low fuel detected. Estimated range: {estimatedFuelKm.toFixed(0)} km
          </p>
          {nearestStation && (
            <p className="text-xs text-gray-400 mt-1">
              Nearest station: {nearestStation.station.name} ({nearestStation.dist.toFixed(0)}m away)
            </p>
          )}
          {!willReachDestination && (
            <p className="text-xs text-red-400 mt-1 font-bold">
              ⚠️ May not reach destination without refueling
            </p>
          )}
        </div>
      )}

      {/* Position */}
      <div className="text-[10px] text-gray-500 text-center">
        Position: ({vehicle.location.x?.toFixed(0)}, {vehicle.location.y?.toFixed(0)}) | 
        Direction: {vehicle.direction.toFixed(0)}°
      </div>
    </div>
  );
}
