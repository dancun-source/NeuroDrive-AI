import { useState, useMemo } from 'react';
import { Fuel, MapPin, Clock, DollarSign, Navigation, Car, ArrowRight, Zap, CheckCircle } from 'lucide-react';
import { FuelStation, Vehicle } from '../types';
import { simulationEngine } from '../engine/SimulationEngine';

interface NearestPetrolStationsProps {
  vehicle: Vehicle | null;
  fuelStations: FuelStation[];
  onNavigateTo?: (station: FuelStation) => void;
}

interface StationWithDistance {
  station: FuelStation;
  distance: number;
  eta: number;
  fuelNeeded: number;
  costEstimate: number;
}

export function NearestPetrolStations({ vehicle, fuelStations, onNavigateTo }: NearestPetrolStationsProps) {
  const [showAll, setShowAll] = useState(false);
  const [selectedStation, setSelectedStation] = useState<string | null>(null);
  const [navigating, setNavigating] = useState<string | null>(null);

  const stationsWithInfo = useMemo((): StationWithDistance[] => {
    if (!vehicle) return [];

    return fuelStations
      .map(station => {
        const dx = (station.location.x || 0) - (vehicle.location.x || 0);
        const dy = (station.location.y || 0) - (vehicle.location.y || 0);
        const distance = Math.sqrt(dx * dx + dy * dy);
        const eta = distance / 50; // Rough estimate: 50 units per minute at avg speed
        const fuelNeeded = Math.max(0, 100 - vehicle.fuelLevel);
        const tankSize = vehicle.fuelCapacity || 60; // liters
        const fuelToAdd = (fuelNeeded / 100) * tankSize;
        const costEstimate = fuelToAdd * station.fuelPrice;

        return {
          station,
          distance,
          eta,
          fuelNeeded,
          costEstimate
        };
      })
      .sort((a, b) => a.distance - b.distance);
  }, [vehicle, fuelStations]);

  const nearestStation = stationsWithInfo[0];
  const fuelLevel = vehicle?.fuelLevel || 0;
  const isLowFuel = fuelLevel < 30;
  const isCriticalFuel = fuelLevel < 15;

  if (!vehicle) {
    return (
      <div className="glass-card p-3">
        <div className="text-xs text-gray-400 text-center">
          Select a vehicle to see nearest petrol stations
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-orange-400 flex items-center gap-2">
          <Fuel className="w-4 h-4" />
          NEAREST PETROL STATIONS
        </h3>
        <span className={`text-[10px] px-2 py-0.5 rounded ${
          isCriticalFuel ? 'bg-red-500/30 text-red-400' :
          isLowFuel ? 'bg-orange-500/30 text-orange-400' :
          'bg-green-500/30 text-green-400'
        }`}>
          {fuelLevel.toFixed(0)}% fuel
        </span>
      </div>

      {/* Critical Warning */}
      {isCriticalFuel && (
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-2 mb-3 animate-pulse">
          <div className="flex items-center gap-2 text-red-400">
            <Zap className="w-4 h-4" />
            <span className="text-xs font-bold">CRITICAL: Refuel immediately!</span>
          </div>
        </div>
      )}

      {/* Nearest Station Highlight */}
      {nearestStation && (
        <div className={`rounded-lg p-3 mb-3 ${
          isLowFuel ? 'bg-orange-500/10 border border-orange-500/30' : 'bg-black/20'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-green-400" />
              <span className="text-sm font-bold text-white">{nearestStation.station.name}</span>
            </div>
            {nearestStation.station.fuelPrice < 0.50 && (
              <span className="text-[9px] px-1.5 py-0.5 bg-green-500/30 text-green-400 rounded">EV</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] mb-3">
            <div className="flex items-center gap-1 text-gray-400">
              <Navigation className="w-3 h-3" />
              <span>{nearestStation.distance.toFixed(0)}m</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400">
              <Clock className="w-3 h-3" />
              <span>~{nearestStation.eta.toFixed(0)} min</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400">
              <DollarSign className="w-3 h-3" />
              <span>${nearestStation.station.fuelPrice.toFixed(2)}/L</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400">
              <Car className="w-3 h-3" />
              <span>{nearestStation.station.availability}% avail</span>
            </div>
          </div>

          {/* Cost Estimate */}
          {nearestStation.fuelNeeded > 0 && (
            <div className="text-[10px] text-gray-400 mb-2">
              <span className="text-gray-500">Est. cost:</span>{' '}
              <span className="text-green-400 font-mono">${nearestStation.costEstimate.toFixed(2)}</span>
              <span className="text-gray-500"> ({nearestStation.fuelNeeded.toFixed(0)}% to fill)</span>
            </div>
          )}

          {/* Navigate Button */}
          <button
            onClick={() => {
              setNavigating(nearestStation.station.id);
              setSelectedStation(nearestStation.station.id);
              if (vehicle) {
                simulationEngine.navigateToStation(vehicle.id, nearestStation.station.id);
              }
              if (onNavigateTo) onNavigateTo(nearestStation.station);
              setTimeout(() => setNavigating(null), 2000);
            }}
            className={`w-full py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              isLowFuel
                ? 'bg-orange-500/30 hover:bg-orange-500/50 text-orange-400 border border-orange-500/50'
                : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/50'
            }`}
          >
            {navigating === nearestStation.station.id ? (
              <>
                <CheckCircle className="w-3 h-3" />
                Route Set!
              </>
            ) : (
              <>
                <Navigation className="w-3 h-3" />
                Navigate to Station
              </>
            )}
          </button>
        </div>
      )}

      {/* Other Stations */}
      {stationsWithInfo.length > 1 && (
        <div>
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full text-[10px] text-gray-400 hover:text-white flex items-center justify-center gap-1 mb-2"
          >
            <span>{showAll ? 'Hide' : 'Show'} {stationsWithInfo.length - 1} more stations</span>
            <ArrowRight className={`w-3 h-3 transition-transform ${showAll ? 'rotate-90' : ''}`} />
          </button>

          {showAll && (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {stationsWithInfo.slice(1).map(({ station, distance, eta }) => (
                <div
                  key={station.id}
                  className={`bg-black/20 rounded-lg p-2 cursor-pointer transition-all hover:bg-white/5 ${
                    selectedStation === station.id ? 'border border-cyan-500/50' : ''
                  }`}
                  onClick={() => {
                    setSelectedStation(station.id);
                    if (onNavigateTo) onNavigateTo(station);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Fuel className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-white">{station.name}</span>
                    </div>
                    <span className="text-[10px] text-gray-400">
                      ${station.fuelPrice.toFixed(2)}/L
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[9px] text-gray-500">
                    <span>{distance.toFixed(0)}m</span>
                    <span>~{eta.toFixed(0)} min</span>
                    <span>{station.availability}% avail</span>
                    <span>{station.waitTime} min wait</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Station Legend */}
      <div className="mt-3 pt-2 border-t border-white/10">
        <div className="text-[9px] text-gray-500 flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400" /> EV Charging
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-400" /> Gasoline
          </span>
        </div>
      </div>
    </div>
  );
}
