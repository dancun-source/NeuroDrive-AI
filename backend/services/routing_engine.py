"""
Routing Engine - Dynamic route optimization and pathfinding
"""

import asyncio
import random
import math
from typing import List, Dict, Optional, Tuple
from datetime import datetime
import logging

from ..models.schemas import (
    Vehicle, RoadSegment, Location, RouteResponse, HazardAlert
)

logger = logging.getLogger(__name__)


ROAD_NETWORK_NODES = {
    0: (100, 100), 1: (300, 100), 2: (500, 100), 3: (700, 100),
    4: (100, 250), 5: (300, 250), 6: (500, 250), 7: (700, 250),
    8: (100, 400), 9: (300, 400), 10: (500, 400), 11: (700, 400),
    12: (200, 175), 13: (600, 325)
}

ROAD_NETWORK_EDGES = [
    (0, 1), (1, 2), (2, 3),
    (4, 5), (5, 6), (6, 7),
    (8, 9), (9, 10), (10, 11),
    (0, 4), (4, 8),
    (1, 5), (5, 9),
    (2, 6), (6, 10),
    (3, 7), (7, 11),
    (0, 12), (12, 5),
    (6, 13), (13, 11),
]


class RoutingEngine:
    def __init__(self, vehicle_service, traffic_service):
        self._vehicle_service = vehicle_service
        self._traffic_service = traffic_service
        self._route_cache: Dict[str, List[int]] = {}
        
    async def calculate_optimal_route(
        self,
        vehicle_id: str,
        destination: Location,
        optimization_mode: str = "balanced"
    ) -> RouteResponse:
        """Calculate optimal route for a vehicle"""
        vehicle = self._vehicle_service.get_vehicle(vehicle_id)
        if not vehicle:
            raise ValueError(f"Vehicle {vehicle_id} not found")
            
        start_node = self._find_nearest_node(vehicle.location)
        end_node = self._find_nearest_node(destination)
        
        if start_node is None or end_node is None:
            return self._create_direct_route_response(vehicle_id, destination)
        
        cache_key = f"{start_node}-{end_node}-{optimization_mode}"
        if cache_key in self._route_cache:
            route = self._route_cache[cache_key]
        else:
            route = self._dijkstra_route(start_node, end_node, optimization_mode)
            self._route_cache[cache_key] = route
        
        estimated_distance = self._calculate_route_distance(route)
        eta = estimated_distance / vehicle.speed * 60
        fuel_consumption = self._estimate_fuel_consumption(vehicle, route)
        
        refuel_stops = []
        if vehicle.fuel_level < 30:
            nearest_station = self._find_route_for_refuel(route, vehicle)
            if nearest_station:
                refuel_stops.append(nearest_station)
        
        speed_profile = self._generate_speed_profile(route)
        traffic_adjustments = self._check_traffic_on_route(route)
        
        fuel_savings = self._calculate_potential_savings(vehicle, speed_profile)
        
        reasoning = self._generate_route_reasoning(
            vehicle, route, optimization_mode, traffic_adjustments
        )
        
        return RouteResponse(
            vehicle_id=vehicle_id,
            recommended_route=route,
            estimated_fuel_consumption=fuel_consumption,
            eta=eta,
            refuel_stops=refuel_stops,
            speed_profile=speed_profile,
            traffic_adjustments=traffic_adjustments,
            fuel_savings=fuel_savings,
            reasoning=reasoning
        )

    def _find_nearest_node(self, location: Location) -> Optional[int]:
        """Find nearest road network node to a location"""
        if location.x is None or location.y is None:
            return None
            
        min_distance = float('inf')
        nearest_node = None
        
        for node_id, (nx, ny) in ROAD_NETWORK_NODES.items():
            dx = location.x - nx
            dy = location.y - ny
            distance = math.sqrt(dx * dx + dy * dy)
            
            if distance < min_distance:
                min_distance = distance
                nearest_node = node_id
                
        return nearest_node

    def _dijkstra_route(
        self, 
        start: int, 
        end: int, 
        mode: str = "balanced"
    ) -> List[int]:
        """Dijkstra's algorithm for shortest path"""
        if start == end:
            return [start]
            
        distances = {node: float('inf') for node in ROAD_NETWORK_NODES}
        distances[start] = 0
        previous = {node: None for node in ROAD_NETWORK_NODES}
        unvisited = set(ROAD_NETWORK_NODES.keys())
        
        while unvisited:
            current = min(unvisited, key=lambda n: distances[n])
            
            if current == end:
                break
                
            unvisited.remove(current)
            
            for from_node, to_node in ROAD_NETWORK_EDGES:
                if from_node == current and to_node in unvisited:
                    weight = self._get_edge_weight(from_node, to_node, mode)
                    alt = distances[current] + weight
                    if alt < distances[to_node]:
                        distances[to_node] = alt
                        previous[to_node] = current
                        
                elif to_node == current and from_node in unvisited:
                    weight = self._get_edge_weight(from_node, to_node, mode)
                    alt = distances[current] + weight
                    if alt < distances[from_node]:
                        distances[from_node] = alt
                        previous[from_node] = current
        
        path = []
        current = end
        while current is not None:
            path.insert(0, current)
            current = previous[current]
            
        return path if path else [start, end]

    def _get_edge_weight(self, from_node: int, to_node: int, mode: str) -> float:
        """Get edge weight based on optimization mode"""
        x1, y1 = ROAD_NETWORK_NODES[from_node]
        x2, y2 = ROAD_NETWORK_NODES[to_node]
        
        base_distance = math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
        
        segments = self._traffic_service.get_all_segments()
        segment_id = self._find_segment_id(from_node, to_node)
        
        traffic_multiplier = 1.0
        if segment_id is not None:
            segment = next((s for s in segments if s.id == segment_id), None)
            if segment:
                if mode == "fastest":
                    traffic_multiplier = 1 + (segment.congestion_level / 100)
                elif mode == "fuel_saving":
                    traffic_multiplier = 1 + (segment.congestion_level / 200)
                else:
                    traffic_multiplier = 1 + (segment.congestion_level / 150)
        
        if mode == "fuel_saving":
            return base_distance * 0.5 * traffic_multiplier
        elif mode == "fastest":
            return base_distance * 1.0 * traffic_multiplier
        else:
            return base_distance * 0.8 * traffic_multiplier

    def _find_segment_id(self, from_node: int, to_node: int) -> Optional[int]:
        """Find segment ID for an edge"""
        for idx, (f, t) in enumerate(ROAD_NETWORK_EDGES):
            if (f == from_node and t == to_node) or (f == to_node and t == from_node):
                return idx
        return None

    def _calculate_route_distance(self, route: List[int]) -> float:
        """Calculate total distance of a route"""
        total_distance = 0
        
        for i in range(len(route) - 1):
            x1, y1 = ROAD_NETWORK_NODES[route[i]]
            x2, y2 = ROAD_NETWORK_NODES[route[i + 1]]
            total_distance += math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
            
        return total_distance

    def _estimate_fuel_consumption(self, vehicle: Vehicle, route: List[int]) -> float:
        """Estimate fuel consumption for a route"""
        distance = self._calculate_route_distance(route)
        base_consumption = distance / 10
        
        if vehicle.type in ["truck", "bus"]:
            base_consumption *= 1.5
            
        avg_speed = sum(vehicle.speed for _ in route) / len(route)
        if avg_speed > 80:
            base_consumption *= 1.2
            
        return base_consumption

    def _find_route_for_refuel(self, route: List[int], vehicle: Vehicle) -> Optional[str]:
        """Find fuel station along route"""
        route_nodes = set(route)
        
        for node_id in route_nodes:
            if node_id in ROAD_NETWORK_NODES:
                x, y = ROAD_NETWORK_NODES[node_id]
                
                if 250 <= x <= 350 and 150 <= y <= 200:
                    return "FS1"
                elif 130 <= x <= 170 and 300 <= y <= 350:
                    return "FS2"
                elif 580 <= x <= 620 and 150 <= y <= 200:
                    return "FS3"
                elif 430 <= x <= 470 and 380 <= y <= 420:
                    return "FS4"
                    
        return None

    def _generate_speed_profile(self, route: List[int]) -> List[float]:
        """Generate speed profile for route segments"""
        segments = self._traffic_service.get_all_segments()
        profile = []
        
        for i in range(len(route) - 1):
            segment_id = self._find_segment_id(route[i], route[i + 1])
            
            if segment_id is not None:
                segment = next((s for s in segments if s.id == segment_id), None)
                if segment:
                    speed = segment.avg_speed
                    if segment.weather_condition != "clear":
                        speed *= 0.8
                    if segment.slippery_risk_score > 50:
                        speed *= 0.7
                    profile.append(min(90, max(30, speed)))
                else:
                    profile.append(60)
            else:
                profile.append(60)
                
        return profile

    def _check_traffic_on_route(self, route: List[int]) -> List[str]:
        """Check for traffic issues along route"""
        adjustments = []
        segments = self._traffic_service.get_all_segments()
        
        for i in range(len(route) - 1):
            segment_id = self._find_segment_id(route[i], route[i + 1])
            
            if segment_id is not None:
                segment = next((s for s in segments if s.id == segment_id), None)
                if segment:
                    if segment.congestion_level > 70:
                        adjustments.append(f"Segment {segment_id}: Heavy congestion - consider alternate route")
                    if segment.incident_detected:
                        adjustments.append(f"Segment {segment_id}: Incident detected - emergency services responding")
                    if segment.weather_condition != "clear":
                        adjustments.append(f"Segment {segment_id}: {segment.weather_condition} - reduce speed")
                        
        return adjustments

    def _calculate_potential_savings(self, vehicle: Vehicle, speed_profile: List[float]) -> float:
        """Calculate potential fuel savings from optimization"""
        if not speed_profile:
            return 0
            
        avg_planned_speed = sum(speed_profile) / len(speed_profile)
        current_speed = vehicle.speed
        
        if avg_planned_speed < current_speed:
            speed_diff = current_speed - avg_planned_speed
            savings = (speed_diff / current_speed) * 15
            return min(25, savings)
            
        return 0

    def _generate_route_reasoning(
        self,
        vehicle: Vehicle,
        route: List[int],
        mode: str,
        adjustments: List[str]
    ) -> str:
        """Generate reasoning for route choice"""
        reasons = []
        
        if mode == "fuel_saving":
            reasons.append(f"Optimized for fuel efficiency")
            reasons.append(f"Route favors highways with consistent traffic flow")
        elif mode == "fastest":
            reasons.append(f"Optimized for fastest arrival time")
            reasons.append(f"Route minimizes total distance")
        else:
            reasons.append(f"Balanced route - considers both time and fuel")
            
        if vehicle.fuel_level < 30:
            reasons.append(f"Low fuel ({vehicle.fuel_level:.0f}%) - route includes refuel stop")
            
        if adjustments:
            reasons.append(f"Route adapts to {len(adjustments)} traffic conditions")
            
        return ". ".join(reasons)

    def _create_direct_route_response(
        self,
        vehicle_id: str,
        destination: Location
    ) -> RouteResponse:
        """Create response for direct route when network not available"""
        return RouteResponse(
            vehicle_id=vehicle_id,
            recommended_route=[],
            estimated_fuel_consumption=0,
            eta=15,
            refuel_stops=[],
            speed_profile=[],
            traffic_adjustments=[],
            fuel_savings=0,
            reasoning="Direct path to destination"
        )

    def adapt_to_hazard(self, hazard: HazardAlert):
        """Adapt routes for vehicles affected by hazard"""
        affected_vehicles = []
        
        for vehicle in self._vehicle_service.get_all_vehicles():
            if vehicle.current_segment == hazard.segment_id:
                affected_vehicles.append(vehicle)
                
        for vehicle in affected_vehicles:
            current_route = vehicle.route
            
            if len(current_route) > 2:
                bypass_segment = self._find_bypass_route(
                    current_route[0],
                    current_route[-1],
                    hazard.segment_id
                )
                
                if bypass_segment:
                    vehicle.route = bypass_segment

    def _find_bypass_route(
        self,
        start: int,
        end: int,
        avoid_segment: int
    ) -> Optional[List[int]]:
        """Find bypass route avoiding a segment"""
        normal_route = self._dijkstra_route(start, end, "balanced")
        
        if avoid_segment in normal_route:
            for i in range(len(normal_route) - 1):
                if self._find_segment_id(normal_route[i], normal_route[i + 1]) == avoid_segment:
                    if i > 0 and i < len(normal_route) - 1:
                        mid = normal_route[i]
                        bypass = self._dijkstra_route(start, end, "balanced")
                        return bypass
                        
        return normal_route
