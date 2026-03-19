import { X, Cpu, GitMerge, Fuel, Cloud, Brain, Shield, Zap, Navigation } from 'lucide-react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowItWorksModal({ isOpen, onClose }: HowItWorksModalProps) {
  if (!isOpen) return null;

  const components = [
    {
      icon: <Cpu className="w-6 h-6" />,
      title: 'AI Engine',
      description: 'Predicts traffic patterns, hazards, and fuel consumption using weighted algorithms',
      color: 'cyan',
    },
    {
      icon: <GitMerge className="w-6 h-6" />,
      title: 'Negotiation Engine',
      description: 'Manages vehicle-to-vehicle negotiations at intersections and merges',
      color: 'purple',
    },
    {
      icon: <Fuel className="w-6 h-6" />,
      title: 'Fuel Optimizer',
      description: 'Calculates optimal refueling strategies and speed profiles',
      color: 'orange',
    },
    {
      icon: <Cloud className="w-6 h-6" />,
      title: 'Traffic Predictor',
      description: 'Forecasts congestion windows and detects anomalies',
      color: 'green',
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: 'Self-Learning',
      description: 'Improves predictions based on outcomes, adjusts weights dynamically',
      color: 'pink',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Fleet Manager',
      description: 'Coordinates all vehicles for global optimization',
      color: 'blue',
    },
  ];

  const colorClasses: Record<string, string> = {
    cyan: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    pink: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-orbitron text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            System Architecture
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Architecture Diagram */}
        <div className="bg-black/30 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-center gap-8 mb-8">
            <div className="flex flex-col items-center gap-2">
              <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                <Navigation className="w-12 h-12 text-white" />
              </div>
              <span className="text-sm font-semibold">Vehicles</span>
              <span className="text-xs text-gray-400">8 Connected</span>
            </div>
            
            <div className="flex flex-col items-center">
              <Zap className="w-8 h-8 text-cyan-400 animate-pulse" />
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-purple-400 my-2" />
              <span className="text-xs text-gray-400">Real-time Data</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <Brain className="w-12 h-12 text-white" />
              </div>
              <span className="text-sm font-semibold">AI Core</span>
              <span className="text-xs text-gray-400">Self-Learning</span>
            </div>

            <div className="flex flex-col items-center">
              <Zap className="w-8 h-8 text-green-400 animate-pulse" />
              <div className="w-20 h-1 bg-gradient-to-r from-purple-400 to-green-400 my-2" />
              <span className="text-xs text-gray-400">Optimizations</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-green-500 to-cyan-600 flex items-center justify-center">
                <Shield className="w-12 h-12 text-white" />
              </div>
              <span className="text-sm font-semibold">Fleet Control</span>
              <span className="text-xs text-gray-400">Coordinated</span>
            </div>
          </div>
        </div>

        {/* Components Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {components.map((comp, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl border ${colorClasses[comp.color]}`}
            >
              <div className="flex items-center gap-3 mb-2">
                {comp.icon}
                <span className="font-semibold">{comp.title}</span>
              </div>
              <p className="text-xs text-gray-400">{comp.description}</p>
            </div>
          ))}
        </div>

        {/* Key Features */}
        <div className="bg-black/30 rounded-xl p-4">
          <h3 className="font-orbitron text-sm font-semibold mb-3 text-cyan-400">Key Features</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-gray-300">Real-time traffic prediction</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-gray-300">V2V negotiation protocol</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-gray-300">Fuel optimization algorithms</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-gray-300">Emergency response coordination</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-gray-300">Weather hazard detection</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-gray-300">Self-improving AI models</span>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="btn-primary px-8 py-3 font-orbitron"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
