import React, { useState } from 'react';
import { PaperAirplaneIcon, MicrophoneIcon, PlusIcon } from '@heroicons/react/24/outline';
import Button from './Button';

interface ChatInputProps {
  onSend: (message: string) => void;
  placeholder?: string;
  disabled?: boolean;
  blurred?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  placeholder = "Ask your AI assistant anything...",
  disabled = false,
  blurred = false
}) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className={`fixed bottom-0 left-0 right-0 bg-[var(--bg-primary)] border-t border-[var(--border)] p-4 ${blurred ? 'blur-sm pointer-events-none' : ''}`}>
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              disabled={disabled || blurred}
              rows={1}
              className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 pr-12 text-[var(--text-primary)] placeholder-[var(--text-disabled)] focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/20 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ minHeight: '50px', maxHeight: '120px' }}
            />
            <div className="absolute right-2 bottom-2 flex gap-1">
              <button
                type="button"
                className="p-1.5 rounded-md text-[var(--text-disabled)] hover:text-brand-accent hover:bg-[var(--surface)] transition-colors"
                aria-label="Voice input"
              >
                <MicrophoneIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                className="p-1.5 rounded-md text-[var(--text-disabled)] hover:text-brand-accent hover:bg-[var(--surface)] transition-colors"
                aria-label="Attach file"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          <Button
            variant="primary"
            disabled={!message.trim() || disabled}
            className="px-4 py-3 min-w-[50px] flex items-center justify-center"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ChatInput; 