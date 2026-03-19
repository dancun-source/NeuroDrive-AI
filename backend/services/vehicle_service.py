"""
Vehicle Service - Manages vehicle fleet and state
"""

import asyncio
import random
import math
from typing import Dict, List, Optional
from datetime import datetime
import logging

from ..models.schemas import (
    Vehicle, VehicleCreate, VehicleUpdate, Location,
    VehicleStatus, VehicleType, FleetStats
)

logger = logging.getLogger(__name__)


class VehicleService:
    def __init__(self):
        self._vehicles: Dict[str, Vehicle] = {}
        self._stats = FleetStats()
        self._learning_iterations = 0
        self._negotiation_counter = 0
        
    async def initialize(self):
        """Initialize with default fleet"""
        logger.info("Initializing vehicle fleet...")
        
        initial_vehicles = [
            self._create_default_vehicle("V1", "Alpha Car", "car", 60, 75, 
                Location(x=100, y=100), Location(x=700, y=400), 3, [0, 1, 5, 9, 10, 11]),
            self._create_default_vehicle("V2", "Beta Truck", "truck", 45, 45,
                Location(x=500, y=100), Location(x=100, y=400), 7, [2, 6, 10, 9, 8]),
            self._create_default_vehicle("V3", "Emergency-01", "emergency", 80, 60,
                Location(x=300, y=250), Location(x=700, y=100), 10, [5, 6, 7, 3]),
            self._create_default_vehicle("V4", "City Bus 42", "bus", 35, 30,
                Location(x=700, y=250), Location(x=100, y=100), 5, [7, 6, 5, 4, 0]),
            self._create_default_vehicle("V5", "Delta Sedan", "car", 55, 90,
                Location(x=100, y=400), Location(x=500, y=100), 2, [8, 9, 5, 1, 2]),
            self._create_default_vehicle("V6", "Echo Van", "van", 40, 15,
                Location(x=500, y=400), Location(x=300, y=100), 6, [10, 6, 5, 1]),
            self._create_default_vehicle("V7", "Foxtrot SUV", "suv", 65, 55,
                Location(x=200, y=175), Location(x=700, y=400), 4, [12, 5, 9, 10, 11]),
            self._create_default_vehicle("V8", "Golf Compact", "car", 50, 80,
                Location(x=600, y=325), Location(x=100, y=250), 1, [13, 10, 9, 5, 4]),
        ]
        
        for vehicle in initial_vehicles:
            self._vehicles[vehicle.id] = vehicle
            
        self._update_stats()
        logger.info(f"Initialized {len(self._vehicles)} vehicles")

    def _create_default_vehicle(
        self, id: str, name: str, vtype: str, speed: float, fuel: float,
        location: Location, destination: Location, urgency: int, route: List[int]
    ) -> Vehicle:
        return Vehicle(
            id=id,
            name=name,
            type=VehicleType(vtype),
            speed=speed,
            recommended_speed=speed,
            fuel_level=fuel,
            fuel_capacity=100 if vtype in ["truck", "bus"] else 50,
            location=location,
            destination=destination,
            urgency=urgency,
            status=VehicleStatus.MOVING if fuel > 15 else VehicleStatus.REFUELING,
            eta=random.uniform(10, 25),
            current_segment=route[0] if route else 0,
            lane=random.randint(1, 2),
            passenger_count=random.randint(1, 4),
            direction=random.uniform(0, 360),
            route=route
        )

    async def create_vehicle(self, vehicle_data: VehicleCreate) -> Vehicle:
        vehicle_id = f"V{len(self._vehicles) + 1}"
        
        start_location = Location(
            x=vehicle_data.start_x or random.uniform(100, 700),
            y=vehicle_data.start_y or random.uniform(100, 400)
        )
        dest_location = Location(
            x=vehicle_data.dest_x or random.uniform(100, 700),
            y=vehicle_data.dest_y or random.uniform(100, 400)
        )
        
        vehicle = Vehicle(
            id=vehicle_id,
            name=vehicle_data.name,
            type=vehicle_data.type,
            speed=60,
            recommended_speed=60,
            fuel_level=80,
            fuel_capacity=vehicle_data.fuel_capacity,
            location=start_location,
            destination=dest_location,
            urgency=vehicle_data.urgency,
            status=VehicleStatus.MOVING,
            eta=15,
            current_segment=0,
            lane=random.randint(1, 2),
            passenger_count=vehicle_data.passenger_count,
            route=self._generate_route(start_location, dest_location)
        )
        
        self._vehicles[vehicle_id] = vehicle
        self._update_stats()
        
        return vehicle

    def _generate_route(self, start: Location, end: Location) -> List[int]:
        """Generate a route through the city grid"""
        route = []
        x_steps = int((end.x - start.x) / 200) if start.x and end.x else 0
        y_steps = int((end.y - start.y) / 150) if start.y and end.y else 0
        
        for i in range(abs(x_steps) + 1):
            node = int(start.x / 200) + i
            if 0 <= node <= 7:
                route.append(node)
        
        return route[:10]

    async def get_vehicle(self, vehicle_id: str) -> Optional[Vehicle]:
        return self._vehicles.get(vehicle_id)

    def get_all_vehicles(self) -> List[Vehicle]:
        return list(self._vehicles.values())

    async def update_vehicle(self, vehicle_id: str, update: VehicleUpdate) -> Optional[Vehicle]:
        vehicle = self._vehicles.get(vehicle_id)
        if not vehicle:
            return None
            
        update_data = update.dict(exclude_unset=True)
        
        if "speed" in update_data:
            vehicle.speed = update_data["speed"]
        if "recommended_speed" in update_data:
            vehicle.recommended_speed = update_data["recommended_speed"]
        if "urgency" in update_data:
            vehicle.urgency = update_data["urgency"]
        if "status" in update_data:
            vehicle.status = VehicleStatus(update_data["status"])
        if "destination" in update_data and update_data["destination"]:
            vehicle.destination = update_data["destination"]
            
        return vehicle

    async def delete_vehicle(self, vehicle_id: str) -> bool:
        if vehicle_id in self._vehicles:
            del self._vehicles[vehicle_id]
            self._update_stats()
            return True
        return False

    async def update_vehicle_position(self, vehicle_id: str) -> Optional[Vehicle]:
        vehicle = self._vehicles.get(vehicle_id)
        if not vehicle:
            return None
            
        if vehicle.status in [VehicleStatus.REFUELING, VehicleStatus.IDLE, VehicleStatus.YIELDING]:
            vehicle.wait_time += 1
            if vehicle.wait_time > 5:
                vehicle.status = VehicleStatus.MOVING
                vehicle.wait_time = 0
            return vehicle
            
        if vehicle.status == VehicleStatus.REFUELING:
            vehicle.fuel_level = min(100, vehicle.fuel_level + 5)
            if vehicle.fuel_level >= 80:
                vehicle.status = VehicleStatus.MOVING
            return vehicle
        
        if vehicle.route and vehicle.location.x is not None and vehicle.location.y is not None:
            ROAD_NETWORK_NODES = {
                0: (100, 100), 1: (300, 100), 2: (500, 100), 3: (700, 100),
                4: (100, 250), 5: (300, 250), 6: (500, 250), 7: (700, 250),
                8: (100, 400), 9: (300, 400), 10: (500, 400), 11: (700, 400),
                12: (200, 175), 13: (600, 325)
            }
            
            if vehicle.route:
                target_node_id = vehicle.route[0]
                if target_node_id in ROAD_NETWORK_NODES:
                    target_x, target_y = ROAD_NETWORK_NODES[target_node_id]
                    
                    dx = target_x - vehicle.location.x
                    dy = target_y - vehicle.location.y
                    distance = math.sqrt(dx * dx + dy * dy)
                    
                    if distance < 10:
                        vehicle.route = vehicle.route[1:]
                        vehicle.location.x = target_x
                        vehicle.location.y = target_y
                        vehicle.distance_traveled += distance
                    else:
                        move_speed = (vehicle.speed / 60) * 3
                        vehicle.location.x += (dx / distance) * move_speed
                        vehicle.location.y += (dy / distance) * move_speed
                        vehicle.direction = math.atan2(dy, dx) * (180 / math.pi)
                        vehicle.distance_traveled += move_speed
        
        fuel_consumption = (vehicle.speed / 100) * 0.05
        vehicle.fuel_level = max(0, vehicle.fuel_level - fuel_consumption)
        vehicle.eta = max(0, vehicle.eta - 0.1)
        
        return vehicle

    def update_vehicle_speed(self, vehicle_id: str, new_speed: float):
        vehicle = self._vehicles.get(vehicle_id)
        if vehicle:
            vehicle.speed = max(0, min(100, new_speed))

    def update_vehicle_status(self, vehicle_id: str, status: VehicleStatus):
        vehicle = self._vehicles.get(vehicle_id)
        if vehicle:
            vehicle.status = status

    def get_vehicles_at_location(self, x: float, y: float, radius: float = 50) -> List[Vehicle]:
        result = []
        for vehicle in self._vehicles.values():
            if vehicle.location.x and vehicle.location.y:
                dx = vehicle.location.x - x
                dy = vehicle.location.y - y
                if math.sqrt(dx * dx + dy * dy) < radius:
                    result.append(vehicle)
        return result

    def get_emergency_vehicles(self) -> List[Vehicle]:
        return [v for v in self._vehicles.values() if v.type == VehicleType.EMERGENCY]

    def get_vehicles_needing_refuel(self) -> List[Vehicle]:
        return [v for v in self._vehicles.values() if v.fuel_level < 15]

    def increment_negotiations(self):
        self._negotiation_counter += 1

    def get_stats(self) -> FleetStats:
        self._update_stats()
        return self._stats

    def _update_stats(self):
        vehicles = list(self._vehicles.values())
        
        total_fuel = sum(v.fuel_level for v in vehicles)
        self._stats.total_vehicles = len(vehicles)
        self._stats.avg_fuel = total_fuel / len(vehicles) if vehicles else 0
        self._stats.total_negotiations = self._negotiation_counter
        
        moving_count = sum(1 for v in vehicles if v.status == VehicleStatus.MOVING)
        self._stats.fleet_efficiency_score = (moving_count / len(vehicles) * 100) if vehicles else 0
        
        self._stats.fuel_saved_percentage = min(35, 15 + self._learning_iterations * 0.1)
        self._stats.delay_reduction = min(45, 10 + self._learning_iterations * 0.15)
        self._stats.active_emergencies = len([v for v in vehicles if v.status == VehicleStatus.EMERGENCY])
        self._stats.learning_iterations = self._learning_iterations

    def increment_learning(self):
        self._learning_iterations += 1
        self._update_stats()

    def increment_accidents_prevented(self):
        self._stats.accidents_prevented += 1
