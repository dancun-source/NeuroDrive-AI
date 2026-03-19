"""
Utility functions for the backend
"""

import math
from typing import Tuple, Dict, Any


def calculate_distance(x1: float, y1: float, x2: float, y2: float) -> float:
    """Calculate Euclidean distance between two points"""
    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)


def calculate_bearing(x1: float, y1: float, x2: float, y2: float) -> float:
    """Calculate bearing from point 1 to point 2 in degrees"""
    dx = x2 - x1
    dy = y2 - y1
    angle = math.atan2(dy, dx) * (180 / math.pi)
    return (angle + 360) % 360


def meters_to_pixels(meters: float, zoom: int = 15) -> float:
    """Convert meters to pixels at given zoom level"""
    return meters * (256 / (2 ** zoom))


def pixels_to_meters(pixels: float, zoom: int = 15) -> float:
    """Convert pixels to meters at given zoom level"""
    return pixels * (2 ** zoom) / 256


def format_duration(seconds: float) -> str:
    """Format duration in seconds to human readable string"""
    if seconds < 60:
        return f"{seconds:.0f}s"
    elif seconds < 3600:
        minutes = seconds / 60
        return f"{minutes:.0f}m"
    else:
        hours = seconds / 3600
        return f"{hours:.1f}h"


def format_distance(meters: float) -> str:
    """Format distance in meters to human readable string"""
    if meters < 1000:
        return f"{meters:.0f}m"
    else:
        km = meters / 1000
        return f"{km:.1f}km"


def clamp(value: float, min_val: float, max_val: float) -> float:
    """Clamp value between min and max"""
    return max(min_val, min(max_val, value))


def normalize(value: float, min_val: float, max_val: float) -> float:
    """Normalize value to 0-1 range"""
    if max_val == min_val:
        return 0
    return (value - min_val) / (max_val - min_val)


def lerp(a: float, b: float, t: float) -> float:
    """Linear interpolation between a and b"""
    return a + (b - a) * clamp(t, 0, 1)


def ease_in_out(t: float) -> float:
    """Ease in-out function for smooth animations"""
    return t * t * (3 - 2 * t)


def get_congestion_color(level: float) -> str:
    """Get color for congestion level"""
    if level < 30:
        return "#00ff88"
    elif level < 60:
        return "#ffaa00"
    else:
        return "#ff3355"


def get_fuel_color(level: float) -> str:
    """Get color for fuel level"""
    if level > 50:
        return "#00ff88"
    elif level > 20:
        return "#ffaa00"
    else:
        return "#ff3355"


def get_status_color(status: str) -> str:
    """Get color for vehicle status"""
    colors = {
        "moving": "#00ff88",
        "negotiating": "#00f0ff",
        "refueling": "#ffaa00",
        "yielding": "#7b61ff",
        "emergency": "#ff3355",
        "idle": "#a0a0c0"
    }
    return colors.get(status.lower(), "#00ff88")
