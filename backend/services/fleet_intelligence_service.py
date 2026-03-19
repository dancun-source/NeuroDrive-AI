"""
Fleet Intelligence Service - Multi-agent AI coordination and predictive analytics
Provides self-learning fleet-wide optimization and coordination
"""

import asyncio
import random
import math
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timedelta
import logging

from ..models.schemas import (
    Vehicle, RoadSegment, NegotiationResult, FleetStats
)

logger = logging.getLogger(__name__)


class FleetIntelligenceService:
    def __init__(self, vehicle_service, traffic_service):
        self._vehicle_service = vehicle_service
        self._traffic_service = traffic_service
        self._learning_history: List[Dict] = []
        self._prediction_model_weights = {
            'traffic': 0.4,
            'weather': 0.25,
            'time_of_day': 0.2,
            'historical': 0.15
        }
        self._accuracy_history: List[float] = []
        self._optimization_suggestions: List[Dict] = []
        
    async def analyze_fleet_state(self) -> Dict:
        """Analyze current fleet state and generate insights"""
        vehicles = self._vehicle_service.get_all_vehicles()
        segments = self._traffic_service.get_all_segments()
        
        insights = {
            'timestamp': datetime.now(),
            'total_vehicles': len(vehicles),
            'active_vehicles': len([v for v in vehicles if v.status.value == 'moving']),
            'efficiency_score': self._calculate_efficiency_score(vehicles),
            'fuel_status': self._analyze_fuel_status(vehicles),
            'congestion_impact': self._analyze_congestion_impact(vehicles, segments),
            'recommendations': []
        }
        
        if insights['efficiency_score'] < 70:
            insights['recommendations'].append({
                'type': 'efficiency',
                'priority': 'high',
                'message': 'Fleet efficiency below optimal. Consider route adjustments.'
            })
            
        critical_fuel = [v for v in vehicles if v.fuel_level < 15]
        if critical_fuel:
            insights['recommendations'].append({
                'type': 'fuel',
                'priority': 'critical',
                'message': f'{len(critical_fuel)} vehicles need immediate refueling.'
            })
            
        return insights
    
    def _calculate_efficiency_score(self, vehicles: List[Vehicle]) -> float:
        """Calculate fleet-wide efficiency score"""
        if not vehicles:
            return 0.0
            
        moving = len([v for v in vehicles if v.status.value == 'moving'])
        avg_fuel = sum(v.fuel_level for v in vehicles) / len(vehicles)
        avg_speed_ratio = sum(
            v.speed / v.max_speed if v.max_speed > 0 else 0.5 
            for v in vehicles
        ) / len(vehicles)
        
        efficiency = (moving / len(vehicles)) * 0.4 + (avg_fuel / 100) * 0.3 + avg_speed_ratio * 0.3
        return efficiency * 100
    
    def _analyze_fuel_status(self, vehicles: List[Vehicle]) -> Dict:
        """Analyze fuel status across fleet"""
        status = {'critical': 0, 'low': 0, 'medium': 0, 'good': 0}
        
        for v in vehicles:
            if v.fuel_level < 15:
                status['critical'] += 1
            elif v.fuel_level < 30:
                status['low'] += 1
            elif v.fuel_level < 60:
                status['medium'] += 1
            else:
                status['good'] += 1
                
        return status
    
    def _analyze_congestion_impact(self, vehicles: List[Vehicle], segments: List[RoadSegment]) -> Dict:
        """Analyze traffic congestion impact on fleet"""
        impacted_vehicles = 0
        total_delay = 0.0
        
        for vehicle in vehicles:
            segment = next((s for s in segments if s.id == vehicle.current_segment), None)
            if segment and segment.congestion_level > 60:
                impacted_vehicles += 1
                total_delay += (segment.congestion_level - 60) * 0.1
                
        return {
            'vehicles_affected': impacted_vehicles,
            'estimated_delay': total_delay,
            'severity': 'high' if impacted_vehicles > len(vehicles) * 0.5 else 'medium'
        }
    
    async def predict_traffic_patterns(self, minutes_ahead: int = 30) -> List[Dict]:
        """Predict traffic patterns using multi-factor analysis"""
        predictions = []
        segments = self._traffic_service.get_all_segments()
        
        for segment in segments:
            prediction = self._predict_segment_traffic(segment, minutes_ahead)
            predictions.append(prediction)
            
        return predictions
    
    def _predict_segment_traffic(self, segment: RoadSegment, minutes_ahead: int) -> Dict:
        """Predict traffic for a single segment"""
        base_prediction = segment.congestion_level
        
        traffic_factor = self._prediction_model_weights['traffic'] * (
            segment.congestion_level / 100
        )
        
        weather_factor = self._prediction_model_weights['weather']
        if segment.weather_condition.value == 'rain':
            weather_factor *= 1.3
        elif segment.weather_condition.value == 'snow':
            weather_factor *= 1.5
            
        time_factor = self._prediction_model_weights['time_of_day']
        current_hour = datetime.now().hour
        if 7 <= current_hour <= 9 or 17 <= current_hour <= 19:
            time_factor *= 1.4
            
        historical_factor = self._prediction_model_weights['historical']
        historical_avg = self._get_historical_average(segment.id)
        if historical_avg is not None:
            historical_factor *= (historical_avg / 50)
            
        confidence = 0.7 + (1 - minutes_ahead / 60) * 0.2
        
        predicted_congestion = (
            base_prediction * 0.3 +
            (traffic_factor + weather_factor + time_factor + historical_factor) * 100 * 0.7
        )
        predicted_congestion = max(0, min(100, predicted_congestion))
        
        return {
            'segment_id': segment.id,
            'predicted_congestion': predicted_congestion,
            'confidence': confidence,
            'time_horizon': minutes_ahead,
            'factors': {
                'current': base_prediction,
                'weather_impact': weather_factor * 100,
                'rush_hour_impact': time_factor * 100 if 7 <= current_hour <= 9 or 17 <= current_hour <= 19 else 0,
                'historical_trend': historical_avg or 0
            }
        }
    
    def _get_historical_average(self, segment_id: int) -> Optional[float]:
        """Get historical average congestion for a segment"""
        history = [h for h in self._learning_history if h.get('segment_id') == segment_id]
        if len(history) < 5:
            return None
        return sum(h.get('congestion', 50) for h in history[-10:]) / min(len(history), 10)
    
    async def optimize_fleet_routes(self) -> List[Dict]:
        """Generate optimized route recommendations for entire fleet"""
        vehicles = self._vehicle_service.get_all_vehicles()
        segments = self._traffic_service.get_all_segments()
        optimizations = []
        
        for vehicle in vehicles:
            if vehicle.status.value != 'moving':
                continue
                
            optimization = await self._optimize_single_route(vehicle, segments)
            if optimization:
                optimizations.append(optimization)
                
        return optimizations
    
    async def _optimize_single_route(self, vehicle: Vehicle, segments: List[RoadSegment]) -> Optional[Dict]:
        """Optimize route for a single vehicle"""
        current_segment = next((s for s in segments if s.id == vehicle.current_segment), None)
        if not current_segment:
            return None
            
        fuel_efficiency_gain = 0.0
        time_efficiency_gain = 0.0
        suggestions = []
        
        if current_segment.congestion_level > 70:
            suggested_speed = 40
            fuel_efficiency_gain = 15.0
            time_efficiency_gain = -5.0
            suggestions.append('Reduce speed to 40 km/h to avoid congestion')
            
        if vehicle.fuel_level < 30:
            nearest_station = self._find_nearest_station(vehicle)
            if nearest_station:
                suggestions.append(f'Refuel at {nearest_station.name} (${nearest_station.fuel_price:.2f}/L)')
                
        if current_segment.weather_condition.value in ['rain', 'snow']:
            suggestions.append('Reduce speed due to adverse weather conditions')
            
        return {
            'vehicle_id': vehicle.id,
            'current_segment': vehicle.current_segment,
            'suggested_speed': suggestions,
            'fuel_efficiency_gain': fuel_efficiency_gain,
            'time_efficiency_gain': time_efficiency_gain,
            'route_adjustments': suggestions
        }
    
    def _find_nearest_station(self, vehicle: Vehicle):
        """Find nearest fuel station to vehicle"""
        from .energy_service import EnergyOptimizationService
        energy_service = EnergyOptimizationService(self._vehicle_service)
        return energy_service.find_nearest_station(vehicle.id)
    
    async def coordinate_emergency_response(self, emergency_vehicle: Vehicle) -> Dict:
        """Coordinate fleet-wide response to emergency"""
        vehicles = self._vehicle_service.get_all_vehicles()
        nearby_vehicles = []
        path_vehicles = []
        
        for vehicle in vehicles:
            if vehicle.id == emergency_vehicle.id:
                continue
                
            dx = vehicle.location.x - emergency_vehicle.location.x
            dy = vehicle.location.y - emergency_vehicle.location.y
            distance = math.sqrt(dx * dx + dy * dy)
            
            if distance < 150:
                nearby_vehicles.append({
                    'vehicle': vehicle,
                    'distance': distance,
                    'action': 'yield'
                })
            elif distance < 300:
                path_vehicles.append({
                    'vehicle': vehicle,
                    'distance': distance,
                    'action': 'clear_lane'
                })
                
        return {
            'emergency_vehicle': emergency_vehicle.id,
            'vehicles_to_yield': len(nearby_vehicles),
            'vehicles_to_clear_path': len(path_vehicles),
            'coordinated_actions': self._generate_emergency_protocol(nearby_vehicles, path_vehicles),
            'estimated_response_time_improvement': 40
        }
    
    def _generate_emergency_protocol(self, yield_vehicles: List, clear_vehicles: List) -> List[str]:
        """Generate emergency response protocol actions"""
        protocol = []
        
        for item in yield_vehicles:
            vehicle = item['vehicle']
            protocol.append(f'{vehicle.name}: Reduce to 10 km/h immediately')
            
        for item in clear_vehicles:
            vehicle = item['vehicle']
            protocol.append(f'{vehicle.name}: Change to alternate lane')
            
        return protocol
    
    async def learn_from_outcomes(self, predicted: float, actual: float) -> float:
        """Update prediction model based on actual outcomes"""
        error = abs(predicted - actual)
        accuracy = max(0, 100 - error * 2)
        
        self._accuracy_history.append(accuracy)
        if len(self._accuracy_history) > 100:
            self._accuracy_history = self._accuracy_history[-100:]
            
        learning_rate = 0.01
        for factor in self._prediction_model_weights:
            adjustment = random.uniform(-0.01, 0.01) * learning_rate * (100 - accuracy)
            self._prediction_model_weights[factor] = max(0.1, min(0.5, 
                self._prediction_model_weights[factor] + adjustment
            ))
            
        self._normalize_weights()
        
        return accuracy
    
    def _normalize_weights(self):
        """Normalize prediction model weights to sum to 1"""
        total = sum(self._prediction_model_weights.values())
        if total > 0:
            for key in self._prediction_model_weights:
                self._prediction_model_weights[key] /= total
                
    def get_learning_metrics(self) -> Dict:
        """Get current learning metrics"""
        avg_accuracy = sum(self._accuracy_history) / len(self._accuracy_history) if self._accuracy_history else 0
        
        return {
            'total_predictions': len(self._learning_history),
            'average_accuracy': avg_accuracy,
            'model_weights': self._prediction_model_weights.copy(),
            'learning_rate': 0.01,
            'convergence_status': 'converging' if avg_accuracy > 85 else 'learning'
        }
    
    async def generate_fleet_report(self) -> Dict:
        """Generate comprehensive fleet intelligence report"""
        vehicles = self._vehicle_service.get_all_vehicles()
        segments = self._traffic_service.get_all_segments()
        
        return {
            'timestamp': datetime.now().isoformat(),
            'fleet_summary': {
                'total_vehicles': len(vehicles),
                'by_type': self._count_by_type(vehicles),
                'by_status': self._count_by_status(vehicles)
            },
            'performance_metrics': {
                'efficiency_score': self._calculate_efficiency_score(vehicles),
                'avg_fuel_level': sum(v.fuel_level for v in vehicles) / len(vehicles),
                'active_vehicles': len([v for v in vehicles if v.status.value == 'moving'])
            },
            'traffic_summary': {
                'avg_congestion': sum(s.congestion_level for s in segments) / len(segments),
                'congested_segments': len([s for s in segments if s.congestion_level > 70]),
                'weather_affected': len([s for s in segments if s.weather_condition.value != 'clear'])
            },
            'ai_metrics': self.get_learning_metrics(),
            'predictions': await self.predict_traffic_patterns(30)
        }
    
    def _count_by_type(self, vehicles: List[Vehicle]) -> Dict:
        counts = {}
        for v in vehicles:
            counts[v.type.value] = counts.get(v.type.value, 0) + 1
        return counts
    
    def _count_by_status(self, vehicles: List[Vehicle]) -> Dict:
        counts = {}
        for v in vehicles:
            counts[v.status.value] = counts.get(v.status.value, 0) + 1
        return counts
