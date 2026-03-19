import { FleetStats } from '../types';
import { Shield, Fuel, Brain, Timer, Zap, Activity, Target } from 'lucide-react';

interface FleetStatsPanelProps {
  stats: FleetStats;
}

export function FleetStatsPanel({ stats }: FleetStatsPanelProps) {
  return (
    <div className="glass-card p-4 h-full flex flex-col">
      <h3 className="font-orbitron text-sm font-semibold mb-3 flex items-center gap-2">
        <Zap className="w-4 h-4 text-cyan-400" />
        <span className="text-gray-300">Fleet Performance</span>
      </h3>
      
      <div className="grid grid-cols-2 gap-2 flex-1">
        <StatCard
          icon={<Shield className="w-4 h-4" />}
          label="Accidents Prevented"
          value={stats.accidentsPrevented}
          suffix=""
          color="green"
        />
        <StatCard
          icon={<Fuel className="w-4 h-4" />}
          label="Fuel Saved"
          value={stats.fuelSavedPercentage.toFixed(1)}
          suffix="%"
          color="orange"
        />
        <StatCard
          icon={<Timer className="w-4 h-4" />}
          label="Delay Reduction"
          value={stats.delayReduction.toFixed(1)}
          suffix="%"
          color="cyan"
        />
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Efficiency"
          value={stats.fleetEfficiencyScore.toFixed(0)}
          suffix="/100"
          color="purple"
        />
      </div>

      {/* Learning Progress */}
      <div className="mt-3 p-3 bg-black/30 rounded-lg border border-gray-800/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-gray-400">AI Learning</span>
          </div>
          <span className="text-xs text-purple-400 font-bold font-orbitron">
            {stats.learningIterations} iterations
          </span>
        </div>
        <div className="h-2 bg-gray-800/50 rounded-full overflow-hidden">
          <div
            className="h-full learning-bar"
            style={{ width: `${Math.min(100, stats.learningIterations / 10)}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2 text-[10px] text-gray-500">
          <span>Prediction Accuracy</span>
          <span className="text-green-400">{Math.min(99, 70 + stats.learningIterations * 0.2).toFixed(1)}%</span>
        </div>
      </div>

      {/* Average Fuel Gauge */}
      <div className="mt-3 p-3 bg-black/30 rounded-lg border border-gray-800/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Fleet Avg Fuel
          </span>
          <span className={`text-sm font-bold font-orbitron ${
            stats.avgFuel > 50 ? 'text-green-400' :
            stats.avgFuel > 25 ? 'text-orange-400' : 'text-red-400'
          }`}>
            {stats.avgFuel.toFixed(0)}%
          </span>
        </div>
        <div className="h-3 bg-gray-800/50 rounded-full overflow-hidden border border-gray-700/30">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              stats.avgFuel > 50 ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
              stats.avgFuel > 25 ? 'bg-gradient-to-r from-orange-500 to-amber-400' : 'bg-gradient-to-r from-red-500 to-rose-400'
            }`}
            style={{ width: `${stats.avgFuel}%` }}
          />
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  suffix: string;
  color: 'cyan' | 'green' | 'orange' | 'purple' | 'red';
}

function StatCard({ icon, label, value, suffix, color }: StatCardProps) {
  const colorClasses = {
    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    green: 'text-green-400 bg-green-400/10 border-green-400/20',
    orange: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    red: 'text-red-400 bg-red-400/10 border-red-400/20',
  };

  return (
    <div className={`p-3 rounded-lg border ${colorClasses[color]} flex flex-col justify-between`}>
      <div className="flex items-center gap-2 mb-1">
        <div className={`opacity-70`}>{icon}</div>
        <span className="text-[9px] text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-xl font-bold font-orbitron ${colorClasses[color].split(' ')[0]}`}>
        {value}<span className="text-sm ml-1 text-gray-400">{suffix}</span>
      </div>
    </div>
  );
}
