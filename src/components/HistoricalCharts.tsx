import { useState, useEffect, useRef } from 'react';
import { TrendingUp, Clock, Activity, BarChart3, RefreshCw } from 'lucide-react';
import { mqttService } from '../services/MQTTService';

export function HistoricalCharts() {
  const [timeRange, setTimeRange] = useState<'1m' | '5m' | '15m' | '1h'>('5m');
  const [chartData, setChartData] = useState<{
    timestamps: number[];
    fuel: number[];
    speed: number[];
    temperature: number[];
    alerts: number[];
  }>({ timestamps: [], fuel: [], speed: [], temperature: [], alerts: [] });
  const [stats, setStats] = useState({
    avgSpeed: 0,
    avgFuel: 0,
    avgTemp: 0,
    totalAlerts: 0,
  });

  useEffect(() => {
    const history = mqttService.getTelemetryHistory();
    
    const rangeMs = {
      '1m': 60000,
      '5m': 300000,
      '15m': 900000,
      '1h': 3600000,
    }[timeRange];

    const cutoff = Date.now() - rangeMs;
    const filtered = history.filter(h => h.timestamp > cutoff);

    const chartPoints = Math.min(50, filtered.length);
    const step = Math.max(1, Math.floor(filtered.length / chartPoints));
    const sampled = filtered.filter((_, i) => i % step === 0).slice(-chartPoints);

    const timestamps = sampled.map(h => h.timestamp);
    const fuel = sampled.map(h => h.engine.fuelLevel);
    const speed = sampled.map(h => h.gps.speed);
    const temperature = sampled.map(h => h.engine.temperature);

    const alerts = mqttService.getAlerts();
    const alertCounts: number[] = [];
    let alertSum = 0;
    sampled.forEach((_, i) => {
      alertSum = alerts.filter(a => a.timestamp <= timestamps[i]).length;
      alertCounts.push(alertSum);
    });

    setChartData({ timestamps, fuel, speed, temperature, alerts: alertCounts });

    if (sampled.length > 0) {
      setStats({
        avgSpeed: speed.reduce((a, b) => a + b, 0) / speed.length,
        avgFuel: fuel.reduce((a, b) => a + b, 0) / fuel.length,
        avgTemp: temperature.reduce((a, b) => a + b, 0) / temperature.length,
        totalAlerts: alerts.length,
      });
    }
  }, [timeRange]);

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-cyan-400" />
          HISTORICAL ANALYTICS
        </h3>
        <button
          onClick={() => setTimeRange(timeRange)}
          className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-cyan-400"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>

      <div className="flex gap-1 mb-3">
        {(['1m', '5m', '15m', '1h'] as const).map(range => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`flex-1 px-2 py-1 rounded text-[10px] transition-all ${
              timeRange === range
                ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50'
                : 'bg-white/5 text-gray-500 hover:bg-white/10'
            }`}
          >
            {range}
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-black/20 rounded-lg p-2">
          <div className="text-[10px] text-gray-500 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Avg Speed
          </div>
          <div className="text-lg font-mono text-cyan-400">{stats.avgSpeed.toFixed(0)}</div>
          <div className="text-[10px] text-gray-500">km/h</div>
        </div>
        <div className="bg-black/20 rounded-lg p-2">
          <div className="text-[10px] text-gray-500 flex items-center gap-1">
            <Activity className="w-3 h-3" /> Avg Fuel
          </div>
          <div className="text-lg font-mono text-green-400">{stats.avgFuel.toFixed(0)}%</div>
          <div className="text-[10px] text-gray-500">level</div>
        </div>
        <div className="bg-black/20 rounded-lg p-2">
          <div className="text-[10px] text-gray-500 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Avg Temp
          </div>
          <div className="text-lg font-mono text-yellow-400">{stats.avgTemp.toFixed(0)}°</div>
          <div className="text-[10px] text-gray-500">celsius</div>
        </div>
        <div className="bg-black/20 rounded-lg p-2">
          <div className="text-[10px] text-gray-500 flex items-center gap-1">
            <Activity className="w-3 h-3" /> Alerts
          </div>
          <div className="text-lg font-mono text-red-400">{stats.totalAlerts}</div>
          <div className="text-[10px] text-gray-500">triggered</div>
        </div>
      </div>

      {/* Mini Charts */}
      <div className="space-y-2">
        <div>
          <div className="text-[10px] text-gray-500 mb-1">Speed (km/h)</div>
          <MiniChart data={chartData.speed} color="#06b6d4" max={150} />
        </div>
        <div>
          <div className="text-[10px] text-gray-500 mb-1">Fuel (%)</div>
          <MiniChart data={chartData.fuel} color="#22c55e" max={100} />
        </div>
        <div>
          <div className="text-[10px] text-gray-500 mb-1">Temperature (°C)</div>
          <MiniChart data={chartData.temperature} color="#f59e0b" max={120} />
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-500">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {chartData.timestamps.length} data points
        </span>
        <span>Updated: {new Date().toLocaleTimeString()}</span>
      </div>
    </div>
  );
}

function MiniChart({ data, color, max }: { data: number[]; color: string; max: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || data.length < 2) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 260;
    canvas.height = 40;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    data.forEach((value, i) => {
      const x = (i / (data.length - 1)) * canvas.width;
      const y = canvas.height - (value / max) * canvas.height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.beginPath();
    ctx.fillStyle = color + '20';
    ctx.moveTo(0, canvas.height);
    data.forEach((value, i) => {
      const x = (i / (data.length - 1)) * canvas.width;
      const y = canvas.height - (value / max) * canvas.height;
      if (i === 0) ctx.moveTo(x, canvas.height);
      ctx.lineTo(x, y);
    });
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
  }, [data, color, max]);

  if (data.length < 2) {
    return <div className="h-10 bg-black/20 rounded flex items-center justify-center text-xs text-gray-500">No data</div>;
  }

  return <canvas ref={canvasRef} className="w-full h-10 rounded" />;
}
