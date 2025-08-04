import React, { useState } from 'react';
import { PlayIcon, SparklesIcon, RocketLaunchIcon } from '@heroicons/react/24/outline';
import Button from './Button';

interface SessionOverlayProps {
  onCreateSession: () => Promise<void>;
  isCreating?: boolean;
}

const SessionOverlay: React.FC<SessionOverlayProps> = ({
  onCreateSession,
  isCreating = false
}) => {
  const [isStarting, setIsStarting] = useState(false);

  const handleStartSession = async () => {
    setIsStarting(true);
    try {
      await onCreateSession();
    } catch (error) {
      console.error('Failed to create session:', error);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="p-4 rounded-full bg-brand-accent/10 border border-brand-accent/20">
              <SparklesIcon className="w-12 h-12 text-brand-accent" />
            </div>
          </div>

          {/* Title & Description */}
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3">
            Start AI Session
          </h2>
          <p className="text-[var(--text-secondary)] mb-8 leading-relaxed">
            Initialize your AI development session to begin collaborating with our intelligent agents. 
            All necessary resources will be prepared for you.
          </p>

          {/* Features */}
          <div className="space-y-3 mb-8 text-left">
            <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              <RocketLaunchIcon className="w-4 h-4 text-brand-accent flex-shrink-0" />
              <span>Multi-agent AI system ready to assist</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              <SparklesIcon className="w-4 h-4 text-brand-accent flex-shrink-0" />
              <span>Secure isolated development environment</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              <PlayIcon className="w-4 h-4 text-brand-accent flex-shrink-0" />
              <span>Real-time collaboration and assistance</span>
            </div>
          </div>

          {/* Start Button */}
          <Button
            onClick={handleStartSession}
            disabled={isStarting || isCreating}
            className="w-full py-3 text-base font-semibold"
          >
            {isStarting || isCreating ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating Session...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <PlayIcon className="w-5 h-5" />
                Start Session
              </div>
            )}
          </Button>

          {/* Help Text */}
          <p className="text-xs text-[var(--text-disabled)] mt-4">
            Session will be ready in just a few seconds
          </p>
        </div>
      </div>
    </div>
  );
};

export default SessionOverlay; 