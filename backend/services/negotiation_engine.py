"""
Negotiation Engine - Multi-vehicle coordination and priority resolution
"""

import asyncio
import random
import math
from typing import List, Dict, Optional, Tuple
from datetime import datetime
import logging

from ..models.schemas import (
    Vehicle, NegotiationResult, SpeedAdjustment, LaneAssignment,
    NegotiationType, VehicleStatus
)

logger = logging.getLogger(__name__)


class NegotiationEngine:
    def __init__(self, vehicle_service):
        self._vehicle_service = vehicle_service
        self._negotiations: List[NegotiationResult] = []
        self._negotiation_counter = 0
        self._active_negotiations: Dict[str, NegotiationResult] = {}
        
    async def negotiate_intersection(
        self, 
        vehicles: List[Vehicle],
        intersection_point: Tuple[float, float]
    ) -> Optional[NegotiationResult]:
        """Handle intersection negotiation between multiple vehicles"""
        
        if len(vehicles) < 2:
            return None
            
        if random.random() > 0.3:
            return None
            
        self._negotiation_counter += 1
        
        priority_scores = []
        for vehicle in vehicles:
            score = self._calculate_priority_score(vehicle)
            priority_scores.append((vehicle, score))
            
        priority_scores.sort(key=lambda x: x[1], reverse=True)
        
        priority_order = [v.id for v, _ in priority_scores]
        
        speed_adjustments = []
        lane_assignments = []
        
        for i, (vehicle, score) in enumerate(priority_scores):
            new_speed = vehicle.speed if i == 0 else max(20, vehicle.speed - 10 * (i + 1))
            speed_adjustments.append(SpeedAdjustment(vehicle_id=vehicle.id, new_speed=new_speed))
            lane_assignments.append(LaneAssignment(vehicle_id=vehicle.id, lane=(i % 2) + 1))
            
            self._vehicle_service.update_vehicle_status(vehicle.id, VehicleStatus.NEGOTIATING)
            self._vehicle_service.update_vehicle_speed(vehicle.id, new_speed)
        
        negotiation = NegotiationResult(
            id=f"NEG-{self._negotiation_counter}",
            timestamp=datetime.now(),
            type=NegotiationType.INTERSECTION,
            vehicles_involved=[v.id for v in vehicles],
            priority_order=priority_order,
            speed_adjustments=speed_adjustments,
            lane_assignments=lane_assignments,
            outcome=f"{priority_order[0]} proceeds first, others yield",
            reasoning=self._generate_reasoning(priority_scores)
        )
        
        self._negotiations.insert(0, negotiation)
        self._vehicle_service.increment_negotiations()
        
        if len(self._negotiations) > 50:
            self._negotiations = self._negotiations[:50]
            
        return negotiation

    def _calculate_priority_score(self, vehicle: Vehicle) -> float:
        """Calculate priority score for a vehicle"""
        score = 0.0
        
        if vehicle.type == "emergency":
            score += 1000
        elif vehicle.type == "truck":
            score += 50
        elif vehicle.type == "bus":
            score += 30
            
        score += vehicle.urgency * 10
        
        if vehicle.fuel_level < 20:
            score += 50
        elif vehicle.fuel_level < 30:
            score += 25
            
        score += vehicle.wait_time * 5
        
        score += vehicle.passenger_count * 2
        
        return score

    def _generate_reasoning(self, priority_scores: List[Tuple[Vehicle, float]]) -> str:
        """Generate human-readable reasoning for negotiation decision"""
        if not priority_scores:
            return "No vehicles involved in negotiation"
            
        winner = priority_scores[0][0]
        reasons = []
        
        if winner.type == "emergency":
            reasons.append("Emergency vehicle has absolute priority")
        else:
            reasons.append(f"Urgency level {winner.urgency}/10")
            
        if winner.fuel_level < 30:
            reasons.append(f"Low fuel at {winner.fuel_level:.0f}%")
            
        if winner.wait_time > 0:
            reasons.append(f"Waited {winner.wait_time} ticks")
            
        reasons.append(f"Carrying {winner.passenger_count} passengers")
        
        return "Priority based on: " + ", ".join(reasons)

    async def negotiate_merge(
        self,
        merging_vehicle: Vehicle,
        target_vehicle: Vehicle
    ) -> NegotiationResult:
        """Handle lane merge negotiation"""
        
        self._negotiation_counter += 1
        
        gap_found = self._find_safe_gap(merging_vehicle, target_vehicle)
        
        if gap_found:
            speed_adjustments = [
                SpeedAdjustment(vehicle_id=merging_vehicle.id, new_speed=gap_found["merge_speed"]),
                SpeedAdjustment(vehicle_id=target_vehicle.id, new_speed=gap_found["adjust_speed"])
            ]
            outcome = f"Safe merge gap found: {gap_found['gap_size']:.1f}m"
            reasoning = f"Calculated safe gap of {gap_found['gap_size']:.1f}m. Synchronizing speeds."
        else:
            speed_adjustments = [
                SpeedAdjustment(vehicle_id=target_vehicle.id, new_speed=max(20, target_vehicle.speed - 15))
            ]
            outcome = "No safe gap - target vehicle slowing"
            reasoning = "No safe merge gap available. Requesting target vehicle to slow down."
        
        negotiation = NegotiationResult(
            id=f"NEG-{self._negotiation_counter}",
            timestamp=datetime.now(),
            type=NegotiationType.MERGE,
            vehicles_involved=[merging_vehicle.id, target_vehicle.id],
            priority_order=[merging_vehicle.id, target_vehicle.id],
            speed_adjustments=speed_adjustments,
            lane_assignments=[],
            outcome=outcome,
            reasoning=reasoning
        )
        
        self._negotiations.insert(0, negotiation)
        return negotiation

    def _find_safe_gap(self, merging: Vehicle, target: Vehicle) -> Optional[Dict]:
        """Find a safe gap for merging"""
        if not merging.location.x or not target.location.x:
            return None
            
        dx = target.location.x - merging.location.x
        dy = target.location.y - merging.location.y
        distance = math.sqrt(dx * dx + dy * dy)
        
        safe_distance = 50
        
        if distance < safe_distance:
            return None
        
        gap_size = distance - 30
        merge_speed = min(merging.speed, target.speed + 5)
        adjust_speed = target.speed - 5 if gap_size < 60 else target.speed
        
        return {
            "gap_size": gap_size,
            "merge_speed": merge_speed,
            "adjust_speed": adjust_speed,
            "safe": gap_size >= 40
        }

    async def negotiate_emergency(
        self,
        emergency_vehicle: Vehicle,
        nearby_vehicles: List[Vehicle]
    ) -> NegotiationResult:
        """Handle emergency vehicle priority negotiation"""
        
        self._negotiation_counter += 1
        self._vehicle_service.increment_accidents_prevented()
        
        speed_adjustments = [
            SpeedAdjustment(vehicle_id=emergency_vehicle.id, new_speed=90)
        ]
        lane_assignments = []
        
        for vehicle in nearby_vehicles:
            speed_adjustments.append(SpeedAdjustment(
                vehicle_id=vehicle.id, 
                new_speed=max(10, vehicle.speed * 0.3)
            ))
            lane_assignments.append(LaneAssignment(vehicle_id=vehicle.id, lane=2))
            self._vehicle_service.update_vehicle_status(vehicle.id, VehicleStatus.YIELDING)
        
        negotiation = NegotiationResult(
            id=f"NEG-{self._negotiation_counter}",
            timestamp=datetime.now(),
            type=NegotiationType.EMERGENCY,
            vehicles_involved=[emergency_vehicle.id] + [v.id for v in nearby_vehicles],
            priority_order=[emergency_vehicle.id] + [v.id for v in nearby_vehicles],
            speed_adjustments=speed_adjustments,
            lane_assignments=lane_assignments,
            outcome=f"Emergency vehicle {emergency_vehicle.name} has priority, {len(nearby_vehicles)} vehicles yielding",
            reasoning="Emergency response protocol activated - all vehicles must yield immediately"
        )
        
        self._negotiations.insert(0, negotiation)
        self._vehicle_service.increment_negotiations()
        
        return negotiation

    async def negotiate_fuel_priority(
        self,
        critical_vehicle: Vehicle,
        station_queue: List[Vehicle]
    ) -> NegotiationResult:
        """Handle fuel station priority for critical fuel levels"""
        
        self._negotiation_counter += 1
        
        priority_order = [critical_vehicle.id]
        for v in station_queue:
            if v.id != critical_vehicle.id:
                priority_order.append(v.id)
        
        speed_adjustments = [
            SpeedAdjustment(vehicle_id=critical_vehicle.id, new_speed=70)
        ]
        
        negotiation = NegotiationResult(
            id=f"NEG-{self._negotiation_counter}",
            timestamp=datetime.now(),
            type=NegotiationType.FUEL_CRITICAL,
            vehicles_involved=[v.id for v in station_queue],
            priority_order=priority_order,
            speed_adjustments=speed_adjustments,
            lane_assignments=[],
            outcome=f"{critical_vehicle.name} granted priority at fuel station",
            reasoning=f"Critical fuel level ({critical_vehicle.fuel_level:.0f}%) - emergency refueling priority"
        )
        
        self._negotiations.insert(0, negotiation)
        return negotiation

    def check_intersections(self):
        """Check for vehicles at intersections that need negotiation"""
        ROAD_NETWORK_NODES = {
            0: (100, 100), 1: (300, 100), 2: (500, 100), 3: (700, 100),
            4: (100, 250), 5: (300, 250), 6: (500, 250), 7: (700, 250),
            8: (100, 400), 9: (300, 400), 10: (500, 400), 11: (700, 400),
            12: (200, 175), 13: (600, 325)
        }
        
        intersection_groups = {}
        
        for vehicle in self._vehicle_service.get_all_vehicles():
            if vehicle.status != VehicleStatus.MOVING:
                continue
                
            if vehicle.location.x is None or vehicle.location.y is None:
                continue
                
            for node_id, (nx, ny) in ROAD_NETWORK_NODES.items():
                dx = vehicle.location.x - nx
                dy = vehicle.location.y - ny
                if math.sqrt(dx * dx + dy * dy) < 30:
                    if node_id not in intersection_groups:
                        intersection_groups[node_id] = []
                    intersection_groups[node_id].append(vehicle)
                    break
        
        for node_id, vehicles in intersection_groups.items():
            if len(vehicles) >= 2:
                x, y = ROAD_NETWORK_NODES[node_id]
                asyncio.create_task(self.negotiate_intersection(vehicles, (x, y)))

    def check_emergency_vehicles(self):
        """Check for emergency vehicles that need path clearance"""
        emergency_vehicles = self._vehicle_service.get_emergency_vehicles()
        
        for emergency in emergency_vehicles:
            if emergency.location.x is None:
                continue
                
            nearby = self._vehicle_service.get_vehicles_at_location(
                emergency.location.x,
                emergency.location.y,
                radius=100
            )
            
            if nearby and random.random() > 0.8:
                asyncio.create_task(self.negotiate_emergency(emergency, nearby))

    def get_recent_negotiations(self, limit: int = 50) -> List[NegotiationResult]:
        """Get recent negotiation results"""
        return self._negotiations[:limit]

    def get_active_negotiation_for_vehicle(self, vehicle_id: str) -> Optional[NegotiationResult]:
        """Get any active negotiation involving a vehicle"""
        return self._active_negotiations.get(vehicle_id)

    def resolve_negotiation(self, negotiation_id: str):
        """Mark a negotiation as resolved"""
        if negotiation_id in self._active_negotiations:
            del self._active_negotiations[negotiation_id]
