import { useState, useEffect, useRef, useCallback } from 'react';
import { Eye, Trash2, Palette } from 'lucide-react';

interface TrailPoint {
  x: number;
  y: number;
  timestamp: number;
}

interface VehicleTrail {
  vehicleId: string;
  color: string;
  points: TrailPoint[];
}

interface VehicleTrailsProps {
  isActive: boolean;
}

export function VehicleTrails({ isActive }: VehicleTrailsProps) {
  const [showAll, setShowAll] = useState(true);
  const [trailStyle, setTrailStyle] = useState<'line' | 'dotted' | 'gradient'>('gradient');
  const trailsRef = useRef<VehicleTrail[]>([]);
  const [renderKey, setRenderKey] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  const clearTrails = useCallback(() => {
    trailsRef.current = [];
    setRenderKey(k => k + 1);
  }, []);

  useEffect(() => {
    if (!isActive) {
      trailsRef.current = [];
    }
  }, [isActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const now = Date.now();
      const trailList = trailsRef.current;

      trailList.forEach(trail => {
        if (trail.points.length < 2) return;

        ctx.beginPath();
        ctx.moveTo(trail.points[0].x, trail.points[0].y);

        if (trailStyle === 'line') {
          for (let i = 1; i < trail.points.length; i++) {
            ctx.lineTo(trail.points[i].x, trail.points[i].y);
          }
          ctx.strokeStyle = trail.color;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.7;
          ctx.stroke();
        } else if (trailStyle === 'dotted') {
          for (let i = 0; i < trail.points.length; i += 3) {
            const p = trail.points[i];
            const age = now - p.timestamp;
            const alpha = Math.max(0.1, 1 - age / 60000);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = trail.color;
            ctx.globalAlpha = alpha;
            ctx.fill();
          }
        } else {
          for (let i = 1; i < trail.points.length; i++) {
            const p = trail.points[i];
            const prevP = trail.points[i - 1];
            const age = now - p.timestamp;
            const alpha = Math.max(0.05, 0.8 - age / 60000);

            ctx.beginPath();
            ctx.moveTo(prevP.x, prevP.y);
            ctx.lineTo(p.x, p.y);

            const gradient = ctx.createLinearGradient(prevP.x, prevP.y, p.x, p.y);
            gradient.addColorStop(0, trail.color + Math.round(alpha * 0.5 * 255).toString(16).padStart(2, '0'));
            gradient.addColorStop(1, trail.color + Math.round(alpha * 255).toString(16).padStart(2, '0'));

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 1;
            ctx.stroke();
          }
        }

        ctx.globalAlpha = 1;
      });

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [trailStyle, showAll, renderKey]);

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Eye className="w-4 h-4 text-cyan-400" />
          VEHICLE TRAILS
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={clearTrails}
            className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-red-400 transition-colors"
            title="Clear trails"
          >
            <Trash2 className="w-3 h-3" />
          </button>
          <button
            onClick={() => setShowAll(!showAll)}
            className={`px-2 py-1 rounded text-[10px] ${showAll ? 'bg-cyan-500/30 text-cyan-400' : 'bg-white/10 text-gray-400'}`}
          >
            {showAll ? 'All' : 'Selected'}
          </button>
        </div>
      </div>

      <div className="flex gap-1 mb-3">
        {(['line', 'dotted', 'gradient'] as const).map(style => (
          <button
            key={style}
            onClick={() => setTrailStyle(style)}
            className={`flex-1 p-2 rounded text-[10px] capitalize transition-all ${
              trailStyle === style ? 'bg-purple-500/30 text-purple-400 border border-purple-500/50' : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {style}
          </button>
        ))}
      </div>

      <div className="relative h-32 bg-black/20 rounded-lg overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-gray-500">Enable trails to see paths</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500">
        <Palette className="w-3 h-3 text-gray-400" />
        <span>Trails fade after 60 seconds</span>
      </div>
    </div>
  );
}

export function useVehicleTrails(
  vehicles: { id: string; location: { x?: number; y?: number } }[],
  isActive: boolean,
  colors: string[] = []
) {
  const trailsRef = useRef<Map<string, VehicleTrail>>(new Map());
  const prevLocations = useRef<Map<string, { x: number; y: number }>>(new Map());

  useEffect(() => {
    if (!isActive) {
      trailsRef.current.clear();
      return;
    }

    const now = Date.now();

    vehicles.forEach((vehicle, idx) => {
      const x = vehicle.location.x ?? 0;
      const y = vehicle.location.y ?? 0;

      if (x === 0 && y === 0) return;

      const prevLoc = prevLocations.current.get(vehicle.id);
      if (prevLoc && (prevLoc.x !== x || prevLoc.y !== y)) {
        const existing = trailsRef.current.get(vehicle.id) || {
          vehicleId: vehicle.id,
          color: colors[idx % colors.length] || `hsl(${(idx * 30) % 360}, 70%, 60%)`,
          points: [],
        };

        const newPoint: TrailPoint = { x, y, timestamp: now };
        const newPoints = [...existing.points, newPoint].slice(-100);

        trailsRef.current.set(vehicle.id, { ...existing, points: newPoints });
      }

      prevLocations.current.set(vehicle.id, { x, y });
    });

    trailsRef.current.forEach((trail, id) => {
      const lastPoint = trail.points[trail.points.length - 1];
      if (lastPoint && now - lastPoint.timestamp > 120000) {
        trailsRef.current.delete(id);
      }
    });
  }, [vehicles, isActive, colors]);

  return Array.from(trailsRef.current.values());
}
