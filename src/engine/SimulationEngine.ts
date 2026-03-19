import { Vehicle, RoadSegment, FuelStation, NegotiationResult, HazardAlert, SimulationState } from '../types';

// AI Configuration
const AI_CONFIG = {
  PREDICTION_HORIZON: 30, // minutes
  LEARNING_RATE: 0.001,
  MEMORY_SIZE: 100,
  CONFIDENCE_THRESHOLD: 0.7,
  EMERGENCY_RESPONSE_TIME: 5, // seconds
  FUEL_CRITICAL_THRESHOLD: 15,
  FUEL_WARNING_THRESHOLD: 25,
};

// Road network layout - expanded city grid
const ROAD_NETWORK = {
  nodes: [
    // Row 1
    { id: 0, x: 80, y: 80 },
    { id: 1, x: 200, y: 80 },
    { id: 2, x: 350, y: 80 },
    { id: 3, x: 500, y: 80 },
    { id: 4, x: 650, y: 80 },
    { id: 5, x: 800, y: 80 },
    { id: 6, x: 950, y: 80 },
    { id: 7, x: 1100, y: 80 },
    // Row 2
    { id: 8, x: 80, y: 180 },
    { id: 9, x: 200, y: 180 },
    { id: 10, x: 350, y: 180 },
    { id: 11, x: 500, y: 180 },
    { id: 12, x: 650, y: 180 },
    { id: 13, x: 800, y: 180 },
    { id: 14, x: 950, y: 180 },
    { id: 15, x: 1100, y: 180 },
    // Row 3
    { id: 16, x: 80, y: 300 },
    { id: 17, x: 200, y: 300 },
    { id: 18, x: 350, y: 300 },
    { id: 19, x: 500, y: 300 },
    { id: 20, x: 650, y: 300 },
    { id: 21, x: 800, y: 300 },
    { id: 22, x: 950, y: 300 },
    { id: 23, x: 1100, y: 300 },
    // Row 4
    { id: 24, x: 80, y: 420 },
    { id: 25, x: 200, y: 420 },
    { id: 26, x: 350, y: 420 },
    { id: 27, x: 500, y: 420 },
    { id: 28, x: 650, y: 420 },
    { id: 29, x: 800, y: 420 },
    { id: 30, x: 950, y: 420 },
    { id: 31, x: 1100, y: 420 },
    // Row 5
    { id: 32, x: 80, y: 540 },
    { id: 33, x: 200, y: 540 },
    { id: 34, x: 350, y: 540 },
    { id: 35, x: 500, y: 540 },
    { id: 36, x: 650, y: 540 },
    { id: 37, x: 800, y: 540 },
    { id: 38, x: 950, y: 540 },
    { id: 39, x: 1100, y: 540 },
    // Row 6
    { id: 40, x: 80, y: 660 },
    { id: 41, x: 200, y: 660 },
    { id: 42, x: 350, y: 660 },
    { id: 43, x: 500, y: 660 },
    { id: 44, x: 650, y: 660 },
    { id: 45, x: 800, y: 660 },
    { id: 46, x: 950, y: 660 },
    { id: 47, x: 1100, y: 660 },
    // Diagonal connectors
    { id: 48, x: 275, y: 130 },
    { id: 49, x: 575, y: 130 },
    { id: 50, x: 275, y: 370 },
    { id: 51, x: 575, y: 370 },
    { id: 52, x: 875, y: 370 },
    { id: 53, x: 275, y: 610 },
    { id: 54, x: 575, y: 610 },
  ],
  edges: [
    // Horizontal roads - Row 1
    { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 6 }, { from: 6, to: 7 },
    // Horizontal roads - Row 2
    { from: 8, to: 9 }, { from: 9, to: 10 }, { from: 10, to: 11 }, { from: 11, to: 12 }, { from: 12, to: 13 }, { from: 13, to: 14 }, { from: 14, to: 15 },
    // Horizontal roads - Row 3
    { from: 16, to: 17 }, { from: 17, to: 18 }, { from: 18, to: 19 }, { from: 19, to: 20 }, { from: 20, to: 21 }, { from: 21, to: 22 }, { from: 22, to: 23 },
    // Horizontal roads - Row 4
    { from: 24, to: 25 }, { from: 25, to: 26 }, { from: 26, to: 27 }, { from: 27, to: 28 }, { from: 28, to: 29 }, { from: 29, to: 30 }, { from: 30, to: 31 },
    // Horizontal roads - Row 5
    { from: 32, to: 33 }, { from: 33, to: 34 }, { from: 34, to: 35 }, { from: 35, to: 36 }, { from: 36, to: 37 }, { from: 37, to: 38 }, { from: 38, to: 39 },
    // Horizontal roads - Row 6
    { from: 40, to: 41 }, { from: 41, to: 42 }, { from: 42, to: 43 }, { from: 43, to: 44 }, { from: 44, to: 45 }, { from: 45, to: 46 }, { from: 46, to: 47 },
    // Vertical roads
    { from: 0, to: 8 }, { from: 8, to: 16 }, { from: 16, to: 24 }, { from: 24, to: 32 }, { from: 32, to: 40 },
    { from: 1, to: 9 }, { from: 9, to: 17 }, { from: 17, to: 25 }, { from: 25, to: 33 }, { from: 33, to: 41 },
    { from: 2, to: 10 }, { from: 10, to: 18 }, { from: 18, to: 26 }, { from: 26, to: 34 }, { from: 34, to: 42 },
    { from: 3, to: 11 }, { from: 11, to: 19 }, { from: 19, to: 27 }, { from: 27, to: 35 }, { from: 35, to: 43 },
    { from: 4, to: 12 }, { from: 12, to: 20 }, { from: 20, to: 28 }, { from: 28, to: 36 }, { from: 36, to: 44 },
    { from: 5, to: 13 }, { from: 13, to: 21 }, { from: 21, to: 29 }, { from: 29, to: 37 }, { from: 37, to: 45 },
    { from: 6, to: 14 }, { from: 14, to: 22 }, { from: 22, to: 30 }, { from: 30, to: 38 }, { from: 38, to: 46 },
    { from: 7, to: 15 }, { from: 15, to: 23 }, { from: 23, to: 31 }, { from: 31, to: 39 }, { from: 39, to: 47 },
    // Diagonal connectors
    { from: 48, to: 9 }, { from: 48, to: 10 },
    { from: 49, to: 11 }, { from: 49, to: 12 },
    { from: 50, to: 17 }, { from: 50, to: 18 },
    { from: 51, to: 19 }, { from: 51, to: 20 },
    { from: 52, to: 29 }, { from: 52, to: 30 },
    { from: 53, to: 33 }, { from: 53, to: 34 },
    { from: 54, to: 35 }, { from: 54, to: 36 },
  ]
};

// AI Learning Memory
interface LearningEntry {
  predicted: number;
  actual: number;
  features: {
    congestion: number;
    weather: number;
    timeOfDay: number;
    vehicleCount: number;
  };
}

export class SimulationEngine {
  private state: SimulationState;
  private learningData: LearningEntry[] = [];
  private negotiationCounter = 0;
  private ambientVehicles: { id: string; x: number; y: number; targetX: number; targetY: number; speed: number; color: string }[] = [];
  private errorCount = 0;
  private lastError: string | null = null;

  constructor() {
    this.state = this.initializeState();
    this.initializeAmbientTraffic();
    this.loadFromStorage();
  }

  private initializeState(): SimulationState {
    return {
      vehicles: this.initializeVehicles(),
      roadSegments: this.initializeRoadSegments(),
      fuelStations: this.initializeFuelStations(),
      negotiations: [],
      hazards: [],
      stats: {
        totalVehicles: 30,
        avgFuel: 62,
        totalNegotiations: 0,
        accidentsPrevented: 0,
        fuelSavedPercentage: 0,
        fleetEfficiencyScore: 75,
        learningIterations: 0,
        delayReduction: 0,
        activeEmergencies: 0,
      },
      currentTime: new Date(),
      simulationSpeed: 1,
      isRunning: false,
      currentScenario: null,
    };
  }

  private initializeAmbientTraffic() {
    this.ambientVehicles = [];
    const ambientCarData = [
      { color: '#3b82f6', name: 'Honda Civic' },
      { color: '#ef4444', name: 'Chevrolet Silverado' },
      { color: '#10b981', name: 'Honda Accord' },
      { color: '#8b5cf6', name: 'Nissan Altima' },
      { color: '#f59e0b', name: 'Jeep Grand Cherokee' },
      { color: '#06b6d4', name: 'Kia Telluride' },
      { color: '#ec4899', name: 'Mazda CX-5' },
      { color: '#14b8a6', name: 'Subaru Outback' },
      { color: '#f97316', name: 'Ram 1500' },
      { color: '#6366f1', name: 'VW Golf R' },
      { color: '#84cc16', name: 'Toyota RAV4' },
      { color: '#a855f7', name: 'Lexus RX' },
      { color: '#22c55e', name: 'Honda CR-V' },
      { color: '#0ea5e9', name: 'Ford Explorer' },
      { color: '#d946ef', name: 'Mercedes GLC' },
      { color: '#f43f5e', name: 'Audi Q5' },
      { color: '#64748b', name: 'Hyundai Tucson' },
      { color: '#fbbf24', name: 'Porsche Cayenne' },
      { color: '#06b6d4', name: 'Tesla Model Y' },
      { color: '#a78bfa', name: 'Volvo XC90' },
      { color: '#fb923c', name: 'Cadillac XT5' },
      { color: '#4ade80', name: 'Acura MDX' },
      { color: '#f472b6', name: 'Infiniti QX60' },
      { color: '#38bdf8', name: 'Genesis GV80' },
      { color: '#c084fc', name: 'Lincoln Nautilus' },
      { color: '#f87171', name: 'Buick Enclave' },
      { color: '#4ade80', name: 'GMC Terrain' },
      { color: '#fbbf24', name: 'Dodge Durango' },
      { color: '#2dd4bf', name: 'Land Rover Discovery' },
    ];
    
    for (let i = 0; i < 30; i++) {
      const startNode = ROAD_NETWORK.nodes[Math.floor(Math.random() * ROAD_NETWORK.nodes.length)];
      const endNode = ROAD_NETWORK.nodes[Math.floor(Math.random() * ROAD_NETWORK.nodes.length)];
      
      this.ambientVehicles.push({
        id: `AMB-${i}`,
        x: startNode.x + (Math.random() - 0.5) * 30,
        y: startNode.y + (Math.random() - 0.5) * 30,
        targetX: endNode.x,
        targetY: endNode.y,
        speed: 35 + Math.random() * 40,
        color: ambientCarData[i % ambientCarData.length].color
      });
    }
  }

  public getAmbientVehicles() {
    return this.ambientVehicles;
  }

  private initializeVehicles(): Vehicle[] {
    const vehicles: Vehicle[] = [
      {
        id: 'EV-001', name: 'Tesla Model 3', type: 'car', speed: 65, maxSpeed: 140,
        recommendedSpeed: 70, fuelLevel: 85, fuelCapacity: 75,
        location: { lat: 0, lng: 0, x: 80, y: 80 },
        destination: { lat: 0, lng: 0, x: 1100, y: 660 },
        urgency: 3, status: 'moving', eta: 12, currentSegment: 0, lane: 1,
        passengerCount: 2, direction: 90, waitTime: 0,
        route: [1, 2, 3, 4, 5, 6, 7, 15, 23, 31, 39, 47], distanceTraveled: 0,
      },
      {
        id: 'TRK-001', name: 'Ford F-150 Lightning', type: 'truck', speed: 50, maxSpeed: 120,
        recommendedSpeed: 55, fuelLevel: 100, fuelCapacity: 150,
        location: { lat: 0, lng: 0, x: 350, y: 80 },
        destination: { lat: 0, lng: 0, x: 80, y: 660 },
        urgency: 7, status: 'moving', eta: 18, currentSegment: 2, lane: 2,
        passengerCount: 1, direction: 180, waitTime: 0,
        route: [10, 18, 26, 34, 42, 41, 40], distanceTraveled: 0,
      },
      {
        id: 'AMB-911', name: 'Ford Ambulance', type: 'emergency', speed: 90, maxSpeed: 160,
        recommendedSpeed: 100, fuelLevel: 70, fuelCapacity: 80,
        location: { lat: 0, lng: 0, x: 500, y: 300 },
        destination: { lat: 0, lng: 0, x: 1100, y: 80 },
        urgency: 10, status: 'emergency', eta: 5, currentSegment: 5, lane: 1,
        passengerCount: 3, direction: 45, waitTime: 0,
        route: [19, 12, 4, 5, 6, 7], distanceTraveled: 0,
      },
      {
        id: 'BUS-42', name: 'Thomas School Bus', type: 'bus', speed: 35, maxSpeed: 90,
        recommendedSpeed: 40, fuelLevel: 45, fuelCapacity: 120,
        location: { lat: 0, lng: 0, x: 950, y: 300 },
        destination: { lat: 0, lng: 0, x: 80, y: 80 },
        urgency: 6, status: 'moving', eta: 22, currentSegment: 7, lane: 1,
        passengerCount: 28, direction: 270, waitTime: 0,
        route: [22, 14, 6, 5, 4, 3, 2, 1, 0], distanceTraveled: 0,
      },
      {
        id: 'DEL-001', name: 'Amazon Sprinter', type: 'van', speed: 45, maxSpeed: 110,
        recommendedSpeed: 50, fuelLevel: 60, fuelCapacity: 80,
        location: { lat: 0, lng: 0, x: 80, y: 420 },
        destination: { lat: 0, lng: 0, x: 500, y: 80 },
        urgency: 5, status: 'moving', eta: 15, currentSegment: 8, lane: 1,
        passengerCount: 1, direction: 0, waitTime: 0,
        route: [24, 25, 26, 19, 11, 3, 2], distanceTraveled: 0,
      },
      {
        id: 'EV-002', name: 'Hyundai Ioniq 6', type: 'car', speed: 55, maxSpeed: 145,
        recommendedSpeed: 60, fuelLevel: 25, fuelCapacity: 77,
        location: { lat: 0, lng: 0, x: 650, y: 420 },
        destination: { lat: 0, lng: 0, x: 200, y: 80 },
        urgency: 4, status: 'moving', eta: 10, currentSegment: 10, lane: 2,
        passengerCount: 1, direction: 315, waitTime: 0,
        route: [28, 20, 12, 4, 3, 2, 1], distanceTraveled: 0,
      },
      {
        id: 'SUV-001', name: 'BMW X5 xDrive', type: 'suv', speed: 70, maxSpeed: 155,
        recommendedSpeed: 65, fuelLevel: 55, fuelCapacity: 85,
        location: { lat: 0, lng: 0, x: 200, y: 180 },
        destination: { lat: 0, lng: 0, x: 950, y: 660 },
        urgency: 2, status: 'moving', eta: 14, currentSegment: 12, lane: 1,
        passengerCount: 4, direction: 135, waitTime: 0,
        route: [17, 25, 33, 41, 46], distanceTraveled: 0,
      },
      {
        id: 'TAX-001', name: 'Toyota Camry', type: 'car', speed: 50, maxSpeed: 130,
        recommendedSpeed: 55, fuelLevel: 40, fuelCapacity: 60,
        location: { lat: 0, lng: 0, x: 575, y: 370 },
        destination: { lat: 0, lng: 0, x: 80, y: 300 },
        urgency: 2, status: 'idle', eta: 18, currentSegment: 13, lane: 1,
        passengerCount: 1, direction: 225, waitTime: 0,
        route: [50, 18, 10, 8, 0, 16], distanceTraveled: 0,
      },
      {
        id: 'SPR-001', name: 'Mercedes C63 AMG', type: 'car', speed: 80, maxSpeed: 160,
        recommendedSpeed: 75, fuelLevel: 70, fuelCapacity: 65,
        location: { lat: 0, lng: 0, x: 350, y: 180 },
        destination: { lat: 0, lng: 0, x: 950, y: 420 },
        urgency: 3, status: 'moving', eta: 10, currentSegment: 3, lane: 1,
        passengerCount: 2, direction: 45, waitTime: 0,
        route: [18, 26, 34, 30], distanceTraveled: 0,
      },
      {
        id: 'SUV-002', name: 'Jeep Wrangler', type: 'suv', speed: 55, maxSpeed: 145,
        recommendedSpeed: 60, fuelLevel: 65, fuelCapacity: 75,
        location: { lat: 0, lng: 0, x: 80, y: 300 },
        destination: { lat: 0, lng: 0, x: 650, y: 80 },
        urgency: 2, status: 'moving', eta: 15, currentSegment: 12, lane: 2,
        passengerCount: 4, direction: 90, waitTime: 0,
        route: [8, 9, 10, 11, 12], distanceTraveled: 0,
      },
      {
        id: 'TRK-002', name: 'Toyota Hilux', type: 'truck', speed: 60, maxSpeed: 130,
        recommendedSpeed: 65, fuelLevel: 80, fuelCapacity: 70,
        location: { lat: 0, lng: 0, x: 950, y: 180 },
        destination: { lat: 0, lng: 0, x: 80, y: 660 },
        urgency: 4, status: 'moving', eta: 20, currentSegment: 10, lane: 1,
        passengerCount: 2, direction: 180, waitTime: 0,
        route: [22, 30, 38, 46, 45, 44, 40], distanceTraveled: 0,
      },
      {
        id: 'LUX-001', name: 'Hummer H2', type: 'suv', speed: 50, maxSpeed: 140,
        recommendedSpeed: 55, fuelLevel: 55, fuelCapacity: 90,
        location: { lat: 0, lng: 0, x: 650, y: 540 },
        destination: { lat: 0, lng: 0, x: 200, y: 80 },
        urgency: 2, status: 'moving', eta: 25, currentSegment: 27, lane: 1,
        passengerCount: 5, direction: 315, waitTime: 0,
        route: [28, 20, 12, 4, 3, 1], distanceTraveled: 0,
      },
      {
        id: 'EV-003', name: 'Rivian R1T', type: 'truck', speed: 60, maxSpeed: 145,
        recommendedSpeed: 65, fuelLevel: 90, fuelCapacity: 135,
        location: { lat: 0, lng: 0, x: 1100, y: 80 },
        destination: { lat: 0, lng: 0, x: 80, y: 540 },
        urgency: 3, status: 'moving', eta: 16, currentSegment: 35, lane: 1,
        passengerCount: 4, direction: 180, waitTime: 0,
        route: [7, 6, 5, 4, 3, 2, 1, 0, 8, 16, 24, 32], distanceTraveled: 0,
      },
      {
        id: 'POL-101', name: 'Ford Police Interceptor', type: 'emergency', speed: 85, maxSpeed: 165,
        recommendedSpeed: 90, fuelLevel: 75, fuelCapacity: 70,
        location: { lat: 0, lng: 0, x: 350, y: 300 },
        destination: { lat: 0, lng: 0, x: 1100, y: 540 },
        urgency: 9, status: 'emergency', eta: 8, currentSegment: 18, lane: 1,
        passengerCount: 2, direction: 90, waitTime: 0,
        route: [19, 20, 21, 22, 23, 31, 39, 47], distanceTraveled: 0,
      },
      {
        id: 'DEL-002', name: 'FedEx Transit', type: 'van', speed: 50, maxSpeed: 115,
        recommendedSpeed: 55, fuelLevel: 65, fuelCapacity: 85,
        location: { lat: 0, lng: 0, x: 200, y: 540 },
        destination: { lat: 0, lng: 0, x: 800, y: 80 },
        urgency: 5, status: 'moving', eta: 14, currentSegment: 41, lane: 1,
        passengerCount: 1, direction: 45, waitTime: 0,
        route: [33, 34, 26, 18, 10, 2, 3, 4, 5], distanceTraveled: 0,
      },
      {
        id: 'LUX-002', name: 'Porsche Taycan', type: 'car', speed: 75, maxSpeed: 155,
        recommendedSpeed: 80, fuelLevel: 80, fuelCapacity: 83,
        location: { lat: 0, lng: 0, x: 1100, y: 180 },
        destination: { lat: 0, lng: 0, x: 80, y: 660 },
        urgency: 2, status: 'moving', eta: 18, currentSegment: 43, lane: 1,
        passengerCount: 2, direction: 180, waitTime: 0,
        route: [15, 14, 13, 21, 29, 37, 45, 44, 40], distanceTraveled: 0,
      },
      {
        id: 'SUV-003', name: 'Range Rover Sport', type: 'suv', speed: 65, maxSpeed: 150,
        recommendedSpeed: 70, fuelLevel: 60, fuelCapacity: 85,
        location: { lat: 0, lng: 0, x: 80, y: 660 },
        destination: { lat: 0, lng: 0, x: 1100, y: 80 },
        urgency: 2, status: 'moving', eta: 22, currentSegment: 51, lane: 1,
        passengerCount: 4, direction: 45, waitTime: 0,
        route: [41, 42, 34, 26, 18, 10, 2, 3, 4, 5, 6, 7], distanceTraveled: 0,
      },
      {
        id: 'BUS-15', name: 'Prevost Coach', type: 'bus', speed: 55, maxSpeed: 110,
        recommendedSpeed: 60, fuelLevel: 70, fuelCapacity: 200,
        location: { lat: 0, lng: 0, x: 500, y: 660 },
        destination: { lat: 0, lng: 0, x: 350, y: 80 },
        urgency: 4, status: 'moving', eta: 20, currentSegment: 49, lane: 1,
        passengerCount: 42, direction: 315, waitTime: 0,
        route: [47, 46, 38, 30, 22, 14, 6, 5, 4, 3, 2], distanceTraveled: 0,
      },
      {
        id: 'EV-004', name: 'Lucid Air', type: 'car', speed: 70, maxSpeed: 150,
        recommendedSpeed: 75, fuelLevel: 95, fuelCapacity: 118,
        location: { lat: 0, lng: 0, x: 350, y: 660 },
        destination: { lat: 0, lng: 0, x: 950, y: 180 },
        urgency: 3, status: 'moving', eta: 12, currentSegment: 50, lane: 1,
        passengerCount: 3, direction: 45, waitTime: 0,
        route: [42, 34, 26, 18, 10, 2, 3, 4, 5, 6, 14], distanceTraveled: 0,
      },
      {
        id: 'TRK-003', name: 'Chevrolet Colorado', type: 'truck', speed: 55, maxSpeed: 125,
        recommendedSpeed: 60, fuelLevel: 85, fuelCapacity: 75,
        location: { lat: 0, lng: 0, x: 800, y: 540 },
        destination: { lat: 0, lng: 0, x: 80, y: 180 },
        urgency: 3, status: 'moving', eta: 18, currentSegment: 52, lane: 1,
        passengerCount: 2, direction: 270, waitTime: 0,
        route: [37, 36, 28, 20, 12, 4, 3, 9, 8], distanceTraveled: 0,
      },
      {
        id: 'VAN-001', name: 'Dodge ProMaster', type: 'van', speed: 45, maxSpeed: 110,
        recommendedSpeed: 50, fuelLevel: 55, fuelCapacity: 80,
        location: { lat: 0, lng: 0, x: 1100, y: 300 },
        destination: { lat: 0, lng: 0, x: 80, y: 420 },
        urgency: 4, status: 'moving', eta: 16, currentSegment: 53, lane: 1,
        passengerCount: 1, direction: 225, waitTime: 0,
        route: [23, 22, 21, 20, 19, 18, 10, 2, 0, 8, 16, 24], distanceTraveled: 0,
      },
      {
        id: 'SUV-004', name: 'Cadillac Escalade', type: 'suv', speed: 60, maxSpeed: 145,
        recommendedSpeed: 65, fuelLevel: 72, fuelCapacity: 95,
        location: { lat: 0, lng: 0, x: 500, y: 180 },
        destination: { lat: 0, lng: 0, x: 950, y: 540 },
        urgency: 2, status: 'moving', eta: 14, currentSegment: 11, lane: 1,
        passengerCount: 6, direction: 135, waitTime: 0,
        route: [19, 27, 35, 36, 37, 38], distanceTraveled: 0,
      },
      {
        id: 'EV-005', name: 'BMW i4 M50', type: 'car', speed: 68, maxSpeed: 145,
        recommendedSpeed: 70, fuelLevel: 88, fuelCapacity: 83,
        location: { lat: 0, lng: 0, x: 200, y: 660 },
        destination: { lat: 0, lng: 0, x: 1100, y: 180 },
        urgency: 2, status: 'moving', eta: 20, currentSegment: 54, lane: 1,
        passengerCount: 3, direction: 45, waitTime: 0,
        route: [41, 33, 25, 17, 9, 1, 2, 3, 4, 5, 6, 7, 15], distanceTraveled: 0,
      },
      {
        id: 'DEL-003', name: 'UPS Sprinter', type: 'van', speed: 48, maxSpeed: 105,
        recommendedSpeed: 52, fuelLevel: 68, fuelCapacity: 75,
        location: { lat: 0, lng: 0, x: 80, y: 80 },
        destination: { lat: 0, lng: 0, x: 650, y: 540 },
        urgency: 5, status: 'moving', eta: 15, currentSegment: 0, lane: 1,
        passengerCount: 1, direction: 135, waitTime: 0,
        route: [8, 16, 24, 32, 33, 34, 35, 36], distanceTraveled: 0,
      },
      {
        id: 'LUX-003', name: 'Bentley Continental', type: 'car', speed: 72, maxSpeed: 155,
        recommendedSpeed: 75, fuelLevel: 65, fuelCapacity: 90,
        location: { lat: 0, lng: 0, x: 1100, y: 660 },
        destination: { lat: 0, lng: 0, x: 350, y: 300 },
        urgency: 1, status: 'moving', eta: 12, currentSegment: 63, lane: 1,
        passengerCount: 2, direction: 315, waitTime: 0,
        route: [47, 46, 38, 30, 22, 14, 10, 18], distanceTraveled: 0,
      },
      {
        id: 'SUV-005', name: 'Audi Q7', type: 'suv', speed: 58, maxSpeed: 140,
        recommendedSpeed: 62, fuelLevel: 58, fuelCapacity: 80,
        location: { lat: 0, lng: 0, x: 650, y: 300 },
        destination: { lat: 0, lng: 0, x: 200, y: 540 },
        urgency: 2, status: 'moving', eta: 16, currentSegment: 20, lane: 1,
        passengerCount: 5, direction: 225, waitTime: 0,
        route: [20, 28, 36, 34, 33], distanceTraveled: 0,
      },
      {
        id: 'TRK-004', name: 'Ram Power Wagon', type: 'truck', speed: 52, maxSpeed: 120,
        recommendedSpeed: 58, fuelLevel: 82, fuelCapacity: 100,
        location: { lat: 0, lng: 0, x: 350, y: 420 },
        destination: { lat: 0, lng: 0, x: 950, y: 80 },
        urgency: 4, status: 'moving', eta: 18, currentSegment: 26, lane: 1,
        passengerCount: 2, direction: 45, waitTime: 0,
        route: [26, 18, 10, 2, 3, 4, 5, 6, 14], distanceTraveled: 0,
      },
      {
        id: 'EV-006', name: 'Polestar 2', type: 'car', speed: 62, maxSpeed: 140,
        recommendedSpeed: 68, fuelLevel: 92, fuelCapacity: 78,
        location: { lat: 0, lng: 0, x: 950, y: 660 },
        destination: { lat: 0, lng: 0, x: 500, y: 180 },
        urgency: 2, status: 'moving', eta: 14, currentSegment: 62, lane: 1,
        passengerCount: 2, direction: 315, waitTime: 0,
        route: [46, 38, 30, 22, 14, 6, 5, 4, 11], distanceTraveled: 0,
      },
      {
        id: 'VAN-002', name: 'Mercedes Sprinter', type: 'van', speed: 46, maxSpeed: 112,
        recommendedSpeed: 50, fuelLevel: 62, fuelCapacity: 85,
        location: { lat: 0, lng: 0, x: 500, y: 540 },
        destination: { lat: 0, lng: 0, x: 80, y: 300 },
        urgency: 4, status: 'moving', eta: 12, currentSegment: 35, lane: 1,
        passengerCount: 1, direction: 270, waitTime: 0,
        route: [35, 34, 26, 18, 10, 8, 0, 16], distanceTraveled: 0,
      },
      {
        id: 'SUV-006', name: 'Toyota Sequoia', type: 'suv', speed: 55, maxSpeed: 135,
        recommendedSpeed: 60, fuelLevel: 68, fuelCapacity: 85,
        location: { lat: 0, lng: 0, x: 80, y: 180 },
        destination: { lat: 0, lng: 0, x: 800, y: 660 },
        urgency: 3, status: 'moving', eta: 20, currentSegment: 8, lane: 1,
        passengerCount: 7, direction: 135, waitTime: 0,
        route: [16, 24, 32, 40, 41, 42, 43, 44, 45], distanceTraveled: 0,
      },
    ];
    return vehicles;
  }

  private initializeRoadSegments(): RoadSegment[] {
    const segments: RoadSegment[] = [];
    ROAD_NETWORK.edges.forEach((edge, index) => {
      const startNode = ROAD_NETWORK.nodes.find(n => n.id === edge.from);
      const endNode = ROAD_NETWORK.nodes.find(n => n.id === edge.to);
      
      segments.push({
        id: index,
        start: { lat: 0, lng: 0, x: startNode?.x ?? 0, y: startNode?.y ?? 0 },
        end: { lat: 0, lng: 0, x: endNode?.x ?? 0, y: endNode?.y ?? 0 },
        congestionLevel: Math.random() * 40 + 10,
        avgSpeed: 50 + Math.random() * 20,
        incidentDetected: Math.random() > 0.97,
        weatherCondition: 'clear',
        slipperyRiskScore: Math.random() * 15,
        roadType: index < 10 ? 'highway' : 'local',
        visibility: 95 + Math.random() * 5,
        hazardObjects: [],
        lanes: index < 10 ? 4 : 2,
      });
    });
    return segments;
  }

  private initializeFuelStations(): FuelStation[] {
    return [
      { id: 'FS1', name: 'Shell Central', location: { lat: 0, lng: 0, x: 275, y: 240 }, fuelPrice: 1.45, availability: 85, waitTime: 3, capacity: 8 },
      { id: 'FS2', name: 'BP Express', location: { lat: 0, lng: 0, x: 140, y: 480 }, fuelPrice: 1.38, availability: 70, waitTime: 5, capacity: 6 },
      { id: 'FS3', name: 'Chevron Station', location: { lat: 0, lng: 0, x: 575, y: 240 }, fuelPrice: 1.52, availability: 95, waitTime: 1, capacity: 12 },
      { id: 'FS4', name: 'Tesla Supercharger', location: { lat: 0, lng: 0, x: 575, y: 480 }, fuelPrice: 0.35, availability: 90, waitTime: 2, capacity: 8 },
      { id: 'FS5', name: 'ExxonMobil', location: { lat: 0, lng: 0, x: 875, y: 240 }, fuelPrice: 1.48, availability: 80, waitTime: 4, capacity: 10 },
      { id: 'FS6', name: 'EVgo Charging', location: { lat: 0, lng: 0, x: 275, y: 600 }, fuelPrice: 0.40, availability: 75, waitTime: 3, capacity: 6 },
      { id: 'FS7', name: 'Shell North', location: { lat: 0, lng: 0, x: 575, y: 80 }, fuelPrice: 1.42, availability: 88, waitTime: 2, capacity: 8 },
      { id: 'FS8', name: 'Shell South', location: { lat: 0, lng: 0, x: 875, y: 600 }, fuelPrice: 1.50, availability: 82, waitTime: 3, capacity: 10 },
    ];
  }

  // Data Persistence
  private saveToStorage() {
    try {
      const data = {
        vehicles: this.state.vehicles,
        stats: this.state.stats,
        timestamp: Date.now(),
      };
      localStorage.setItem('ai-vehicle-ecosystem-state', JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('ai-vehicle-ecosystem-state');
      if (saved) {
        const data = JSON.parse(saved);
        // Only restore if data is less than 1 hour old
        if (Date.now() - data.timestamp < 3600000) {
          console.log('Restored previous session');
        }
      }
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
  }

  getState(): SimulationState {
    return { ...this.state };
  }

  getRoadNetwork() {
    return ROAD_NETWORK;
  }

  getNearestStation(vehicleId: string): { station: FuelStation; distance: number } | null {
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return null;

    let nearest: FuelStation | null = null;
    let minDist = Infinity;

    for (const station of this.state.fuelStations) {
      const dx = (station.location.x ?? 0) - (vehicle.location.x ?? 0);
      const dy = (station.location.y ?? 0) - (vehicle.location.y ?? 0);
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < minDist) {
        minDist = dist;
        nearest = station;
      }
    }

    return nearest ? { station: nearest, distance: minDist } : null;
  }

  navigateToStation(vehicleId: string, stationId: string): boolean {
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    const station = this.state.fuelStations.find(s => s.id === stationId);
    
    if (!vehicle || !station) return false;

    // Create route to station (simplified: direct path with intermediate waypoints)
    const route = this.calculateRouteToStation(vehicle, station);
    
    // Update vehicle route and status
    const vehicleIndex = this.state.vehicles.findIndex(v => v.id === vehicleId);
    if (vehicleIndex !== -1) {
      this.state.vehicles[vehicleIndex] = {
        ...this.state.vehicles[vehicleIndex],
        route: route,
        status: 'moving',
        destination: station.location,
      };
      return true;
    }
    return false;
  }

  private calculateRouteToStation(vehicle: Vehicle, station: FuelStation): number[] {
    // Simple routing: find nearest nodes and create a path
    const vehicleNode = this.findNearestNode(vehicle.location.x ?? 0, vehicle.location.y ?? 0);
    const stationNode = this.findNearestNode(station.location.x ?? 0, station.location.y ?? 0);
    
    // Return route as array of node IDs
    return [vehicleNode, stationNode];
  }

  private findNearestNode(x: number, y: number): number {
    let nearestId = 0;
    let minDist = Infinity;
    
    for (const node of ROAD_NETWORK.nodes) {
      const dx = node.x - x;
      const dy = node.y - y;
      const dist = dx * dx + dy * dy;
      if (dist < minDist) {
        minDist = dist;
        nearestId = node.id;
      }
    }
    
    return nearestId;
  }

  // ===== TRAFFIC CONGESTION SOLUTIONS =====
  findAlternativeRoute(from: number, to: number, avoidSegments: number[] = []): number[] {
    const directPath = this.findShortestPath(from, to);
    
    if (avoidSegments.length === 0) return directPath;
    
    // Check if direct path passes through congested segments
    const congestionLevel = avoidSegments.reduce((sum, segId) => {
      const segment = this.state.roadSegments.find(s => s.id === segId);
      return sum + (segment?.congestionLevel || 0);
    }, 0);
    
    if (congestionLevel > 150) {
      // Find alternative using less congested roads
      return this.findLeastCongestedPath(from, to);
    }
    
    return directPath;
  }

  private findShortestPath(from: number, to: number): number[] {
    const visited = new Set<number>();
    const queue: { node: number; path: number[] }[] = [{ node: from, path: [from] }];
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      
      if (current.node === to) return current.path;
      if (visited.has(current.node)) continue;
      
      visited.add(current.node);
      
      // Find connected nodes
      for (const edge of ROAD_NETWORK.edges) {
        let nextNode: number | null = null;
        if (edge.from === current.node) nextNode = edge.to;
        if (edge.to === current.node) nextNode = edge.from;
        
        if (nextNode !== null && !visited.has(nextNode)) {
          queue.push({ node: nextNode, path: [...current.path, nextNode] });
        }
      }
    }
    
    return [from, to]; // Fallback
  }

  private findLeastCongestedPath(from: number, to: number): number[] {
    // Simple alternative: use diagonal shortcuts or outer roads
    const path: number[] = [from];
    
    // Try to use diagonal connectors for shortcuts
    for (const node of ROAD_NETWORK.nodes) {
      if (node.id === to) break;
      
      // Check if this node is a diagonal connector (lower congestion)
      const isDiagonal = [48, 49, 50, 51, 52, 53, 54].includes(node.id);
      
      if (isDiagonal && Math.random() > 0.5) {
        path.push(node.id);
      }
    }
    
    path.push(to);
    return path;
  }

  // ===== FUEL OPTIMIZATION SOLUTIONS =====
  predictFuelConsumption(vehicleId: string, distance: number): number {
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return 0;

    const baseConsumption = distance * 0.05; // liters per unit
    const speedFactor = vehicle.speed > 80 ? 1.3 : vehicle.speed > 60 ? 1.0 : 1.2;
    const trafficFactor = 1 + (this.getAverageCongestion() / 100) * 0.5;
    const weatherFactor = 1.1; // 10% extra for weather
    
    return baseConsumption * speedFactor * trafficFactor * weatherFactor;
  }

  private getAverageCongestion(): number {
    if (this.state.roadSegments.length === 0) return 0;
    return this.state.roadSegments.reduce((sum, s) => sum + s.congestionLevel, 0) / this.state.roadSegments.length;
  }

  suggestOptimalRefuelPoint(vehicleId: string): { station: FuelStation; score: number } | null {
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return null;

    let bestStation: FuelStation | null = null;
    let bestScore = -Infinity;

    for (const station of this.state.fuelStations) {
      const distance = Math.sqrt(
        Math.pow((station.location.x || 0) - (vehicle.location.x || 0), 2) +
        Math.pow((station.location.y || 0) - (vehicle.location.y || 0), 2)
      );
      
      const fuelNeeded = Math.max(0, vehicle.fuelCapacity - (vehicle.fuelLevel / 100) * vehicle.fuelCapacity);
      const refuelTime = fuelNeeded / station.availability * station.waitTime;
      
      // Score = lower is better
      // Factors: distance (weight 0.4), price (weight 0.3), wait time (weight 0.3)
      const score = (distance * 0.4) + (station.fuelPrice * 100 * 0.3) + (refuelTime * 10 * 0.3);
      
      if (score > bestScore) {
        bestScore = score;
        bestStation = station;
      }
    }

    return bestStation ? { station: bestStation, score: bestScore } : null;
  }

  // ===== V2V COORDINATION SOLUTIONS =====
  initiateV2VNegotiation(vehicleIds: string[], type: 'intersection' | 'merge' | 'emergency'): NegotiationResult {
    const negotiation: NegotiationResult = {
      id: `neg-${++this.negotiationCounter}`,
      timestamp: new Date(),
      type,
      vehiclesInvolved: vehicleIds,
      priorityOrder: this.calculatePriorityOrder(vehicleIds),
      speedAdjustments: [],
      laneAssignments: [],
      outcome: 'pending',
      reasoning: 'V2V negotiation initiated via AI coordinator'
    };

    this.state.negotiations.push(negotiation);

    // Update vehicle statuses
    for (const vehicleId of vehicleIds) {
      const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
      if (vehicle) {
        vehicle.status = 'negotiating';
        vehicle.waitTime = 0;
      }
    }

    return negotiation;
  }

  private calculatePriorityOrder(vehicleIds: string[]): string[] {
    return vehicleIds
      .map(id => {
        const vehicle = this.state.vehicles.find(v => v.id === id);
        return { id, priority: (vehicle?.urgency || 0) * 10 + (vehicle?.fuelLevel || 50) };
      })
      .sort((a, b) => b.priority - a.priority)
      .map(v => v.id);
  }

  resolveV2VNegotiation(negotiationId: string, success: boolean): void {
    const negotiation = this.state.negotiations.find(n => n.id === negotiationId);
    if (!negotiation) return;

    negotiation.outcome = success ? 'success' : 'failed';
    negotiation.reasoning = success 
      ? 'Vehicles successfully coordinated via V2V communication'
      : 'Negotiation failed - manual intervention required';

    // Update vehicle statuses
    for (const vehicleId of negotiation.vehiclesInvolved) {
      const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
      if (vehicle) {
        vehicle.status = 'moving';
      }
    }
  }

  broadcastToVehicles(message: string, radius: number): string[] {
    const notifiedVehicles: string[] = [];
    
    for (const vehicle of this.state.vehicles) {
      const distance = Math.sqrt(
        Math.pow((vehicle.location.x || 0) - radius / 2, 2) +
        Math.pow((vehicle.location.y || 0) - radius / 2, 2)
      );
      
      if (distance <= radius) {
        notifiedVehicles.push(vehicle.id);
      }
    }
    
    console.log(`[V2V] Broadcast "${message}" to ${notifiedVehicles.length} vehicles`);
    return notifiedVehicles;
  }

  // ===== EMERGENCY RESPONSE SOLUTIONS =====
  activateEmergencyProtocol(emergencyVehicleId: string): void {
    const emergency = this.state.vehicles.find(v => v.id === emergencyVehicleId);
    if (!emergency) return;

    // Set urgency to max
    emergency.urgency = 10;
    emergency.status = 'emergency';

    // Find and notify nearby vehicles
    const nearbyVehicles = this.state.vehicles.filter(v => {
      if (v.id === emergencyVehicleId) return false;
      const distance = Math.sqrt(
        Math.pow((v.location.x || 0) - (emergency.location.x || 0), 2) +
        Math.pow((v.location.y || 0) - (emergency.location.y || 0), 2)
      );
      return distance < 200;
    });

    // Clear path for emergency vehicle
    for (const vehicle of nearbyVehicles) {
      if (vehicle.type !== 'emergency') {
        // Slow down and pull over
        vehicle.status = 'yielding';
        vehicle.waitTime = 0;
      }
    }

    // Broadcast emergency alert
    this.broadcastToVehicles('EMERGENCY_VEHICLE_APPROACHING', 300);

    // Log the emergency
    this.state.hazards.push({
      id: `hazard-${Date.now()}`,
      segmentId: emergency.currentSegment,
      type: 'accident',
      severity: 'critical',
      description: `Emergency vehicle ${emergency.name} requesting priority`,
      timestamp: new Date(),
      resolved: false
    });

    // Update stats
    this.state.stats.activeEmergencies = this.state.vehicles.filter(
      v => v.type === 'emergency' || v.urgency >= 8
    ).length;
  }

  clearEmergencyPath(emergencyVehicleId: string): void {
    const emergency = this.state.vehicles.find(v => v.id === emergencyVehicleId);
    if (!emergency) return;

    // Find vehicles blocking the path
    const blockingVehicles = this.state.vehicles.filter(v => {
      if (v.id === emergencyVehicleId) return false;
      if (v.type === 'emergency') return false;
      
      // Check if vehicle is ahead of emergency
      const dx = (v.location.x || 0) - (emergency.location.x || 0);
      const dy = (v.location.y || 0) - (emergency.location.y || 0);
      const direction = emergency.direction * Math.PI / 180;
      
      const dotProduct = dx * Math.cos(direction) + dy * Math.sin(direction);
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      return dotProduct > 0 && distance < 150;
    });

    // Clear the path
    for (const vehicle of blockingVehicles) {
      vehicle.status = 'yielding';
      // Calculate alternative route
      const alternativePath = this.findAlternativeRoute(
        this.findNearestNode(vehicle.location.x || 0, vehicle.location.y || 0),
        vehicle.route[vehicle.route.length - 1] || 0,
        this.state.roadSegments
          .filter(s => s.congestionLevel > 70)
          .map(s => s.id)
      );
      vehicle.route = alternativePath;
    }

    console.log(`[Emergency] Cleared path for ${emergencyVehicleId}, ${blockingVehicles.length} vehicles rerouted`);
  }

  step(): SimulationState {
    try {
      // Update time
      this.state.currentTime = new Date(this.state.currentTime.getTime() + 1000 * this.state.simulationSpeed);
      
      // Update main vehicles with error handling
      this.state.vehicles = this.state.vehicles.map(vehicle => {
        try {
          return this.updateVehicle(vehicle);
        } catch (error) {
          this.errorCount++;
          this.lastError = error instanceof Error ? error.message : 'Unknown error';
          return vehicle;
        }
      });
      
      // Update ambient traffic
      this.updateAmbientTraffic();
      
      // Update traffic conditions
      this.updateTrafficConditions();
      
      // Check for negotiations needed
      this.checkNegotiations();
      
      // Update hazards
      this.updateHazards();
      
      // Update stats
      this.updateStats();
      
      // Self-learning iteration
      this.selfLearn();
      
      // Save state periodically
      if (this.state.stats.learningIterations % 10 === 0) {
        this.saveToStorage();
      }
      
      return this.getState();
    } catch (error) {
      this.errorCount++;
      this.lastError = error instanceof Error ? error.message : 'Unknown error in step()';
      console.error('Simulation step error:', error);
      return this.getState();
    }
  }

  private updateAmbientTraffic(): void {
    this.ambientVehicles = this.ambientVehicles.map(v => {
      const dx = v.targetX - v.x;
      const dy = v.targetY - v.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 5) {
        const newTarget = ROAD_NETWORK.nodes[Math.floor(Math.random() * ROAD_NETWORK.nodes.length)];
        return {
          ...v,
          x: v.targetX,
          y: v.targetY,
          targetX: newTarget.x,
          targetY: newTarget.y
        };
      }
      
      const moveSpeed = (v.speed / 60) * 2.5 * this.state.simulationSpeed;
      return {
        ...v,
        x: v.x + (dx / dist) * moveSpeed,
        y: v.y + (dy / dist) * moveSpeed
      };
    });
  }

  private updateVehicle(vehicle: Vehicle): Vehicle {
    const updated = { ...vehicle };
    
    // Handle refueling
    if (updated.status === 'refueling') {
      updated.fuelLevel = Math.min(100, updated.fuelLevel + 3 * this.state.simulationSpeed);
      if (updated.fuelLevel >= 80) {
        updated.status = 'moving';
      }
      return updated;
    }
    
    // Handle idle/yielding
    if (updated.status === 'idle' || updated.status === 'yielding') {
      updated.waitTime += this.state.simulationSpeed;
      if (updated.waitTime > 5 / this.state.simulationSpeed) {
        updated.status = 'moving';
        updated.waitTime = 0;
      }
      return updated;
    }
    
    // Move along route
    if (updated.route.length > 0 && updated.location.x !== undefined && updated.location.y !== undefined) {
      const targetNodeId = updated.route[0];
      const targetNode = ROAD_NETWORK.nodes.find(n => n.id === targetNodeId);
      
      if (targetNode) {
        const dx = targetNode.x - updated.location.x;
        const dy = targetNode.y - updated.location.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 10) {
          updated.route = updated.route.slice(1);
          updated.location.x = targetNode.x;
          updated.location.y = targetNode.y;
          updated.distanceTraveled += distance;
          
          // Reset wait time at new node
          updated.waitTime = 0;
        } else {
          const moveSpeed = (updated.speed / 60) * 3 * this.state.simulationSpeed;
          updated.location.x += (dx / distance) * moveSpeed;
          updated.location.y += (dy / distance) * moveSpeed;
          updated.direction = Math.atan2(dy, dx) * (180 / Math.PI);
          updated.distanceTraveled += moveSpeed;
        }
      }
    }
    
    // Consume fuel
    const fuelConsumption = (updated.speed / 100) * 0.03 * this.state.simulationSpeed;
    updated.fuelLevel = Math.max(0, updated.fuelLevel - fuelConsumption);
    
    // Check for refueling need
    if (updated.fuelLevel < AI_CONFIG.FUEL_CRITICAL_THRESHOLD && !['refueling', 'idle'].includes(updated.status)) {
      const nearestStation = this.findNearestStation(updated);
      if (nearestStation) {
        updated.status = 'refueling';
      }
    }
    
    // Update ETA
    updated.eta = Math.max(0, updated.eta - 0.1 * this.state.simulationSpeed);
    
    // Calculate optimal speed
    const segment = this.state.roadSegments[updated.currentSegment];
    if (segment) {
      updated.recommendedSpeed = this.calculateOptimalSpeed(updated, segment);
    }
    
    return updated;
  }

  private calculateOptimalSpeed(vehicle: Vehicle, segment: RoadSegment): number {
    let optimalSpeed = 60;
    
    // Congestion factor
    if (segment.congestionLevel > 70) {
      optimalSpeed *= 0.5;
    } else if (segment.congestionLevel > 40) {
      optimalSpeed *= 0.75;
    }
    
    // Weather factor
    if (segment.weatherCondition === 'rain') optimalSpeed *= 0.8;
    if (segment.weatherCondition === 'fog') optimalSpeed *= 0.6;
    if (segment.weatherCondition === 'snow') optimalSpeed *= 0.5;
    
    // Slippery conditions
    if (segment.slipperyRiskScore > 50) optimalSpeed *= 0.7;
    
    // Fuel efficiency
    if (vehicle.fuelLevel < 30) optimalSpeed *= 0.85;
    
    // Vehicle type adjustments
    if (vehicle.type === 'emergency') optimalSpeed *= 1.3;
    if (vehicle.type === 'truck' || vehicle.type === 'bus') optimalSpeed *= 0.8;
    
    return Math.round(Math.max(20, Math.min(100, optimalSpeed)));
  }

  private findNearestStation(vehicle: Vehicle): FuelStation | null {
    let nearest: FuelStation | null = null;
    let minDist = Infinity;
    
    for (const station of this.state.fuelStations) {
      const dx = (station.location.x ?? 0) - (vehicle.location.x ?? 0);
      const dy = (station.location.y ?? 0) - (vehicle.location.y ?? 0);
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < minDist) {
        minDist = dist;
        nearest = station;
      }
    }
    
    return nearest;
  }

  private updateTrafficConditions(): void {
    this.state.roadSegments = this.state.roadSegments.map(segment => {
      const updated = { ...segment };
      
      // Random congestion changes
      updated.congestionLevel += (Math.random() - 0.5) * 8;
      updated.congestionLevel = Math.max(0, Math.min(100, updated.congestionLevel));
      
      // Average speed based on congestion
      updated.avgSpeed = 70 - (updated.congestionLevel * 0.5);
      
      // Incident detection
      if (Math.random() > 0.997) {
        updated.incidentDetected = true;
        updated.congestionLevel = Math.min(100, updated.congestionLevel + 25);
      } else if (updated.incidentDetected && Math.random() > 0.92) {
        updated.incidentDetected = false;
      }
      
      // Weather changes
      if (Math.random() > 0.995) {
        const conditions: Array<'clear' | 'rain' | 'fog' | 'snow'> = ['clear', 'rain', 'fog', 'snow'];
        updated.weatherCondition = conditions[Math.floor(Math.random() * conditions.length)];
        
        if (updated.weatherCondition !== 'clear') {
          updated.slipperyRiskScore = Math.min(100, updated.slipperyRiskScore + 25);
          updated.visibility = Math.max(30, updated.visibility - 25);
        } else {
          updated.slipperyRiskScore = Math.max(0, updated.slipperyRiskScore - 10);
          updated.visibility = Math.min(100, updated.visibility + 5);
        }
      }
      
      return updated;
    });
  }

  private checkNegotiations(): void {
    const intersectionGroups: Record<string, Vehicle[]> = {};
    
    for (const vehicle of this.state.vehicles) {
      if (vehicle.status === 'moving') {
        const key = `${Math.round(vehicle.location.x! / 60)}-${Math.round(vehicle.location.y! / 60)}`;
        if (!intersectionGroups[key]) {
          intersectionGroups[key] = [];
        }
        intersectionGroups[key].push(vehicle);
      }
    }
    
    for (const [, vehicles] of Object.entries(intersectionGroups)) {
      if (vehicles.length >= 2) {
        const negotiation = this.negotiateIntersection(vehicles);
        if (negotiation) {
          this.state.negotiations.unshift(negotiation);
          if (this.state.negotiations.length > 50) {
            this.state.negotiations = this.state.negotiations.slice(0, 50);
          }
        }
      }
    }
    
    // Emergency vehicle negotiations
    const emergencyVehicles = this.state.vehicles.filter(v => v.type === 'emergency' && v.status === 'emergency');
    for (const emergency of emergencyVehicles) {
      const nearbyVehicles = this.state.vehicles.filter(v => {
        if (v.id === emergency.id) return false;
        const dx = v.location.x! - emergency.location.x!;
        const dy = v.location.y! - emergency.location.y!;
        return Math.sqrt(dx * dx + dy * dy) < 120;
      });
      
      if (nearbyVehicles.length > 0 && Math.random() > 0.7) {
        const negotiation = this.negotiateEmergency(emergency, nearbyVehicles);
        this.state.negotiations.unshift(negotiation);
      }
    }
  }

  private negotiateIntersection(vehicles: Vehicle[]): NegotiationResult | null {
    if (Math.random() > 0.35) return null;
    
    this.negotiationCounter++;
    
    const priorityScores = vehicles.map(v => ({
      vehicle: v,
      score: this.calculatePriorityScore(v),
    })).sort((a, b) => b.score - a.score);
    
    const priorityOrder = priorityScores.map(p => p.vehicle.id);
    const speedAdjustments = priorityScores.map((p, i) => ({
      vehicleId: p.vehicle.id,
      newSpeed: i === 0 ? p.vehicle.speed : Math.max(20, p.vehicle.speed - 10 * (i + 1)),
    }));
    
    vehicles.forEach((v, i) => {
      if (i > 0) {
        const vehicleIndex = this.state.vehicles.findIndex(sv => sv.id === v.id);
        if (vehicleIndex >= 0) {
          this.state.vehicles[vehicleIndex].status = 'negotiating';
          this.state.vehicles[vehicleIndex].speed = speedAdjustments.find(s => s.vehicleId === v.id)?.newSpeed || v.speed;
        }
      }
    });
    
    return {
      id: `NEG-${this.negotiationCounter}`,
      timestamp: new Date(),
      type: 'intersection',
      vehiclesInvolved: vehicles.map(v => v.id),
      priorityOrder,
      speedAdjustments,
      laneAssignments: vehicles.map((v, i) => ({ vehicleId: v.id, lane: i + 1 })),
      outcome: `${priorityOrder[0]} proceeds first, others yield`,
      reasoning: `Priority based on urgency (${priorityScores[0].vehicle.urgency}/10), fuel (${priorityScores[0].vehicle.fuelLevel.toFixed(0)}%), wait time`,
    };
  }

  private negotiateEmergency(emergency: Vehicle, nearbyVehicles: Vehicle[]): NegotiationResult {
    this.negotiationCounter++;
    
    nearbyVehicles.forEach(v => {
      const index = this.state.vehicles.findIndex(sv => sv.id === v.id);
      if (index >= 0) {
        this.state.vehicles[index].status = 'yielding';
        this.state.vehicles[index].speed = Math.max(10, v.speed * 0.3);
      }
    });
    
    this.state.stats.accidentsPrevented++;
    
    return {
      id: `NEG-${this.negotiationCounter}`,
      timestamp: new Date(),
      type: 'emergency',
      vehiclesInvolved: [emergency.id, ...nearbyVehicles.map(v => v.id)],
      priorityOrder: [emergency.id, ...nearbyVehicles.map(v => v.id)],
      speedAdjustments: [
        { vehicleId: emergency.id, newSpeed: 90 },
        ...nearbyVehicles.map(v => ({ vehicleId: v.id, newSpeed: 10 })),
      ],
      laneAssignments: nearbyVehicles.map(v => ({ vehicleId: v.id, lane: 2 })),
      outcome: `Emergency vehicle ${emergency.name} has priority, ${nearbyVehicles.length} vehicles yielding`,
      reasoning: 'Emergency response protocol activated - all vehicles yield immediately',
    };
  }

  private calculatePriorityScore(vehicle: Vehicle): number {
    let score = 0;
    
    if (vehicle.type === 'emergency') score += 1000;
    
    score += vehicle.urgency * 10;
    
    if (vehicle.fuelLevel < 20) score += 50;
    if (vehicle.fuelLevel < 10) score += 25;
    
    score += vehicle.waitTime * 5;
    
    score += vehicle.passengerCount * 2;
    
    // Trucks carrying cargo get slight priority
    if (vehicle.type === 'truck' || vehicle.type === 'van') score += 10;
    
    return score;
  }

  private updateHazards(): void {
    // Random hazard generation
    if (Math.random() > 0.985) {
      const segment = Math.floor(Math.random() * this.state.roadSegments.length);
      const types: Array<'accident' | 'weather' | 'obstacle' | 'congestion' | 'construction'> = 
        ['accident', 'weather', 'obstacle', 'congestion', 'construction'];
      const severities: Array<'low' | 'medium' | 'high' | 'critical'> = 
        ['low', 'medium', 'high', 'critical'];
      
      const hazard: HazardAlert = {
        id: `HAZ-${Date.now()}`,
        segmentId: segment,
        type: types[Math.floor(Math.random() * types.length)],
        severity: severities[Math.floor(Math.random() * severities.length)],
        description: this.generateHazardDescription(types[Math.floor(Math.random() * types.length)]),
        timestamp: new Date(),
        resolved: false,
      };
      
      this.state.hazards.unshift(hazard);
    }
    
    // Resolve old hazards
    this.state.hazards = this.state.hazards.map(h => {
      if (!h.resolved && Math.random() > 0.92) {
        return { ...h, resolved: true };
      }
      return h;
    }).filter(h => !h.resolved || Date.now() - h.timestamp.getTime() < 30000);
    
    if (this.state.hazards.length > 15) {
      this.state.hazards = this.state.hazards.slice(0, 15);
    }
  }

  private generateHazardDescription(type: string): string {
    const descriptions: Record<string, string[]> = {
      accident: ['Minor collision reported', 'Vehicle breakdown', 'Multi-vehicle incident', 'Car stalled'],
      weather: ['Heavy rain detected', 'Fog reducing visibility', 'Ice on road surface', 'Strong winds'],
      obstacle: ['Debris on road', 'Fallen tree branch', 'Pothole reported', 'Road construction'],
      congestion: ['Traffic jam forming', 'Slow moving traffic', 'Rush hour buildup', 'Event traffic'],
      construction: ['Road work ahead', 'Lane closure', 'Diversion in effect', 'Maintenance work'],
    };
    
    const options = descriptions[type] || ['Unknown hazard'];
    return options[Math.floor(Math.random() * options.length)];
  }

  private updateStats(): void {
    const totalFuel = this.state.vehicles.reduce((sum, v) => sum + v.fuelLevel, 0);
    this.state.stats.avgFuel = Math.round(totalFuel / this.state.vehicles.length);
    this.state.stats.totalNegotiations = this.state.negotiations.length;
    
    const movingVehicles = this.state.vehicles.filter(v => v.status === 'moving').length;
    this.state.stats.fleetEfficiencyScore = Math.round((movingVehicles / this.state.vehicles.length) * 100);
    
    this.state.stats.fuelSavedPercentage = Math.min(35, 12 + this.state.stats.learningIterations * 0.08);
    this.state.stats.activeEmergencies = this.state.vehicles.filter(v => v.status === 'emergency').length;
    this.state.stats.delayReduction = Math.min(45, 8 + this.state.stats.learningIterations * 0.12);
  }

  private selfLearn(): void {
    this.state.stats.learningIterations++;
    
    // AI prediction with features
    const congestion = Math.random() * 60 + 20;
    const weather = ['clear', 'rain', 'fog'][Math.floor(Math.random() * 3)] === 'clear' ? 1 : 0.7;
    const timeOfDay = (this.state.currentTime.getHours() + 12) % 24 / 24;
    const vehicleCount = this.state.vehicles.length;
    
    const predicted = 50 + (congestion * 0.3) + (weather * 20) + (timeOfDay * 10);
    const actual = predicted + (Math.random() - 0.5) * 12;
    
    this.learningData.push({ predicted, actual, features: { congestion, weather, timeOfDay, vehicleCount } });
    
    if (this.learningData.length > AI_CONFIG.MEMORY_SIZE) {
      this.learningData = this.learningData.slice(-AI_CONFIG.MEMORY_SIZE);
    }
  }

  getLearningData(): { predicted: number; actual: number }[] {
    return this.learningData.map(d => ({ predicted: d.predicted, actual: d.actual }));
  }

  getErrorStats() {
    return {
      errorCount: this.errorCount,
      lastError: this.lastError,
      isHealthy: this.errorCount < 10,
    };
  }

  setSimulationSpeed(speed: number): void {
    this.state.simulationSpeed = Math.max(0.5, Math.min(10, speed));
  }

  toggleSimulation(): boolean {
    this.state.isRunning = !this.state.isRunning;
    return this.state.isRunning;
  }

  setRunning(running: boolean): void {
    this.state.isRunning = running;
  }

  reset(): void {
    this.state = this.initializeState();
    this.learningData = [];
    this.negotiationCounter = 0;
    this.errorCount = 0;
    this.lastError = null;
    localStorage.removeItem('ai-vehicle-ecosystem-state');
  }

  runScenario(scenarioId: number): void {
    this.state.currentScenario = scenarioId;
    
    switch (scenarioId) {
      case 1:
        this.setupFuelSavingScenario();
        break;
      case 2:
        this.setupEmergencyScenario();
        break;
      case 3:
        this.setupIntersectionScenario();
        break;
      case 4:
        this.setupRushHourScenario();
        break;
      case 5:
        this.setupFleetCoordinationScenario();
        break;
      case 6:
        this.setupWeatherChallengeScenario();
        break;
      case 7:
        this.setupAccidentResponseScenario();
        break;
    }
    
    this.state.isRunning = true;
  }

  private setupFuelSavingScenario(): void {
    // Heavy traffic + optimize EVs
    this.state.roadSegments[3].congestionLevel = 85;
    this.state.roadSegments[4].congestionLevel = 75;
    
    const ev = this.state.vehicles.find(v => v.id === 'EV-001');
    if (ev) {
      ev.recommendedSpeed = 45;
      ev.status = 'moving';
    }
    
    this.state.negotiations.unshift({
      id: `NEG-SCENARIO-1`,
      timestamp: new Date(),
      type: 'fuel_critical',
      vehiclesInvolved: ['EV-001'],
      priorityOrder: ['EV-001'],
      speedAdjustments: [{ vehicleId: 'EV-001', newSpeed: 45 }],
      laneAssignments: [],
      outcome: 'Speed reduced for fuel optimization',
      reasoning: 'Heavy traffic ahead. Reducing speed will save 18% energy.',
    });
  }

  private setupEmergencyScenario(): void {
    const ambulance = this.state.vehicles.find(v => v.id === 'AMB-911');
    if (ambulance) {
      ambulance.status = 'emergency';
      ambulance.speed = 90;
      ambulance.location.x = 350;
      ambulance.location.y = 300;
    }
    
    this.state.stats.activeEmergencies = 1;
    
    this.state.vehicles.forEach(v => {
      if (v.id !== 'AMB-911') {
        v.status = 'yielding';
        v.speed = 15;
      }
    });
    
    const negotiation = this.negotiateEmergency(ambulance!, this.state.vehicles.filter(v => v.id !== 'AMB-911'));
    this.state.negotiations.unshift(negotiation);
  }

  private setupIntersectionScenario(): void {
    const intersection = { x: 350, y: 300 };
    
    [0, 1, 2, 3].forEach((i) => {
      const angle = (i * 90) * Math.PI / 180;
      const vehicle = this.state.vehicles[i];
      if (vehicle) {
        vehicle.location.x = intersection.x + Math.cos(angle) * 80;
        vehicle.location.y = intersection.y + Math.sin(angle) * 80;
        vehicle.status = 'negotiating';
      }
    });
    
    const negotiation = this.negotiateIntersection(this.state.vehicles.slice(0, 4));
    if (negotiation) {
      this.state.negotiations.unshift(negotiation);
    }
  }

  private setupRushHourScenario(): void {
    // Increase all congestion
    this.state.roadSegments.forEach(seg => {
      seg.congestionLevel = Math.min(90, seg.congestionLevel + 30);
    });
    
    // Slow down all vehicles
    this.state.vehicles.forEach(v => {
      v.recommendedSpeed = Math.max(30, v.recommendedSpeed * 0.7);
      v.speed = v.recommendedSpeed;
    });
  }

  private setupFleetCoordinationScenario(): void {
    // Align delivery vehicles
    const deliveryVehicles = ['DEL-001', 'TRK-002', 'EV-002'];
    deliveryVehicles.forEach((id) => {
      const vehicle = this.state.vehicles.find(v => v.id === id);
      if (vehicle) {
        vehicle.urgency = 8;
        vehicle.recommendedSpeed = 65;
      }
    });
  }

  private setupWeatherChallengeScenario(): void {
    // Rain on main roads
    [2, 3, 4, 5, 8, 9, 10].forEach(i => {
      this.state.roadSegments[i].weatherCondition = 'rain';
      this.state.roadSegments[i].slipperyRiskScore = 70;
      this.state.roadSegments[i].visibility = 60;
    });
    
    this.state.hazards.unshift({
      id: `HAZ-SCENARIO-4`,
      segmentId: 4,
      type: 'weather',
      severity: 'high',
      description: 'Heavy rain detected - slippery road conditions',
      timestamp: new Date(),
      resolved: false,
    });
  }

  private setupAccidentResponseScenario(): void {
    // Create accident on main road
    this.state.roadSegments[3].incidentDetected = true;
    this.state.roadSegments[3].congestionLevel = 95;
    
    this.state.hazards.unshift({
      id: `HAZ-SCENARIO-5`,
      segmentId: 3,
      type: 'accident',
      severity: 'critical',
      description: 'Major accident reported on main highway',
      timestamp: new Date(),
      resolved: false,
    });
    
    // Re-route affected vehicles
    this.state.vehicles.forEach(v => {
      if (v.route.includes(3)) {
        // Add detour
        v.route = v.route.map(n => n === 3 ? 30 : n);
      }
    });
  }
}

export const simulationEngine = new SimulationEngine();
