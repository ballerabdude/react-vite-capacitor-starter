import React from 'react';
import { 
  CheckCircleIcon, 
  ExclamationCircleIcon, 
  ClockIcon 
} from '@heroicons/react/24/outline';
import type { ConnectionStatus } from '../../types/api';

interface ConnectionIndicatorProps {
  status: ConnectionStatus;
  className?: string;
}

const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({ 
  status, 
  className = '' 
}) => {
  const getStatusConfig = () => {
    if (!status.lastChecked) {
      return {
        icon: ClockIcon,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
        text: 'Connecting...',
        title: 'Establishing connection to API'
      };
    }

    if (status.isConnected) {
      return {
        icon: CheckCircleIcon,
        color: 'text-green-500',
        bgColor: 'bg-green-100 dark:bg-green-900/20',
        text: 'Connected',
        title: `Connected to API - Last checked: ${status.lastChecked.toLocaleTimeString()}`
      };
    }

    return {
      icon: ExclamationCircleIcon,
      color: 'text-red-500',
      bgColor: 'bg-red-100 dark:bg-red-900/20',
      text: 'Disconnected',
      title: `Connection failed: ${status.error || 'Unknown error'} - Last checked: ${status.lastChecked.toLocaleTimeString()}`
    };
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

  return (
    <div 
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bgColor} ${className}`}
      title={config.title}
    >
      <IconComponent className={`w-4 h-4 ${config.color}`} />
      <span className={`text-sm font-medium ${config.color}`}>
        {config.text}
      </span>
    </div>
  );
};

export default ConnectionIndicator; 