import { Play, Pause, RotateCcw, FastForward, StepForward, Battery, Truck, Navigation, CloudRain, Siren, Zap, Shield, AlertTriangle } from 'lucide-react';

const scenarios = [
  { id: 1, name: 'EV Range', description: 'Optimize battery for long-distance travel', icon: 'battery', color: 'green' },
  { id: 2, name: 'Emergency', description: 'Ambulance response coordination', icon: 'emergency', color: 'red' },
  { id: 3, name: 'Priority', description: 'High-priority vehicle navigation', icon: 'priority', color: 'cyan' },
  { id: 4, name: 'Rush Hour', description: 'City-wide traffic optimization', icon: 'traffic', color: 'purple' },
  { id: 5, name: 'Fleet Sync', description: 'Multi-vehicle coordination', icon: 'fleet', color: 'orange' },
];

interface ScenarioPanelProps {
  isRunning: boolean;
  currentScenario: number | null;
  simulationSpeed: number;
  onToggleSimulation: () => void;
  onReset: () => void;
  onRunScenario: (id: number) => void;
  onSpeedChange: (speed: number) => void;
  onStep: () => void;
}

export function ScenarioPanel({
  isRunning,
  currentScenario,
  simulationSpeed,
  onToggleSimulation,
  onReset,
  onRunScenario,
  onSpeedChange,
  onStep,
}: ScenarioPanelProps) {
  const getScenarioIcon = (icon: string) => {
    switch (icon) {
      case 'battery': return <Battery className="w-4 h-4" />;
      case 'emergency': return <Siren className="w-4 h-4" />;
      case 'priority': return <Zap className="w-4 h-4" />;
      case 'traffic': return <CloudRain className="w-4 h-4" />;
      case 'fleet': return <Truck className="w-4 h-4" />;
      default: return <Navigation className="w-4 h-4" />;
    }
  };

  const getScenarioColor = (color: string, isActive: boolean) => {
    const colors: Record<string, string> = {
      green: isActive ? 'bg-green-500/30 border-green-500 text-green-400' : 'border-green-500/30 text-green-400',
      red: isActive ? 'bg-red-500/30 border-red-500 text-red-400' : 'border-red-500/30 text-red-400',
      cyan: isActive ? 'bg-cyan-500/30 border-cyan-500 text-cyan-400' : 'border-cyan-500/30 text-cyan-400',
      purple: isActive ? 'bg-purple-500/30 border-purple-500 text-purple-400' : 'border-purple-500/30 text-purple-400',
      orange: isActive ? 'bg-orange-500/30 border-orange-500 text-orange-400' : 'border-orange-500/30 text-orange-400',
    };
    return colors[color] || '';
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-orbitron text-sm font-semibold text-gray-400 flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          SCENARIOS
        </h2>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <AlertTriangle className="w-3 h-3 text-yellow-400" />
          <span>Real-World Traffic Solutions</span>
        </div>
      </div>
      
      {/* Scenario Buttons */}
      <div className="grid grid-cols-5 gap-3 mb-4">
        {scenarios.map(scenario => (
          <button
            key={scenario.id}
            onClick={() => onRunScenario(scenario.id)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-300 border bg-black/30 hover:bg-black/50 hover:scale-105 active:scale-95 ${getScenarioColor(scenario.color, currentScenario === scenario.id)
              }`}
            title={scenario.description}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              currentScenario === scenario.id 
                ? `bg-${scenario.color}-500/30` 
                : 'bg-gray-800/50'
            }`}>
              {getScenarioIcon(scenario.icon)}
            </div>
            <span className="text-[10px] font-medium text-center leading-tight">{scenario.name}</span>
          </button>
        ))}
      </div>

      {/* Current Scenario Info */}
      {currentScenario && (
        <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/30 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <div>
              <div className="text-sm font-semibold text-cyan-400">
                {scenarios.find(s => s.id === currentScenario)?.name}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {scenarios.find(s => s.id === currentScenario)?.description}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSimulation}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 ${
            isRunning
              ? 'bg-gradient-to-r from-orange-500 to-red-500 border border-orange-500 text-white hover:shadow-lg hover:shadow-orange-500/30 active:scale-95'
              : 'bg-gradient-to-r from-green-500 to-emerald-500 border border-green-500 text-white hover:shadow-lg hover:shadow-green-500/30 active:scale-95'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>{currentScenario ? 'Run Scenario' : 'Start'}</span>
            </>
          )}
        </button>

        <button
          onClick={onStep}
          disabled={isRunning}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-500 to-violet-500 border border-purple-500 text-white hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
        >
          <StepForward className="w-5 h-5" />
          <span>Step</span>
        </button>

        <button
          onClick={onReset}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold bg-gradient-to-r from-gray-700 to-gray-800 border border-gray-600 text-white hover:shadow-lg hover:shadow-gray-500/30 transition-all duration-300 active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Reset</span>
        </button>

        {/* Speed Control */}
        <div className="flex items-center gap-2 ml-auto px-4 py-2 rounded-xl bg-black/30 border border-gray-800">
          <FastForward className="w-5 h-5 text-gray-400" />
          <span className="text-xs text-gray-400 font-medium mr-2">Speed:</span>
          {[1, 2, 5, 10].map(speed => (
            <button
              key={speed}
              onClick={() => onSpeedChange(speed)}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all duration-200 ${
                simulationSpeed === speed
                  ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-400">Space</kbd>
          <span>Play/Pause</span>
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-400">S</kbd>
          <span>Step</span>
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-400">R</kbd>
          <span>Reset</span>
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-400">?</kbd>
          <span>Help</span>
        </span>
      </div>
    </div>
  );
}
