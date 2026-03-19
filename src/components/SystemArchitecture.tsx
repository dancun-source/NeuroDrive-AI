import { 
  Brain, 
  Radio, 
  Car, 
  Fuel, 
  Route,
  Shield,
  TrendingUp,
  Zap
} from 'lucide-react';

interface SystemArchitectureProps {
  isAnimated?: boolean;
}

export function SystemArchitecture({ isAnimated = true }: SystemArchitectureProps) {
  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-br from-[#0a0a1a] to-[#1a1a3a] rounded-xl p-8">
      {/* Central AI Core */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
        <div className={`relative ${isAnimated ? 'animate-pulse' : ''}`}>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full blur-xl opacity-50" />
          <div className="relative w-32 h-32 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-full flex items-center justify-center border-2 border-white/20">
            <Brain className="w-16 h-16 text-white" />
          </div>
          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
            <span className="font-orbitron text-sm text-cyan-400 font-bold">AI ENGINE</span>
          </div>
        </div>
      </div>

      {/* Surrounding Modules */}
      <ModuleNode 
        icon={<Car className="w-6 h-6" />}
        label="Fleet Manager"
        position="top-8 left-1/2 -translate-x-1/2"
        color="green"
        isAnimated={isAnimated}
      />
      
      <ModuleNode 
        icon={<Fuel className="w-6 h-6" />}
        label="Fuel Optimizer"
        position="top-1/2 left-8 -translate-y-1/2"
        color="orange"
        isAnimated={isAnimated}
      />
      
      <ModuleNode 
        icon={<Route className="w-6 h-6" />}
        label="Route Planner"
        position="top-1/2 right-8 -translate-y-1/2"
        color="purple"
        isAnimated={isAnimated}
      />
      
      <ModuleNode 
        icon={<Radio className="w-6 h-6" />}
        label="Negotiation"
        position="bottom-8 left-1/4 -translate-x-1/2"
        color="cyan"
        isAnimated={isAnimated}
      />
      
      <ModuleNode 
        icon={<TrendingUp className="w-6 h-6" />}
        label="Traffic Predictor"
        position="bottom-8 right-1/4 translate-x-1/2"
        color="red"
        isAnimated={isAnimated}
      />

      {/* Connection Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#00f0ff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        
        {/* Animated data flow lines */}
        <g className={isAnimated ? 'animate-pulse' : ''}>
          <line x1="50%" y1="20%" x2="50%" y2="40%" stroke="url(#lineGradient)" strokeWidth="2" strokeDasharray="5,5" />
          <line x1="15%" y1="50%" x2="35%" y2="50%" stroke="url(#lineGradient)" strokeWidth="2" strokeDasharray="5,5" />
          <line x1="65%" y1="50%" x2="85%" y2="50%" stroke="url(#lineGradient)" strokeWidth="2" strokeDasharray="5,5" />
          <line x1="30%" y1="75%" x2="40%" y2="60%" stroke="url(#lineGradient)" strokeWidth="2" strokeDasharray="5,5" />
          <line x1="70%" y1="75%" x2="60%" y2="60%" stroke="url(#lineGradient)" strokeWidth="2" strokeDasharray="5,5" />
        </g>
      </svg>

      {/* Data flow particles */}
      {isAnimated && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-60"
              style={{
                left: `${20 + Math.random() * 60}%`,
                top: `${20 + Math.random() * 60}%`,
                animation: `float ${3 + Math.random() * 2}s ease-in-out infinite`,
                animationDelay: `${i * 0.3}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 glass-card p-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-gray-400">Data Flow</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-purple-400" />
            <span className="text-gray-400">AI Processing</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-3 h-3 text-green-400" />
            <span className="text-gray-400">Secure</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ModuleNodeProps {
  icon: React.ReactNode;
  label: string;
  position: string;
  color: 'cyan' | 'green' | 'orange' | 'purple' | 'red';
  isAnimated?: boolean;
}

function ModuleNode({ icon, label, position, color, isAnimated }: ModuleNodeProps) {
  const colorClasses = {
    cyan: 'from-cyan-500 to-cyan-600 border-cyan-400/50',
    green: 'from-green-500 to-green-600 border-green-400/50',
    orange: 'from-orange-500 to-orange-600 border-orange-400/50',
    purple: 'from-purple-500 to-purple-600 border-purple-400/50',
    red: 'from-red-500 to-red-600 border-red-400/50',
  };

  const glowColors = {
    cyan: 'bg-cyan-500/20',
    green: 'bg-green-500/20',
    orange: 'bg-orange-500/20',
    purple: 'bg-purple-500/20',
    red: 'bg-red-500/20',
  };

  return (
    <div className={`absolute ${position}`}>
      <div className="flex flex-col items-center">
        <div className={`relative ${isAnimated ? 'hover:scale-110 transition-transform' : ''}`}>
          <div className={`absolute inset-0 ${glowColors[color]} rounded-xl blur-lg`} />
          <div className={`relative w-14 h-14 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center border`}>
            {icon}
          </div>
        </div>
        <span className="mt-2 text-xs text-gray-300 font-medium whitespace-nowrap">{label}</span>
      </div>
    </div>
  );
}
