export interface Location {
  lat: number;
  lng: number;
  x?: number;
  y?: number;
}

export interface Vehicle {
  id: string;
  name: string;
  type: 'car' | 'truck' | 'emergency' | 'bus' | 'van' | 'suv';
  speed: number;
  maxSpeed: number;
  recommendedSpeed: number;
  fuelLevel: number;
  fuelCapacity: number;
  location: Location;
  destination: Location;
  urgency: number;
  status: 'moving' | 'negotiating' | 'refueling' | 'yielding' | 'emergency' | 'idle';
  eta: number;
  currentSegment: number;
  lane: number;
  passengerCount: number;
  direction: number;
  waitTime: number;
  route: number[];
  distanceTraveled: number;
}

export interface RoadSegment {
  id: number;
  start: Location;
  end: Location;
  congestionLevel: number;
  avgSpeed: number;
  incidentDetected: boolean;
  weatherCondition: 'clear' | 'rain' | 'fog' | 'snow';
  slipperyRiskScore: number;
  roadType: 'highway' | 'main' | 'side' | 'local';
  visibility: number;
  hazardObjects: string[];
  lanes: number;
}

export interface FuelStation {
  id: string;
  name: string;
  location: Location;
  fuelPrice: number;
  availability: number;
  waitTime: number;
  capacity: number;
}

export interface TrafficPrediction {
  segmentId: number;
  predictedCongestion: number;
  confidence: number;
  timeHorizon: number;
}

export interface NegotiationResult {
  id: string;
  timestamp: Date;
  type: 'intersection' | 'merge' | 'emergency' | 'fuel_critical';
  vehiclesInvolved: string[];
  priorityOrder: string[];
  speedAdjustments: { vehicleId: string; newSpeed: number }[];
  laneAssignments: { vehicleId: string; lane: number }[];
  outcome: string;
  reasoning: string;
}

export interface HazardAlert {
  id: string;
  segmentId: number;
  type: 'accident' | 'weather' | 'obstacle' | 'congestion' | 'construction';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  resolved: boolean;
}

export interface FleetStats {
  totalVehicles: number;
  avgFuel: number;
  totalNegotiations: number;
  accidentsPrevented: number;
  fuelSavedPercentage: number;
  fleetEfficiencyScore: number;
  learningIterations: number;
  delayReduction: number;
  activeEmergencies: number;
}

export interface Scenario {
  id: number;
  name: string;
  description: string;
  icon: string;
}

export interface SimulationState {
  vehicles: Vehicle[];
  roadSegments: RoadSegment[];
  fuelStations: FuelStation[];
  negotiations: NegotiationResult[];
  hazards: HazardAlert[];
  stats: FleetStats;
  currentTime: Date;
  simulationSpeed: number;
  isRunning: boolean;
  currentScenario: number | null;
}

export interface AILogEntry {
  id: string;
  timestamp: Date;
  type: 'decision' | 'prediction' | 'negotiation' | 'optimization' | 'warning' | 'learning';
  message: string;
  details?: string;
  confidence?: number;
  vehicleId?: string;
}

export interface RouteOptimization {
  vehicleId: string;
  mode: 'fuel_saving' | 'fastest' | 'balanced';
  recommendedRoute: number[];
  estimatedFuelConsumption: number;
  eta: number;
  refuelStops: string[];
  speedProfile: number[];
  trafficAdjustments: string[];
  fuelSavings: number;
}
