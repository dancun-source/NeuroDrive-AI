import { useState, useEffect } from 'react';
import { Brain, ChevronDown, ChevronRight, Zap, Fuel, Users, Clock, AlertTriangle } from 'lucide-react';

interface AIDecisionTreeProps {
  vehicleId: string;
  decisions: {
    priority: number;
    reason: string;
    factors: { name: string; value: number; weight: number }[];
    outcome: string;
  };
}

const FACTOR_ICONS: Record<string, React.ReactNode> = {
  urgency: <AlertTriangle className="w-3 h-3 text-red-400" />,
  fuel: <Fuel className="w-3 h-3 text-green-400" />,
  passengers: <Users className="w-3 h-3 text-blue-400" />,
  waitTime: <Clock className="w-3 h-3 text-yellow-400" />,
  efficiency: <Zap className="w-3 h-3 text-purple-400" />,
};

export function AIDecisionTree({ vehicleId, decisions }: AIDecisionTreeProps) {
  const [expanded, setExpanded] = useState(true);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    setAnimating(true);
    const timer = setTimeout(() => setAnimating(false), 500);
    return () => clearTimeout(timer);
  }, [vehicleId, decisions]);

  const maxFactor = Math.max(...decisions.factors.map(f => f.value));

  return (
    <div className="glass-card p-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-left"
      >
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Brain className="w-4 h-4 text-purple-400" />
          AI DECISION TREE
          <span className="text-[10px] bg-purple-500/30 px-2 py-0.5 rounded">{vehicleId}</span>
        </h3>
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-500" />
        )}
      </button>

      {expanded && (
        <div className={`mt-3 space-y-3 ${animating ? 'animate-pulse' : ''}`}>
          <div className="bg-black/20 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-gray-500 uppercase">Priority Score</span>
              <span className={`text-lg font-bold ${decisions.priority >= 70 ? 'text-red-400' : decisions.priority >= 40 ? 'text-yellow-400' : 'text-green-400'}`}>
                {decisions.priority}
              </span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  decisions.priority >= 70 ? 'bg-red-500' : decisions.priority >= 40 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${decisions.priority}%` }}
              />
            </div>
          </div>

          <div className="text-xs text-gray-400 bg-black/20 rounded p-2">
            <span className="text-purple-400 font-semibold">Reasoning: </span>
            {decisions.reason}
          </div>

          <div className="space-y-2">
            <span className="text-[10px] text-gray-500 uppercase">Decision Factors</span>
            {decisions.factors.map((factor, idx) => (
              <div key={idx} className="bg-black/20 rounded-lg p-2">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {FACTOR_ICONS[factor.name.toLowerCase()] || <Zap className="w-3 h-3 text-gray-400" />}
                    <span className="text-xs text-gray-300 capitalize">{factor.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-400">{factor.value.toFixed(1)}</span>
                    <span className="text-[10px] text-gray-500">({(factor.weight * 100).toFixed(0)}%)</span>
                  </div>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 transition-all duration-300"
                    style={{ width: `${(factor.value / maxFactor) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-2">
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3 text-green-400" />
              <span className="text-[10px] text-green-400 font-semibold">DECISION</span>
            </div>
            <p className="text-xs text-green-300 mt-1">{decisions.outcome}</p>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-white/5">
            <Brain className="w-3 h-3 text-purple-400" />
            <span className="text-[10px] text-gray-500">
              Confidence: {(decisions.priority / 100 * 0.85 + 0.15).toFixed(2)}
            </span>
            <div className="flex-1" />
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] text-green-400">Active Learning</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function AIDecisionPanel({ vehicles }: { vehicles: { id: string; name: string; urgency: number; fuelLevel: number; passengerCount: number; waitTime: number }[] }) {
  const [selectedVehicle, setSelectedVehicle] = useState(vehicles[0]?.id || '');
  const [decisions, setDecisions] = useState<{ priority: number; reason: string; factors: { name: string; value: number; weight: number }[]; outcome: string }>({
    priority: 50,
    reason: 'Calculating optimal path based on current conditions...',
    factors: [],
    outcome: 'Continue current route',
  });

  useEffect(() => {
    const vehicle = vehicles.find(v => v.id === selectedVehicle);
    if (!vehicle) return;

    const fuelFactor = vehicle.fuelLevel < 20 ? 10 : vehicle.fuelLevel < 40 ? 7 : 4;
    const urgencyFactor = vehicle.urgency * 2;
    const passengerFactor = vehicle.passengerCount * 1.5;
    const waitFactor = Math.min(vehicle.waitTime * 0.5, 5);

    const factors = [
      { name: 'urgency', value: urgencyFactor, weight: 0.35 },
      { name: 'fuel', value: fuelFactor, weight: 0.30 },
      { name: 'passengers', value: passengerFactor, weight: 0.20 },
      { name: 'waitTime', value: waitFactor, weight: 0.15 },
    ];

    const priority = Math.min(100, factors.reduce((sum, f) => sum + f.value * f.weight, 0) * 3);

    let reason = '';
    let outcome = '';

    if (vehicle.fuelLevel < 20) {
      reason = 'Critical fuel level detected. Prioritizing nearest charging station.';
      outcome = 'Reroute to charging station';
    } else if (vehicle.urgency >= 8) {
      reason = 'High urgency vehicle requiring immediate path clearance.';
      outcome = 'Request priority lane from nearby vehicles';
    } else if (vehicle.passengerCount > 5) {
      reason = 'Multiple passengers - optimizing for fastest route.';
      outcome = 'Select express route, bypass congestion';
    } else if (vehicle.waitTime > 10) {
      reason = 'Extended wait time detected. Calculating alternate routes.';
      outcome = 'Negotiate priority with adjacent vehicles';
    } else {
      reason = 'Normal operations. Monitoring for optimization opportunities.';
      outcome = 'Continue current route with speed adjustment';
    }

    setDecisions({ priority, reason, factors, outcome });
  }, [selectedVehicle, vehicles]);

  return (
    <div className="glass-card p-3">
      <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2 mb-3">
        <Brain className="w-4 h-4 text-purple-400" />
        AI DECISIONS
      </h3>

      <select
        value={selectedVehicle}
        onChange={(e) => setSelectedVehicle(e.target.value)}
        className="w-full bg-black/30 border border-white/20 rounded-lg p-2 text-sm text-white mb-3"
      >
        {vehicles.map(v => (
          <option key={v.id} value={v.id}>{v.id} - {v.name}</option>
        ))}
      </select>

      {selectedVehicle && (
        <AIDecisionTree
          vehicleId={selectedVehicle}
          decisions={decisions}
        />
      )}
    </div>
  );
}
