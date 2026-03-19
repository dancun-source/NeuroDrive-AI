/**
 * API Service for backend communication
 */

const API_BASE_URL = 'http://localhost:8000';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, config);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint);
  }

  async post<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body });
  }

  async patch<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'PATCH', body });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  async getVehicles() {
    return this.get<any[]>('/api/vehicles');
  }

  async getVehicle(id: string) {
    return this.get<any>(`/api/vehicles/${id}`);
  }

  async getSimulationState() {
    return this.get<any>('/api/simulation/state');
  }

  async startSimulation(speed: number = 1.0) {
    return this.post('/api/simulation/start', { speed });
  }

  async stopSimulation() {
    return this.post('/api/simulation/stop');
  }

  async stepSimulation() {
    return this.post('/api/simulation/step');
  }

  async resetSimulation() {
    return this.post('/api/simulation/reset');
  }

  async runScenario(scenarioId: number) {
    return this.post(`/api/scenarios/${scenarioId}`);
  }

  async getTrafficPredictions(minutes: number = 30) {
    return this.get<any[]>(`/api/traffic/predictions?minutes=${minutes}`);
  }

  async getNegotiations(limit: number = 50) {
    return this.get<any[]>(`/api/negotiations?limit=${limit}`);
  }

  async getStats() {
    return this.get<any>('/api/stats');
  }

  async optimizeRoute(vehicleId: string, destination: { x: number; y: number }, mode: string = 'balanced') {
    return this.post('/api/routing/optimize', {
      vehicle_id: vehicleId,
      destination,
      mode,
    });
  }

  async getEnergyOptimization(vehicleId: string) {
    return this.get<any>(`/api/energy/optimization/${vehicleId}`);
  }

  async dispatchEmergency(vehicleId: string, destination: { x: number; y: number }) {
    return this.post('/api/emergency/dispatch', {
      vehicle_id: vehicleId,
      destination,
    });
  }

  async getHealth() {
    return this.get<any>('/api/health');
  }
}

export const apiService = new ApiService();
export default apiService;
