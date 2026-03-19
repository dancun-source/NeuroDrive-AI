import { useRef, useEffect, useState, useCallback } from 'react';
import { Vehicle, RoadSegment, FuelStation } from '../types';

// Real global fuel station brands
export const FUEL_BRANDS = {
  shell: {
    name: 'Shell',
    color: '#FFCD00',
    textColor: '#F37021',
    logo: 'S',
  },
  bp: {
    name: 'BP',
    color: '#001F8D',
    textColor: '#00A6E2',
    logo: 'bp',
  },
  exxonmobil: {
    name: 'ExxonMobil',
    color: '#0066B2',
    textColor: '#ED1C24',
    logo: 'M',
  },
  chevron: {
    name: 'Chevron',
    color: '#231F20',
    textColor: '#D71920',
    logo: 'C',
  },
  total: {
    name: 'TotalEnergies',
    color: '#0072BC',
    textColor: '#F15A24',
    logo: 'T',
  },
  esso: {
    name: 'Esso',
    color: '#0066B2',
    textColor: '#FF0000',
    logo: 'E',
  },
  tesla_supercharger: {
    name: 'Tesla Supercharger',
    color: '#CC0000',
    textColor: '#FFFFFF',
    logo: '⚡',
  },
  evgo: {
    name: 'EVgo',
    color: '#00B140',
    textColor: '#FFFFFF',
    logo: '⚡',
  },
};

// Real fuel station data
export const GLOBAL_FUEL_STATIONS: Array<{
  id: string;
  brand: keyof typeof FUEL_BRANDS;
  name: string;
  lat: number;
  lng: number;
  type: 'gas' | 'electric';
}> = [
  { id: 'FS-001', brand: 'shell', name: 'Shell Downtown', lat: 40.7580, lng: -73.9855, type: 'gas' },
  { id: 'FS-002', brand: 'bp', name: 'BP Express', lat: 40.7484, lng: -73.9857, type: 'gas' },
  { id: 'FS-003', brand: 'chevron', name: 'Chevron Station', lat: 40.7549, lng: -73.9840, type: 'gas' },
  { id: 'FS-004', brand: 'total', name: 'TotalEnergies', lat: 40.7614, lng: -73.9776, type: 'gas' },
  { id: 'FS-005', brand: 'tesla_supercharger', name: 'Tesla Supercharger', lat: 40.7505, lng: -73.9934, type: 'electric' },
  { id: 'FS-006', brand: 'esso', name: 'Esso', lat: 40.7527, lng: -73.9772, type: 'gas' },
  { id: 'FS-007', brand: 'evgo', name: 'EVgo Charging', lat: 40.7589, lng: -73.9851, type: 'electric' },
  { id: 'FS-008', brand: 'exxonmobil', name: 'ExxonMobil', lat: 40.7465, lng: -73.9878, type: 'gas' },
];

// Map center (New York City)
const MAP_CENTER = { lat: 40.7580, lng: -73.9855 };
const TILE_SIZE = 256;
const ZOOM_LEVEL = 16;

interface RealWorldMapProps {
  vehicles: Vehicle[];
  roadSegments: RoadSegment[];
  fuelStations: FuelStation[];
  selectedVehicle: string | null;
  onVehicleSelect: (id: string) => void;
  ambientVehicles?: { id: string; x: number; y: number; color: string; speed: number }[];
}

export function RealWorldMap({
  vehicles,
  fuelStations: _fuelStations,
  selectedVehicle,
  onVehicleSelect,
  ambientVehicles = [],
}: RealWorldMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const [_scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [images, setImages] = useState<Map<string, HTMLImageElement>>(new Map());
  const loadedTilesRef = useRef<Set<string>>(new Set());
  const animationRef = useRef<number>(0);
  const timeRef = useRef(0);

  // Convert lat/lng to pixel coordinates
  const latLngToPixel = useCallback((lat: number, lng: number) => {
    const scale = Math.pow(2, ZOOM_LEVEL);
    const worldX = ((lng + 180) / 360) * scale * TILE_SIZE;
    const worldY = ((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2) * scale * TILE_SIZE;
    return { x: worldX, y: worldY };
  }, []);

  // Load map tiles
  const loadTile = useCallback((x: number, y: number): Promise<HTMLImageElement> => {
    return new Promise((resolve) => {
      const key = `${x}-${y}-${ZOOM_LEVEL}`;
      if (images.has(key)) {
        resolve(images.get(key)!);
        return;
      }

      // Using CartoDB dark matter tiles (free, no API key needed)
      const tileUrl = `https://a.basemaps.cartocdn.com/dark_all/${ZOOM_LEVEL}/${x}/${y}.png`;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        setImages(prev => {
          const newMap = new Map(prev);
          newMap.set(key, img);
          return newMap;
        });
        resolve(img);
      };
      
      img.onerror = () => {
        // Fallback to OSM tiles
        const fallbackUrl = `https://tile.openstreetmap.org/${ZOOM_LEVEL}/${x}/${y}.png`;
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'anonymous';
        fallbackImg.onload = () => {
          setImages(prev => {
            const newMap = new Map(prev);
            newMap.set(key, fallbackImg);
            return newMap;
          });
          resolve(fallbackImg);
        };
        fallbackImg.src = fallbackUrl;
      };
      
      img.src = tileUrl;
    });
  }, [images]);

  // Initialize map position
  useEffect(() => {
    const centerPixel = latLngToPixel(MAP_CENTER.lat, MAP_CENTER.lng);
    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      setMapOffset({
        x: rect.width / 2 - centerPixel.x,
        y: rect.height / 2 - centerPixel.y,
      });
      setScale(rect.width / 800);
    }
  }, [latLngToPixel]);

  // Render map
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }

    const centerPixel = latLngToPixel(MAP_CENTER.lat, MAP_CENTER.lng);
    const startX = Math.floor((centerPixel.x - rect.width / 2 - mapOffset.x) / TILE_SIZE);
    const startY = Math.floor((centerPixel.y - rect.height / 2 - mapOffset.y) / TILE_SIZE);
    const endX = Math.ceil((centerPixel.x + rect.width / 2 - mapOffset.x) / TILE_SIZE);
    const endY = Math.ceil((centerPixel.y + rect.height / 2 - mapOffset.y) / TILE_SIZE);

    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Load and draw tiles
    const tilePromises: Promise<void>[] = [];
    
    for (let tx = startX; tx <= endX; tx++) {
      for (let ty = startY; ty <= endY; ty++) {
        const key = `${tx}-${ty}-${ZOOM_LEVEL}`;
        if (!loadedTilesRef.current.has(key)) {
          tilePromises.push(loadTile(tx, ty).then(() => {
            loadedTilesRef.current.add(key);
          }));
        }

        const img = images.get(key);
        if (img) {
          const pixelX = tx * TILE_SIZE - centerPixel.x + rect.width / 2 + mapOffset.x;
          const pixelY = ty * TILE_SIZE - centerPixel.y + rect.height / 2 + mapOffset.y;
          ctx.drawImage(img, pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    // Load missing tiles
    if (tilePromises.length > 0) {
      Promise.all(tilePromises).then(() => {
        // Force re-render
      });
    }
  }, [mapOffset, images, latLngToPixel, loadTile]);

  // Render futuristic AI overlay
  useEffect(() => {
    const overlay = overlayRef.current;
    const container = containerRef.current;
    if (!overlay || !container) return;

    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    if (overlay.width !== rect.width * dpr || overlay.height !== rect.height * dpr) {
      overlay.width = rect.width * dpr;
      overlay.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }

    const animate = () => {
      timeRef.current += 0.016;
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw grid overlay (cyberpunk style)
      drawGridOverlay(ctx, rect.width, rect.height, timeRef.current);

      // Draw AI prediction paths for selected vehicle
      if (selectedVehicle) {
        const vehicle = vehicles.find(v => v.id === selectedVehicle);
        if (vehicle) {
          drawAIPath(ctx, vehicle, rect, timeRef.current);
        }
      }

      // Draw all vehicle routes with neon glow
      vehicles.forEach(vehicle => {
        drawNeonRoute(ctx, vehicle, rect, timeRef.current);
      });

      // Draw fuel stations with brand icons
      GLOBAL_FUEL_STATIONS.forEach(station => {
        const brand = FUEL_BRANDS[station.brand];
        drawFuelStation(ctx, station, brand, rect, timeRef.current);
      });

      // Draw ambient traffic
      ambientVehicles.forEach(v => {
        drawAmbientCar(ctx, v, rect, timeRef.current);
      });

      // Draw main vehicles with futuristic styling
      vehicles.forEach(vehicle => {
        drawFuturisticVehicle(ctx, vehicle, rect, timeRef.current);
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [vehicles, selectedVehicle, mapOffset, ambientVehicles]);

  // Mouse handlers for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - mapOffset.x, y: e.clientY - mapOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setMapOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Click to select vehicle
  const handleClick = (e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    for (const vehicle of vehicles) {
      const centerPixel = latLngToPixel(MAP_CENTER.lat, MAP_CENTER.lng);
      const vehiclePixel = latLngToPixel(vehicle.location.lat, vehicle.location.lng);
      const screenX = vehiclePixel.x - centerPixel.x + rect.width / 2 + mapOffset.x;
      const screenY = vehiclePixel.y - centerPixel.y + rect.height / 2 + mapOffset.y;

      const dist = Math.sqrt((clickX - screenX) ** 2 + (clickY - screenY) ** 2);
      if (dist < 30) {
        onVehicleSelect(vehicle.id);
        return;
      }
    }
    onVehicleSelect('');
  };

  // Zoom controls
  const handleZoom = (delta: number) => {
    setScale(prev => Math.max(0.5, Math.min(3, prev + delta)));
  };

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-black">
      {/* Map canvas (base layer) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      />
      
      {/* AI overlay canvas */}
      <canvas
        ref={overlayRef}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Zoom controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={() => handleZoom(0.2)}
          className="w-10 h-10 bg-black/70 backdrop-blur rounded-lg flex items-center justify-center text-white text-xl hover:bg-black/90 transition"
        >
          +
        </button>
        <button
          onClick={() => handleZoom(-0.2)}
          className="w-10 h-10 bg-black/70 backdrop-blur rounded-lg flex items-center justify-center text-white text-xl hover:bg-black/90 transition"
        >
          −
        </button>
      </div>

      {/* Map info */}
      <div className="absolute bottom-4 left-4 z-20 px-4 py-2 bg-black/70 backdrop-blur rounded-lg">
        <div className="text-white/80 text-xs">
          <span className="text-cyan-400 font-mono">NEW YORK CITY</span>
          <span className="mx-2">•</span>
          <span>OpenStreetMap</span>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur rounded-lg p-3">
        <div className="text-cyan-400 text-xs font-bold mb-2">FUEL BRANDS</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
          {Object.entries(FUEL_BRANDS).slice(0, 6).map(([key, brand]) => (
            <div key={key} className="flex items-center gap-1">
              <div 
                className="w-4 h-4 rounded flex items-center justify-center text-white text-[8px] font-bold"
                style={{ backgroundColor: brand.color }}
              >
                {brand.logo}
              </div>
              <span className="text-white/70">{brand.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI status */}
      <div className="absolute bottom-4 right-4 z-20 bg-black/70 backdrop-blur rounded-lg px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/80 text-xs font-mono">AI ACTIVE</span>
        </div>
      </div>
    </div>
  );
}

// Drawing functions for futuristic effects

function drawGridOverlay(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
  ctx.lineWidth = 1;
  
  const gridSize = 50;
  const offset = (time * 10) % gridSize;
  
  for (let x = -gridSize + offset; x < width + gridSize; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  
  for (let y = -gridSize + offset; y < height + gridSize; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawNeonRoute(ctx: CanvasRenderingContext2D, vehicle: Vehicle, rect: DOMRect, time: number) {
  if (vehicle.route.length < 2) return;

  const centerPixel = latLngToPixelStatic(MAP_CENTER.lat, MAP_CENTER.lng);
  
  ctx.beginPath();
  vehicle.route.forEach((nodeId, index) => {
    // Get node position (simplified - using demo nodes)
    const nodePositions = getDemoNodePositions();
    const node = nodePositions[nodeId];
    if (!node) return;

    const pixel = latLngToPixelStatic(node.lat, node.lng);
    const screenX = pixel.x - centerPixel.x + rect.width / 2;
    const screenY = pixel.y - centerPixel.y + rect.height / 2;

    if (index === 0) {
      ctx.moveTo(screenX, screenY);
    } else {
      ctx.lineTo(screenX, screenY);
    }
  });

  // Glow effect
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Animated dashes
  ctx.setLineDash([10, 20]);
  ctx.lineDashOffset = -time * 50;
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawAIPath(ctx: CanvasRenderingContext2D, vehicle: Vehicle, rect: DOMRect, time: number) {
  const centerPixel = latLngToPixelStatic(MAP_CENTER.lat, MAP_CENTER.lng);
  const vehiclePixel = latLngToPixelStatic(vehicle.location.lat, vehicle.location.lng);
  const screenX = vehiclePixel.x - centerPixel.x + rect.width / 2;
  const screenY = vehiclePixel.y - centerPixel.y + rect.height / 2;

  // Draw prediction cone
  const coneAngle = 45 * Math.PI / 180;
  const coneLength = 100;
  const direction = vehicle.direction * Math.PI / 180;

  ctx.beginPath();
  ctx.moveTo(screenX, screenY);
  ctx.arc(screenX, screenY, coneLength, direction - coneAngle, direction + coneAngle);
  ctx.closePath();

  const gradient = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, coneLength);
  gradient.addColorStop(0, 'rgba(255, 0, 128, 0.3)');
  gradient.addColorStop(1, 'rgba(255, 0, 128, 0)');
  ctx.fillStyle = gradient;
  ctx.fill();

  // AI decision points
  for (let i = 0; i < 3; i++) {
    const dist = 30 + i * 25;
    const angle = direction + (Math.sin(time * 2 + i) * 0.3);
    const px = screenX + Math.cos(angle) * dist;
    const py = screenY + Math.sin(angle) * dist;
    const pulse = Math.sin(time * 4 + i * 2) * 3 + 8;

    ctx.beginPath();
    ctx.arc(px, py, pulse, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 0, 128, ${0.5 - i * 0.15})`;
    ctx.fill();
  }
}

function drawFuelStation(ctx: CanvasRenderingContext2D, station: typeof GLOBAL_FUEL_STATIONS[0], brand: typeof FUEL_BRANDS[keyof typeof FUEL_BRANDS], rect: DOMRect, time: number) {
  const centerPixel = latLngToPixelStatic(MAP_CENTER.lat, MAP_CENTER.lng);
  const pixel = latLngToPixelStatic(station.lat, station.lng);
  const screenX = pixel.x - centerPixel.x + rect.width / 2;
  const screenY = pixel.y - centerPixel.y + rect.height / 2;

  const pulse = Math.sin(time * 2) * 3 + 20;

  // Glow
  ctx.beginPath();
  ctx.arc(screenX, screenY, pulse, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${hexToRgb(brand.color)}, 0.2)`;
  ctx.fill();

  // Station marker
  ctx.beginPath();
  ctx.arc(screenX, screenY, 15, 0, Math.PI * 2);
  ctx.fillStyle = brand.color;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Icon
  ctx.fillStyle = brand.textColor;
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(brand.logo, screenX, screenY);

  // Label
  ctx.fillStyle = '#fff';
  ctx.font = '9px Arial';
  ctx.fillText(brand.name, screenX, screenY + 25);
}

function drawAmbientCar(ctx: CanvasRenderingContext2D, car: { x: number; y: number; color: string }, rect: DOMRect, time: number) {
  const centerPixel = latLngToPixelStatic(MAP_CENTER.lat, MAP_CENTER.lng);
  const pixel = latLngToPixelStatic(MAP_CENTER.lat + (car.y - 300) * 0.001, MAP_CENTER.lng + (car.x - 400) * 0.001);
  const screenX = pixel.x - centerPixel.x + rect.width / 2 + (car.x - 400) * 2;
  const screenY = pixel.y - centerPixel.y + rect.height / 2 + (car.y - 300) * 2;

  // Small car dot with glow
  ctx.beginPath();
  ctx.arc(screenX, screenY, 4 + Math.sin(time * 3) * 1, 0, Math.PI * 2);
  ctx.fillStyle = car.color;
  ctx.fill();
}

function drawFuturisticVehicle(ctx: CanvasRenderingContext2D, vehicle: Vehicle, rect: DOMRect, time: number) {
  const centerPixel = latLngToPixelStatic(MAP_CENTER.lat, MAP_CENTER.lng);
  const pixel = latLngToPixelStatic(vehicle.location.lat, vehicle.location.lng);
  let screenX = pixel.x - centerPixel.x + rect.width / 2;
  let screenY = pixel.y - centerPixel.y + rect.height / 2;

  // For demo, use fixed positions
  const demoPositions = getDemoVehiclePositions();
  const demoPos = demoPositions[vehicle.id];
  if (demoPos) {
    screenX = demoPos.x;
    screenY = demoPos.y;
  }

  const isSelected = vehicle.id === selectedVehicle;
  const isEmergency = vehicle.type === 'emergency';

  // Selection/emergency ring
  if (isSelected || isEmergency) {
    const pulse = Math.sin(time * 4) * 8 + 35;
    ctx.beginPath();
    ctx.arc(screenX, screenY, pulse, 0, Math.PI * 2);
    
    if (isEmergency) {
      ctx.strokeStyle = `rgba(255, 50, 50, ${0.8 - Math.sin(time * 4) * 0.3})`;
    } else {
      ctx.strokeStyle = `rgba(0, 240, 255, ${0.8 - Math.sin(time * 4) * 0.3})`;
    }
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Vehicle glow
  ctx.beginPath();
  ctx.arc(screenX, screenY, 25, 0, Math.PI * 2);
  const glowColor = isEmergency ? '255, 50, 50' : '0, 240, 255';
  ctx.fillStyle = `rgba(${glowColor}, 0.15)`;
  ctx.fill();

  // Vehicle body
  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.rotate((vehicle.direction * Math.PI) / 180);

  // Car shape
  const color = getVehicleColor(vehicle.id, vehicle.type);
  
  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(3, 3, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-14, -8, 28, 16, 4);
  ctx.fill();

  // Cabin
  ctx.fillStyle = shadeColor(color, -40);
  ctx.beginPath();
  ctx.roundRect(-6, -6, 12, 12, 3);
  ctx.fill();

  // Windows
  ctx.fillStyle = 'rgba(100, 150, 200, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-4, -4, 8, 8, 2);
  ctx.fill();

  // Headlights (glowing)
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.arc(12, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(12, 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Emergency lights
  if (isEmergency) {
    const lightOn = Math.sin(time * 10) > 0;
    ctx.fillStyle = lightOn ? '#ff0000' : '#0000ff';
    ctx.shadowColor = lightOn ? '#ff0000' : '#0000ff';
    ctx.shadowBlur = 20;
    ctx.fillRect(-8, -10, 16, 3);
    ctx.shadowBlur = 0;
  }

  ctx.restore();

  // ID label with glow
  if (isSelected) {
    ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
    ctx.fillRect(screenX - 25, screenY - 35, 50, 18);
  }
  
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(vehicle.id, screenX, screenY - 22);

  // Status icon
  if (vehicle.status !== 'moving') {
    ctx.font = '14px Arial';
    ctx.fillText(getStatusIcon(vehicle.status), screenX + 18, screenY - 15);
  }

  // Fuel bar for EVs
  if (vehicle.id.startsWith('EV')) {
    const barWidth = 30;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(screenX - barWidth / 2, screenY + 18, barWidth, 4);
    ctx.fillStyle = vehicle.fuelLevel < 20 ? '#ff4444' : '#44ff44';
    ctx.fillRect(screenX - barWidth / 2, screenY + 18, barWidth * (vehicle.fuelLevel / 100), 4);
  }
}

// Helper functions
function latLngToPixelStatic(lat: number, lng: number) {
  const scale = Math.pow(2, ZOOM_LEVEL);
  const worldX = ((lng + 180) / 360) * scale * TILE_SIZE;
  const worldY = ((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2) * scale * TILE_SIZE;
  return { x: worldX, y: worldY };
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result 
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '255, 255, 255';
}

function getDemoNodePositions(): Record<number, { lat: number; lng: number }> {
  return {
    0: { lat: 40.7580, lng: -73.9855 },
    1: { lat: 40.7590, lng: -73.9840 },
    2: { lat: 40.7600, lng: -73.9820 },
    3: { lat: 40.7610, lng: -73.9800 },
    4: { lat: 40.7570, lng: -73.9860 },
    5: { lat: 40.7560, lng: -73.9845 },
    6: { lat: 40.7550, lng: -73.9830 },
    7: { lat: 40.7540, lng: -73.9815 },
  };
}

function getDemoVehiclePositions(): Record<string, { x: number; y: number }> {
  return {
    'EV-001': { x: 300, y: 200 },
    'TRK-001': { x: 450, y: 180 },
    'AMB-911': { x: 400, y: 300 },
    'BUS-42': { x: 550, y: 280 },
    'DEL-001': { x: 250, y: 400 },
    'EV-002': { x: 480, y: 420 },
    'SUV-001': { x: 320, y: 350 },
    'TAX-001': { x: 520, y: 380 },
  };
}

function getVehicleColor(id: string, type: string): string {
  const colors: Record<string, string> = {
    'EV-001': '#cc0000',
    'TRK-001': '#003478',
    'AMB-911': '#ffffff',
    'BUS-42': '#f4c430',
    'DEL-001': '#232f3e',
    'EV-002': '#002687',
    'SUV-001': '#1c69d4',
    'TAX-001': '#ffd700',
  };
  return colors[id] || (type === 'emergency' ? '#ffffff' : '#888888');
}

function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

function getStatusIcon(status: string): string {
  const icons: Record<string, string> = {
    negotiating: '🤝',
    refueling: '⛽',
    yielding: '✋',
    emergency: '🚨',
    idle: '⏸️',
  };
  return icons[status] || '';
}

let selectedVehicle: string | null = null;
