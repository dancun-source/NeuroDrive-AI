import { useState, useEffect, useRef } from 'react';
import { Zap } from 'lucide-react';

interface TrafficLightProps {
  id: string;
  x: number;
  y: number;
  state: 'red' | 'yellow' | 'green';
  timer: number;
  isSmart: boolean;
  efficiency: number;
}

interface SmartTrafficLightsProps {
  roadNetwork: {
    nodes: { id: number; x: number; y: number }[];
    edges: { from: number; to: number }[];
  };
  vehicles: { id: string; location: { x: number; y: number } }[];
  isActive: boolean;
}

export function SmartTrafficLights({ roadNetwork, vehicles, isActive }: SmartTrafficLightsProps) {
  const [lights, setLights] = useState<TrafficLightProps[]>([]);
  const [learningData, setLearningData] = useState<{ iteration: number; efficiency: number }[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isActive) return;

    const intersectionNodes = roadNetwork.nodes.filter((_, idx) => {
      const edges = roadNetwork.edges.filter(e => e.from === idx || e.to === idx);
      return edges.length >= 2;
    });

    const initialLights: TrafficLightProps[] = intersectionNodes.map((node, idx) => ({
      id: `TL-${node.id}`,
      x: node.x,
      y: node.y,
      state: idx % 3 === 0 ? 'green' : idx % 3 === 1 ? 'yellow' : 'red',
      timer: Math.floor(Math.random() * 30) + 10,
      isSmart: true,
      efficiency: 75 + Math.random() * 20,
    }));

    setLights(initialLights);

    intervalRef.current = setInterval(() => {
      setLights(prev => {
        const updated = prev.map(light => {
          let newTimer = light.timer - 1;
          let newState = light.state;

          if (newTimer <= 0) {
            if (light.state === 'green') {
              newState = 'yellow';
              newTimer = 3;
            } else if (light.state === 'yellow') {
              newState = 'red';
              newTimer = 15 + Math.floor(Math.random() * 20);
            } else {
              newState = 'green';
              newTimer = 20 + Math.floor(Math.random() * 30);
            }
          }

          const nearbyVehicles = vehicles.filter(v => {
            const dx = (v.location.x ?? 0) - light.x;
            const dy = (v.location.y ?? 0) - light.y;
            return Math.sqrt(dx * dx + dy * dy) < 100;
          });

          let efficiency = light.efficiency;
          if (nearbyVehicles.length > 5) {
            efficiency = Math.min(100, efficiency + 2);
            if (light.state === 'red' && newTimer > 25) {
              newTimer = Math.max(10, newTimer - 5);
            }
          } else if (nearbyVehicles.length < 2) {
            efficiency = Math.max(50, efficiency - 0.5);
          }

          return { ...light, timer: newTimer, state: newState, efficiency };
        });

        return updated;
      });

      setLearningData(prev => {
        const avgEfficiency = lights.reduce((sum, l) => sum + l.efficiency, 0) / (lights.length || 1);
        const newData = [...prev, { iteration: prev.length, efficiency: avgEfficiency }];
        return newData.slice(-50);
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, roadNetwork, vehicles.length]);

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Zap className="w-4 h-4 text-green-400" />
          SMART TRAFFIC LIGHTS
        </h3>
        <div className="flex items-center gap-2">
          {isActive ? (
            <>
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] text-green-400">AI Active</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="text-[10px] text-gray-400">Off</span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-3">
        {lights.slice(0, 8).map(light => (
          <div
            key={light.id}
            className="bg-black/30 rounded-lg p-2 flex flex-col items-center"
          >
            <div className="flex flex-col gap-1">
              <div className={`w-6 h-6 rounded-full ${light.state === 'red' ? 'bg-red-500 shadow-lg shadow-red-500/50' : 'bg-red-900'}`} />
              <div className={`w-6 h-6 rounded-full ${light.state === 'yellow' ? 'bg-yellow-500 shadow-lg shadow-yellow-500/50' : 'bg-yellow-900'}`} />
              <div className={`w-6 h-6 rounded-full ${light.state === 'green' ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-green-900'}`} />
            </div>
            <span className="text-[10px] text-gray-500 mt-1">{light.timer}s</span>
          </div>
        ))}
      </div>

      <div className="bg-black/20 rounded-lg p-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-gray-500">System Efficiency</span>
          <span className="text-xs font-mono text-green-400">
            {(lights.reduce((sum, l) => sum + l.efficiency, 0) / (lights.length || 1)).toFixed(1)}%
          </span>
        </div>
        <div className="h-16 flex items-end gap-0.5">
          {learningData.slice(-20).map((d, i) => (
            <div
              key={i}
              className="flex-1 bg-gradient-to-t from-cyan-500 to-purple-500 rounded-t"
              style={{ height: `${d.efficiency}%` }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 text-[10px] text-gray-500">
        <Zap className="w-3 h-3 text-yellow-400" />
        <span>AI adjusts timing based on traffic density</span>
      </div>
    </div>
  );
}

export function TrafficLightOverlay({ lights }: { lights: TrafficLightProps[] }) {
  return (
    <>
      {lights.map(light => (
        <g key={light.id} transform={`translate(${light.x}, ${light.y})`}>
          <circle r="18" fill="rgba(0,0,0,0.6)" />
          <circle r="15" fill={light.state === 'red' ? '#dc2626' : light.state === 'yellow' ? '#f59e0b' : '#22c55e'} />
          {light.state !== 'red' && <circle r="10" fill={light.state === 'yellow' ? '#f59e0b' : '#22c55e'} />}
          <text y="25" textAnchor="middle" fill="white" fontSize="8" className="font-mono">{light.timer}s</text>
        </g>
      ))}
    </>
  );
}
