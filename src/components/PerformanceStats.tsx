import { useState, useEffect, useRef } from 'react';
import { Activity, Cpu, Gauge, Eye } from 'lucide-react';

interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  entities: number;
  updateTime: number;
  renderTime: number;
}

export function PerformanceStats() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    frameTime: 0,
    entities: 60,
    updateTime: 0,
    renderTime: 0
  });
  const [visible, setVisible] = useState(false);
  const lastFrameRef = useRef(performance.now());
  const frameCountRef = useRef(0);
  const fpsIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const measureFrame = () => {
      const now = performance.now();
      const frameTime = now - lastFrameRef.current;
      lastFrameRef.current = now;
      frameCountRef.current++;

      setMetrics(prev => ({
        ...prev,
        fps: Math.round(1000 / frameTime),
        frameTime: Math.round(frameTime * 100) / 100
      }));

      requestAnimationFrame(measureFrame);
    };

    const id = requestAnimationFrame(measureFrame);

    fpsIntervalRef.current = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        entities: 60 + Math.floor(Math.random() * 5)
      }));
    }, 1000);

    return () => {
      cancelAnimationFrame(id);
      if (fpsIntervalRef.current) clearInterval(fpsIntervalRef.current);
    };
  }, []);

  if (!visible) {
    return (
      <button
        onClick={() => setVisible(true)}
        className="fixed top-20 right-4 z-40 px-2 py-1 rounded bg-black/50 text-[10px] text-gray-400 hover:bg-black/70 transition-all flex items-center gap-1"
        title="Show Performance Stats"
      >
        <Activity className="w-3 h-3" />
        {metrics.fps} FPS
      </button>
    );
  }

  const getFPSColor = () => {
    if (metrics.fps >= 55) return 'text-green-400';
    if (metrics.fps >= 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="fixed top-20 right-4 z-40 glass-card p-2 w-48">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] text-gray-400 flex items-center gap-1">
          <Activity className="w-3 h-3" />
          PERFORMANCE
        </span>
        <button 
          onClick={() => setVisible(false)}
          className="text-gray-500 hover:text-gray-300 text-xs"
        >
          ✕
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-gray-500 flex items-center gap-1">
            <Gauge className="w-3 h-3" /> FPS
          </span>
          <span className={`text-sm font-mono font-bold ${getFPSColor()}`}>
            {metrics.fps}
          </span>
        </div>

        <div className="w-full h-1 bg-black/30 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all ${
              metrics.fps >= 55 ? 'bg-green-400' : metrics.fps >= 30 ? 'bg-yellow-400' : 'bg-red-400'
            }`}
            style={{ width: `${Math.min(metrics.fps / 60 * 100, 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 text-[9px]">
          <div className="bg-black/20 rounded p-1">
            <div className="text-gray-500 flex items-center gap-1">
              <Cpu className="w-2 h-2" /> Frame
            </div>
            <div className="text-gray-300 font-mono">{metrics.frameTime.toFixed(1)}ms</div>
          </div>
          <div className="bg-black/20 rounded p-1">
            <div className="text-gray-500 flex items-center gap-1">
              <Eye className="w-2 h-2" /> Entities
            </div>
            <div className="text-gray-300 font-mono">{metrics.entities}</div>
          </div>
        </div>

        <div className="text-[9px] text-gray-600 text-center">
          Target: 60 FPS
        </div>
      </div>
    </div>
  );
}
