import type { ConnectionStatus } from '../../types/api';

export class BaseApiService {
  protected baseUrl: string;
  private connectionStatus: ConnectionStatus = {
    isConnected: false,
    lastChecked: null,
  };
  private statusListeners: ((status: ConnectionStatus) => void)[] = [];

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  }

  /**
   * Subscribe to connection status changes
   */
  public onStatusChange(callback: (status: ConnectionStatus) => void): () => void {
    this.statusListeners.push(callback);
    return () => {
      const index = this.statusListeners.indexOf(callback);
      if (index > -1) {
        this.statusListeners.splice(index, 1);
      }
    };
  }

  /**
   * Get current connection status
   */
  public getConnectionStatus(): ConnectionStatus {
    return { ...this.connectionStatus };
  }

  /**
   * Notify all status listeners of status change
   */
  private notifyStatusChange(): void {
    this.statusListeners.forEach(callback => callback({ ...this.connectionStatus }));
  }

  /**
   * Update connection status
   */
  protected updateConnectionStatus(status: Partial<ConnectionStatus>): void {
    this.connectionStatus = {
      ...this.connectionStatus,
      ...status,
      lastChecked: new Date(),
    };
    this.notifyStatusChange();
  }

  /**
   * Generic fetch wrapper with error handling
   */
  protected async fetchApi<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const url = `${this.baseUrl}/api/v1/${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        signal: AbortSignal.timeout(10000), // 10 second timeout
        ...options,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
      }

      // Handle empty responses (like 204 No Content)
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        this.updateConnectionStatus({ isConnected: true, error: undefined });
        return {} as T;
      }

      const data = await response.json();
      this.updateConnectionStatus({ isConnected: true, error: undefined });
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.updateConnectionStatus({ isConnected: false, error: errorMessage });
      throw error;
    }
  }

  /**
   * GET request helper
   */
  protected async get<T>(endpoint: string): Promise<T> {
    return this.fetchApi<T>(endpoint, { method: 'GET' });
  }

  /**
   * POST request helper
   */
  protected async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.fetchApi<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request helper
   */
  protected async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.fetchApi<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request helper
   */
  protected async delete<T>(endpoint: string): Promise<T> {
    return this.fetchApi<T>(endpoint, { method: 'DELETE' });
  }
} 