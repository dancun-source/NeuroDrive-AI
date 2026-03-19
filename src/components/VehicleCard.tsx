import { Vehicle } from '../types';
import { Gauge, Fuel, MapPin, Clock, Navigation, Battery } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  isSelected: boolean;
  onClick: () => void;
}

const carBrands: Record<string, { brand: string; model: string; color: string; bgGradient: string }> = {
  'EV-001': { brand: 'TESLA', model: 'Model 3', color: '#e31937', bgGradient: 'from-red-500/20 to-rose-500/20' },
  'TRK-001': { brand: 'FORD', model: 'F-150 Lightning', color: '#003478', bgGradient: 'from-blue-600/20 to-blue-800/20' },
  'AMB-911': { brand: 'FORD', model: 'Ambulance', color: '#ffffff', bgGradient: 'from-gray-100/20 to-gray-300/20' },
  'BUS-42': { brand: 'THOMAS', model: 'School Bus', color: '#ffcc00', bgGradient: 'from-yellow-500/20 to-amber-500/20' },
  'DEL-001': { brand: 'AMAZON', model: 'Sprinter', color: '#ff9900', bgGradient: 'from-orange-500/20 to-orange-600/20' },
  'EV-002': { brand: 'HYUNDAI', model: 'Ioniq 6', color: '#002687', bgGradient: 'from-blue-700/20 to-blue-900/20' },
  'SUV-001': { brand: 'BMW', model: 'X5 xDrive', color: '#1c69d4', bgGradient: 'from-blue-500/20 to-blue-700/20' },
  'TAX-001': { brand: 'TOYOTA', model: 'Camry', color: '#eb0a1e', bgGradient: 'from-red-600/20 to-red-800/20' },
};

const getVehicleBrandInfo = (vehicle: Vehicle) => {
  return carBrands[vehicle.id] || { brand: vehicle.type.toUpperCase(), model: '', color: '#00f0ff', bgGradient: 'from-cyan-500/20 to-blue-500/20' };
};

export function VehicleCard({ vehicle, isSelected, onClick }: VehicleCardProps) {
  const brandInfo = getVehicleBrandInfo(vehicle);

  const getStatusClass = () => {
    const statusClasses: Record<string, string> = {
      moving: 'status-moving',
      negotiating: 'status-negotiating',
      refueling: 'status-refueling',
      yielding: 'status-yielding',
      emergency: 'status-emergency',
      idle: 'status-idle',
    };
    return statusClasses[vehicle.status] || 'status-idle';
  };

  const getFuelColor = () => {
    if (vehicle.fuelLevel > 50) return 'bg-gradient-to-r from-green-500 to-emerald-400';
    if (vehicle.fuelLevel > 20) return 'bg-gradient-to-r from-orange-500 to-amber-400';
    return 'bg-gradient-to-r from-red-500 to-rose-400';
  };

  const isElectric = vehicle.id.includes('EV-');
  const isLowBattery = isElectric && vehicle.fuelLevel < 20;

  return (
    <div
      onClick={onClick}
      className={`glass-card p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
        isSelected ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/20' : ''
      } ${vehicle.status === 'emergency' ? 'emergency-active' : ''}`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${brandInfo.bgGradient} border border-white/10 flex flex-col items-center justify-center`}>
            <span className="text-[8px] font-bold" style={{ color: brandInfo.color }}>{brandInfo.brand}</span>
            <span className="text-[7px] text-gray-400">{isElectric ? <Battery className="w-3 h-3 text-green-400" /> : vehicle.type}</span>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-white leading-tight">{brandInfo.model}</h3>
            <span className="text-[10px] text-gray-500 font-mono">{vehicle.id}</span>
          </div>
        </div>
        <span className={`status-badge ${getStatusClass()}`}>
          {vehicle.status}
        </span>
      </div>

      {/* Electric/Battery Indicator */}
      {isElectric && (
        <div className="flex items-center gap-2 mb-3 px-2 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
          <Battery className={`w-4 h-4 ${isLowBattery ? 'text-red-400 animate-pulse' : 'text-green-400'}`} />
          <span className={`text-[10px] font-medium ${isLowBattery ? 'text-red-400' : 'text-green-400'}`}>
            {isLowBattery ? '⚠ Low Battery - Find Charging Station' : 'Electric Vehicle'}
          </span>
        </div>
      )}

      {/* Fuel/Battery Gauge */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="flex items-center gap-1.5 text-gray-400">
            {isElectric ? <Battery className="w-4 h-4" /> : <Fuel className="w-4 h-4" />} 
            <span className="font-medium">{isElectric ? 'Battery' : 'Fuel'}</span>
          </span>
          <span className={`font-bold font-mono ${
            vehicle.fuelLevel > 50 ? 'text-green-400' :
            vehicle.fuelLevel > 20 ? 'text-orange-400' : 'text-red-400'
          }`}>
            {vehicle.fuelLevel.toFixed(0)}%
          </span>
        </div>
        <div className="h-2.5 bg-gray-800/50 rounded-full overflow-hidden border border-gray-700/50">
          <div
            className={`h-full ${getFuelColor()} transition-all duration-500 rounded-full`}
            style={{ width: `${vehicle.fuelLevel}%` }}
          />
        </div>
      </div>

      {/* Speed */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-black/30 rounded-lg p-2.5 border border-gray-800/50">
          <div className="flex items-center gap-1.5 text-gray-400 mb-1">
            <Gauge className="w-3.5 h-3.5" /> 
            <span className="text-[10px]">Speed</span>
          </div>
          <div className="font-bold text-lg text-white font-mono">
            {vehicle.speed}
            <span className="text-xs text-gray-500 ml-1">km/h</span>
          </div>
        </div>
        <div className="bg-black/30 rounded-lg p-2.5 border border-gray-800/50">
          <div className="flex items-center gap-1.5 text-gray-400 mb-1">
            <Navigation className="w-3.5 h-3.5" /> 
            <span className="text-[10px]">Optimal</span>
          </div>
          <div className={`font-bold text-lg font-mono ${
            vehicle.recommendedSpeed !== vehicle.speed ? 'text-orange-400' : 'text-green-400'
          }`}>
            {vehicle.recommendedSpeed}
            <span className="text-xs text-gray-500 ml-1">km/h</span>
          </div>
        </div>
      </div>

      {/* Bottom Info */}
      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          ETA: {vehicle.eta.toFixed(0)}m
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          Seg {vehicle.currentSegment}
        </span>
      </div>

      {/* Passengers */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-800/50">
        <span>👥 {vehicle.passengerCount} passenger{vehicle.passengerCount !== 1 ? 's' : ''}</span>
        <span className={`font-medium ${
          vehicle.urgency >= 8 ? 'text-red-400' :
          vehicle.urgency >= 5 ? 'text-orange-400' : 'text-cyan-400'
        }`}>
          ⚡ {vehicle.urgency}/10 priority
        </span>
      </div>
    </div>
  );
}
