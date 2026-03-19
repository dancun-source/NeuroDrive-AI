import { useState, useMemo } from 'react';
import { AlertTriangle, Fuel, Radio, Siren, ArrowRight, Brain, Target, Zap as Lightning } from 'lucide-react';
import { SimulationState } from '../types';

interface ProblemSolutionsProps {
  state: SimulationState;
  onReroute?: (vehicleId: string, newRoute: number[]) => void;
  onNavigateToStation?: (vehicleId: string) => void;
}

interface ProblemInfo {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  stats: { label: string; value: string | number }[];
}

export function ProblemSolutions({ state }: ProblemSolutionsProps) {
  const [expandedProblem, setExpandedProblem] = useState<string | null>(null);

  const problems: ProblemInfo[] = useMemo(() => [
    {
      id: 'traffic',
      title: 'Traffic Congestion',
      description: 'AI-powered prediction and dynamic rerouting to prevent gridlock before it happens',
      icon: <AlertTriangle className="w-5 h-5" />,
      color: 'cyan',
      stats: [
        { label: 'Congested Segments', value: state.roadSegments.filter(s => s.congestionLevel > 50).length },
        { label: 'Avg Congestion', value: `${(state.roadSegments.reduce((a, s) => a + s.congestionLevel, 0) / state.roadSegments.length).toFixed(0)}%` },
        { label: 'Routes Optimized', value: state.stats.delayReduction.toFixed(0) },
      ]
    },
    {
      id: 'fuel',
      title: 'Fuel Optimization',
      description: 'Intelligent fuel management with eco-routing and predictive station allocation',
      icon: <Fuel className="w-5 h-5" />,
      color: 'green',
      stats: [
        { label: 'Fuel Saved', value: `${state.stats.fuelSavedPercentage}%` },
        { label: 'Low Fuel Vehicles', value: state.vehicles.filter(v => v.fuelLevel < 20).length },
        { label: 'Stations Available', value: state.fuelStations.length },
      ]
    },
    {
      id: 'v2v',
      title: 'V2V Coordination',
      description: 'Vehicle-to-vehicle communication for seamless intersection and lane management',
      icon: <Radio className="w-5 h-5" />,
      color: 'purple',
      stats: [
        { label: 'Active Links', value: state.negotiations.length },
        { label: 'Success Rate', value: `${state.stats.fleetEfficiencyScore}%` },
        { label: 'Negotiations/min', value: Math.floor(state.stats.totalNegotiations / 10) || 0 },
      ]
    },
    {
      id: 'emergency',
      title: 'Emergency Response',
      description: 'Rapid path clearing and escort coordination for emergency vehicles',
      icon: <Siren className="w-5 h-5" />,
      color: 'red',
      stats: [
        { label: 'Active Emergencies', value: state.stats.activeEmergencies },
        { label: 'Response Time', value: '< 30s' },
        { label: 'Accidents Prevented', value: state.stats.accidentsPrevented },
      ]
    },
  ], [state]);

  const systemCapabilities = useMemo(() => [
    { name: 'Real-time Traffic Prediction', desc: 'Detects jams X minutes before reaching' },
    { name: 'Dynamic Route Optimization', desc: 'AI recalculates routes based on live conditions' },
    { name: 'V2V Communication', desc: 'Vehicles negotiate priority at intersections' },
    { name: 'Fuel-efficient Routing', desc: 'Minimizes consumption while meeting deadlines' },
    { name: 'Emergency Path Clearing', desc: 'Auto-clears routes for emergency vehicles' },
    { name: 'Self-Learning AI', desc: 'Improves decisions based on outcomes' },
    { name: 'Weather Adaptation', desc: 'Adjusts speed based on conditions' },
    { name: 'IoT Telemetry', desc: 'Real-time sensor data via MQTT' },
  ], []);

  const keyMetrics = useMemo(() => ({
    totalVehicles: state.vehicles.length,
    efficiency: state.stats.fleetEfficiencyScore,
    accidentsPrevented: state.stats.accidentsPrevented,
    negotiations: state.stats.totalNegotiations,
    fuelSaved: state.stats.fuelSavedPercentage,
    learningIterations: state.stats.learningIterations,
  }), [state]);

  const getColorClasses = (color: string, type: 'bg' | 'text' | 'border' | 'glow') => {
    const colors: Record<string, Record<string, string>> = {
      cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/50', glow: 'shadow-cyan-500/30' },
      green: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/50', glow: 'shadow-green-500/30' },
      purple: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/50', glow: 'shadow-purple-500/30' },
      red: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/50', glow: 'shadow-red-500/30' },
      orange: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/50', glow: 'shadow-orange-500/30' },
    };
    return colors[color]?.[type] || colors.cyan[type];
  };

  return (
    <div className="glass-card p-3 h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-cyan-400" />
          <h3 className="font-orbitron text-xs font-semibold text-gray-200">NEURODRIVE SOLUTIONS</h3>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[9px] text-green-400">AI ACTIVE</span>
        </div>
      </div>

      {/* Key Metrics Bar */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-black/30 rounded-lg p-2 text-center border border-cyan-500/20">
          <div className="text-lg font-bold text-cyan-400">{keyMetrics.efficiency}%</div>
          <div className="text-[8px] text-gray-500 uppercase tracking-wider">Efficiency</div>
        </div>
        <div className="bg-black/30 rounded-lg p-2 text-center border border-green-500/20">
          <div className="text-lg font-bold text-green-400">{keyMetrics.fuelSaved}%</div>
          <div className="text-[8px] text-gray-500 uppercase tracking-wider">Fuel Saved</div>
        </div>
        <div className="bg-black/30 rounded-lg p-2 text-center border border-purple-500/20">
          <div className="text-lg font-bold text-purple-400">{keyMetrics.negotiations}</div>
          <div className="text-[8px] text-gray-500 uppercase tracking-wider">V2V Links</div>
        </div>
      </div>

      {/* Problem Cards */}
      <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin">
        {problems.map(problem => (
          <div 
            key={problem.id}
            className={`rounded-lg border transition-all duration-300 cursor-pointer ${
              expandedProblem === problem.id 
                ? `${getColorClasses(problem.color, 'bg')} ${getColorClasses(problem.color, 'border')}` 
                : 'bg-black/30 border-white/10 hover:border-white/20'
            }`}
            onClick={() => setExpandedProblem(expandedProblem === problem.id ? null : problem.id)}
          >
            <div className="p-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`${getColorClasses(problem.color, 'text')}`}>
                    {problem.icon}
                  </div>
                  <span className={`text-xs font-semibold ${expandedProblem === problem.id ? getColorClasses(problem.color, 'text') : 'text-gray-300'}`}>
                    {problem.title}
                  </span>
                </div>
                <ArrowRight className={`w-3 h-3 text-gray-500 transition-transform ${expandedProblem === problem.id ? 'rotate-90' : ''}`} />
              </div>

              {/* Compact Stats */}
              {expandedProblem !== problem.id && (
                <div className="flex gap-3 mt-2 ml-7">
                  {problem.stats.slice(0, 2).map((stat, i) => (
                    <div key={i} className="text-center">
                      <div className={`text-sm font-bold ${getColorClasses(problem.color, 'text')}`}>{stat.value}</div>
                      <div className="text-[8px] text-gray-500">{stat.label}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Expanded Content */}
              {expandedProblem === problem.id && (
                <div className="mt-3 space-y-2">
                  <p className="text-[10px] text-gray-400 leading-relaxed">{problem.description}</p>
                  
                  <div className="grid grid-cols-3 gap-2">
                    {problem.stats.map((stat, i) => (
                      <div key={i} className="bg-black/30 rounded p-2 text-center">
                        <div className={`text-sm font-bold ${getColorClasses(problem.color, 'text')}`}>{stat.value}</div>
                        <div className="text-[8px] text-gray-500">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Solution Actions */}
                  <div className="flex gap-2 mt-2">
                    <button className={`flex-1 py-1.5 rounded text-[9px] font-medium ${getColorClasses(problem.color, 'bg')} ${getColorClasses(problem.color, 'text')} hover:opacity-80 transition-opacity`}>
                      View Details
                    </button>
                    <button className="flex-1 py-1.5 rounded text-[9px] font-medium bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 transition-opacity">
                      AI Optimize
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* System Capabilities */}
        <div className="bg-gradient-to-br from-black/40 to-purple-900/20 rounded-lg border border-purple-500/30 p-3">
          <div className="flex items-center gap-2 mb-2">
            <Lightning className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-semibold text-purple-300">AI Capabilities</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {systemCapabilities.map((cap, i) => (
              <div key={i} className="flex items-start gap-1.5 text-[9px]">
                <Target className="w-3 h-3 text-cyan-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-gray-300 font-medium">{cap.name}</div>
                  <div className="text-gray-500 text-[8px]">{cap.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Progress */}
        <div className="bg-black/30 rounded-lg border border-cyan-500/20 p-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-cyan-400 font-medium">AI Learning Progress</span>
            <span className="text-[9px] text-gray-500">{keyMetrics.learningIterations} iterations</span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
              style={{ width: `${Math.min(keyMetrics.learningIterations % 100, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-1 text-[8px] text-gray-500">
            <span>Learning</span>
            <span>{keyMetrics.accidentsPrevented} accidents prevented</span>
          </div>
        </div>
      </div>
    </div>
  );
}
