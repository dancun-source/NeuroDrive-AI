"""
Energy Optimization Service - Fuel management and optimization
"""

import asyncio
import random
import math
from typing import List, Dict, Optional
from datetime import datetime
import logging

from ..models.schemas import (
    Vehicle, FuelStation, Location, EnergyOptimization
)

logger = logging.getLogger(__name__)


class EnergyOptimizationService:
    def __init__(self, vehicle_service):
        self._vehicle_service = vehicle_service
        self._stations: Dict[str, FuelStation] = {}
        self._refueling_queue: Dict[str, List[str]] = {}
        self._consumption_history: Dict[str, List[float]] = {}
        
        self._initialize_stations()
        
    def _initialize_stations(self):
        """Initialize fuel stations"""
        station_configs = [
            ("FS1", "QuickFuel Central", 300, 175, 1.45, 85, 3, 8),
            ("FS2", "EcoStation West", 150, 325, 1.38, 70, 5, 6),
            ("FS3", "Highway Express", 600, 175, 1.52, 95, 1, 12),
            ("FS4", "GreenPump South", 450, 400, 1.41, 60, 7, 5),
        ]
        
        for station_id, name, x, y, price, availability, wait, capacity in station_configs:
            self._stations[station_id] = FuelStation(
                id=station_id,
                name=name,
                location=Location(x=x, y=y),
                fuel_price=price,
                availability=availability,
                wait_time=wait,
                capacity=capacity
            )
            
    def get_all_stations(self) -> List[FuelStation]:
        """Get all fuel stations"""
        return list(self._stations.values())

    def get_station(self, station_id: str) -> Optional[FuelStation]:
        """Get a specific fuel station"""
        return self._stations.get(station_id)

    def find_nearest_station(self, vehicle_id: str) -> Optional[FuelStation]:
        """Find the nearest fuel station to a vehicle"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle or vehicle.location.x is None:
            return None
            
        nearest = None
        min_distance = float('inf')
        
        for station in self._stations.values():
            dx = station.location.x - vehicle.location.x
            dy = station.location.y - vehicle.location.y
            distance = math.sqrt(dx * dx + dy * dy)
            
            if distance < min_distance:
                min_distance = distance
                nearest = station
                
        return nearest

    def find_best_station(
        self, 
        vehicle_id: str, 
        criteria: str = "distance"
    ) -> Optional[FuelStation]:
        """Find the best fuel station based on criteria"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle or vehicle.location.x is None:
            return None
            
        scored_stations = []
        
        for station in self._stations.values():
            dx = station.location.x - vehicle.location.x
            dy = station.location.y - vehicle.location.y
            distance = math.sqrt(dx * dx + dy * dy)
            
            if criteria == "distance":
                score = -distance
            elif criteria == "price":
                score = -station.fuel_price * 100 - distance * 0.1
            elif criteria == "availability":
                score = station.availability - distance * 0.05
            elif criteria == "wait_time":
                score = -station.wait_time - distance * 0.1
            else:
                score = -distance
                
            scored_stations.append((station, score))
            
        scored_stations.sort(key=lambda x: x[1], reverse=True)
        
        return scored_stations[0][0] if scored_stations else None

    def needs_refueling(self, vehicle_id: str) -> bool:
        """Check if a vehicle needs refueling"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        return vehicle is not None and vehicle.fuel_level < 15

    def consume_fuel(self, vehicle_id: str) -> float:
        """Consume fuel based on vehicle speed and conditions"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            return 0
            
        base_consumption = (vehicle.speed / 100) * 0.05
        
        if vehicle.type == "truck" or vehicle.type == "bus":
            base_consumption *= 1.5
            
        consumption = base_consumption * random.uniform(0.9, 1.1)
        
        if vehicle_id not in self._consumption_history:
            self._consumption_history[vehicle_id] = []
        self._consumption_history[vehicle_id].append(consumption)
        
        if len(self._consumption_history[vehicle_id]) > 100:
            self._consumption_history[vehicle_id] = self._consumption_history[vehicle_id][-100:]
            
        return consumption

    def calculate_range(self, vehicle_id: str) -> float:
        """Calculate estimated range based on fuel and consumption patterns"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            return 0
            
        history = self._consumption_history.get(vehicle_id, [])
        avg_consumption = sum(history) / len(history) if history else 0.05
        
        if avg_consumption == 0:
            avg_consumption = 0.05
            
        fuel_units = (vehicle.fuel_level / 100) * vehicle.fuel_capacity
        range_km = fuel_units / avg_consumption * 10
        
        return range_km

    async def refuel(self, vehicle_id: str, station_id: str) -> bool:
        """Refuel a vehicle at a station"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        station = self._stations.get(station_id)
        
        if not vehicle or not station:
            return False
            
        if vehicle.fuel_level < 100:
            refuel_amount = min(100 - vehicle.fuel_level, 15)
            vehicle.fuel_level = min(100, vehicle.fuel_level + refuel_amount)
            
            station.wait_time = max(0, station.wait_time - 1)
            
            return True
            
        return False

    def get_optimization_plan(self, vehicle_id: str) -> Optional[EnergyOptimization]:
        """Get comprehensive energy optimization plan for a vehicle"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            return None
            
        nearest_station = self.find_nearest_station(vehicle_id)
        estimated_range = self.calculate_range(vehicle_id)
        
        recommended_speed = self._calculate_optimal_speed(vehicle)
        refuel_level = self._calculate_refuel_target(vehicle, nearest_station)
        
        tips = self._generate_efficiency_tips(vehicle)
        route_adaptations = self._calculate_route_adaptations(vehicle)
        
        return EnergyOptimization(
            vehicle_id=vehicle_id,
            current_fuel=vehicle.fuel_level,
            estimated_range=estimated_range,
            nearest_station_id=nearest_station.id if nearest_station else None,
            recommended_refuel_level=refuel_level,
            optimal_speed=recommended_speed,
            fuel_efficiency_tips=tips,
            route_adaptations=route_adaptations
        )

    def _calculate_optimal_speed(self, vehicle: Vehicle) -> float:
        """Calculate optimal speed for fuel efficiency"""
        base_optimal = 60
        
        if vehicle.type == "truck" or vehicle.type == "bus":
            base_optimal = 50
            
        if vehicle.fuel_level < 30:
            base_optimal = 45
        elif vehicle.fuel_level < 50:
            base_optimal = 55
            
        return base_optimal

    def _calculate_refuel_target(self, vehicle: Vehicle, station: Optional[FuelStation]) -> float:
        """Calculate optimal refuel target level"""
        if not station:
            return 100
            
        if station.fuel_price < 1.40:
            return 100
        elif station.fuel_price < 1.50:
            return 85
        else:
            return 75

    def _generate_efficiency_tips(self, vehicle: Vehicle) -> List[str]:
        """Generate fuel efficiency tips based on vehicle state"""
        tips = []
        
        if vehicle.speed > 80:
            tips.append("Reduce speed to 70-80 km/h for 15% better fuel economy")
            
        if vehicle.type in ["truck", "bus"]:
            tips.append("Maintain steady speed - avoid frequent acceleration")
            
        if vehicle.fuel_level < 30:
            tips.append("Head to nearest fuel station immediately")
            
        if vehicle.passenger_count > 3:
            tips.append("Consider reducing load weight for better efficiency")
            
        tips.append("Use cruise control when possible on highways")
        
        return tips

    def _calculate_route_adaptations(self, vehicle: Vehicle) -> List[str]:
        """Calculate route adaptations for better efficiency"""
        adaptations = []
        
        if vehicle.fuel_level < 40:
            adaptations.append("Rerouting to nearest fuel station")
            
        if vehicle.speed > 80:
            adaptations.append("Suggested speed reduction on next highway segment")
            
        return adaptations

    def predict_fuel_at_destination(
        self, 
        vehicle_id: str, 
        distance_km: float
    ) -> float:
        """Predict fuel level at destination"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            return 0
            
        history = self._consumption_history.get(vehicle_id, [])
        avg_consumption = sum(history) / len(history) if history else 0.05
        
        fuel_needed = (distance_km / 10) * avg_consumption
        predicted_fuel = vehicle.fuel_level - (fuel_needed * 100 / vehicle.fuel_capacity)
        
        return max(0, predicted_fuel)

    def get_station_recommendations(self, vehicle_id: str) -> List[Dict]:
        """Get ranked fuel station recommendations"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            return []
            
        recommendations = []
        
        for station in self._stations.values():
            distance = self._calculate_distance(vehicle, station)
            time_to_station = distance / 60 * 3
            
            estimated_wait = station.wait_time + (time_to_station / 60) * 5
            
            score = self._calculate_station_score(station, distance, estimated_wait)
            
            recommendations.append({
                "station": station,
                "distance": distance,
                "estimated_time": time_to_station,
                "estimated_wait": estimated_wait,
                "score": score
            })
            
        recommendations.sort(key=lambda x: x["score"], reverse=True)
        
        return recommendations

    def _calculate_distance(self, vehicle: Vehicle, station: FuelStation) -> float:
        """Calculate distance between vehicle and station"""
        if not vehicle.location.x or not station.location.x:
            return float('inf')
            
        dx = station.location.x - vehicle.location.x
        dy = station.location.y - vehicle.location.y
        return math.sqrt(dx * dx + dy * dy)

    def _calculate_station_score(
        self, 
        station: FuelStation, 
        distance: float,
        wait_time: float
    ) -> float:
        """Calculate overall station score"""
        distance_score = max(0, 100 - distance * 0.2)
        price_score = (1.60 - station.fuel_price) * 100
        availability_score = station.availability * 0.5
        wait_score = max(0, 30 - wait_time)
        
        return distance_score * 0.4 + price_score * 0.3 + availability_score * 0.2 + wait_score * 0.1
