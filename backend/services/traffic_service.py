"""
Traffic Prediction Service - Real-time traffic monitoring and prediction
"""

import asyncio
import random
import math
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import logging

from ..models.schemas import (
    RoadSegment, Location, HazardAlert, TrafficPrediction,
    WeatherCondition, HazardType, HazardSeverity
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


class TrafficPredictionService:
    def __init__(self):
        self._segments: Dict[int, RoadSegment] = {}
        self._hazards: List[HazardAlert] = []
        self._predictions: List[TrafficPrediction] = []
        self._historical_data: List[Dict] = []
        self._model_weights = {
            "time_of_day": 0.3,
            "day_of_week": 0.2,
            "weather": 0.25,
            "incidents": 0.25
        }
        
    async def initialize(self):
        """Initialize road network"""
        logger.info("Initializing road network and traffic conditions...")
        
        for idx, (from_node, to_node) in enumerate(ROAD_NETWORK_EDGES):
            if from_node in ROAD_NETWORK_NODES and to_node in ROAD_NETWORK_NODES:
                x1, y1 = ROAD_NETWORK_NODES[from_node]
                x2, y2 = ROAD_NETWORK_NODES[to_node]
                
                segment = RoadSegment(
                    id=idx,
                    start=Location(x=x1, y=y1),
                    end=Location(x=x2, y=y2),
                    congestion_level=random.uniform(10, 60),
                    avg_speed=random.uniform(40, 70),
                    incident_detected=random.random() > 0.95,
                    weather_condition=WeatherCondition.CLEAR,
                    slippery_risk_score=random.uniform(0, 20),
                    road_type="main" if idx < 6 else "side",
                    visibility=100,
                    lanes=3 if idx < 6 else 2
                )
                self._segments[idx] = segment
                
        self._generate_predictions()
        logger.info(f"Initialized {len(self._segments)} road segments")

    def _generate_predictions(self):
        """Generate traffic predictions for next 30 minutes"""
        self._predictions = []
        
        for segment in self._segments.values():
            base_prediction = segment.congestion_level
            
            time_factor = self._get_time_factor()
            weather_factor = self._get_weather_factor(segment.weather_condition)
            incident_factor = 30 if segment.incident_detected else 0
            
            predicted = min(100, base_prediction * 0.7 + 
                          time_factor * 0.1 + 
                          weather_factor * 0.2 +
                          incident_factor)
            
            prediction = TrafficPrediction(
                segment_id=segment.id,
                predicted_congestion=predicted,
                confidence=random.uniform(0.75, 0.95),
                time_horizon=30,
                predicted_avg_speed=70 - (predicted * 0.5)
            )
            self._predictions.append(prediction)

    def _get_time_factor(self) -> float:
        """Get congestion factor based on time of day"""
        hour = datetime.now().hour
        
        if 7 <= hour <= 9 or 17 <= hour <= 19:
            return 70
        elif 10 <= hour <= 16:
            return 40
        elif 20 <= hour <= 22:
            return 30
        else:
            return 20

    def _get_weather_factor(self, weather: WeatherCondition) -> float:
        """Get congestion factor based on weather"""
        factors = {
            WeatherCondition.CLEAR: 0,
            WeatherCondition.RAIN: 25,
            WeatherCondition.FOG: 35,
            WeatherCondition.SNOW: 45
        }
        return factors.get(weather, 0)

    async def get_predictions(self, minutes_ahead: int = 30) -> List[TrafficPrediction]:
        """Get traffic predictions for specified time horizon"""
        return [
            p for p in self._predictions 
            if p.time_horizon <= minutes_ahead
        ]

    def update_conditions(self):
        """Update traffic conditions based on simulation tick"""
        for segment in self._segments.values():
            delta = (random.random() - 0.5) * 10
            segment.congestion_level = max(0, min(100, segment.congestion_level + delta))
            segment.avg_speed = 70 - (segment.congestion_level * 0.5)
            
            if random.random() > 0.995 and not segment.incident_detected:
                segment.incident_detected = True
                segment.congestion_level = min(100, segment.congestion_level + 30)
                self._add_hazard(segment.id, "accident")
            
            if segment.incident_detected and random.random() > 0.9:
                segment.incident_detected = False
            
            if random.random() > 0.99:
                conditions = list(WeatherCondition)
                segment.weather_condition = random.choice(conditions)
                
                if segment.weather_condition != WeatherCondition.CLEAR:
                    segment.slippery_risk_score = min(100, segment.slippery_risk_score + 30)
                    segment.visibility = max(30, segment.visibility - 30)
                    self._add_hazard(segment.id, "weather")
        
        self._generate_predictions()
        self._update_hazards()

    def _add_hazard(self, segment_id: int, hazard_type: str):
        """Add a new hazard alert"""
        types_map = {
            "accident": HazardType.ACCIDENT,
            "weather": HazardType.WEATHER,
            "obstacle": HazardType.OBSTACLE,
            "congestion": HazardType.CONGESTION
        }
        
        descriptions = {
            "accident": ["Minor collision reported", "Vehicle breakdown", "Multi-vehicle incident"],
            "weather": ["Heavy rain detected", "Fog reducing visibility", "Ice on road surface"],
            "obstacle": ["Debris on road", "Fallen tree branch", "Road construction"],
            "congestion": ["Traffic jam forming", "Slow moving traffic", "Rush hour congestion"]
        }
        
        hazard = HazardAlert(
            id=f"HAZ-{datetime.now().timestamp()}",
            segment_id=segment_id,
            type=types_map.get(hazard_type, HazardType.ACCIDENT),
            severity=HazardSeverity(random.choice(["low", "medium", "high", "critical"])),
            description=random.choice(descriptions.get(hazard_type, ["Unknown hazard"])),
            timestamp=datetime.now(),
            resolved=False
        )
        
        self._hazards.insert(0, hazard)
        if len(self._hazards) > 10:
            self._hazards = self._hazards[:10]

    def _update_hazards(self):
        """Update hazard status - resolve old hazards"""
        for hazard in self._hazards:
            if not hazard.resolved and random.random() > 0.95:
                hazard.resolved = True
        
        self._hazards = [
            h for h in self._hazards 
            if not h.resolved or (datetime.now() - h.timestamp).seconds < 30
        ]

    def get_all_segments(self) -> List[RoadSegment]:
        return list(self._segments.values())

    def get_segment(self, segment_id: int) -> Optional[RoadSegment]:
        return self._segments.get(segment_id)

    def get_active_hazards(self) -> List[HazardAlert]:
        return [h for h in self._hazards if not h.resolved]

    def resolve_hazard(self, hazard_id: str):
        """Manually resolve a hazard"""
        for hazard in self._hazards:
            if hazard.id == hazard_id:
                hazard.resolved = True
                break

    def predict_congestion_at_time(self, segment_id: int, minutes_ahead: int) -> float:
        """Predict congestion level at a future time"""
        segment = self._segments.get(segment_id)
        if not segment:
            return 50
            
        base_congestion = segment.congestion_level
        time_trend = self._calculate_time_trend(minutes_ahead)
        
        predicted = base_congestion * 0.6 + time_trend * 0.4
        
        if segment.incident_detected:
            predicted += 20
        
        return min(100, max(0, predicted))

    def _calculate_time_trend(self, minutes_ahead: int) -> float:
        """Calculate traffic trend based on historical patterns"""
        hour = datetime.now().hour
        minute = datetime.now().minute
        
        time_score = (hour * 60 + minute + minutes_ahead) % (24 * 60)
        
        peak_morning = 8 * 60
        peak_evening = 18 * 60
        
        dist_to_peak = min(abs(time_score - peak_morning), abs(time_score - peak_evening))
        congestion_trend = max(0, 70 - (dist_to_peak / 60) * 10)
        
        return congestion_trend

    def get_traffic_heatmap_data(self) -> List[Dict]:
        """Get data for traffic heatmap visualization"""
        return [
            {
                "segment_id": seg.id,
                "congestion": seg.congestion_level,
                "speed": seg.avg_speed,
                "x": (seg.start.x + seg.end.x) / 2,
                "y": (seg.start.y + seg.end.y) / 2
            }
            for seg in self._segments.values()
        ]

    def record_actual_congestion(self, segment_id: int, actual: float):
        """Record actual congestion for model learning"""
        prediction = next((p for p in self._predictions if p.segment_id == segment_id), None)
        
        if prediction:
            self._historical_data.append({
                "segment_id": segment_id,
                "predicted": prediction.predicted_congestion,
                "actual": actual,
                "timestamp": datetime.now()
            })
            
            error = abs(prediction.predicted_congestion - actual)
            if error > 20:
                self._adjust_weights(error, segment_id)

    def _adjust_weights(self, error: float, segment_id: int):
        """Adjust prediction model weights based on errors"""
        learning_rate = 0.01
        
        if error > 30:
            self._model_weights["incidents"] += learning_rate
            self._model_weights["time_of_day"] -= learning_rate * 0.5
        elif error > 20:
            self._model_weights["weather"] += learning_rate
            self._model_weights["time_of_day"] -= learning_rate * 0.3
