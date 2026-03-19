import { useRef, useEffect, useMemo } from 'react';
import { Vehicle, RoadSegment, FuelStation } from '../types';

interface MapProps {
  vehicles: Vehicle[];
  roadSegments: RoadSegment[];
  fuelStations: FuelStation[];
  selectedVehicle: string | null;
  onVehicleSelect: (id: string) => void;
  roadNetwork: {
    nodes: { id: number; x: number; y: number }[];
    edges: { from: number; to: number }[];
  };
  ambientVehicles?: { id: string; x: number; y: number; color: string; speed: number }[];
  navigationTarget?: { x: number; y: number } | null;
}

const BRAND_COLORS: Record<string, string> = {
  'EV-001': '#cc0000',    // Tesla
  'TRK-001': '#003478',   // Ford
  'AMB-911': '#ffffff',   // Ambulance
  'BUS-42': '#f4c430',   // School Bus
  'DEL-001': '#232f3e',   // Amazon
  'EV-002': '#002687',    // Hyundai
  'SUV-001': '#1c69d4',  // BMW
  'TAX-001': '#ffd700',   // Toyota Taxi
  'SPR-001': '#00d4aa',   // Mercedes (silver-teal)
  'SUV-002': '#2e7d32',   // Jeep (green)
  'TRK-002': '#d32f2f',  // Toyota (red)
  'LUX-001': '#6a1b9a',  // Hummer (purple)
  'EV-003': '#00a86b',    // Rivian
  'POL-101': '#1a1a2e',   // Police
  'DEL-002': '#ff6600',   // FedEx
  'LUX-002': '#000080',   // Porsche
  'SUV-003': '#1a1a1a',   // Range Rover
  'BUS-15': '#8b0000',    // Prevost Coach
  'EV-004': '#00ccff',    // Lucid
  'TRK-003': '#d32f2f',   // Chevrolet
  'VAN-001': '#ff4500',    // Dodge
  'SUV-004': '#002060',   // Cadillac
  'EV-005': '#1c69d4',    // BMW i4
  'DEL-003': '#ff0000',   // UPS
  'LUX-003': '#006400',   // Bentley
  'SUV-005': '#000000',   // Audi
  'TRK-004': '#002d72',   // Ram
  'EV-006': '#c0c0c0',    // Polestar
  'VAN-002': '#003366',   // Mercedes
  'SUV-006': '#ff0000',   // Toyota
};

export function InteractiveMap({
  vehicles,
  roadSegments,
  fuelStations,
  selectedVehicle,
  onVehicleSelect,
  roadNetwork,
  ambientVehicles = [],
  navigationTarget,
}: MapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const timeRef = useRef(0);

  const roadData = useMemo(() => {
    return roadNetwork.edges.map((edge, index) => {
      const startNode = roadNetwork.nodes.find(n => n.id === edge.from);
      const endNode = roadNetwork.nodes.find(n => n.id === edge.to);
      return {
        startX: startNode?.x ?? 0,
        startY: startNode?.y ?? 0,
        endX: endNode?.x ?? 0,
        endY: endNode?.y ?? 0,
        segment: roadSegments[index],
        angle: Math.atan2(
          (endNode?.y ?? 0) - (startNode?.y ?? 0),
          (endNode?.x ?? 0) - (startNode?.x ?? 0)
        ),
      };
    });
  }, [roadNetwork, roadSegments]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      timeRef.current += 0.016;
      
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
      }

      const width = rect.width;
      const height = rect.height;

      // Road network bounds - match exactly with SimulationEngine.ts
      const roadMinX = 80, roadMaxX = 1100;
      const roadMinY = 80, roadMaxY = 660;
      
      // Calculate scale to fit ENTIRE road network in canvas
      const padding = 10;
      const scaleX = (width - padding * 2) / (roadMaxX - roadMinX);
      const scaleY = (height - padding * 2) / (roadMaxY - roadMinY);
      const scale = Math.min(scaleX, scaleY);
      
      // Center offset
      const roadWidth = (roadMaxX - roadMinX) * scale;
      const roadHeight = (roadMaxY - roadMinY) * scale;
      const offsetX = (width - roadWidth) / 2 - roadMinX * scale;
      const offsetY = (height - roadHeight) / 2 - roadMinY * scale;

      // Transform helper
      const tx = (x: number) => x * scale + offsetX;
      const ty = (y: number) => y * scale + offsetY;

      // Grass background
      const bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, '#2d5a27');
      bgGradient.addColorStop(0.5, '#3d6b35');
      bgGradient.addColorStop(1, '#2d5a27');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Add grass texture
      ctx.globalAlpha = 0.15;
      for (let i = 0; i < 1000; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        ctx.fillStyle = Math.random() > 0.5 ? '#4a7a40' : '#1d4a17';
        ctx.fillRect(x, y, 3, 3);
      }
      ctx.globalAlpha = 1;

      // Draw buildings
      drawCityBlocks(ctx, width, height, tx, ty, scale);

      // Draw roads
      roadData.forEach(({ startX, startY, endX, endY, segment, angle }) => {
        const congestion = segment?.congestionLevel ?? 0;
        const tStartX = tx(startX), tStartY = ty(startY);
        const tEndX = tx(endX), tEndY = ty(endY);
        
        // Road shadow
        ctx.beginPath();
        ctx.moveTo(tStartX + 5 * scale, tStartY + 5 * scale);
        ctx.lineTo(tEndX + 5 * scale, tEndY + 5 * scale);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.lineWidth = 36 * scale;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Road base
        ctx.beginPath();
        ctx.moveTo(tStartX, tStartY);
        ctx.lineTo(tEndX, tEndY);
        ctx.strokeStyle = '#3a3a3a';
        ctx.lineWidth = 34 * scale;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Road surface
        ctx.beginPath();
        ctx.moveTo(tStartX, tStartY);
        ctx.lineTo(tEndX, tEndY);
        ctx.strokeStyle = '#505050';
        ctx.lineWidth = 30 * scale;
        ctx.stroke();

        // Center dashed line
        ctx.beginPath();
        ctx.setLineDash([25 * scale, 18 * scale]);
        ctx.moveTo(tStartX, tStartY);
        ctx.lineTo(tEndX, tEndY);
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 2.5 * scale;
        ctx.stroke();
        ctx.setLineDash([]);

        // Edge lines
        drawRoadEdgeLines(ctx, tStartX, tStartY, tEndX, tEndY, angle);

        // Traffic visualization
        if (congestion > 40) {
          drawTrafficCars(ctx, tStartX, tStartY, tEndX, tEndY, angle, congestion, scale);
        }

        // Weather
        if (segment?.weatherCondition && segment.weatherCondition !== 'clear') {
          drawWeatherEffect(ctx, tStartX, tStartY, tEndX, tEndY, segment.weatherCondition, scale);
        }

        // Incident
        if (segment?.incidentDetected) {
          const midX = (tStartX + tEndX) / 2;
          const midY = (tStartY + tEndY) / 2;
          const pulse = Math.sin(timeRef.current * 4) * 6 * scale + 22 * scale;
          
          ctx.beginPath();
          ctx.arc(midX, midY, pulse, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 0, 0, 0.35)';
          ctx.fill();
          
          ctx.beginPath();
          ctx.arc(midX, midY, 14 * scale, 0, Math.PI * 2);
          ctx.fillStyle = '#ff0000';
          ctx.fill();
          
          ctx.fillStyle = '#fff';
          ctx.font = `bold ${16 * scale}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', midX, midY);
        }
      });

      // Draw intersections
      roadNetwork.nodes.forEach(node => {
        const nx = tx(node.x), ny = ty(node.y);
        ctx.beginPath();
        ctx.arc(nx + 3 * scale, ny + 3 * scale, 22 * scale, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(nx, ny, 20 * scale, 0, Math.PI * 2);
        ctx.fillStyle = '#505050';
        ctx.fill();

        // Stop lines
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI / 2) + Math.PI / 4;
          const x1 = nx + Math.cos(a) * 14 * scale;
          const y1 = ny + Math.sin(a) * 14 * scale;
          const x2 = nx + Math.cos(a) * 19 * scale;
          const y2 = ny + Math.sin(a) * 19 * scale;
          
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      });

      // Draw fuel stations
      fuelStations.forEach(station => {
        const x = tx(station.location.x!);
        const y = ty(station.location.y!);
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(x - 22 * scale, y - 18 * scale, 44 * scale, 36 * scale);
        
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(x - 20 * scale, y - 16 * scale, 40 * scale, 32 * scale);
        
        ctx.fillStyle = '#006600';
        ctx.fillRect(x - 20 * scale, y - 16 * scale, 40 * scale, 10 * scale);
        
        ctx.fillStyle = '#333';
        ctx.font = `bold ${14 * scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', x, y + 2 * scale);

        ctx.fillStyle = '#333';
        ctx.font = `${9 * scale}px Arial`;
        ctx.fillText(station.name.split(' ')[0], x, y + 28 * scale);
      });

      // Draw navigation route to station
      if (navigationTarget && selectedVehicle) {
        const vehicle = vehicles.find(v => v.id === selectedVehicle);
        if (vehicle) {
          const startX = tx(vehicle.location.x!);
          const startY = ty(vehicle.location.y!);
          const endX = tx(navigationTarget.x);
          const endY = ty(navigationTarget.y);
          
          // Animated dashed line
          const dashOffset = timeRef.current * 50;
          ctx.beginPath();
          ctx.setLineDash([10 * scale, 5 * scale]);
          ctx.lineDashOffset = -dashOffset;
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.strokeStyle = '#ff8800';
          ctx.lineWidth = 3 * scale;
          ctx.stroke();
          ctx.setLineDash([]);
          
          // Draw destination marker
          ctx.beginPath();
          ctx.arc(endX, endY, 12 * scale, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 136, 0, 0.3)';
          ctx.fill();
          ctx.strokeStyle = '#ff8800';
          ctx.lineWidth = 2 * scale;
          ctx.stroke();
          
          // Draw pulsing ring
          const pulseSize = (20 + Math.sin(timeRef.current * 4) * 5) * scale;
          ctx.beginPath();
          ctx.arc(endX, endY, pulseSize, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 136, 0, 0.5)';
          ctx.lineWidth = 2 * scale;
          ctx.stroke();
          
          // Draw arrow at midpoint
          const midX = (startX + endX) / 2;
          const midY = (startY + endY) / 2;
          const angle = Math.atan2(endY - startY, endX - startX);
          ctx.save();
          ctx.translate(midX, midY);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(8 * scale, 0);
          ctx.lineTo(-4 * scale, -5 * scale);
          ctx.lineTo(-4 * scale, 5 * scale);
          ctx.closePath();
          ctx.fillStyle = '#ff8800';
          ctx.fill();
          ctx.restore();
        }
      }

      // Ambient traffic
      ambientVehicles.forEach(v => {
        drawSmallCar(ctx, tx(v.x), ty(v.y), v.color, scale);
      });

      // Main vehicles
      vehicles.forEach(vehicle => {
        const x = tx(vehicle.location.x!);
        const y = ty(vehicle.location.y!);
        const isSelected = vehicle.id === selectedVehicle;
        const isEmergency = vehicle.type === 'emergency';
        const isLowFuel = vehicle.fuelLevel < 25;

        if (isSelected || isEmergency) {
          const pulse = (Math.sin(timeRef.current * 4) * 10 + 45) * scale;
          ctx.beginPath();
          ctx.arc(x, y, pulse, 0, Math.PI * 2);
          ctx.fillStyle = isEmergency ? 'rgba(255, 0, 0, 0.25)' : 'rgba(0, 240, 255, 0.25)';
          ctx.fill();
        }

        drawRealisticVehicle(ctx, x, y, vehicle, scale);

        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3 * scale;
        ctx.font = `bold ${11 * scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.strokeText(vehicle.id, x, y - 24 * scale);
        ctx.fillText(vehicle.id, x, y - 24 * scale);

        if (vehicle.status !== 'moving') {
          ctx.font = `${16 * scale}px Arial`;
          ctx.fillText(getStatusIcon(vehicle.status), x + 18 * scale, y - 18 * scale);
        }

        // Fuel warning indicator
        if (isLowFuel) {
          const fuelPulse = (Math.sin(timeRef.current * 3) * 3 + 20) * scale;
          ctx.beginPath();
          ctx.arc(x + 15 * scale, y - 15 * scale, fuelPulse, 0, Math.PI * 2);
          ctx.strokeStyle = vehicle.fuelLevel < 15 ? 'rgba(255, 0, 0, 0.6)' : 'rgba(255, 170, 0, 0.6)';
          ctx.lineWidth = 2 * scale;
          ctx.stroke();
          
          ctx.fillStyle = vehicle.fuelLevel < 15 ? '#ff3333' : '#ffaa00';
          ctx.font = `${12 * scale}px Arial`;
          ctx.fillText('⛽', x + 15 * scale, y - 10 * scale);
        }
      });

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [vehicles, roadData, fuelStations, selectedVehicle, roadNetwork, ambientVehicles]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const vehicle of vehicles) {
      const vx = vehicle.location.x!;
      const vy = vehicle.location.y!;
      const dist = Math.sqrt((x - vx) ** 2 + (y - vy) ** 2);
      if (dist < 35) {
        onVehicleSelect(vehicle.id);
        return;
      }
    }
    
    onVehicleSelect('');
  };

  return (
    <div ref={containerRef} className="flex-1 relative bg-[#2d5a27] overflow-hidden">
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        className="w-full h-full cursor-pointer"
      />
      
      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 rounded text-[10px] text-white/80">
        AI Vehicle Ecosystem | Click to select
      </div>
      
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-[9px] text-white/80">{vehicles.length} vehicles</span>
      </div>
      
      <div className="absolute top-2 left-2 flex items-center gap-2 text-[9px] text-white/70">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-500" /> Clear</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-yellow-500" /> Slow</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500" /> Stopped</span>
      </div>
    </div>
  );
}

function drawCityBlocks(ctx: CanvasRenderingContext2D, _width: number, _height: number, tx: (x: number) => number, ty: (y: number) => number, scale: number) {
  const blocks = [
    // Top left area
    { x: 40, y: 40, w: 100, h: 80 },
    { x: 180, y: 50, w: 60, h: 60 },
    { x: 400, y: 40, w: 80, h: 70 },
    { x: 1000, y: 40, w: 80, h: 70 },
    // Middle area
    { x: 40, y: 200, w: 90, h: 100 },
    { x: 180, y: 220, w: 70, h: 70 },
    { x: 400, y: 200, w: 100, h: 90 },
    { x: 900, y: 200, w: 80, h: 80 },
    { x: 1000, y: 220, w: 70, h: 70 },
    // Bottom left area
    { x: 40, y: 440, w: 80, h: 100 },
    { x: 400, y: 450, w: 70, h: 80 },
    { x: 180, y: 470, w: 60, h: 90 },
    // Bottom right area
    { x: 700, y: 410, w: 90, h: 80 },
    { x: 280, y: 440, w: 70, h: 70 },
    { x: 900, y: 450, w: 80, h: 100 },
    { x: 1000, y: 470, w: 70, h: 80 },
    // Far bottom
    { x: 40, y: 600, w: 100, h: 70 },
    { x: 200, y: 610, w: 80, h: 60 },
    { x: 400, y: 600, w: 90, h: 70 },
    { x: 700, y: 610, w: 80, h: 60 },
    { x: 900, y: 600, w: 100, h: 70 },
  ];

  blocks.forEach(block => {
    const bx = tx(block.x), by = ty(block.y), bw = block.w * scale, bh = block.h * scale;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(bx + 5 * scale, by + 5 * scale, bw, bh);
    
    ctx.fillStyle = '#d4c4a8';
    ctx.fillRect(bx, by, bw, bh);
    
    ctx.fillStyle = '#c4b498';
    ctx.fillRect(bx, by, bw, 12 * scale);
    
    ctx.fillStyle = '#87ceeb';
    const cols = Math.floor(bw / (18 * scale));
    const rows = Math.floor(bh / (18 * scale));
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (Math.random() > 0.35) {
          ctx.fillStyle = Math.random() > 0.5 ? '#87ceeb' : '#add8e6';
          ctx.fillRect(bx + 6 * scale + i * 17 * scale, by + 16 * scale + j * 17 * scale, 10 * scale, 12 * scale);
        }
      }
    }
  });
}

function drawRoadEdgeLines(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, angle: number) {
  const perpX = Math.cos(angle + Math.PI / 2);
  const perpY = Math.sin(angle + Math.PI / 2);
  const offset = 13;

  ctx.beginPath();
  ctx.moveTo(x1 + perpX * offset, y1 + perpY * offset);
  ctx.lineTo(x2 + perpX * offset, y2 + perpY * offset);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x1 - perpX * offset, y1 - perpY * offset);
  ctx.lineTo(x2 - perpX * offset, y2 - perpY * offset);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTrafficCars(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, angle: number, congestion: number, scale: number) {
  const carCount = Math.floor(congestion / 12);
  
  for (let i = 0; i < carCount; i++) {
    const t = 0.15 + (i / carCount) * 0.7;
    const cx = x1 + (x2 - x1) * t;
    const cy = y1 + (y2 - y1) * t;
    
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    
    ctx.fillStyle = ['#ff4444', '#4488ff', '#ffaa00', '#44ff44', '#ff44ff'][i % 5];
    ctx.beginPath();
    ctx.roundRect(-7 * scale, -4 * scale, 14 * scale, 8 * scale, 2 * scale);
    ctx.fill();
    
    ctx.restore();
  }
}

function drawWeatherEffect(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, weather: string, scale: number) {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  
  if (weather === 'rain') {
    for (let i = 0; i < 15; i++) {
      const rx = midX + (Math.random() - 0.5) * 50 * scale;
      const ry = midY + (Math.random() - 0.5) * 50 * scale;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3 * scale, ry + 12 * scale);
      ctx.strokeStyle = 'rgba(100, 150, 255, 0.7)';
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();
    }
  } else if (weather === 'fog') {
    ctx.beginPath();
    ctx.arc(midX, midY, 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
    ctx.fill();
  }
}

function drawSmallCar(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(2 * scale, 2 * scale, 6 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-7 * scale, -4 * scale, 14 * scale, 8 * scale, 2 * scale);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(135, 206, 235, 0.9)';
  ctx.beginPath();
  ctx.roundRect(-4 * scale, -3 * scale, 6 * scale, 5 * scale, 1 * scale);
  ctx.fill();
  
  ctx.restore();
}

function drawRealisticVehicle(ctx: CanvasRenderingContext2D, x: number, y: number, vehicle: Vehicle, _scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((vehicle.direction * Math.PI) / 180);
  
  const color = BRAND_COLORS[vehicle.id] || getTypeColor(vehicle.type);
  const isEmergency = vehicle.type === 'emergency';
  const isBus = vehicle.type === 'bus';
  const isTruck = vehicle.type === 'truck';
  
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(4, 4, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  
  if (isBus) {
    // School bus
    ctx.fillStyle = '#f4c430';
    ctx.beginPath();
    ctx.roundRect(-26, -12, 52, 24, 5);
    ctx.fill();
    
    ctx.fillStyle = '#111';
    ctx.fillRect(-24, -12, 48, 5);
    ctx.fillRect(-24, 7, 48, 5);
    
    ctx.fillStyle = 'rgba(135, 206, 235, 0.9)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(-20 + i * 10, -8, 7, 8);
    }
    
    ctx.fillStyle = '#111';
    ctx.fillRect(20, -10, 6, 20);
    
  } else if (isTruck) {
    // Truck
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-28, -13, 56, 26, 4);
    ctx.fill();
    
    ctx.fillStyle = shadeColor(color, -35);
    ctx.fillRect(-26, -10, 38, 20);
    
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(10, -10, 18, 20, 3);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(135, 206, 235, 0.9)';
    ctx.fillRect(12, -8, 14, 16);
    
    drawWheel(ctx, -14, 13);
    drawWheel(ctx, 18, 13);
    
  } else if (isEmergency) {
    // Ambulance
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-26, -13, 52, 26, 5);
    ctx.fill();
    
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(-24, -4, 48, 8);
    
    const pulse = Math.sin(Date.now() / 100) > 0;
    ctx.fillStyle = pulse ? '#ff0000' : '#0066ff';
    ctx.shadowColor = pulse ? '#ff0000' : '#0066ff';
    ctx.shadowBlur = 20;
    ctx.fillRect(-10, -15, 20, 5);
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(-3, -8, 6, 16);
    ctx.fillRect(-8, -3, 16, 6);
    
    ctx.fillStyle = 'rgba(135, 206, 235, 0.9)';
    ctx.fillRect(16, -9, 8, 14);
    
    drawWheel(ctx, -12, 13);
    drawWheel(ctx, 12, 13);
    
  } else {
    // Car
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-20, -10, 40, 20, 5);
    ctx.fill();
    
    ctx.fillStyle = shadeColor(color, -45);
    ctx.beginPath();
    ctx.roundRect(-10, -9, 20, 16, 4);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(100, 150, 200, 0.88)';
    ctx.beginPath();
    ctx.roundRect(-7, -7, 14, 11, 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-7, -7, 7, 11, 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffffcc';
    ctx.shadowColor = '#ffffcc';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(17, -5, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(17, 5, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#ff3333';
    ctx.shadowColor = '#ff3333';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.ellipse(-17, -5, 3, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-17, 5, 3, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    drawWheel(ctx, -10, 10);
    drawWheel(ctx, 10, 10);
  }
  
  // EV indicator
  if (vehicle.type === 'car' && vehicle.id.startsWith('EV')) {
    ctx.fillStyle = vehicle.fuelLevel < 20 ? '#ff4444' : '#44ff44';
    ctx.beginPath();
    ctx.arc(-14, -14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 7px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡', -14, -14);
  }
  
  ctx.restore();
}

function drawWheel(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#555';
  ctx.beginPath();
  ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    emergency: '#ffffff',
    truck: '#003478',
    bus: '#f4c430',
    van: '#232f3e',
    suv: '#1c69d4',
    car: '#cc0000',
  };
  return colors[type] || '#cc0000';
}

function getStatusIcon(status: string): string {
  const icons: Record<string, string> = {
    negotiating: '🤝',
    refueling: '⛽',
    yielding: '✋',
    emergency: '🚨',
    idle: '⏸️',
  };
  return icons[status] || '❓';
}
