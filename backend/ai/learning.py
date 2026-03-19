"""
AI Module - Self-learning algorithms and predictive models
"""

import random
from typing import List, Dict, Tuple
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class TrafficPredictionModel:
    """Neural network-inspired traffic prediction model"""
    
    def __init__(self):
        self.weights = {
            "historical": 0.4,
            "time_of_day": 0.25,
            "weather": 0.2,
            "events": 0.15
        }
        self.training_data: List[Dict] = []
        self.accuracy_history: List[float] = []
        
    def predict(self, features: Dict) -> Tuple[float, float]:
        """Predict congestion with confidence score"""
        prediction = (
            features.get("historical_avg", 50) * self.weights["historical"] +
            features.get("time_congestion", 50) * self.weights["time_of_day"] +
            features.get("weather_impact", 0) * self.weights["weather"] +
            features.get("event_impact", 0) * self.weights["events"]
        )
        
        confidence = self._calculate_confidence(features)
        
        return min(100, max(0, prediction)), confidence
        
    def _calculate_confidence(self, features: Dict) -> float:
        """Calculate prediction confidence based on data availability"""
        base_confidence = 0.7
        
        if features.get("historical_avg"):
            base_confidence += 0.1
        if features.get("time_congestion"):
            base_confidence += 0.1
        if features.get("weather_impact") is not None:
            base_confidence += 0.05
        if features.get("event_impact") is not None:
            base_confidence += 0.05
            
        return min(0.95, base_confidence)
        
    def train(self, predicted: float, actual: float):
        """Update model weights based on prediction error"""
        error = abs(predicted - actual) / 100
        
        learning_rate = 0.01
        
        if error > 0.2:
            self.weights["historical"] += learning_rate * 0.5
            self.weights["time_of_day"] -= learning_rate * 0.3
        elif error > 0.1:
            self.weights["weather"] += learning_rate * 0.3
            self.weights["events"] += learning_rate * 0.2
            
        total = sum(self.weights.values())
        self.weights = {k: v / total for k, v in self.weights.items()}
        
        accuracy = max(0, 1 - error)
        self.accuracy_history.append(accuracy)
        
        if len(self.accuracy_history) > 1000:
            self.accuracy_history = self.accuracy_history[-1000:]
            
    def get_accuracy(self) -> float:
        """Get current model accuracy"""
        if not self.accuracy_history:
            return 0.75
        return sum(self.accuracy_history[-100:]) / min(100, len(self.accuracy_history))


class NegotiationStrategyOptimizer:
    """Optimizes negotiation strategies using reinforcement learning"""
    
    def __init__(self):
        self.strategies = {
            "aggressive": {"weight": 0.3, "reward": 0},
            "cooperative": {"weight": 0.4, "reward": 0},
            "conservative": {"weight": 0.3, "reward": 0}
        }
        self.outcomes: List[Dict] = []
        
    def select_strategy(self, context: Dict) -> str:
        """Select negotiation strategy based on context"""
        if context.get("emergency_present"):
            return "aggressive"
            
        if context.get("low_fuel_vehicle", False):
            return "cooperative"
            
        if context.get("traffic_heavy", False):
            return "conservative"
            
        weights = [s["weight"] for s in self.strategies.values()]
        strategies = list(self.strategies.keys())
        
        return random.choices(strategies, weights=weights)[0]
        
    def update_rewards(self, strategy: str, reward: float):
        """Update strategy rewards based on outcome"""
        if strategy in self.strategies:
            current = self.strategies[strategy]["reward"]
            self.strategies[strategy]["reward"] = current * 0.9 + reward * 0.1
            
            for s in self.strategies:
                if s != strategy:
                    self.strategies[s]["reward"] *= 0.95
                    
            total_reward = sum(s["reward"] for s in self.strategies.values())
            if total_reward > 0:
                for s in self.strategies:
                    self.strategies[s]["weight"] = max(0.1, 
                        self.strategies[s]["reward"] / total_reward * 2
                    )
                    
    def get_best_strategy(self) -> str:
        """Get currently best performing strategy"""
        return max(self.strategies, key=lambda k: self.strategies[k]["reward"])


class RouteLearningAgent:
    """Self-learning agent for route optimization"""
    
    def __init__(self):
        self.route_scores: Dict[str, List[float]] = {}
        self.traffic_patterns: Dict[str, float] = {}
        
    def score_route(
        self,
        route_id: str,
        distance: float,
        time: float,
        fuel_used: float
    ) -> float:
        """Score a route based on efficiency"""
        score = (100 / (distance + 1)) * 30 + (100 / (time + 1)) * 40 + (100 / (fuel_used + 1)) * 30
        
        if route_id not in self.route_scores:
            self.route_scores[route_id] = []
        self.route_scores[route_id].append(score)
        
        return score
        
    def get_best_route(self, candidates: List[str]) -> str:
        """Get best route from candidates based on history"""
        best_route = None
        best_avg = -1
        
        for route_id in candidates:
            if route_id in self.route_scores:
                avg = sum(self.route_scores[route_id]) / len(self.route_scores[route_id])
                if avg > best_avg:
                    best_avg = avg
                    best_route = route_id
                    
        return best_route or (candidates[0] if candidates else "")
        
    def learn_traffic_pattern(self, hour: int, congestion: float):
        """Learn traffic patterns by time of day"""
        key = f"hour_{hour}"
        if key not in self.traffic_patterns:
            self.traffic_patterns[key] = congestion
        else:
            self.traffic_patterns[key] = self.traffic_patterns[key] * 0.9 + congestion * 0.1
            
    def predict_congestion(self, hour: int) -> float:
        """Predict congestion for a given hour"""
        key = f"hour_{hour}"
        return self.traffic_patterns.get(key, 50)


class EnergyOptimizationAI:
    """AI for fuel optimization and energy management"""
    
    def __init__(self):
        self.consumption_model = {}
        self.efficiency_tips: Dict[str, List[str]] = {}
        
    def predict_consumption(
        self,
        vehicle_type: str,
        speed: float,
        terrain: str = "flat"
    ) -> float:
        """Predict fuel consumption based on conditions"""
        base_consumption = {
            "car": 0.05,
            "truck": 0.08,
            "bus": 0.10,
            "van": 0.06,
            "suv": 0.07,
            "emergency": 0.08
        }.get(vehicle_type, 0.05)
        
        speed_factor = 1 + (speed - 60) / 100 if speed > 60 else 1 - (60 - speed) / 200
        
        terrain_factor = {
            "flat": 1.0,
            "hilly": 1.2,
            "mountainous": 1.5,
            "urban": 1.1
        }.get(terrain, 1.0)
        
        return base_consumption * speed_factor * terrain_factor
        
    def suggest_speed_for_efficiency(
        self,
        current_fuel: float,
        distance_remaining: float
    ) -> int:
        """Suggest optimal speed for fuel efficiency"""
        if current_fuel < 20:
            return 45
        elif current_fuel < 40:
            return 55
        elif current_fuel < 60:
            return 65
        else:
            return 70
            
    def generate_personalized_tips(
        self,
        vehicle_type: str,
        driving_pattern: str
    ) -> List[str]:
        """Generate personalized fuel efficiency tips"""
        tips = []
        
        if driving_pattern == "aggressive":
            tips.append("Smooth acceleration reduces fuel consumption by 20%")
            tips.append("Anticipate traffic to minimize braking")
        elif driving_pattern == "defensive":
            tips.append("Maintain consistent speed on highways")
            tips.append("Use cruise control when possible")
            
        if vehicle_type in ["truck", "bus"]:
            tips.append("Plan routes to avoid steep inclines")
            tips.append("Reduce speed on descents to regenerate energy")
            
        tips.append("Ensure tires are properly inflated")
        tips.append("Remove unnecessary weight from vehicle")
        
        return tips


class SelfLearningOrchestrator:
    """Orchestrates all AI learning components"""
    
    def __init__(self):
        self.traffic_model = TrafficPredictionModel()
        self.negotiation_optimizer = NegotiationStrategyOptimizer()
        self.route_agent = RouteLearningAgent()
        self.energy_ai = EnergyOptimizationAI()
        
        self.iteration = 0
        self.learning_rate = 0.01
        
    def learn(self):
        """Perform learning iteration for all models"""
        self.iteration += 1
        
        if self.iteration % 10 == 0:
            logger.info(f"Learning iteration {self.iteration}")
            logger.info(f"Traffic model accuracy: {self.traffic_model.get_accuracy():.2%}")
            logger.info(f"Best negotiation strategy: {self.negotiation_optimizer.get_best_strategy()}")
            
    def get_learning_metrics(self) -> Dict:
        """Get current learning metrics"""
        return {
            "iteration": self.iteration,
            "traffic_accuracy": self.traffic_model.get_accuracy(),
            "best_strategy": self.negotiation_optimizer.get_best_strategy(),
            "learning_rate": self.learning_rate
        }
