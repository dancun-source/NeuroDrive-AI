import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Radio, Gauge, Share2, Rocket, Menu } from 'lucide-react';
import { FleetStats } from '../types';

interface HeaderProps {
  stats: FleetStats;
  isRunning: boolean;
  onShare?: () => void;
  onUpgrade?: () => void;
}

export function Header({ stats, isRunning, onShare, onUpgrade }: HeaderProps) {
  const [time, setTime] = useState(new Date());
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'NeuroDrive AI',
        text: 'Check out NeuroDrive AI - self-learning vehicle ecosystem!',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
    onShare?.();
  };

  return (
    <header className="glass-card px-6 py-4 flex items-center justify-between relative">
      {/* Left section - Logo & Title */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl blur-lg opacity-50" />
          <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center border border-white/20">
            <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="12" fill="white" />
              <circle cx="25" cy="30" r="6" fill="white" opacity="0.8" />
              <circle cx="75" cy="30" r="6" fill="white" opacity="0.8" />
              <circle cx="25" cy="70" r="6" fill="white" opacity="0.8" />
              <circle cx="75" cy="70" r="6" fill="white" opacity="0.8" />
              <line x1="50" y1="50" x2="25" y2="30" stroke="white" strokeWidth="3" opacity="0.6" />
              <line x1="50" y1="50" x2="75" y2="30" stroke="white" strokeWidth="3" opacity="0.6" />
              <line x1="50" y1="50" x2="25" y2="70" stroke="white" strokeWidth="3" opacity="0.6" />
              <line x1="50" y1="50" x2="75" y2="70" stroke="white" strokeWidth="3" opacity="0.6" />
            </svg>
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-[#0a0a1a] animate-pulse" />
        </div>
        <div>
          <h1 className="font-orbitron text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            NeuroDrive AI
          </h1>
          <p className="text-xs text-gray-400 font-rajdhani">
            Autonomous Decision Making Platform
          </p>
        </div>
      </div>

      {/* Center section - Status Indicators */}
      <div className="hidden lg:flex items-center gap-4">
        <StatusIndicator
          icon={<Activity className="w-4 h-4" />}
          label="Fleet"
          value={`${stats.totalVehicles}`}
          color="cyan"
          pulse={isRunning}
        />
        <StatusIndicator
          icon={<Radio className="w-4 h-4" />}
          label="Negotiations"
          value={`${stats.totalNegotiations}`}
          color="purple"
        />
        <StatusIndicator
          icon={<Gauge className="w-4 h-4" />}
          label="Efficiency"
          value={`${stats.fleetEfficiencyScore.toFixed(0)}%`}
          color="green"
        />
        <StatusIndicator
          icon={<AlertTriangle className="w-4 h-4" />}
          label="Alerts"
          value={`${stats.activeEmergencies}`}
          color={stats.activeEmergencies > 0 ? 'red' : 'green'}
          pulse={stats.activeEmergencies > 0}
        />
      </div>

      {/* Right section - Actions & Status */}
      <div className="flex items-center gap-3">
        {/* Upgrade Button */}
        <button
          onClick={onUpgrade}
          className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 hover:border-cyan-500/60 transition-all duration-300 group"
        >
          <Rocket className="w-4 h-4 text-cyan-400 group-hover:animate-bounce" />
          <span className="text-sm font-medium text-cyan-400 hidden lg:inline">Upgrade</span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
        >
          <Share2 className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-400 hidden lg:inline">Share</span>
        </button>

        {/* Live Clock */}
        <div className="glass-card px-4 py-2 rounded-lg bg-black/30 hidden xl:block">
          <div className="text-[10px] text-gray-400 uppercase tracking-wider text-center">System Time</div>
          <div className="font-orbitron text-lg text-cyan-400 text-center">
            {time.toLocaleTimeString()}
          </div>
        </div>

        {/* Connection Status */}
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
          isRunning 
            ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50' 
            : 'bg-gray-500/20 border border-gray-500/50'
        }`}>
          <div className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-green-400 animate-pulse shadow-lg shadow-green-400/50' : 'bg-gray-400'}`} />
          <span className={`text-sm font-bold hidden sm:inline ${isRunning ? 'text-green-400' : 'text-gray-400'}`}>
            {isRunning ? '● LIVE' : '○ PAUSED'}
          </span>
        </div>

        {/* Mobile Menu */}
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="lg:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
        >
          <Menu className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {showMenu && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 glass-card z-50 lg:hidden">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-black/30 rounded-lg text-center">
              <div className="text-2xl font-bold text-cyan-400">{stats.totalVehicles}</div>
              <div className="text-xs text-gray-500">Vehicles</div>
            </div>
            <div className="p-3 bg-black/30 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-400">{stats.totalNegotiations}</div>
              <div className="text-xs text-gray-500">Negotiations</div>
            </div>
            <div className="p-3 bg-black/30 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-400">{stats.fleetEfficiencyScore.toFixed(0)}%</div>
              <div className="text-xs text-gray-500">Efficiency</div>
            </div>
            <div className="p-3 bg-black/30 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-400">{stats.learningIterations}</div>
              <div className="text-xs text-gray-500">AI Learning</div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

interface StatusIndicatorProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: 'cyan' | 'purple' | 'green' | 'red' | 'orange';
  pulse?: boolean;
}

function StatusIndicator({ icon, label, value, color, pulse }: StatusIndicatorProps) {
  const colorClasses = {
    cyan: 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5',
    purple: 'text-purple-400 border-purple-400/30 bg-purple-400/5',
    green: 'text-green-400 border-green-400/30 bg-green-400/5',
    red: 'text-red-400 border-red-400/30 bg-red-400/5',
    orange: 'text-orange-400 border-orange-400/30 bg-orange-400/5',
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${colorClasses[color]} ${pulse ? 'animate-pulse' : ''}`}>
      <div className="opacity-70">{icon}</div>
      <div className="text-xs">
        <div className="text-gray-400">{label}</div>
        <div className="font-bold font-orbitron">{value}</div>
      </div>
    </div>
  );
}
