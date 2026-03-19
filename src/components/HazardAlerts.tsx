import { HazardAlert } from '../types';
import { AlertTriangle, CloudRain, Car, TrafficCone, CheckCircle } from 'lucide-react';

interface HazardAlertsProps {
  hazards: HazardAlert[];
}

export function HazardAlerts({ hazards }: HazardAlertsProps) {
  const activeHazards = hazards.filter(h => !h.resolved);

  const getHazardIcon = (type: string) => {
    switch (type) {
      case 'accident': return <Car className="w-4 h-4" />;
      case 'weather': return <CloudRain className="w-4 h-4" />;
      case 'obstacle': return <TrafficCone className="w-4 h-4" />;
      case 'congestion': return <AlertTriangle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          border: 'border-l-red-500',
          bg: 'bg-red-500/10',
          text: 'text-red-400',
          badge: 'bg-red-500/30 text-red-400',
          pulse: true
        };
      case 'high':
        return {
          border: 'border-l-orange-500',
          bg: 'bg-orange-500/10',
          text: 'text-orange-400',
          badge: 'bg-orange-500/30 text-orange-400',
          pulse: false
        };
      case 'medium':
        return {
          border: 'border-l-yellow-500',
          bg: 'bg-yellow-500/10',
          text: 'text-yellow-400',
          badge: 'bg-yellow-500/30 text-yellow-400',
          pulse: false
        };
      default:
        return {
          border: 'border-l-cyan-500',
          bg: 'bg-cyan-500/10',
          text: 'text-cyan-400',
          badge: 'bg-cyan-500/30 text-cyan-400',
          pulse: false
        };
    }
  };

  return (
    <div className="glass-card p-3 h-full flex flex-col">
      <h3 className="font-orbitron text-xs font-semibold mb-2 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-orange-400" />
        <span className="text-gray-300">Hazard Alerts</span>
        {activeHazards.length > 0 ? (
          <span className="ml-auto px-2 py-0.5 bg-red-500/30 text-red-400 text-[10px] rounded-full animate-pulse">
            {activeHazards.length} Active
          </span>
        ) : (
          <span className="ml-auto px-2 py-0.5 bg-green-500/30 text-green-400 text-[10px] rounded-full">
            0 Active
          </span>
        )}
      </h3>
      
      <div className="flex-1 overflow-y-auto space-y-2">
        {activeHazards.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center mb-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-xs">No Active Hazards</span>
            <span className="text-[10px] text-gray-600">All routes clear</span>
          </div>
        ) : (
          activeHazards.map((hazard, index) => {
            const styles = getSeverityStyles(hazard.severity);
            return (
              <div
                key={hazard.id}
                className={`p-2 rounded-lg border-l-4 ${styles.border} ${styles.bg} ${
                  styles.pulse ? 'animate-pulse' : ''
                } slide-in`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={styles.text}>{getHazardIcon(hazard.type)}</span>
                  <span className={`text-[9px] font-bold uppercase ${styles.text}`}>
                    {hazard.type}
                  </span>
                  <span className={`ml-auto text-[8px] px-1.5 py-0.5 rounded ${styles.badge}`}>
                    {hazard.severity}
                  </span>
                </div>
                <div className="text-[10px] text-gray-300 leading-tight mb-1">
                  {hazard.description}
                </div>
                <div className="flex items-center justify-between text-[9px] text-gray-500">
                  <span>Seg {hazard.segmentId}</span>
                  <span>{new Date(hazard.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
