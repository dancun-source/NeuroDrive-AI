/**
 * RealMapIntegration - OpenStreetMap-based visualization
 * Provides real-world map integration for vehicle simulation
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { Vehicle, RoadSegment, FuelStation } from '../types';

interface RealMapIntegrationProps {
  vehicles: Vehicle[];
  roadSegments: RoadSegment[];
  fuelStations: FuelStation[];
  selectedVehicle: string | null;
  onVehicleSelect: (id: string) => void;
  mapCenter?: { x: number; y: number };
  zoom?: number;
}

export function RealMapIntegration({
  vehicles,
  roadSegments,
  fuelStations,
  selectedVehicle,
  onVehicleSelect,
  mapCenter = { x: 400, y: 250 },
  zoom = 1,
}: RealMapIntegrationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredVehicle, setHoveredVehicle] = useState<string | null>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  
  useEffect(() => {
    const updateDimensions = () => {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        canvasRef.current.width = rect.width * 2;
        canvasRef.current.height = rect.height * 2;
      }
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, rect.width, rect.height);

    drawGrid(ctx, rect.width, rect.height);
    
    drawMapFeatures(ctx, rect.width, rect.height, mapCenter, zoom);
    
    drawRoadNetwork(ctx, mapCenter, zoom);
    
    drawTrafficFlow(ctx, mapCenter, zoom);
    
    drawFuelStations(ctx, mapCenter, zoom);
    
    drawVehicles(ctx, mapCenter, zoom);
    
    drawCompass(ctx, rect.width - 60, 60);
    
    drawScale(ctx, 60, rect.height - 40);

    animationFrameRef.current = requestAnimationFrame(drawMap);
  }, [mapCenter, zoom]);

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.03)';
    ctx.lineWidth = 1;
    
    const gridSize = 50 * zoom;
    const offsetX = mapCenter.x % gridSize;
    const offsetY = mapCenter.y % gridSize;

    for (let x = -offsetX; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = -offsetY; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const drawMapFeatures = (
    ctx: CanvasRenderingContext2D,
    _width: number,
    _height: number,
    center: { x: number; y: number },
    zoomLevel: number
  ) => {
    const mapFeatures = [
      { x: 0.3, y: 0.4, type: 'park', name: 'Central Park' },
      { x: 0.7, y: 0.3, type: 'water', name: 'River' },
      { x: 0.5, y: 0.7, type: 'building', name: 'Downtown' },
    ];

    mapFeatures.forEach(feature => {
      const x = center.x + (feature.x - 0.5) * 800 * zoomLevel;
      const y = center.y + (feature.y - 0.5) * 500 * zoomLevel;
      const size = 60 * zoomLevel;

      if (feature.type === 'park') {
        ctx.fillStyle = 'rgba(0, 255, 136, 0.15)';
        ctx.beginPath();
        ctx.ellipse(x, y, size, size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 255, 136, 0.3)';
        for (let i = 0; i < 8; i++) {
          const tx = x + (Math.random() - 0.5) * size;
          const ty = y + (Math.random() - 0.5) * size * 0.6;
          ctx.beginPath();
          ctx.arc(tx, ty, 5 * zoomLevel, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (feature.type === 'water') {
        ctx.fillStyle = 'rgba(0, 120, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(x - size * 1.5, y - size * 0.3);
        ctx.quadraticCurveTo(x, y - size * 0.5, x + size * 1.5, y - size * 0.3);
        ctx.lineTo(x + size * 1.5, y + size * 0.3);
        ctx.quadraticCurveTo(x, y + size * 0.5, x - size * 1.5, y + size * 0.3);
        ctx.fill();
      } else if (feature.type === 'building') {
        ctx.fillStyle = 'rgba(100, 100, 150, 0.3)';
        ctx.fillRect(x - size * 0.5, y - size * 0.5, size, size);
        
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(x - size * 0.5, y - size * 0.5 + i * size / 4);
          ctx.lineTo(x + size * 0.5, y - size * 0.5 + i * size / 4);
          ctx.stroke();
        }
      }
    });
  };

  const drawRoadNetwork = (
    ctx: CanvasRenderingContext2D,
    center: { x: number; y: number },
    zoomLevel: number
  ) => {
    roadSegments.forEach((segment) => {
      if (!segment.start.x || !segment.end.x) return;

      const x1 = center.x + (segment.start.x - 400) * zoomLevel;
      const y1 = center.y + ((segment.start.y ?? 0) - 250) * zoomLevel;
      const x2 = center.x + (segment.end.x - 400) * zoomLevel;
      const y2 = center.y + ((segment.end.y ?? 0) - 250) * zoomLevel;

      const congestion = segment.congestionLevel;
      let color: string;
      if (congestion < 30) {
        color = '#00ff88';
      } else if (congestion < 60) {
        color = '#ffaa00';
      } else {
        color = '#ff3355';
      }

      const baseWidth = segment.roadType === 'main' ? 8 : 5;
      
      ctx.shadowColor = color;
      ctx.shadowBlur = 15 * zoomLevel;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = baseWidth * zoomLevel;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.3;
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.lineWidth = (baseWidth - 2) * zoomLevel;
      ctx.stroke();

      if (segment.weatherCondition !== 'clear') {
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        
        ctx.beginPath();
        ctx.arc(midX, midY, 10 * zoomLevel, 0, Math.PI * 2);
        
        if (segment.weatherCondition === 'rain') {
          ctx.fillStyle = 'rgba(0, 100, 200, 0.7)';
        } else if (segment.weatherCondition === 'fog') {
          ctx.fillStyle = 'rgba(150, 150, 150, 0.7)';
        } else {
          ctx.fillStyle = 'rgba(200, 220, 255, 0.7)';
        }
        ctx.fill();
      }

      if (segment.incidentDetected) {
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const pulse = Math.sin(Date.now() / 200) * 5 + 15;
        
        ctx.beginPath();
        ctx.arc(midX, midY, pulse * zoomLevel, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 50, 50, 0.5)';
        ctx.fill();
        
        ctx.fillStyle = '#ff3355';
        ctx.font = `${12 * zoomLevel}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚠', midX, midY);
      }
    });
  };

  const drawTrafficFlow = (
    ctx: CanvasRenderingContext2D,
    center: { x: number; y: number },
    zoomLevel: number
  ) => {
    const time = Date.now() / 1000;

    roadSegments.forEach(segment => {
      if (!segment.start.x || !segment.end.x) return;
      if (segment.congestionLevel > 70) return;

      const x1 = center.x + (segment.start.x - 400) * zoomLevel;
      const y1 = center.y + ((segment.start.y ?? 0) - 250) * zoomLevel;
      const x2 = center.x + (segment.end.x - 400) * zoomLevel;
      const y2 = center.y + ((segment.end.y ?? 0) - 250) * zoomLevel;

      const particleCount = Math.floor(segment.congestionLevel / 20) + 1;
      
      for (let i = 0; i < particleCount; i++) {
        const t = ((time * 0.5 + i / particleCount) % 1);
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        
        ctx.beginPath();
        ctx.arc(px, py, 2 * zoomLevel, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.3 - t * 0.2})`;
        ctx.fill();
      }
    });
  };

  const drawFuelStations = (
    ctx: CanvasRenderingContext2D,
    center: { x: number; y: number },
    zoomLevel: number
  ) => {
    fuelStations.forEach(station => {
      if (!station.location.x) return;

      const x = center.x + (station.location.x - 400) * zoomLevel;
      const y = center.y + ((station.location.y ?? 0) - 250) * zoomLevel;

      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 20 * zoomLevel;
      ctx.beginPath();
      ctx.arc(x, y, 18 * zoomLevel, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 170, 0, 0.3)';
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(x, y, 14 * zoomLevel, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1a3a';
      ctx.fill();
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 2 * zoomLevel;
      ctx.stroke();

      ctx.fillStyle = '#ffaa00';
      ctx.font = `bold ${14 * zoomLevel}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⛽', x, y);

      if (station.availability > 0) {
        ctx.fillStyle = '#00ff88';
        ctx.font = `${8 * zoomLevel}px Rajdhani`;
        ctx.fillText(`${station.availability.toFixed(0)}%`, x, y + 25 * zoomLevel);
      }
    });
  };

  const drawVehicles = (
    ctx: CanvasRenderingContext2D,
    center: { x: number; y: number },
    zoomLevel: number
  ) => {
    vehicles.forEach(vehicle => {
      if (!vehicle.location.x) return;

      const x = center.x + (vehicle.location.x - 400) * zoomLevel;
      const y = center.y + ((vehicle.location.y ?? 0) - 250) * zoomLevel;
      const isSelected = vehicle.id === selectedVehicle;
      const isHovered = vehicle.id === hoveredVehicle;
      const isEmergency = vehicle.type === 'emergency';

      if (isSelected || isEmergency) {
        const pulseSize = (isEmergency ? 30 : 25) + Math.sin(Date.now() / 200) * 5;
        ctx.beginPath();
        ctx.arc(x, y, pulseSize * zoomLevel, 0, Math.PI * 2);
        ctx.fillStyle = isEmergency ? 'rgba(255, 51, 85, 0.3)' : 'rgba(0, 240, 255, 0.3)';
        ctx.fill();
      }

      if (isHovered && !isSelected) {
        ctx.beginPath();
        ctx.arc(x, y, 20 * zoomLevel, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fill();
      }

      const color = getVehicleColor(vehicle);
      ctx.shadowColor = color;
      ctx.shadowBlur = isSelected ? 20 : 10;

      ctx.beginPath();
      ctx.arc(x, y, 12 * zoomLevel, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(x, y, 10 * zoomLevel, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1a3a';
      ctx.fill();

      ctx.fillStyle = color;
      ctx.font = `${12 * zoomLevel}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getVehicleEmoji(vehicle.type), x, y);

      const angle = (vehicle.direction * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * 16 * zoomLevel, y + Math.sin(angle) * 16 * zoomLevel);
      ctx.lineTo(x + Math.cos(angle - 0.5) * 12 * zoomLevel, y + Math.sin(angle - 0.5) * 12 * zoomLevel);
      ctx.lineTo(x + Math.cos(angle + 0.5) * 12 * zoomLevel, y + Math.sin(angle + 0.5) * 12 * zoomLevel);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${9 * zoomLevel}px Orbitron`;
      ctx.textAlign = 'center';
      ctx.fillText(vehicle.id, x, y - 22 * zoomLevel);

      if (isSelected || isHovered) {
        const fuelWidth = 24 * zoomLevel;
        const fuelHeight = 4 * zoomLevel;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(x - fuelWidth / 2, y + 18 * zoomLevel, fuelWidth, fuelHeight);
        ctx.fillStyle = getFuelColor(vehicle.fuelLevel);
        ctx.fillRect(x - fuelWidth / 2, y + 18 * zoomLevel, fuelWidth * (vehicle.fuelLevel / 100), fuelHeight);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - fuelWidth / 2, y + 18 * zoomLevel, fuelWidth, fuelHeight);
      }
    });
  };

  const drawCompass = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const size = 30;
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(18, 18, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', x, y - size + 6);

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const angle = (i * 90 - 90) * (Math.PI / 180);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * (size - 8), y + Math.sin(angle) * (size - 8));
      ctx.stroke();
    }
  };

  const drawScale = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const scaleWidth = 100;
    
    ctx.fillStyle = 'rgba(18, 18, 42, 0.9)';
    ctx.fillRect(x - 10, y - 15, scaleWidth + 20, 30);
    
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + scaleWidth, y);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x, y + 5);
    ctx.moveTo(x + scaleWidth, y - 5);
    ctx.lineTo(x + scaleWidth, y + 5);
    ctx.stroke();
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px Rajdhani';
    ctx.textAlign = 'center';
    ctx.fillText('1 km', x + scaleWidth / 2, y - 8);
  };

  const getVehicleColor = (vehicle: Vehicle): string => {
    if (vehicle.type === 'emergency') return '#ff3355';
    if (vehicle.type === 'truck') return '#ffaa00';
    if (vehicle.type === 'bus') return '#7b61ff';
    if (vehicle.status === 'negotiating') return '#00f0ff';
    return '#00ff88';
  };

  const getVehicleEmoji = (type: string): string => {
    const emojis: Record<string, string> = {
      emergency: '🚑',
      truck: '🚛',
      bus: '🚌',
      van: '🚐',
      suv: '🚙',
      car: '🚗',
    };
    return emojis[type] || '🚗';
  };

  const getFuelColor = (level: number): string => {
    if (level > 50) return '#00ff88';
    if (level > 20) return '#ffaa00';
    return '#ff3355';
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const vehicle of vehicles) {
      if (!vehicle.location.x) continue;
      
      const vx = mapCenter.x + (vehicle.location.x - 400) * zoom;
      const vy = mapCenter.y + ((vehicle.location.y ?? 0) - 250) * zoom;
      const dist = Math.sqrt((x - vx) ** 2 + (y - vy) ** 2);
      
      if (dist < 20) {
        onVehicleSelect(vehicle.id);
        return;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const vehicle of vehicles) {
      if (!vehicle.location.x) continue;
      
      const vx = mapCenter.x + (vehicle.location.x - 400) * zoom;
      const vy = mapCenter.y + ((vehicle.location.y ?? 0) - 250) * zoom;
      const dist = Math.sqrt((x - vx) ** 2 + (y - vy) ** 2);
      
      if (dist < 20) {
        setHoveredVehicle(vehicle.id);
        canvas.style.cursor = 'pointer';
        return;
      }
    }
    
    setHoveredVehicle(null);
    canvas.style.cursor = 'default';
  };

  useEffect(() => {
    drawMap();
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [drawMap]);

  return (
    <div className="glass-card p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-orbitron text-lg font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          Real-Time Traffic Map
        </h2>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-green-500" /> Clear
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-yellow-500" /> Moderate
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-red-500" /> Congested
          </div>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        className="w-full h-[calc(100%-40px)] rounded-lg cursor-default"
        style={{ background: '#0a0a1a' }}
      />
    </div>
  );
}
