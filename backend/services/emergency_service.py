"""
Emergency Service - Emergency vehicle coordination and fleet response
"""

import asyncio
import random
import math
from typing import List, Dict, Optional
from datetime import datetime
import logging

from ..models.schemas import Vehicle, VehicleStatus

logger = logging.getLogger(__name__)


class EmergencyService:
    def __init__(self, vehicle_service):
        self._vehicle_service = vehicle_service
        self._active_emergencies: Dict[str, Dict] = {}
        self._emergency_history: List[Dict] = []
        
    async def dispatch_emergency(
        self,
        vehicle_id: str,
        destination: dict
    ) -> Dict:
        """Dispatch an emergency vehicle"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            return {"success": False, "error": "Vehicle not found"}
            
        emergency_id = f"EMG-{datetime.now().timestamp()}"
        
        emergency_data = {
            "id": emergency_id,
            "vehicle_id": vehicle_id,
            "destination": destination,
            "dispatch_time": datetime.now(),
            "status": "active",
            "vehicles_yielded": []
        }
        
        self._active_emergencies[emergency_id] = emergency_data
        
        nearby_vehicles = self._get_vehicles_in_path(vehicle, destination)
        
        for v in nearby_vehicles:
            self._yield_vehicle(v)
            emergency_data["vehicles_yielded"].append(v.id)
            
        vehicle.status = VehicleStatus.EMERGENCY
        vehicle.speed = 90
        vehicle.urgency = 10
        
        logger.info(f"Emergency {emergency_id} dispatched: {vehicle.name}")
        
        return {
            "success": True,
            "emergency_id": emergency_id,
            "vehicle": vehicle.name,
            "vehicles_yielded": len(nearby_vehicles)
        }

    def _get_vehicles_in_path(
        self,
        emergency_vehicle: Vehicle,
        destination: dict
    ) -> List[Vehicle]:
        """Get vehicles in the emergency vehicle's path"""
        if not emergency_vehicle.location.x:
            return []
            
        all_vehicles = self._vehicle_service.get_all_vehicles()
        in_path = []
        
        dest_x = destination.get("x", 0)
        dest_y = destination.get("y", 0)
        
        for vehicle in all_vehicles:
            if vehicle.id == emergency_vehicle.id:
                continue
            if vehicle.type == "emergency":
                continue
                
            if vehicle.location.x is None:
                continue
                
            dist_to_path = self._distance_to_line_segment(
                vehicle.location.x, vehicle.location.y,
                emergency_vehicle.location.x, emergency_vehicle.location.y,
                dest_x, dest_y
            )
            
            if dist_to_path < 100:
                in_path.append(vehicle)
                
        return in_path

    def _distance_to_line_segment(
        self,
        px: float, py: float,
        x1: float, y1: float,
        x2: float, y2: float
    ) -> float:
        """Calculate distance from point to line segment"""
        dx = x2 - x1
        dy = y2 - y1
        
        if dx == 0 and dy == 0:
            return math.sqrt((px - x1) ** 2 + (py - y1) ** 2)
            
        t = max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
        
        nearest_x = x1 + t * dx
        nearest_y = y1 + t * dy
        
        return math.sqrt((px - nearest_x) ** 2 + (py - nearest_y) ** 2)

    def _yield_vehicle(self, vehicle: Vehicle):
        """Make a vehicle yield for emergency"""
        vehicle.status = VehicleStatus.YIELDING
        vehicle.speed = max(10, vehicle.speed * 0.3)
        vehicle.wait_time = 0
        
    async def clear_emergency(self, emergency_id: str) -> Dict:
        """Clear an active emergency"""
        if emergency_id not in self._active_emergencies:
            return {"success": False, "error": "Emergency not found"}
            
        emergency = self._active_emergencies[emergency_id]
        emergency["status"] = "cleared"
        emergency["clear_time"] = datetime.now()
        
        vehicle = self._vehicle_service.get_vehicle(emergency["vehicle_id"])
        if vehicle:
            vehicle.status = VehicleStatus.MOVING
            vehicle.speed = vehicle.recommended_speed
            
        self._emergency_history.append(emergency)
        del self._active_emergencies[emergency_id]
        
        return {
            "success": True,
            "emergency_id": emergency_id,
            "response_time": (
                emergency["clear_time"] - emergency["dispatch_time"]
            ).total_seconds()
        }

    def get_active_emergencies(self) -> List[Dict]:
        """Get all active emergencies"""
        return list(self._active_emergencies.values())

    def get_emergency_history(self) -> List[Dict]:
        """Get emergency response history"""
        return self._emergency_history

    def calculate_response_time_stats(self) -> Dict:
        """Calculate emergency response time statistics"""
        if not self._emergency_history:
            return {
                "avg_response_time": 0,
                "min_response_time": 0,
                "max_response_time": 0,
                "total_emergencies": 0
            }
            
        response_times = [
            (e.get("clear_time", datetime.now()) - e["dispatch_time"]).total_seconds()
            for e in self._emergency_history
            if "clear_time" in e
        ]
        
        if not response_times:
            return {
                "avg_response_time": 0,
                "min_response_time": 0,
                "max_response_time": 0,
                "total_emergencies": len(self._emergency_history)
            }
            
        return {
            "avg_response_time": sum(response_times) / len(response_times),
            "min_response_time": min(response_times),
            "max_response_time": max(response_times),
            "total_emergencies": len(self._emergency_history)
        }
