"""
API Endpoints - RESTful interface for vehicle ecosystem
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from datetime import datetime
import logging

from ..models.schemas import (
    Vehicle, VehicleCreate, VehicleUpdate, RoadSegment,
    FuelStation, NegotiationResult, HazardAlert,
    FleetStats, RouteRequest, RouteResponse, TrafficPrediction
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/")
async def root():
    return {
        "service": "AI Vehicle Ecosystem API",
        "version": "2.0.0",
        "status": "operational"
    }


@router.get("/health")
async def health():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/vehicles", response_model=List[Vehicle])
async def list_vehicles():
    """List all vehicles in the fleet"""
    from ..main import vehicle_service
    return vehicle_service.get_all_vehicles()


@router.get("/vehicles/{vehicle_id}", response_model=Vehicle)
async def get_vehicle(vehicle_id: str):
    """Get a specific vehicle by ID"""
    from ..main import vehicle_service
    vehicle = await vehicle_service.get_vehicle(vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle


@router.post("/vehicles", response_model=Vehicle)
async def create_vehicle_endpoint(vehicle: VehicleCreate):
    """Create a new vehicle"""
    from ..main import vehicle_service
    return await vehicle_service.create_vehicle(vehicle)


@router.patch("/vehicles/{vehicle_id}")
async def update_vehicle_endpoint(vehicle_id: str, update: VehicleUpdate):
    """Update vehicle properties"""
    from ..main import vehicle_service
    vehicle = await vehicle_service.update_vehicle(vehicle_id, update)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle.dict()


@router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle_endpoint(vehicle_id: str):
    """Delete a vehicle"""
    from ..main import vehicle_service
    success = await vehicle_service.delete_vehicle(vehicle_id)
    if not success:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"status": "deleted"}


@router.get("/traffic/segments", response_model=List[RoadSegment])
async def list_segments():
    """Get all road segments"""
    from ..main import traffic_service
    return traffic_service.get_all_segments()


@router.get("/traffic/predictions")
async def get_predictions(minutes: int = Query(30, ge=1, le=120)):
    """Get traffic predictions"""
    from ..main import traffic_service
    predictions = await traffic_service.get_predictions(minutes)
    return [p.dict() for p in predictions]


@router.get("/traffic/heatmap")
async def get_traffic_heatmap():
    """Get traffic heatmap data"""
    from ..main import traffic_service
    return traffic_service.get_traffic_heatmap_data()


@router.get("/hazards", response_model=List[HazardAlert])
async def get_hazards():
    """Get active hazard alerts"""
    from ..main import traffic_service
    return traffic_service.get_active_hazards()


@router.get("/fuel-stations", response_model=List[FuelStation])
async def get_stations():
    """Get all fuel stations"""
    from ..main import energy_service
    return energy_service.get_all_stations()


@router.get("/fuel-stations/{station_id}", response_model=FuelStation)
async def get_station(station_id: str):
    """Get a specific fuel station"""
    from ..main import energy_service
    station = energy_service.get_station(station_id)
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
    return station


@router.get("/negotiations", response_model=List[NegotiationResult])
async def get_negotiations(limit: int = Query(50, ge=1, le=100)):
    """Get recent negotiations"""
    from ..main import negotiation_engine
    return negotiation_engine.get_recent_negotiations(limit)


@router.get("/stats", response_model=FleetStats)
async def get_stats():
    """Get fleet statistics"""
    from ..main import vehicle_service
    return vehicle_service.get_stats()
