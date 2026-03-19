import { useState, useEffect } from 'react';
import { Sun, Moon, Sunrise, Sunset, Clock } from 'lucide-react';

type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

interface DayNightCycleProps {
  isActive: boolean;
  onTimeChange: (time: TimeOfDay) => void;
}

const TIME_STAGES: { time: TimeOfDay; label: string; icon: React.ReactNode; duration: number }[] = [
  { time: 'dawn', label: 'Dawn', icon: <Sunrise className="w-4 h-4" />, duration: 5000 },
  { time: 'day', label: 'Day', icon: <Sun className="w-4 h-4" />, duration: 20000 },
  { time: 'dusk', label: 'Dusk', icon: <Sunset className="w-4 h-4" />, duration: 5000 },
  { time: 'night', label: 'Night', icon: <Moon className="w-4 h-4" />, duration: 15000 },
];

export function DayNightCycle({ isActive, onTimeChange }: DayNightCycleProps) {
  const [currentTime, setCurrentTime] = useState<TimeOfDay>('day');
  const [cycleSpeed, setCycleSpeed] = useState(1);
  const [simulatedHour, setSimulatedHour] = useState(12);

  useEffect(() => {
    if (!isActive) return;

    const currentStage = TIME_STAGES.find(t => t.time === currentTime);
    if (!currentStage) return;

    const timer = setTimeout(() => {
      const currentIdx = TIME_STAGES.findIndex(t => t.time === currentTime);
      const nextIdx = (currentIdx + 1) % TIME_STAGES.length;
      const nextTime = TIME_STAGES[nextIdx].time;
      setCurrentTime(nextTime);
      onTimeChange(nextTime);

      const hours = [6, 12, 18, 24];
      setSimulatedHour(hours[nextIdx]);
    }, currentStage.duration / cycleSpeed);

    return () => clearTimeout(timer);
  }, [currentTime, isActive, cycleSpeed, onTimeChange]);

  const getSkyColors = (time: TimeOfDay): { from: string; to: string; ambient: string } => {
    switch (time) {
      case 'dawn':
        return { from: '#1a1a2e', to: '#ff7e5f', ambient: '#feb47b' };
      case 'day':
        return { from: '#4facfe', to: '#00f2fe', ambient: '#ffffff' };
      case 'dusk':
        return { from: '#2c3e50', to: '#fd746c', ambient: '#ff9966' };
      case 'night':
        return { from: '#0f0c29', to: '#302b63', ambient: '#24243e' };
    }
  };

  const getLightingIntensity = (time: TimeOfDay): number => {
    switch (time) {
      case 'dawn': return 0.3;
      case 'day': return 1;
      case 'dusk': return 0.4;
      case 'night': return 0.1;
    }
  };

  const skyColors = getSkyColors(currentTime);
  const lightingIntensity = getLightingIntensity(currentTime);

  const currentStage = TIME_STAGES.find(t => t.time === currentTime);

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Clock className="w-4 h-4 text-yellow-400" />
          DAY/NIGHT CYCLE
        </h3>
        <div className="flex items-center gap-2">
          {currentStage?.icon}
          <span className="text-xs text-gray-300">{currentStage?.label}</span>
          <span className="text-xs text-gray-500">({simulatedHour}:00)</span>
        </div>
      </div>

      <div className="relative h-16 rounded-lg overflow-hidden mb-3" style={{ background: `linear-gradient(to bottom, ${skyColors.from}, ${skyColors.to})` }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl mb-1">
              {currentTime === 'dawn' && '🌅'}
              {currentTime === 'day' && '☀️'}
              {currentTime === 'dusk' && '🌇'}
              {currentTime === 'night' && '🌙'}
            </div>
            <span className="text-xs text-white/80">{simulatedHour}:00</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-2 bg-black/20">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-400 transition-all duration-1000"
            style={{ width: `${lightingIntensity * 100}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-gray-500 mb-2">
        <span>Lighting: {Math.round(lightingIntensity * 100)}%</span>
        <span>Speed: {cycleSpeed}x</span>
      </div>

      <input
        type="range"
        min="1"
        max="10"
        value={cycleSpeed}
        onChange={(e) => setCycleSpeed(Number(e.target.value))}
        className="w-full accent-yellow-500 mb-2"
      />

      <div className="grid grid-cols-4 gap-1">
        {TIME_STAGES.map(stage => (
          <button
            key={stage.time}
            onClick={() => {
              setCurrentTime(stage.time);
              onTimeChange(stage.time);
              const hours = [6, 12, 18, 24];
              setSimulatedHour(hours[TIME_STAGES.findIndex(t => t.time === stage.time)]);
            }}
            className={`p-2 rounded-lg flex flex-col items-center transition-all ${
              currentTime === stage.time
                ? 'bg-white/20 text-white border border-white/30'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {stage.icon}
            <span className="text-[9px] mt-1">{stage.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-3 text-[10px] text-gray-500">
        <Sun className="w-3 h-3 text-yellow-400" />
        <span>Night mode shows headlights & street lights</span>
      </div>
    </div>
  );
}

export function useDayNightCycle(time: TimeOfDay) {
  const [colors, setColors] = useState({ sky: '#4facfe', ambient: '#ffffff', map: '#2d5a27' });

  useEffect(() => {
    switch (time) {
      case 'dawn':
        setColors({ sky: '#ff7e5f', ambient: '#feb47b', map: '#3d6b35' });
        break;
      case 'day':
        setColors({ sky: '#4facfe', ambient: '#ffffff', map: '#2d5a27' });
        break;
      case 'dusk':
        setColors({ sky: '#fd746c', ambient: '#ff9966', map: '#2a5a25' });
        break;
      case 'night':
        setColors({ sky: '#0f0c29', ambient: '#24243e', map: '#1a3d1a' });
        break;
    }
  }, [time]);

  return colors;
}
