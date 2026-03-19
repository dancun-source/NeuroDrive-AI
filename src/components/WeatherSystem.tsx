import { useRef, useEffect } from 'react';

interface WeatherSystemProps {
  weatherCondition: 'clear' | 'rain' | 'fog' | 'snow' | 'storm';
  intensity: number;
  onWeatherChange: (condition: 'clear' | 'rain' | 'fog' | 'snow' | 'storm') => void;
}

const RAIN_DROPS = 200;
const SNOWFLAKES = 150;
const FOG_PARTICLES = 100;

export function WeatherSystem({ weatherCondition, intensity, onWeatherChange }: WeatherSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<{ x: number; y: number; speed: number; size: number; opacity: number }[]>([]);
  const animationRef = useRef<number>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const initParticles = () => {
      particlesRef.current = [];
      const count = weatherCondition === 'rain' ? RAIN_DROPS : weatherCondition === 'snow' ? SNOWFLAKES : FOG_PARTICLES;
      
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: weatherCondition === 'rain' ? 8 + Math.random() * 12 : 
                 weatherCondition === 'snow' ? 1 + Math.random() * 3 : 0,
          size: weatherCondition === 'rain' ? 1 + Math.random() * 2 :
                 weatherCondition === 'snow' ? 2 + Math.random() * 4 : 50 + Math.random() * 100,
          opacity: 0.3 + Math.random() * 0.5,
        });
      }
    };
    initParticles();

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (weatherCondition === 'rain') {
        particlesRef.current.forEach(p => {
          p.y += p.speed * (intensity / 100);
          p.x += 2;
          
          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }
          if (p.x > canvas.width) {
            p.x = 0;
          }

          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 3, p.y + 15);
          ctx.strokeStyle = `rgba(100, 150, 255, ${p.opacity * (intensity / 100)})`;
          ctx.lineWidth = p.size;
          ctx.stroke();
        });

        particlesRef.current.forEach(p => {
          const ripple = Math.sin(Date.now() / 500 + p.x) * 2;
          ctx.beginPath();
          ctx.arc(p.x % canvas.width, (p.y + 50) % canvas.height, 8 + ripple, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(100, 150, 255, ${0.2 * (intensity / 100)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      if (weatherCondition === 'snow') {
        particlesRef.current.forEach(p => {
          p.y += p.speed * (intensity / 100);
          p.x += Math.sin(Date.now() / 1000 + p.y) * 0.5;
          
          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity * (intensity / 100)})`;
          ctx.fill();

          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + Math.cos(angle) * p.size * 2, p.y + Math.sin(angle) * p.size * 2);
          }
          ctx.strokeStyle = `rgba(200, 220, 255, ${0.3 * (intensity / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        });
      }

      if (weatherCondition === 'fog') {
        particlesRef.current.forEach((p, i) => {
          p.x += Math.sin(Date.now() / 2000 + i) * 0.3;
          p.y += Math.cos(Date.now() / 3000 + i) * 0.2;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (intensity / 100), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200, 200, 200, ${0.1 * (intensity / 100)})`;
          ctx.fill();
        });
      }

      if (weatherCondition === 'storm') {
        particlesRef.current.forEach(p => {
          p.y += p.speed * 2 * (intensity / 100);
          p.x += 4;
          
          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }

          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 5, p.y + 20);
          ctx.strokeStyle = `rgba(80, 120, 200, ${p.opacity * (intensity / 100)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        });

        if (Math.random() > 0.995) {
          const lightningX = Math.random() * canvas.width;
          ctx.beginPath();
          ctx.moveTo(lightningX, 0);
          let ly = 0;
          while (ly < canvas.height * 0.6) {
            ly += 30 + Math.random() * 40;
            ctx.lineTo(lightningX + (Math.random() - 0.5) * 60, ly);
          }
          ctx.strokeStyle = 'rgba(255, 255, 200, 0.9)';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.strokeStyle = 'rgba(200, 200, 255, 0.5)';
          ctx.lineWidth = 8;
          ctx.stroke();
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [weatherCondition, intensity]);

  const weatherTypes: { id: typeof weatherCondition; label: string; icon: string; color: string }[] = [
    { id: 'clear', label: 'Clear', icon: '☀️', color: 'bg-yellow-500' },
    { id: 'rain', label: 'Rain', icon: '🌧️', color: 'bg-blue-500' },
    { id: 'snow', label: 'Snow', icon: '❄️', color: 'bg-cyan-400' },
    { id: 'fog', label: 'Fog', icon: '🌫️', color: 'bg-gray-400' },
    { id: 'storm', label: 'Storm', icon: '⛈️', color: 'bg-purple-600' },
  ];

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <span className="text-lg">{weatherTypes.find(w => w.id === weatherCondition)?.icon}</span>
          WEATHER SYSTEM
        </h3>
        <span className="text-xs text-gray-500">Intensity: {intensity}%</span>
      </div>

      <div className="flex gap-2 mb-3">
        {weatherTypes.map(weather => (
          <button
            key={weather.id}
            onClick={() => onWeatherChange(weather.id)}
            className={`flex-1 p-2 rounded-lg flex flex-col items-center transition-all ${
              weatherCondition === weather.id
                ? `${weather.color} text-white`
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            <span className="text-lg">{weather.icon}</span>
            <span className="text-[10px] mt-1">{weather.label}</span>
          </button>
        ))}
      </div>

      <div className="relative h-20 rounded-lg overflow-hidden bg-black/30">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs text-white/50">
            {weatherCondition === 'clear' && 'Perfect driving conditions'}
            {weatherCondition === 'rain' && 'Reduced visibility & wet roads'}
            {weatherCondition === 'snow' && 'Icy conditions, drive carefully'}
            {weatherCondition === 'fog' && 'Limited visibility ahead'}
            {weatherCondition === 'storm' && 'Severe weather, seek shelter'}
          </span>
        </div>
      </div>

      <input
        type="range"
        min="10"
        max="100"
        value={intensity}
        onChange={() => {}}
        className="w-full mt-2 accent-blue-500"
      />
    </div>
  );
}
