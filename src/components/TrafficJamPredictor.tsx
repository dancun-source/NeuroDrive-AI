import { useMemo } from 'react';
import { AlertTriangle, Clock, Navigation, Car, TrendingDown } from 'lucide-react';
import { SimulationState } from '../types';

interface TrafficPrediction {
  id: string;
  segmentId: number;
  location: { x: number; y: number };
  currentCongestion: number;
  predictedCongestion: number;
  timeToReach: number; // minutes
  detectionConfidence: number;
  affectedVehicles: string[];
  alternativeRouteAvailable: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface TrafficJamPredictorProps {
  state: SimulationState;
  selectedVehicle?: string | null;
}

export function TrafficJamPredictor({ state, selectedVehicle }: TrafficJamPredictorProps) {
  const predictions = useMemo((): TrafficPrediction[] => {
    const predictions: TrafficPrediction[] = [];
    const timeThreshold = 30; // Detect jams within 30 minutes

    state.vehicles.forEach(vehicle => {
      // Calculate time to reach each segment based on current position and speed
      const currentSegment = state.roadSegments[vehicle.currentSegment];
      if (!currentSegment) return;

      // Check upcoming segments for congestion buildup
      state.roadSegments.forEach(segment => {
        if (segment.id === vehicle.currentSegment) return;

        // Calculate distance from vehicle to segment
        const dx = (segment.id % 10) - (vehicle.currentSegment % 10);
        const dy = Math.floor(segment.id / 10) - Math.floor(vehicle.currentSegment / 10);
        const distance = Math.sqrt(dx * dx + dy * dy) * 100; // rough meters

        // Calculate time to reach (in minutes)
        const avgSpeedKmH = vehicle.speed || 60;
        const timeToReach = (distance / 1000) / avgSpeedKmH * 60;

        // Detect congestion buildup pattern
        const congestionTrend = segment.congestionLevel - (currentSegment?.congestionLevel || 0);
        const isBuildingJam = segment.congestionLevel > 60 && congestionTrend > 10;

        if (isBuildingJam && timeToReach <= timeThreshold && timeToReach > 0) {
          // Check if vehicle is heading toward this congestion
          const isOnPath = Math.abs(dx) <= 3 && Math.abs(dy) <= 3;

          if (isOnPath) {
            const existingPred = predictions.find(p => p.segmentId === segment.id);
            if (!existingPred || existingPred.timeToReach > timeToReach) {
              if (existingPred) {
                predictions.splice(predictions.indexOf(existingPred), 1);
              }

              predictions.push({
                id: `pred-${vehicle.id}-${segment.id}`,
                segmentId: segment.id,
                location: { x: segment.id * 50 + 100, y: Math.floor(segment.id / 10) * 100 + 200 },
                currentCongestion: segment.congestionLevel,
                predictedCongestion: Math.min(100, segment.congestionLevel + congestionTrend),
                timeToReach: Math.round(timeToReach),
                detectionConfidence: Math.min(0.95, 0.5 + (segment.congestionLevel / 100) * 0.45),
                affectedVehicles: state.vehicles
                  .filter(v => Math.abs(v.currentSegment - segment.id) <= 2)
                  .map(v => v.id),
                alternativeRouteAvailable: state.roadSegments.length > 5,
                severity: segment.congestionLevel > 85 ? 'critical' : 
                         segment.congestionLevel > 70 ? 'high' :
                         segment.congestionLevel > 60 ? 'medium' : 'low'
              });
            }
          }
        }
      });
    });

    // Sort by time to reach
    return predictions.sort((a, b) => a.timeToReach - b.timeToReach);
  }, [state]);

  const selectedVehiclePrediction = useMemo(() => {
    if (!selectedVehicle) return null;
    return predictions.find(p => p.affectedVehicles.includes(selectedVehicle));
  }, [predictions, selectedVehicle]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/30 border-red-500 text-red-400';
      case 'high': return 'bg-orange-500/30 border-orange-500 text-orange-400';
      case 'medium': return 'bg-yellow-500/30 border-yellow-500 text-yellow-400';
      default: return 'bg-gray-500/30 border-gray-500 text-gray-400';
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'critical': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-orange-600';
      case 'medium': return 'from-yellow-500 to-yellow-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  if (predictions.length === 0) {
    return (
      <div className="bg-gray-900/80 rounded-lg border border-green-500/30 p-3">
        <div className="flex items-center gap-2 mb-2">
          <TrendingDown className="w-4 h-4 text-green-400" />
          <span className="text-xs font-bold text-green-400">TRAFFIC PREDICTION</span>
        </div>
        <div className="text-center py-4">
          <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-green-500/30 flex items-center justify-center">
            <Navigation className="w-4 h-4 text-green-400" />
          </div>
          <p className="text-xs text-gray-400">Clear roads ahead</p>
          <p className="text-[10px] text-gray-500 mt-1">No traffic delays predicted</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/80 rounded-lg border border-orange-500/30 p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-400 animate-pulse" />
          <span className="text-xs font-bold text-orange-400">TRAFFIC PREDICTION</span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded bg-orange-500/30 text-orange-400">
          {predictions.length} detected
        </span>
      </div>

      {/* Selected vehicle's prediction */}
      {selectedVehiclePrediction && (
        <div className={`mb-3 p-3 rounded-lg border ${getSeverityColor(selectedVehiclePrediction.severity)}`}>
          <div className="flex items-center gap-2 mb-2">
            <Car className="w-4 h-4" />
            <span className="text-sm font-bold">Your Route: {selectedVehicle}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-lg font-bold">{selectedVehiclePrediction.timeToReach}</div>
              <div className="text-[9px] text-gray-400">minutes to jam</div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <div className="text-lg font-bold">{selectedVehiclePrediction.currentCongestion.toFixed(0)}%</div>
              <div className="text-[9px] text-gray-400">congestion</div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <div className="text-lg font-bold">{Math.round(selectedVehiclePrediction.detectionConfidence * 100)}%</div>
              <div className="text-[9px] text-gray-400">confidence</div>
            </div>
          </div>
        </div>
      )}

      {/* All predictions */}
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {predictions.slice(0, 5).map(pred => (
          <div 
            key={pred.id}
            className={`p-2 rounded-lg border ${getSeverityColor(pred.severity)}`}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span className="text-xs font-bold">{pred.timeToReach} min</span>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded bg-gradient-to-r ${getSeverityBg(pred.severity)} text-white`}>
                {pred.severity.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span>Congestion: {pred.currentCongestion.toFixed(0)}%</span>
              <span>{pred.affectedVehicles.length} vehicles</span>
            </div>
            {pred.alternativeRouteAvailable && (
              <button className="mt-2 w-full py-1 rounded bg-blue-500/30 text-blue-400 text-[10px] flex items-center justify-center gap-1">
                <Navigation className="w-3 h-3" />
                Find Alternative Route
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Explanation */}
      <div className="mt-3 pt-2 border-t border-white/10 text-[9px] text-gray-500">
        <p>System monitors road conditions ahead and predicts traffic jams before you reach them.</p>
      </div>
    </div>
  );
}
