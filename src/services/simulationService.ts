/**
 * Real-time Simulation Service
 * Handles WebSocket communication with backend and local simulation fallback
 */

import { SimulationState } from '../types';

const WS_URL = 'ws://localhost:8000/ws/simulation';

type UpdateCallback = (state: Partial<SimulationState>) => void;
type LogCallback = (message: string, type: string) => void;

class SimulationService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private updateCallbacks: Set<UpdateCallback> = new Set();
  private logCallbacks: Set<LogCallback> = new Set();
  private isConnected = false;
  private useLocalFallback = true;

  async connect(): Promise<boolean> {
    if (this.useLocalFallback) {
      console.log('Using local simulation (backend not available)');
      this.isConnected = false;
      return false;
    }

    try {
      this.ws = new WebSocket(WS_URL);

      this.ws.onopen = () => {
        console.log('Connected to backend simulation');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.notifyLog('Connected to AI backend', 'success');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (e) {
          console.error('Failed to parse message:', e);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        this.handleReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.useLocalFallback = true;
        this.notifyLog('Falling back to local simulation', 'warning');
      };

      return true;
    } catch (error) {
      console.error('Failed to connect:', error);
      this.useLocalFallback = true;
      return false;
    }
  }

  private handleMessage(data: any) {
    switch (data.type) {
      case 'tick':
        this.notifyUpdate({
          vehicles: data.data.vehicles,
          roadSegments: data.data.segments,
          stats: data.data.stats
        } as Partial<SimulationState>);
        break;
      case 'negotiation':
        this.notifyLog(`Negotiation: ${data.data.outcome}`, 'info');
        break;
      case 'hazard':
        this.notifyLog(`Hazard detected: ${data.data.description}`, 'warning');
        break;
      case 'simulation_started':
        this.notifyLog('Simulation started on backend', 'success');
        break;
      case 'simulation_stopped':
        this.notifyLog('Simulation stopped on backend', 'info');
        break;
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Reconnecting... (attempt ${this.reconnectAttempts})`);
        this.connect();
      }, 2000 * this.reconnectAttempts);
    } else {
      console.log('Max reconnection attempts reached, using local simulation');
      this.useLocalFallback = true;
    }
  }

  send(action: string, data?: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ action, ...data }));
    }
  }

  async startSimulation(speed: number = 1.0) {
    this.send('start_simulation', { speed });
  }

  async stopSimulation() {
    this.send('stop_simulation');
  }

  async stepSimulation() {
    this.send('step');
  }

  async runScenario(scenarioId: number) {
    this.send('run_scenario', { id: scenarioId });
  }

  onUpdate(callback: UpdateCallback) {
    this.updateCallbacks.add(callback);
    return () => this.updateCallbacks.delete(callback);
  }

  onLog(callback: LogCallback) {
    this.logCallbacks.add(callback);
    return () => this.logCallbacks.delete(callback);
  }

  private notifyUpdate(state: Partial<SimulationState>) {
    this.updateCallbacks.forEach(cb => cb(state));
  }

  private notifyLog(message: string, type: string) {
    this.logCallbacks.forEach(cb => cb(message, type));
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

export const simulationService = new SimulationService();
export default simulationService;
