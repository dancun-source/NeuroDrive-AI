import { useState, useEffect } from 'react';
import { Trophy, Medal, Star, Zap, Fuel, Users, Shield } from 'lucide-react';

interface VehicleScore {
  id: string;
  name: string;
  type: string;
  score: number;
  fuelSaved: number;
  passengersDelivered: number;
  accidentsPrevented: number;
  waitTime: number;
  rank: number;
}

interface LeaderboardProps {
  vehicles: {
    id: string;
    name: string;
    type: string;
    fuelLevel: number;
    passengerCount: number;
    distanceTraveled: number;
    status: string;
  }[];
}

export function Leaderboard({ vehicles }: LeaderboardProps) {
  const [scores, setScores] = useState<VehicleScore[]>([]);
  const [sortBy, setSortBy] = useState<'score' | 'fuel' | 'passengers' | 'accidents'>('score');
  const [timeRange, setTimeRange] = useState<'session' | 'minute' | 'hour'>('session');

  useEffect(() => {
    const vehicleScores: VehicleScore[] = vehicles.map((v, idx) => {
      const baseScore = 50 + Math.random() * 50;
      const fuelBonus = v.fuelLevel > 80 ? 20 : v.fuelLevel > 50 ? 10 : 0;
      const statusBonus = v.status === 'moving' ? 15 : v.status === 'emergency' ? 25 : 0;
      const distanceBonus = Math.min(20, v.distanceTraveled / 10);

      return {
        id: v.id,
        name: v.name,
        type: v.type,
        score: Math.round(baseScore + fuelBonus + statusBonus + distanceBonus),
        fuelSaved: Math.round(Math.random() * 15 + 5),
        passengersDelivered: Math.floor(v.distanceTraveled / 50) + idx,
        accidentsPrevented: Math.floor(Math.random() * 3),
        waitTime: Math.floor(Math.random() * 20),
        rank: 0,
      };
    });

    const sorted = vehicleScores.sort((a, b) => {
      switch (sortBy) {
        case 'score': return b.score - a.score;
        case 'fuel': return b.fuelSaved - a.fuelSaved;
        case 'passengers': return b.passengersDelivered - a.passengersDelivered;
        case 'accidents': return b.accidentsPrevented - a.accidentsPrevented;
        default: return 0;
      }
    });

    sorted.forEach((v, i) => v.rank = i + 1);
    setScores(sorted);
  }, [vehicles, sortBy, timeRange]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-4 h-4 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-4 h-4 text-gray-300" />;
    if (rank === 3) return <Medal className="w-4 h-4 text-amber-600" />;
    return <Star className="w-4 h-4 text-gray-500" />;
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      emergency: 'bg-red-500/20 text-red-400',
      car: 'bg-blue-500/20 text-blue-400',
      truck: 'bg-orange-500/20 text-orange-400',
      suv: 'bg-green-500/20 text-green-400',
      van: 'bg-purple-500/20 text-purple-400',
      bus: 'bg-yellow-500/20 text-yellow-400',
    };
    return colors[type] || 'bg-gray-500/20 text-gray-400';
  };

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          LIVE LEADERBOARD
        </h3>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value as 'session' | 'minute' | 'hour')}
          className="bg-black/30 border border-white/20 rounded px-2 py-1 text-[10px] text-gray-400"
        >
          <option value="session">Session</option>
          <option value="minute">Last Min</option>
          <option value="hour">Last Hr</option>
        </select>
      </div>

      <div className="flex gap-1 mb-3">
        {(['score', 'fuel', 'passengers', 'accidents'] as const).map(sort => (
          <button
            key={sort}
            onClick={() => setSortBy(sort)}
            className={`flex-1 px-2 py-1.5 rounded text-[9px] capitalize transition-all ${
              sortBy === sort ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50' : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {sort === 'score' && <Zap className="w-3 h-3 inline mr-1" />}
            {sort === 'fuel' && <Fuel className="w-3 h-3 inline mr-1" />}
            {sort === 'passengers' && <Users className="w-3 h-3 inline mr-1" />}
            {sort === 'accidents' && <Shield className="w-3 h-3 inline mr-1" />}
            {sort}
          </button>
        ))}
      </div>

      <div className="space-y-1 max-h-64 overflow-y-auto">
        {scores.slice(0, 10).map(vehicle => (
          <div
            key={vehicle.id}
            className={`flex items-center gap-2 p-2 rounded-lg transition-all ${
              vehicle.rank <= 3 ? 'bg-white/10' : 'bg-black/20 hover:bg-white/5'
            }`}
          >
            <div className="w-6 flex justify-center">
              {getRankIcon(vehicle.rank)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white truncate">{vehicle.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[8px] capitalize ${getTypeColor(vehicle.type)}`}>
                  {vehicle.type}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[9px] text-gray-500 mt-0.5">
                <span>⚡ {vehicle.fuelSaved}%</span>
                <span>👥 {vehicle.passengersDelivered}</span>
                <span>🛡️ {vehicle.accidentsPrevented}</span>
              </div>
            </div>

            <div className="text-right">
              <div className={`text-sm font-bold ${
                vehicle.rank === 1 ? 'text-yellow-400' : vehicle.rank === 2 ? 'text-gray-300' : vehicle.rank === 3 ? 'text-amber-600' : 'text-gray-400'
              }`}>
                {vehicle.score}
              </div>
              <div className="text-[9px] text-gray-500">pts</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-white/10">
        <div className="flex items-center justify-between text-[10px] text-gray-500">
          <span>Total Score</span>
          <span className="text-cyan-400 font-mono">
            {scores.reduce((sum, v) => sum + v.score, 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
