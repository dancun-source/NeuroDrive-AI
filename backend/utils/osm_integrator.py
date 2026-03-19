"""
OpenStreetMap Integration - Real map data for vehicle simulation
"""

import json
import math
from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass
import logging

logger = logging.getLogger(__name__)


@dataclass
class MapNode:
    id: int
    lat: float
    lng: float
    x: float
    y: float
    tags: Dict[str, str]


@dataclass
class MapWay:
    id: int
    node_ids: List[int]
    tags: Dict[str, str]
    length: float


@dataclass
class MapBounds:
    min_lat: float
    max_lat: float
    min_lng: float
    max_lng: float


class OSMIntegrator:
    """
    Integrates OpenStreetMap data for realistic road networks.
    Uses a sample city grid that can be replaced with actual OSM data.
    """
    
    def __init__(self):
        self.nodes: Dict[int, MapNode] = {}
        self.ways: Dict[int, MapWay] = {}
        self.bounds: Optional[MapBounds] = None
        self._road_types = {
            "motorway": {"speed": 100, "lanes": 4, "priority": 10},
            "trunk": {"speed": 80, "lanes": 3, "priority": 8},
            "primary": {"speed": 60, "lanes": 3, "priority": 6},
            "secondary": {"speed": 50, "lanes": 2, "priority": 4},
            "tertiary": {"speed": 40, "lanes": 2, "priority": 3},
            "residential": {"speed": 30, "lanes": 2, "priority": 2},
            "service": {"speed": 20, "lanes": 1, "priority": 1},
        }
        
    def load_sample_city(self, city_name: str = "metro"):
        """Load a sample city grid that simulates real OSM data"""
        logger.info(f"Loading {city_name} map data...")
        
        if city_name == "metro":
            self._load_metro_grid()
        elif city_name == "downtown":
            self._load_downtown_grid()
        else:
            self._load_metro_grid()
            
        logger.info(f"Loaded {len(self.nodes)} nodes and {len(self.ways)} ways")
        
    def _load_metro_grid(self):
        """Load a metropolitan grid layout"""
        center_lat, center_lng = 40.7128, -74.0060
        scale_x, scale_y = 0.01, 0.008
        
        grid_config = {
            "horizontal_roads": [
                {"y_offset": -3, "name": "Highway 1", "type": "motorway"},
                {"y_offset": -1.5, "name": "Main St", "type": "primary"},
                {"y_offset": 0, "name": "Central Ave", "type": "primary"},
                {"y_offset": 1.5, "name": "Oak Street", "type": "secondary"},
                {"y_offset": 3, "name": "Highway 2", "type": "motorway"},
            ],
            "vertical_roads": [
                {"x_offset": -3, "name": "West Express", "type": "trunk"},
                {"x_offset": -1, "name": "Commerce Blvd", "type": "primary"},
                {"x_offset": 1, "name": "Market Street", "type": "primary"},
                {"x_offset": 3, "name": "East Express", "type": "trunk"},
            ]
        }
        
        node_id = 0
        way_id = 0
        
        for road in grid_config["horizontal_roads"]:
            road_nodes = []
            y_offset = road["y_offset"]
            
            for i in range(5):
                x = i * 2 - 4
                lat = center_lat + y_offset * scale_y
                lng = center_lng + x * scale_x
                
                node = MapNode(
                    id=node_id,
                    lat=lat,
                    lng=lng,
                    x=100 + (i * 200),
                    y=100 + ((y_offset + 3) * 80),
                    tags={"name": road["name"], "highway": road["type"]}
                )
                self.nodes[node_id] = node
                road_nodes.append(node_id)
                node_id += 1
                
            way = self._create_way(way_id, road_nodes, road["type"], road["name"])
            self.ways[way_id] = way
            way_id += 1
            
        for road in grid_config["vertical_roads"]:
            road_nodes = []
            x_offset = road["x_offset"]
            
            for i in range(7):
                y = i * 2 - 4
                lat = center_lat + y * scale_y
                lng = center_lng + (x_offset + 3) * scale_x
                
                node = MapNode(
                    id=node_id,
                    lat=lat,
                    lng=lng,
                    x=100 + ((x_offset + 3) * 80),
                    y=100 + (i * 80),
                    tags={"name": road["name"], "highway": road["type"]}
                )
                self.nodes[node_id] = node
                road_nodes.append(node_id)
                node_id += 1
                
            way = self._create_way(way_id, road_nodes, road["type"], road["name"])
            self.ways[way_id] = way
            way_id += 1
            
        self.bounds = MapBounds(
            min_lat=center_lat - 4 * scale_y,
            max_lat=center_lat + 4 * scale_y,
            min_lng=center_lng - 4 * scale_x,
            max_lng=center_lng + 4 * scale_x
        )
        
    def _load_downtown_grid(self):
        """Load a downtown city grid with more roads"""
        center_lat, center_lng = 40.7580, -73.9855
        scale_x, scale_y = 0.003, 0.002
        
        for i in range(8):
            for j in range(10):
                node_id = i * 10 + j
                lat = center_lat + (i - 4) * scale_y
                lng = center_lng + (j - 5) * scale_x
                
                road_type = "residential" if i % 2 == 0 else "service"
                if j in [0, 9]:
                    road_type = "secondary"
                if i in [0, 7]:
                    road_type = "tertiary"
                    
                node = MapNode(
                    id=node_id,
                    lat=lat,
                    lng=lng,
                    x=50 + j * 90,
                    y=50 + i * 60,
                    tags={"highway": road_type}
                )
                self.nodes[node_id] = node
                
        way_id = 0
        for i in range(8):
            node_ids = [i * 10 + j for j in range(10)]
            road_type = "tertiary" if i in [0, 7] else "residential"
            way = self._create_way(way_id, node_ids, road_type, f"Street {i+1}")
            self.ways[way_id] = way
            way_id += 1
            
        for j in range(10):
            node_ids = [i * 10 + j for i in range(8)]
            road_type = "secondary" if j in [0, 9] else "service"
            way = self._create_way(way_id, node_ids, road_type, f"Avenue {j+1}")
            self.ways[way_id] = way
            way_id += 1
            
        self.bounds = MapBounds(
            min_lat=center_lat - 4 * scale_y,
            max_lat=center_lat + 4 * scale_y,
            min_lng=center_lng - 5 * scale_x,
            max_lng=center_lng + 5 * scale_x
        )
        
    def _create_way(self, way_id: int, node_ids: List[int], road_type: str, name: str) -> MapWay:
        """Create a way from node IDs"""
        config = self._road_types.get(road_type, self._road_types["residential"])
        
        total_length = 0
        for i in range(len(node_ids) - 1):
            n1 = self.nodes.get(node_ids[i])
            n2 = self.nodes.get(node_ids[i + 1])
            if n1 and n2:
                total_length += self._haversine_distance(n1.lat, n1.lng, n2.lat, n2.lng)
                
        return MapWay(
            id=way_id,
            node_ids=node_ids,
            tags={
                "name": name,
                "highway": road_type,
                "maxspeed": str(config["speed"]),
                "lanes": str(config["lanes"])
            },
            length=total_length
        )
        
    def _haversine_distance(self, lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        """Calculate distance between two points in meters"""
        R = 6371000
        
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lng2 - lng1)
        
        a = math.sin(delta_phi / 2) ** 2 + \
            math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        
        return R * c
        
    def get_road_network(self) -> Dict:
        """Get road network in format for simulation"""
        edges = []
        
        for way in self.ways.values():
            for i in range(len(way.node_ids) - 1):
                edges.append({
                    "from": way.node_ids[i],
                    "to": way.node_ids[i + 1],
                    "road_type": way.tags.get("highway", "residential"),
                    "max_speed": int(way.tags.get("maxspeed", "50"))
                })
                
        nodes = [
            {
                "id": node.id,
                "x": node.x,
                "y": node.y,
                "lat": node.lat,
                "lng": node.lng
            }
            for node in self.nodes.values()
        ]
        
        return {"nodes": nodes, "edges": edges}
        
    def find_nearest_node(self, lat: float, lng: float) -> Optional[int]:
        """Find nearest map node to a lat/lng coordinate"""
        min_dist = float('inf')
        nearest_id = None
        
        for node in self.nodes.values():
            dist = self._haversine_distance(lat, lng, node.lat, node.lng)
            if dist < min_dist:
                min_dist = dist
                nearest_id = node.id
                
        return nearest_id
        
    def get_route_between(self, start_id: int, end_id: int) -> List[int]:
        """Get simple route between two nodes"""
        if start_id not in self.nodes or end_id not in self.nodes:
            return []
            
        start = self.nodes[start_id]
        end = self.nodes[end_id]
        
        if start.x == end.x or start.y == end.y:
            return [start_id, end_id]
            
        path = [start_id]
        
        x_step = 1 if end.x > start.x else -1
        y_step = 1 if end.y > start.y else -1
        
        x, y = start.x, start.y
        
        while abs(x - end.x) > 50:
            x += x_step * 50
            for node in self.nodes.values():
                if abs(node.x - x) < 20 and abs(node.y - y) < 20:
                    if node.id not in path:
                        path.append(node.id)
                    break
            
        while abs(y - end.y) > 50:
            y += y_step * 50
            for node in self.nodes.values():
                if abs(node.y - y) < 20 and abs(node.x - end.x) < 20:
                    if node.id not in path:
                        path.append(node.id)
                    break
                    
        if path[-1] != end_id:
            path.append(end_id)
            
        return path
        
    def get_segment_info(self, way_id: int) -> Optional[Dict]:
        """Get information about a road segment"""
        way = self.ways.get(way_id)
        if not way:
            return None
            
        config = self._road_types.get(way.tags.get("highway", "residential"), {})
        
        return {
            "id": way.id,
            "name": way.tags.get("name", "Unnamed Road"),
            "type": way.tags.get("highway", "unknown"),
            "max_speed": int(way.tags.get("maxspeed", "50")),
            "lanes": int(way.tags.get("lanes", "2")),
            "length": way.length,
            "priority": config.get("priority", 1)
        }
