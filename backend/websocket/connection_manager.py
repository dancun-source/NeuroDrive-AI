"""
WebSocket Connection Manager for real-time communication
"""

from typing import Dict, List
from fastapi import WebSocket
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections for real-time updates"""
    
    def __init__(self):
        self._connections: List[WebSocket] = []
        self._subscriptions: Dict[str, List[WebSocket]] = {}
        
    async def connect(self, websocket: WebSocket):
        """Accept and register a new WebSocket connection"""
        await websocket.accept()
        self._connections.append(websocket)
        logger.info(f"WebSocket connected. Total connections: {len(self._connections)}")
        
    def disconnect(self, websocket: WebSocket):
        """Remove a WebSocket connection"""
        if websocket in self._connections:
            self._connections.remove(websocket)
            
        for topic in self._subscriptions:
            if websocket in self._subscriptions[topic]:
                self._subscriptions[topic].remove(websocket)
                
        logger.info(f"WebSocket disconnected. Total connections: {len(self._connections)}")
        
    async def broadcast(self, message: dict):
        """Broadcast message to all connected clients"""
        if not self._connections:
            return
            
        disconnected = []
        
        for connection in self._connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error sending to WebSocket: {e}")
                disconnected.append(connection)
                
        for conn in disconnected:
            self.disconnect(conn)
            
    async def send_to_subscribers(self, topic: str, message: dict):
        """Send message to clients subscribed to a topic"""
        if topic not in self._subscriptions:
            return
            
        for connection in self._subscriptions[topic]:
            try:
                await connection.send_json(message)
            except Exception:
                pass
                
    def subscribe(self, websocket: WebSocket, topic: str):
        """Subscribe a WebSocket to a topic"""
        if topic not in self._subscriptions:
            self._subscriptions[topic] = []
        if websocket not in self._subscriptions[topic]:
            self._subscriptions[topic].append(websocket)
            
    def unsubscribe(self, websocket: WebSocket, topic: str):
        """Unsubscribe a WebSocket from a topic"""
        if topic in self._subscriptions and websocket in self._subscriptions[topic]:
            self._subscriptions[topic].remove(websocket)
            
    def connection_count(self) -> int:
        """Get number of active connections"""
        return len(self._connections)
        
    def subscriber_count(self, topic: str) -> int:
        """Get number of subscribers to a topic"""
        return len(self._subscriptions.get(topic, []))
