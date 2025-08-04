import { BaseApiService } from './base/BaseApiService';
import type { HealthResponse } from '../types/api';

class ApiService extends BaseApiService {

  /**
   * Check API health
   */
  public async checkHealth(): Promise<HealthResponse> {
    return this.get<HealthResponse>('health');
  }

  /**
   * Start periodic health checks
   */
  public startHealthChecks(intervalMs: number = 30000): () => void {
    const checkHealth = async () => {
      try {
        await this.checkHealth();
      } catch (error) {
        // Error is already handled in fetchApi
        console.warn('Health check failed:', error);
      }
    };

    // Initial check
    checkHealth();

    // Set up periodic checks
    const intervalId = setInterval(checkHealth, intervalMs);

    // Return cleanup function
    return () => clearInterval(intervalId);
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService; 