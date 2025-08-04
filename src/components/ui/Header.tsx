import React, { useState, useEffect } from 'react';
import ThemeToggle from './ThemeToggle';
import ConnectionIndicator from './ConnectionIndicator';
import { CpuChipIcon } from '@heroicons/react/24/outline';
import { apiService } from '../../services/apiService';
import type { ConnectionStatus } from '../../types/api';

interface HeaderProps {
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ className = '' }) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(
    apiService.getConnectionStatus()
  );

  useEffect(() => {
    // Subscribe to connection status changes
    const unsubscribe = apiService.onStatusChange(setConnectionStatus);
    
    // Start health checks
    const stopHealthChecks = apiService.startHealthChecks();

    // Cleanup on unmount
    return () => {
      unsubscribe();
      stopHealthChecks();
    };
  }, []);

  return (
    <header className={`sticky top-0 z-50 bg-[var(--bg-primary)] border-b border-[var(--border)] ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand-accent text-white">
              <CpuChipIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">
                AI Agent Platform
              </h1>
              <p className="text-xs text-[var(--text-disabled)]">
                Multi-Agent Intelligence System
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <ConnectionIndicator status={connectionStatus} />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;