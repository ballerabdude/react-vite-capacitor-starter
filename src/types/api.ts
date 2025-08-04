export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
}

export interface ConnectionStatus {
  isConnected: boolean;
  lastChecked: Date | null;
  error?: string;
}

export type ApiEndpoint = 'health'; 