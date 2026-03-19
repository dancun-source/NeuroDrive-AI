import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Info, Volume2, VolumeX, Terminal, X, ChevronUp, ChevronDown, Wifi, WifiOff, Car, Gauge, AlertTriangle, Zap, Sparkles, Cpu, Smartphone, Brain, Play, Pause, StepForward, RotateCcw } from 'lucide-react';
import { simulationEngine } from './engine/SimulationEngine';
import { SimulationState, AILogEntry, FuelStation } from './types';
import { VehicleCard } from './components/VehicleCard';
import { InteractiveMap } from './components/InteractiveMap';
import { NegotiationLog } from './components/NegotiationLog';
import { FleetStatsPanel } from './components/FleetStatsPanel';
import { HazardAlerts } from './components/HazardAlerts';
import { TrafficChart, LearningChart, FuelGauges } from './components/Charts';
import { ComparisonPanel } from './components/ComparisonPanel';
import { HowItWorksModal } from './components/HowItWorksModal';
import { Particles } from './components/Particles';
import { Loading } from './components/Loading';
import { VehicleDetailPanel } from './components/VehicleDetailPanel';
import { AIConsole } from './components/AIConsole';
import { SoundManager } from './utils/SoundManager';
import { useKeyboardShortcuts } from './components/KeyboardShortcuts';
import { WeatherSystem } from './components/WeatherSystem';
import { AIDecisionPanel } from './components/AIDecisionTree';
import { Leaderboard } from './components/Leaderboard';
import { VoiceOver } from './components/VoiceOver';
import { VideoExport } from './components/VideoExport';
import { DemoRecorder } from './components/DemoRecorder';
import { MapViewToggle } from './components/MapViewToggle';
import { DayNightCycle } from './components/DayNightCycle';
import { mqttService } from './services/MQTTService';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { AlertRulesEngine } from './components/AlertRulesEngine';
import { DeviceRegistry } from './components/DeviceRegistry';
import { HistoricalCharts } from './components/HistoricalCharts';
import { GPSTracking } from './components/GPSTracking';
import { AlertNotifications } from './components/AlertNotifications';
import { PhoneBridge } from './components/PhoneBridge';
import { GPSOverlay } from './components/GPSOverlay';
import { DataExport } from './components/DataExport';
import { PerformanceStats } from './components/PerformanceStats';
import { KeyboardShortcutsHelp } from './components/KeyboardShortcutsHelp';
import { ThemeToggle } from './components/ThemeToggle';
import { ProblemSolutions } from './components/ProblemSolutions';
import { TrafficJamPredictor } from './components/TrafficJamPredictor';
import { SystemOverview } from './components/SystemOverview';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/simulation';
const RECONNECT_INTERVAL = 5000;
const MAX_RECONNECT_ATTEMPTS = 5;

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [state, setState] = useState<SimulationState>(() => simulationEngine.getState());
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [learningData, setLearningData] = useState<{ predicted: number; actual: number }[]>([]);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showAIConsole, setShowAIConsole] = useState(true);
  const [aiLogs, setAiLogs] = useState<AILogEntry[]>([]);
  const [consoleMinimized, setConsoleMinimized] = useState(false);
  const [_isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('disconnected');
  const [activeTab, setActiveTab] = useState<'fleet' | 'stats' | 'hazards'>('fleet');
  const [_systemHealth, setSystemHealth] = useState({ errors: 0, healthy: true });
  
  // Enhancement states
  const [showEnhancements, setShowEnhancements] = useState(false);
  const [showIoTPanel, setShowIoTPanel] = useState(false);
  const [showPhoneBridge, setShowPhoneBridge] = useState(false);
  const [showSystemOverview, setShowSystemOverview] = useState(false);
  const [_phoneSteering, setPhoneSteering] = useState({ steer: 0, throttle: 0 });
  const [showGPS, _setShowGPS] = useState(true);
  const [weatherCondition, setWeatherCondition] = useState<'clear' | 'rain' | 'fog' | 'snow' | 'storm'>('clear');
  const [weatherIntensity] = useState(50);
  const [mapView, setMapView] = useState<'standard' | 'satellite' | 'hybrid' | 'grid'>('standard');
  const [_timeOfDay, setTimeOfDay] = useState<'dawn' | 'day' | 'dusk' | 'night'>('day');
  const [trafficLightsActive, setTrafficLightsActive] = useState(false);
  const [navigationTarget, setNavigationTarget] = useState<FuelStation | null>(null);
  
  // Connect to MQTT on load
  useEffect(() => {
    mqttService.connect();
  }, []);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);
  const simulationInterval = useRef<NodeJS.Timeout | null>(null);
  
  const prevNegotiationsRef = useRef<number>(0);
  const prevHazardsRef = useRef<number>(0);
  const prevEmergencyRef = useRef<boolean>(false);

  // WebSocket connection with reconnection logic
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    
    try {
      const ws = new WebSocket(WS_URL);
      
      ws.onopen = () => {
        console.log('Connected to backend');
        setIsConnected(true);
        setConnectionStatus('connected');
        reconnectAttempts.current = 0;
        ws.send(JSON.stringify({ action: 'get_state' }));
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          // Handle backend messages
          if (data.type === 'state') {
            // Sync state from backend
          }
        } catch (e) {
          console.warn('Failed to parse WebSocket message');
        }
      };
      
      ws.onclose = () => {
        setIsConnected(false);
        setConnectionStatus('disconnected');
        
        // Attempt reconnection
        if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
          setConnectionStatus('reconnecting');
          reconnectTimeout.current = setTimeout(() => {
            reconnectAttempts.current++;
            connectWebSocket();
          }, RECONNECT_INTERVAL);
        }
      };
      
      ws.onerror = () => {
        setIsConnected(false);
      };
      
      wsRef.current = ws;
    } catch (error) {
      console.log('Using local simulation');
      setConnectionStatus('disconnected');
    }
  }, []);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connectWebSocket]);

  // Get ambient vehicles
  const ambientVehicles = useMemo(() => simulationEngine.getAmbientVehicles(), [state.vehicles]);

  // Generate AI logs
  const generateAILogs = useCallback((newState: SimulationState) => {
    const newLogs: AILogEntry[] = [];
    const now = new Date();

    // Check for new negotiations
    if (newState.negotiations.length > prevNegotiationsRef.current) {
      const latestNeg = newState.negotiations[0];
      if (latestNeg) {
        newLogs.push({
          id: `log-${Date.now()}-neg`,
          timestamp: now,
          type: 'negotiation',
          message: `Negotiation: ${latestNeg.type}`,
          details: latestNeg.reasoning,
          confidence: 0.92,
          vehicleId: latestNeg.vehiclesInvolved[0],
        });
        if (soundEnabled) SoundManager.playNegotiation();
      }
    }
    prevNegotiationsRef.current = newState.negotiations.length;

    // Check for new hazards
    if (newState.hazards.length > prevHazardsRef.current) {
      const latestHazard = newState.hazards[0];
      if (latestHazard) {
        newLogs.push({
          id: `log-${Date.now()}-haz`,
          timestamp: now,
          type: 'warning',
          message: `Hazard: ${latestHazard.type}`,
          details: latestHazard.description,
          confidence: 0.88,
        });
        if (soundEnabled) SoundManager.playHazard();
      }
    }
    prevHazardsRef.current = newState.hazards.length;

    // Emergency vehicles
    const hasEmergency = newState.vehicles.some(v => v.status === 'emergency');
    if (hasEmergency && !prevEmergencyRef.current) {
      newLogs.push({
        id: `log-${Date.now()}-emg`,
        timestamp: now,
        type: 'decision',
        message: 'Emergency protocol activated',
        details: 'All vehicles coordinating to clear path',
        confidence: 1.0,
      });
      if (soundEnabled) SoundManager.playEmergency();
    }
    prevEmergencyRef.current = hasEmergency;

    // Fuel warnings
    newState.vehicles.forEach(v => {
      if (v.fuelLevel < 15 && v.fuelLevel > 14) {
        newLogs.push({
          id: `log-${Date.now()}-fuel-${v.id}`,
          timestamp: now,
          type: 'warning',
          message: `Low fuel: ${v.name}`,
          details: `${v.fuelLevel.toFixed(1)}% - Calculating route`,
          vehicleId: v.id,
        });
        if (soundEnabled) SoundManager.playFuelWarning();
      }
    });

    // Frequent AI decisions (every step)
    if (newState.isRunning && Math.random() > 0.7) {
      const vehicle = newState.vehicles[Math.floor(Math.random() * newState.vehicles.length)];
      const decisions = [
        `Analyzing ${vehicle.name} route efficiency`,
        `Processing ${vehicle.type} vehicle data`,
        `Evaluating traffic conditions`,
        `Calculating optimal speed`,
        `Monitoring fuel consumption`,
        `Assessing collision risk`,
        `Optimizing lane position`,
        `Processing V2V communication`,
      ];
      newLogs.push({
        id: `log-${Date.now()}-ai`,
        timestamp: now,
        type: 'decision',
        message: decisions[Math.floor(Math.random() * decisions.length)],
        details: `Speed: ${vehicle.speed} km/h | Status: ${vehicle.status}`,
        confidence: 0.8 + Math.random() * 0.2,
        vehicleId: vehicle.id,
      });
    }

    // Optimization decisions
    if (Math.random() > 0.85 && newState.isRunning) {
      const vehicle = newState.vehicles[Math.floor(Math.random() * newState.vehicles.length)];
      const segment = newState.roadSegments[vehicle.currentSegment];
      if (segment && segment.congestionLevel > 50) {
        newLogs.push({
          id: `log-${Date.now()}-opt`,
          timestamp: now,
          type: 'optimization',
          message: `Optimizing: ${vehicle.name}`,
          details: `Congestion ${segment.congestionLevel.toFixed(0)}%`,
          confidence: 0.85,
          vehicleId: vehicle.id,
        });
      }
    }

    // Learning updates
    if (newState.stats.learningIterations > 0 && newState.stats.learningIterations % 10 === 0) {
      newLogs.push({
        id: `log-${Date.now()}-learn`,
        timestamp: now,
        type: 'learning',
        message: 'AI Model Updated',
        details: `Accuracy +${(Math.random() * 2 + 0.5).toFixed(2)}%`,
        confidence: 0.96,
      });
      if (soundEnabled) SoundManager.playLearning();
    }

    if (newLogs.length > 0) {
      setAiLogs(prev => [...newLogs, ...prev].slice(0, 100));
    }
  }, [soundEnabled]);

  // Simulation loop
  useEffect(() => {
    if (isLoading) return;

    simulationInterval.current = setInterval(() => {
      if (state.isRunning) {
        try {
          const newState = simulationEngine.step();
          setState(newState);
          setLearningData(simulationEngine.getLearningData());
          generateAILogs(newState);
          
          // Check system health
          const errors = simulationEngine.getErrorStats();
          setSystemHealth({ errors: errors.errorCount, healthy: errors.isHealthy });
        } catch (error) {
          console.error('Simulation error:', error);
        }
      }
    }, 500);

    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    };
  }, [state.isRunning, isLoading, generateAILogs]);

  // Control handlers
  const handleToggleSimulation = useCallback(() => {
    const isRunning = simulationEngine.toggleSimulation();
    setState(prev => ({ ...prev, isRunning }));
    if (soundEnabled) SoundManager.playClick();
  }, [soundEnabled]);

  const handleReset = useCallback(() => {
    simulationEngine.reset();
    setState(simulationEngine.getState());
    setLearningData([]);
    setAiLogs([]);
    setSelectedVehicle(null);
    prevNegotiationsRef.current = 0;
    prevHazardsRef.current = 0;
    prevEmergencyRef.current = false;
    setSystemHealth({ errors: 0, healthy: true });
    if (soundEnabled) SoundManager.playClick();
  }, [soundEnabled]);

  const handleSpeedChange = useCallback((speed: number) => {
    simulationEngine.setSimulationSpeed(speed);
    setState(prev => ({ ...prev, simulationSpeed: speed }));
  }, []);

  const handleStep = useCallback(() => {
    try {
      const newState = simulationEngine.step();
      setState(newState);
      setLearningData(simulationEngine.getLearningData());
      generateAILogs(newState);
      if (soundEnabled) SoundManager.playClick();
    } catch (error) {
      console.error('Step error:', error);
    }
  }, [generateAILogs, soundEnabled]);

  const handleVehicleSelect = useCallback((id: string) => {
    setSelectedVehicle(prev => prev === id ? null : id);
    if (soundEnabled) SoundManager.playClick();
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    const enabled = SoundManager.toggle();
    setSoundEnabled(enabled);
    if (enabled) SoundManager.playNotification('success');
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onToggleSimulation: handleToggleSimulation,
    onReset: handleReset,
    onStep: handleStep,
    onSpeedChange: handleSpeedChange,
    onShowHelp: () => setShowHowItWorks(true),
    isRunning: state.isRunning,
  });

  if (isLoading) {
    return <Loading onComplete={() => setIsLoading(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white relative overflow-hidden">
      <Particles />
      
      <div className="relative z-10 p-1 flex flex-col h-screen gap-1">
        {/* Clean Top Bar */}
        <div className="flex items-center justify-between px-2 py-1 glass-card">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-orbitron text-base font-bold text-white">NeuroDrive AI</h1>
              <p className="text-[9px] text-gray-500 tracking-widest uppercase">Autonomous Traffic Intelligence</p>
            </div>
          </div>

          {/* Essential Stats - Compact */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <Car className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{state.vehicles.length}</div>
                <div className="text-[9px] text-gray-500">Vehicles</div>
              </div>
            </div>
            
            <div className="w-px h-8 bg-white/10" />
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Gauge className="w-4 h-4 text-green-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{state.stats.fleetEfficiencyScore}%</div>
                <div className="text-[9px] text-gray-500">Efficiency</div>
              </div>
            </div>
            
            <div className="w-px h-8 bg-white/10" />
            
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${state.hazards.length > 0 ? 'bg-yellow-500/20' : 'bg-gray-500/20'}`}>
                <AlertTriangle className={`w-4 h-4 ${state.hazards.length > 0 ? 'text-yellow-400' : 'text-gray-400'}`} />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{state.hazards.length}</div>
                <div className="text-[9px] text-gray-500">Hazards</div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Status */}
            <div className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 ${
              connectionStatus === 'connected' ? 'bg-green-500/20 text-green-400' :
              connectionStatus === 'reconnecting' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-gray-500/20 text-gray-400'
            }`}>
              {connectionStatus === 'connected' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{connectionStatus === 'connected' ? 'Live' : 'Local'}</span>
            </div>
            
            <button
              onClick={() => setShowAIConsole(!showAIConsole)}
              className={`p-2 rounded-lg transition-all ${
                showAIConsole ? 'bg-purple-500/30 text-purple-400' : 'hover:bg-white/10 text-gray-400'
              }`}
            >
              <Terminal className="w-4 h-4" />
            </button>
            
            <button
              onClick={toggleSound}
              className={`p-2 rounded-lg transition-all ${
                soundEnabled ? 'bg-cyan-500/30 text-cyan-400' : 'hover:bg-white/10 text-gray-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            
            <button
              onClick={() => setShowHowItWorks(true)}
              className="p-2 hover:bg-white/10 rounded-lg text-gray-400 transition-colors"
            >
              <Info className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setShowSystemOverview(true)}
              className="p-2 hover:bg-white/10 rounded-lg text-purple-400 transition-colors"
              title="System Overview"
            >
              <Brain className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setShowEnhancements(!showEnhancements)}
              className={`p-2 rounded-lg transition-all ${
                showEnhancements ? 'bg-cyan-500/30 text-cyan-400' : 'hover:bg-white/10 text-gray-400'
              }`}
              title="Enhancements"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setShowIoTPanel(!showIoTPanel)}
              className={`p-2 rounded-lg transition-all ${
                showIoTPanel ? 'bg-green-500/30 text-green-400' : 'hover:bg-white/10 text-gray-400'
              }`}
              title="IoT Dashboard"
            >
              <Cpu className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => setShowPhoneBridge(!showPhoneBridge)}
              className={`p-2 rounded-lg transition-all ${
                showPhoneBridge ? 'bg-orange-500/30 text-orange-400' : 'hover:bg-white/10 text-gray-400'
              }`}
              title="Phone Bridge"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Layout */}
        <div className="flex-1 flex gap-2 min-h-0 overflow-hidden">
          {/* Left Panel - Compact */}
          <div className="w-44 flex flex-col gap-1 overflow-hidden">
            {/* Fleet List */}
            <div className="glass-card p-2 flex-1 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-orbitron text-xs font-semibold text-gray-300 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  FLEET
                </h2>
                <span className="text-[10px] text-gray-500">{state.vehicles.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1 scrollbar-thin">
                {state.vehicles.slice(0, 15).map(vehicle => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    isSelected={selectedVehicle === vehicle.id}
                    onClick={() => handleVehicleSelect(vehicle.id)}
                  />
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="glass-card p-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center">
                  <div className="text-sm font-bold text-cyan-400">{state.stats.fleetEfficiencyScore}%</div>
                  <div className="text-[8px] text-gray-500">Efficiency</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-bold text-green-400">{state.stats.fuelSavedPercentage}%</div>
                  <div className="text-[8px] text-gray-500">Fuel Saved</div>
                </div>
              </div>
            </div>

            {/* Traffic Jam Predictor */}
            <TrafficJamPredictor state={state} selectedVehicle={selectedVehicle} />

            {/* Problem Solutions */}
            <ProblemSolutions
              state={state}
              onNavigateToStation={(vehicleId) => {
                const result = simulationEngine.getNearestStation(vehicleId);
                if (result) {
                  setNavigationTarget(result.station);
                }
              }}
            />
          </div>

          {/* Center - Map */}
          <div className="flex-1 flex flex-col gap-2 min-w-0 min-h-0">
            <div className="flex-1 relative rounded-xl overflow-hidden border border-white/10 shadow-2xl">
              <InteractiveMap
                vehicles={state.vehicles}
                roadSegments={state.roadSegments}
                fuelStations={state.fuelStations}
                selectedVehicle={selectedVehicle}
                onVehicleSelect={handleVehicleSelect}
                roadNetwork={simulationEngine.getRoadNetwork()}
                ambientVehicles={ambientVehicles}
                navigationTarget={navigationTarget ? { x: navigationTarget.location.x!, y: navigationTarget.location.y! } : null}
              />
              {showGPS && <GPSOverlay showGPS={showGPS} />}
              {selectedVehicle && (
                <VehicleDetailPanel
                  vehicle={state.vehicles.find(v => v.id === selectedVehicle) || null}
                  fuelStations={state.fuelStations}
                  onClose={() => setSelectedVehicle(null)}
                />
              )}
            </div>
            
            {/* Control Buttons - Futuristic Control Panel */}
            <div className="bg-gradient-to-r from-black/90 via-gray-900/90 to-black/90 rounded-xl border border-cyan-500/30 p-4 neon-border-animated">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleToggleSimulation}
                    className={`relative group flex items-center gap-3 px-8 py-4 rounded-xl font-bold transition-all duration-300 ${
                      state.isRunning
                        ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-500 hover:to-red-500'
                        : 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white hover:from-emerald-500 hover:to-cyan-500 hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]'
                    }`}
                  >
                    <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {state.isRunning ? (
                      <>
                        <Pause className="w-6 h-6 relative z-10" />
                        <span className="relative z-10 tracking-wider">PAUSE</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-6 h-6 relative z-10" />
                        <span className="relative z-10 tracking-wider">START</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleStep}
                    disabled={state.isRunning}
                    className="flex items-center gap-2 px-5 py-4 rounded-xl font-semibold bg-purple-600/30 text-purple-300 border border-purple-500/50 hover:bg-purple-600/50 transition-all disabled:opacity-30"
                  >
                    <StepForward className="w-5 h-5" />
                    <span className="tracking-wider">STEP</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-5 py-4 rounded-xl font-semibold bg-gray-800/50 text-gray-400 border border-gray-600/30 hover:bg-gray-700/60 hover:text-gray-300 transition-all"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span className="tracking-wider">RESET</span>
                  </button>
                </div>

                {/* Speed Control - Futuristic */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/40 border border-gray-700/50">
                    <Gauge className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs text-gray-400 font-orbitron tracking-wider">SPEED</span>
                  </div>
                  {[1, 2, 5, 10].map(speed => (
                    <button
                      key={speed}
                      onClick={() => handleSpeedChange(speed)}
                      className={`w-12 h-10 rounded-lg text-sm font-bold transition-all duration-300 ${
                        state.simulationSpeed === speed
                          ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-black shadow-[0_0_20px_rgba(6,182,212,0.5)] border border-cyan-300'
                          : 'bg-gray-800/60 text-gray-400 border border-gray-700/40 hover:bg-gray-700/80 hover:text-cyan-300'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Bottom - Compact */}
            <div className="h-20 flex gap-2">
              <div className="flex-1 glass-card p-2">
                <h3 className="font-orbitron text-[10px] font-semibold text-gray-400 mb-1">TRAFFIC</h3>
                <TrafficChart segments={state.roadSegments} />
              </div>
              <div className="flex-1 glass-card p-2">
                <h3 className="font-orbitron text-[10px] font-semibold text-gray-400 mb-1">FUEL</h3>
                <FuelGauges vehicles={state.vehicles.slice(0, 6).map(v => ({ id: v.id, name: v.name, fuelLevel: v.fuelLevel }))} />
              </div>
              <div className="w-56 glass-card p-2">
                <h3 className="font-orbitron text-[10px] font-semibold text-gray-400 mb-1">IMPROVEMENTS</h3>
                <ComparisonPanel stats={state.stats} />
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div className="w-80 flex flex-col gap-2 overflow-y-auto">
            <VoiceOver state={state} selectedVehicleId={selectedVehicle} />
            
            {/* AI DECISIONS - PROMINENT */}
            <div className="bg-black/80 rounded-lg border border-purple-500/50">
              <div className="bg-purple-500/20 px-3 py-2 rounded-t-lg border-b border-purple-500/30">
                <h3 className="font-bold text-sm text-purple-400 flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  AI DECISIONS - LIVE
                </h3>
              </div>
              <div className="h-64 overflow-y-auto p-2">
                <AIConsole logs={aiLogs} />
              </div>
            </div>
            
            <div className="glass-card p-2">
              <div className="flex gap-1">
                {(['fleet', 'stats', 'hazards'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
                      activeTab === tab 
                        ? tab === 'fleet' ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50' :
                          tab === 'stats' ? 'bg-purple-500/30 text-purple-400 border border-purple-500/50' :
                          'bg-red-500/30 text-red-400 border border-red-500/50'
                        : 'text-gray-400 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card overflow-hidden">
              {activeTab === 'fleet' && <NegotiationLog negotiations={state.negotiations} />}
              {activeTab === 'stats' && <FleetStatsPanel stats={state.stats} />}
              {activeTab === 'hazards' && <HazardAlerts hazards={state.hazards} />}
            </div>

            {/* Learning Chart */}
            <div className="glass-card p-2">
              <h3 className="font-orbitron text-[10px] font-semibold text-gray-400 mb-1">AI LEARNING</h3>
              <LearningChart learningData={learningData} iterations={state.stats.learningIterations} />
            </div>
          </div>
        </div>
      </div>

      {/* AI Console */}
      {showAIConsole && (
        <div className={`fixed right-4 bottom-4 transition-all duration-300 z-50 ${consoleMinimized ? 'w-80' : 'w-[420px] h-[500px]'}`}>
          <div className="glass-card h-full flex flex-col overflow-hidden rounded-xl">
            <div className="flex items-center justify-between p-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-purple-400" />
                <span className="font-orbitron text-sm text-purple-400">AI DECISIONS</span>
                <span className="text-[10px] text-gray-500">({aiLogs.length})</span>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setConsoleMinimized(!consoleMinimized)} className="p-1 hover:bg-white/10 rounded">
                  {consoleMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <button onClick={() => setShowAIConsole(false)} className="p-1 hover:bg-white/10 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {!consoleMinimized && <div className="flex-1 overflow-hidden"><AIConsole logs={aiLogs} /></div>}
          </div>
        </div>
      )}

      <HowItWorksModal isOpen={showHowItWorks} onClose={() => setShowHowItWorks(false)} />
      
      <SystemOverview isOpen={showSystemOverview} onClose={() => setShowSystemOverview(false)} />
      
      {/* Enhancements Panel */}
      {showEnhancements && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8" onClick={() => setShowEnhancements(false)}>
          <div className="glass-card max-w-6xl w-full max-h-[90vh] overflow-y-auto p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-orbitron text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                ENHANCEMENTS & FEATURES
              </h2>
              <button onClick={() => setShowEnhancements(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <WeatherSystem 
                weatherCondition={weatherCondition}
                intensity={weatherIntensity}
                onWeatherChange={setWeatherCondition}
              />
              
              <DayNightCycle 
                isActive={true}
                onTimeChange={setTimeOfDay}
              />
              
              <MapViewToggle 
                currentView={mapView}
                onViewChange={setMapView}
              />
              
              <AIDecisionPanel vehicles={state.vehicles} />
              
              <Leaderboard vehicles={state.vehicles} />
              
              <VideoExport isRunning={state.isRunning} />
              
              <DemoRecorder 
                isRunning={state.isRunning}
                onRecord={() => {}}
              />
              
              <div className="glass-card p-3">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    SMART TRAFFIC LIGHTS
                  </h3>
                </div>
                <button
                  onClick={() => setTrafficLightsActive(!trafficLightsActive)}
                  className={`w-full p-3 rounded-lg transition-all ${
                    trafficLightsActive 
                      ? 'bg-green-500/30 text-green-400 border border-green-500/50' 
                      : 'bg-white/10 text-gray-400 hover:bg-white/20'
                  }`}
                >
                  {trafficLightsActive ? 'Active' : 'Enable'} AI Traffic Control
                </button>
                <p className="text-[10px] text-gray-500 mt-2">
                  AI adjusts traffic light timing based on vehicle density
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IoT Dashboard Panel */}
      {showIoTPanel && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8" onClick={() => setShowIoTPanel(false)}>
          <div className="glass-card max-w-7xl w-full max-h-[90vh] overflow-y-auto p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-orbitron text-lg font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-green-400" />
                IoT DASHBOARD
                <span className="text-xs bg-green-500/30 px-2 py-0.5 rounded text-green-400 ml-2">
                  MQTT Connected
                </span>
              </h2>
              <button onClick={() => setShowIoTPanel(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="grid grid-cols-4 gap-4">
              <div className="col-span-1">
                <DeviceRegistry />
              </div>
              
              <div className="col-span-1">
                <TelemetryDashboard vehicleId={selectedVehicle || 'EV-001'} />
              </div>
              
              <div className="col-span-1">
                <AlertRulesEngine />
              </div>
              
              <div className="col-span-1">
                <AlertNotifications />
              </div>
              
              <div className="col-span-2">
                <GPSTracking selectedVehicle={selectedVehicle} />
              </div>
              
              <div className="col-span-2">
                <HistoricalCharts />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phone Bridge Panel */}
      {showPhoneBridge && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8" onClick={() => setShowPhoneBridge(false)}>
          <div className="glass-card max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-orbitron text-lg font-bold text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-orange-400" />
                PHONE BRIDGE
                <span className="text-xs bg-orange-500/30 px-2 py-0.5 rounded text-orange-400 ml-2">
                  IoT Sensors
                </span>
              </h2>
              <button onClick={() => setShowPhoneBridge(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <PhoneBridge onSteeringChange={(steer, throttle) => {
              setPhoneSteering({ steer, throttle });
            }} />
            
            <div className="mt-4 bg-black/20 rounded-lg p-3">
              <h4 className="text-xs font-semibold text-white mb-2">HOW TO CONNECT</h4>
              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-orange-500/30 text-orange-400 flex items-center justify-center text-[10px] font-bold">1</span>
                  <p>Open this app in your phone's Chrome/Safari browser</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-orange-500/30 text-orange-400 flex items-center justify-center text-[10px] font-bold">2</span>
                  <p>Click "Connect Phone Sensors" button above</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-orange-500/30 text-orange-400 flex items-center justify-center text-[10px] font-bold">3</span>
                  <p>Allow permissions for Motion, GPS, and Battery</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-orange-500/30 text-orange-400 flex items-center justify-center text-[10px] font-bold">4</span>
                  <p>Tilt your phone to control vehicle steering!</p>
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-t border-white/10">
                <h4 className="text-[10px] font-semibold text-gray-500 mb-2">USB CONNECTION (Advanced)</h4>
                <div className="text-[10px] text-gray-500 font-mono bg-black/30 p-2 rounded">
                  <p># Enable USB debugging on Android</p>
                  <p>$ adb devices</p>
                  <p>$ adb forward tcp:8080 tcp:8080</p>
                  <p># Then open http://localhost:8080</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Components */}
      <ThemeToggle />
      <PerformanceStats />
      <KeyboardShortcutsHelp />
      <DataExport />
    </div>
  );
}
