"""
Data Models and Schemas for AI Vehicle Ecosystem
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class VehicleType(str, Enum):
    CAR = "car"
    TRUCK = "truck"
    EMERGENCY = "emergency"
    BUS = "bus"
    SUV = "suv"
    VAN = "van"


class VehicleStatus(str, Enum):
    MOVING = "moving"
    NEGOTIATING = "negotiating"
    REFUELING = "refueling"
    YIELDING = "yielding"
    EMERGENCY = "emergency"
    IDLE = "idle"


class WeatherCondition(str, Enum):
    CLEAR = "clear"
    RAIN = "rain"
    FOG = "fog"
    SNOW = "snow"


class RoadType(str, Enum):
    HIGHWAY = "highway"
    MAIN = "main"
    SIDE = "side"


class HazardType(str, Enum):
    ACCIDENT = "accident"
    WEATHER = "weather"
    OBSTACLE = "obstacle"
    CONGESTION = "congestion"


class HazardSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class NegotiationType(str, Enum):
    INTERSECTION = "intersection"
    MERGE = "merge"
    EMERGENCY = "emergency"
    FUEL_CRITICAL = "fuel_critical"


class Location(BaseModel):
    lat: float = 0.0
    lng: float = 0.0
    x: Optional[float] = None
    y: Optional[float] = None


class Vehicle(BaseModel):
    id: str
    name: str
    type: VehicleType = VehicleType.CAR
    speed: float = 60.0
    max_speed: float = 120.0
    recommended_speed: float = 60.0
    fuel_level: float = 75.0
    fuel_capacity: float = 50.0
    location: Location = Field(default_factory=Location)
    destination: Location = Field(default_factory=Location)
    urgency: int = Field(ge=1, le=10, default=5)
    status: VehicleStatus = VehicleStatus.MOVING
    eta: float = 15.0
    current_segment: int = 0
    lane: int = 1
    passenger_count: int = 1
    direction: float = 0.0
    wait_time: int = 0
    route: List[int] = []
    distance_traveled: float = 0.0
    
    class Config:
        use_enum_values = True


class VehicleCreate(BaseModel):
    name: str
    type: VehicleType = VehicleType.CAR
    urgency: int = Field(ge=1, le=10, default=5)
    passenger_count: int = 1
    fuel_capacity: float = 50.0
    start_x: Optional[float] = None
    start_y: Optional[float] = None
    dest_x: Optional[float] = None
    dest_y: Optional[float] = None


class VehicleUpdate(BaseModel):
    speed: Optional[float] = None
    recommended_speed: Optional[float] = None
    urgency: Optional[int] = None
    status: Optional[VehicleStatus] = None
    destination: Optional[Location] = None


class RoadSegment(BaseModel):
    id: int
    start: Location
    end: Location
    congestion_level: float = 0.0
    avg_speed: float = 60.0
    incident_detected: bool = False
    weather_condition: WeatherCondition = WeatherCondition.CLEAR
    slippery_risk_score: float = 0.0
    road_type: RoadType = RoadType.MAIN
    visibility: float = 100.0
    hazard_objects: List[str] = []
    lanes: int = 2
    
    class Config:
        use_enum_values = True


class FuelStation(BaseModel):
    id: str
    name: str
    location: Location
    fuel_price: float = 1.50
    availability: float = 100.0
    wait_time: int = 0
    capacity: int = 8


class TrafficPrediction(BaseModel):
    segment_id: int
    predicted_congestion: float
    confidence: float
    time_horizon: int
    predicted_avg_speed: float


class SpeedAdjustment(BaseModel):
    vehicle_id: str
    new_speed: float


class LaneAssignment(BaseModel):
    vehicle_id: str
    lane: int


class NegotiationResult(BaseModel):
    id: str
    timestamp: datetime
    type: NegotiationType
    vehicles_involved: List[str]
    priority_order: List[str]
    speed_adjustments: List[SpeedAdjustment]
    lane_assignments: List[LaneAssignment]
    outcome: str
    reasoning: str
    
    class Config:
        use_enum_values = True


class HazardAlert(BaseModel):
    id: str
    segment_id: int
    type: HazardType
    severity: HazardSeverity
    description: str
    timestamp: datetime
    resolved: bool = False
    
    class Config:
        use_enum_values = True


class FleetStats(BaseModel):
    total_vehicles: int = 0
    avg_fuel: float = 50.0
    total_negotiations: int = 0
    accidents_prevented: int = 0
    fuel_saved_percentage: float = 0.0
    fleet_efficiency_score: float = 75.0
    learning_iterations: int = 0
    delay_reduction: float = 0.0
    active_emergencies: int = 0


class SimulationState(BaseModel):
    vehicles: List[Vehicle]
    road_segments: List[RoadSegment]
    fuel_stations: List[FuelStation]
    negotiations: List[NegotiationResult]
    hazards: List[HazardAlert]
    stats: FleetStats
    current_time: datetime
    simulation_speed: float = 1.0
    is_running: bool = False
    current_scenario: Optional[int] = None


class RouteRequest(BaseModel):
    vehicle_id: str
    destination: Location
    mode: str = "balanced"


class RouteResponse(BaseModel):
    vehicle_id: str
    recommended_route: List[int]
    estimated_fuel_consumption: float
    eta: float
    refuel_stops: List[str]
    speed_profile: List[float]
    traffic_adjustments: List[str]
    fuel_savings: float
    reasoning: str


class EnergyOptimization(BaseModel):
    vehicle_id: str
    current_fuel: float
    estimated_range: float
    nearest_station_id: Optional[str]
    recommended_refuel_level: float
    optimal_speed: float
    fuel_efficiency_tips: List[str]
    route_adaptations: List[str]


class LearningMetrics(BaseModel):
    iteration: int
    accuracy: float
    loss: float
    prediction_vs_actual: Dict[str, float]
