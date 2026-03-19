"""
AI-Powered Self-Learning Vehicle Ecosystem - Backend
FastAPI-based microservice architecture for real-time vehicle simulation
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Optional
import json
import random

from .services.vehicle_service import VehicleService
from .services.traffic_service import TrafficPredictionService
from .services.energy_service import EnergyOptimizationService
from .services.negotiation_engine import NegotiationEngine
from .services.routing_engine import RoutingEngine
from .services.emergency_service import EmergencyService
from .services.fleet_intelligence_service import FleetIntelligenceService
from .websocket.connection_manager import ConnectionManager
from .models.schemas import (
    Vehicle, VehicleCreate, VehicleUpdate, SimulationState,
    RoadSegment, FuelStation, NegotiationResult, HazardAlert,
    FleetStats, RouteRequest, RouteResponse, VehicleStatus
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

connection_manager = ConnectionManager()

vehicle_service: Optional[VehicleService] = None
traffic_service: Optional[TrafficPredictionService] = None
energy_service: Optional[EnergyOptimizationService] = None
negotiation_engine: Optional[NegotiationEngine] = None
routing_engine: Optional[RoutingEngine] = None
emergency_service: Optional[EmergencyService] = None
fleet_intelligence: Optional[FleetIntelligenceService] = None

simulation_task: Optional[asyncio.Task] = None
simulation_running = False


@asynccontextmanager
async def lifespan(app: FastAPI):
    global vehicle_service, traffic_service, energy_service
    global negotiation_engine, routing_engine, emergency_service, fleet_intelligence
    
    logger.info("Initializing AI Vehicle Ecosystem Backend...")
    
    vehicle_service = VehicleService()
    traffic_service = TrafficPredictionService()
    energy_service = EnergyOptimizationService(vehicle_service)
    negotiation_engine = NegotiationEngine(vehicle_service)
    routing_engine = RoutingEngine(vehicle_service, traffic_service)
    emergency_service = EmergencyService(vehicle_service)
    fleet_intelligence = FleetIntelligenceService(vehicle_service, traffic_service)
    
    await vehicle_service.initialize()
    await traffic_service.initialize()
    
    logger.info("All services initialized successfully")
    
    yield
    
    logger.info("Shutting down services...")
    global simulation_running
    simulation_running = False


app = FastAPI(
    title="AI-Powered Vehicle Ecosystem API",
    description="Real-time vehicle simulation with predictive negotiation and energy management",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "name": "AI-Powered Vehicle Ecosystem API",
        "version": "2.0.0",
        "status": "operational",
        "services": {
            "vehicle": "active",
            "traffic_prediction": "active",
            "energy_optimization": "active",
            "negotiation": "active",
            "routing": "active",
            "emergency": "active"
        }
    }


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "simulation": {
            "running": simulation_running,
            "vehicles": len(vehicle_service.get_all_vehicles()) if vehicle_service else 0,
            "connections": connection_manager.connection_count()
        }
    }


@app.get("/api/simulation/state")
async def get_simulation_state():
    if not vehicle_service:
        raise HTTPException(status_code=503, detail="Services not initialized")
    
    return {
        "vehicles": [v.dict() for v in vehicle_service.get_all_vehicles()],
        "road_segments": [s.dict() for s in traffic_service.get_all_segments()],
        "fuel_stations": [fs.dict() for fs in energy_service.get_all_stations()],
        "negotiations": [n.dict() for n in negotiation_engine.get_recent_negotiations()],
        "hazards": [h.dict() for h in traffic_service.get_active_hazards()],
        "stats": vehicle_service.get_stats().dict(),
        "timestamp": datetime.utcnow().isoformat()
    }


@app.post("/api/vehicles")
async def create_vehicle(vehicle: VehicleCreate):
    new_vehicle = await vehicle_service.create_vehicle(vehicle)
    await broadcast_update("vehicle_created", new_vehicle.dict())
    return new_vehicle


@app.get("/api/vehicles")
async def get_vehicles():
    return [v.dict() for v in vehicle_service.get_all_vehicles()]


@app.get("/api/vehicles/{vehicle_id}")
async def get_vehicle(vehicle_id: str):
    vehicle = await vehicle_service.get_vehicle(vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle.dict()


@app.patch("/api/vehicles/{vehicle_id}")
async def update_vehicle(vehicle_id: str, update: VehicleUpdate):
    vehicle = await vehicle_service.update_vehicle(vehicle_id, update)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    await broadcast_update("vehicle_updated", vehicle.dict())
    return vehicle.dict()


@app.delete("/api/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: str):
    success = await vehicle_service.delete_vehicle(vehicle_id)
    if not success:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    await broadcast_update("vehicle_deleted", {"id": vehicle_id})
    return {"status": "deleted"}


@app.post("/api/simulation/start")
async def start_simulation(speed: float = 1.0):
    global simulation_running, simulation_task
    
    if simulation_running:
        return {"status": "already_running"}
    
    simulation_running = True
    simulation_task = asyncio.create_task(run_simulation_loop(speed))
    await broadcast_update("simulation_started", {"speed": speed})
    
    return {"status": "started", "speed": speed}


@app.post("/api/simulation/stop")
async def stop_simulation():
    global simulation_running
    
    simulation_running = False
    if simulation_task:
        simulation_task.cancel()
    
    await broadcast_update("simulation_stopped", {})
    return {"status": "stopped"}


@app.post("/api/simulation/step")
async def step_simulation():
    await run_simulation_step()
    return await get_simulation_state()


@app.post("/api/simulation/reset")
async def reset_simulation():
    global vehicle_service, traffic_service, energy_service, negotiation_engine
    
    vehicle_service = VehicleService()
    traffic_service = TrafficPredictionService()
    energy_service = EnergyOptimizationService(vehicle_service)
    negotiation_engine = NegotiationEngine(vehicle_service)
    
    await vehicle_service.initialize()
    await traffic_service.initialize()
    
    await broadcast_update("simulation_reset", {})
    return {"status": "reset"}


@app.post("/api/scenarios/{scenario_id}")
async def run_scenario(scenario_id: int):
    global simulation_running
    
    await setup_scenario(scenario_id)
    simulation_running = True
    
    await broadcast_update("scenario_started", {"id": scenario_id})
    return {"status": "scenario_started", "id": scenario_id}


async def setup_scenario(scenario_id: int):
    vehicles = vehicle_service.get_all_vehicles()
    
    if scenario_id == 1:
        for i, seg in enumerate(traffic_service.get_all_segments()):
            if i in [3, 4]:
                seg.congestion_level = 85
        vehicles[0].recommended_speed = 40
        vehicles[0].speed = 60
        
    elif scenario_id == 2:
        vehicles[1].urgency = 9
        for i, v in enumerate(vehicles):
            if i != 1:
                vehicle_service.update_vehicle_status(v.id, VehicleStatus.YIELDING)
                
    elif scenario_id == 3:
        intersection = {"x": 300, "y": 250}
        for i in range(min(4, len(vehicles))):
            angle = (i * 90) * 3.14159 / 180
            vehicles[i].location.x = intersection["x"] + int(80 * (1 if i % 2 == 0 else -1))
            vehicles[i].location.y = intersection["y"] + int(80 * (1 if i < 2 else -1))
            vehicle_service.update_vehicle_status(vehicles[i].id, VehicleStatus.NEGOTIATING)
            
    elif scenario_id == 4:
        for i, seg in enumerate(traffic_service.get_all_segments()):
            if i in [3, 4, 5]:
                seg.weather_condition = "rain"
                seg.slippery_risk_score = 75
        for v in vehicles:
            v.recommended_speed = max(20, int(v.speed * 0.5))
            
    elif scenario_id == 5:
        for i, v in enumerate(vehicles):
            if v.type == "emergency":
                vehicle_service.update_vehicle_status(v.id, VehicleStatus.EMERGENCY)
                v.speed = 90
                v.location.x = 300
                v.location.y = 250
            else:
                vehicle_service.update_vehicle_status(v.id, VehicleStatus.YIELDING)
                v.speed = 10


@app.post("/api/routing/optimize")
async def optimize_route(request: RouteRequest):
    result = await routing_engine.calculate_optimal_route(
        vehicle_id=request.vehicle_id,
        destination=request.destination,
        optimization_mode=request.mode or "balanced"
    )
    return result


@app.get("/api/traffic/predictions")
async def get_traffic_predictions():
    predictions = await traffic_service.get_predictions(minutes_ahead=30)
    return [p.dict() for p in predictions]


@app.get("/api/energy/optimization/{vehicle_id}")
async def get_energy_optimization(vehicle_id: str):
    optimization = await energy_service.get_optimization_plan(vehicle_id)
    if not optimization:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return optimization.dict()


@app.get("/api/negotiations")
async def get_negotiations(limit: int = 50):
    return [n.dict() for n in negotiation_engine.get_recent_negotiations(limit)]


@app.post("/api/emergency/dispatch")
async def dispatch_emergency(vehicle_id: str, destination: dict):
    result = await emergency_service.dispatch_emergency(vehicle_id, destination)
    await broadcast_update("emergency_dispatched", result)
    return result


@app.websocket("/ws/simulation")
async def websocket_endpoint(websocket: WebSocket):
    await connection_manager.connect(websocket)
    try:
        await websocket.send_json({
            "type": "connected",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            response = await handle_websocket_message(message)
            if response:
                await websocket.send_json(response)
                
    except WebSocketDisconnect:
        connection_manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        connection_manager.disconnect(websocket)


async def handle_websocket_message(message: dict) -> Optional[dict]:
    action = message.get("action")
    
    if action == "ping":
        return {"type": "pong", "timestamp": datetime.utcnow().isoformat()}
    
    elif action == "get_state":
        return {"type": "state", "data": await get_simulation_state()}
    
    elif action == "start_simulation":
        await start_simulation(message.get("speed", 1.0))
        return {"type": "simulation_started"}
    
    elif action == "stop_simulation":
        await stop_simulation()
        return {"type": "simulation_stopped"}
    
    elif action == "step":
        state = await step_simulation()
        return {"type": "step", "data": state}
    
    return None


async def broadcast_update(event_type: str, data: dict):
    message = {
        "type": event_type,
        "data": data,
        "timestamp": datetime.utcnow().isoformat()
    }
    await connection_manager.broadcast(message)


async def run_simulation_loop(speed: float = 1.0):
    tick_interval = 1.0 / speed
    
    while simulation_running:
        try:
            await run_simulation_step()
            await asyncio.sleep(tick_interval)
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error(f"Simulation error: {e}")


async def run_simulation_step():
    global vehicle_service, traffic_service, energy_service, negotiation_engine
    
    for vehicle in vehicle_service.get_all_vehicles():
        await vehicle_service.update_vehicle_position(vehicle.id)
        energy_service.consume_fuel(vehicle.id)
        
        if energy_service.needs_refueling(vehicle.id):
            nearest = energy_service.find_nearest_station(vehicle.id)
            if nearest:
                vehicle.status = "refueling"
                await energy_service.refuel(vehicle.id, nearest.id)
    
    traffic_service.update_conditions()
    
    negotiation_engine.check_intersections()
    negotiation_engine.check_emergency_vehicles()
    
    hazards = traffic_service.get_active_hazards()
    for hazard in hazards:
        routing_engine.adapt_to_hazard(hazard)
    
    stats = vehicle_service.get_stats()
    
    await broadcast_update("tick", {
        "vehicles": [v.dict() for v in vehicle_service.get_all_vehicles()],
        "segments": [s.dict() for s in traffic_service.get_all_segments()],
        "stats": stats.dict(),
        "timestamp": datetime.utcnow().isoformat()
    })
