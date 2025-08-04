import React, { useEffect, useRef } from 'react';
import { UserIcon, CpuChipIcon } from '@heroicons/react/24/outline';
import { 
  CodeBracketIcon, 
  DocumentTextIcon, 
  ChartBarIcon, 
  BugAntIcon, 
  PaintBrushIcon,
  ServerIcon 
} from '@heroicons/react/24/outline';
import ChatInput from './ChatInput';
import IntentCard from '../landing/IntentCard';
import type { AvailableAgent, PlanExecutionState, IntentDetectionResult } from '../../types/api';

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
  eventType?: 'available_agents' | 'intent_detection_started' | 'intent_detected' |
             'planning_started' | 'plan_ready' | 'conversation_started' | 
             'conversation_content' | 'conversation_response' | 'plan_failed' | 'conversation_failed';
  data?: {
    // For available_agents
    agents?: AvailableAgent[];
    
    // For intent_detected
    intent?: string;
    confidence?: number;
    reasoning?: string;
    requiresPlanning?: boolean;
    
    // For plan_ready
    planExecutionState?: PlanExecutionState;
    
    // For conversation_response
    response?: string;
    messageType?: string;
    
    // For errors
    error?: string;
  };
}

interface ChatInterfaceProps {
  blurred?: boolean;
  onSendMessage?: (message: string) => void;
  messages?: ChatMessage[];
  isLoading?: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  blurred = false,
  onSendMessage = () => {},
  messages = [],
  isLoading = false
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleIntentClick = (intent: string) => {
    // Send the intent as a message
    onSendMessage(`Help me with ${intent.toLowerCase()}`);
  };

  const renderEventMessage = (message: ChatMessage) => {
    if (!message.eventType || !message.data) {
      return <p className="whitespace-pre-wrap">{message.content}</p>;
    }

    switch (message.eventType) {
      case 'available_agents':
        return (
          <div className="space-y-3">
            <p className="font-medium text-[var(--text-primary)]">🤖 Available Agents</p>
            <div className="grid gap-2">
              {message.data.agents?.map(agent => (
                <div key={agent.id} className="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border)]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full ${agent.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                    <span className="font-medium">{agent.name}</span>
                    <span className="text-xs bg-[var(--bg-secondary)] px-2 py-1 rounded">{agent.type}</span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-2">{agent.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {agent.capabilities.map(cap => (
                      <span key={cap} className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-1 rounded">
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'intent_detection_started':
        return (
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <div className="w-4 h-4 border-2 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
            <p>🎯 Analyzing your request...</p>
          </div>
        );

      case 'intent_detected':
        return (
          <div className="space-y-2">
            <p className="font-medium text-[var(--text-primary)]">🎯 Intent Detected</p>
            <div className="p-3 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border)]">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-medium">{message.data.intent}</span>
                <span className="text-sm bg-brand-accent/10 text-brand-accent px-2 py-1 rounded">
                  {Math.round((message.data.confidence || 0) * 100)}% confidence
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{message.data.reasoning}</p>
              {message.data.requiresPlanning && (
                <p className="text-xs text-brand-accent mt-2">🔧 This request will require planning and execution</p>
              )}
            </div>
          </div>
        );

      case 'planning_started':
        return (
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <div className="w-4 h-4 border-2 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
            <p>📋 Creating execution plan...</p>
          </div>
        );

      case 'plan_ready':
        const planData = message.data.planExecutionState;
        if (!planData) return <p>{message.content}</p>;
        
        return (
          <div className="space-y-4">
            <p className="font-medium text-[var(--text-primary)]">📋 Execution Plan Ready</p>
            
            {/* Plan Summary */}
            <div className="p-4 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border)]">
              <h4 className="font-medium mb-2">Plan Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-[var(--text-secondary)]">Steps:</span>
                  <span className="ml-2 font-medium">{planData.summary?.totalSteps}</span>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)]">Duration:</span>
                  <span className="ml-2 font-medium">{planData.summary?.estimatedDuration}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[var(--text-secondary)]">Agents:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {planData.summary?.agentsRequired.map(agent => (
                      <span key={agent} className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-1 rounded">
                        {agent}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Plan Steps */}
            <div className="space-y-2">
              <h4 className="font-medium">Execution Steps</h4>
              {planData.steps?.map((step, index) => (
                <div key={step.id} className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]">
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-brand-accent text-white text-xs rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{step.description}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[var(--text-secondary)]">
                        <span>Action: {step.action}</span>
                        <span>•</span>
                        <span>Agent: {step.targetAgent}</span>
                        <span>•</span>
                        <span>{step.estimatedDuration}</span>
                      </div>
                      <div className={`inline-block px-2 py-1 rounded text-xs mt-2 ${
                        step.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        step.status === 'failed' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        step.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      }`}>
                        {step.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <button className="px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent/90 transition-colors">
                Start Execution
              </button>
              <button className="px-4 py-2 border border-[var(--border)] text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)] transition-colors">
                Modify Plan
              </button>
            </div>
          </div>
        );

      case 'conversation_started':
        return (
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <div className="w-4 h-4 border-2 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
            <p>💬 Preparing response...</p>
          </div>
        );

      case 'conversation_content':
        return (
          <div className="space-y-2">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        );

      case 'plan_failed':
      case 'conversation_failed':
        return (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-red-800 dark:text-red-200">
              ❌ {message.eventType === 'plan_failed' ? 'Plan creation failed' : 'Conversation failed'}
            </p>
            {message.data.error && (
              <p className="text-sm text-red-600 dark:text-red-300 mt-1">{message.data.error}</p>
            )}
          </div>
        );

      default:
        return <p className="whitespace-pre-wrap">{message.content}</p>;
    }
  };

  const intents = [
    {
      title: "Code Development",
      description: "Generate, review, and optimize code across multiple programming languages with intelligent suggestions.",
      icon: <CodeBracketIcon className="w-6 h-6" />,
      examples: ["Write a React component", "Optimize this function", "Debug my code"]
    },
    {
      title: "Documentation",
      description: "Create comprehensive documentation, API references, and technical guides automatically.",
      icon: <DocumentTextIcon className="w-6 h-6" />,
      examples: ["Generate API docs", "Write README", "Create user guide"]
    },
    {
      title: "Data Analysis",
      description: "Analyze data patterns, generate insights, and create visualizations from your datasets.",
      icon: <ChartBarIcon className="w-6 h-6" />,
      examples: ["Analyze CSV data", "Create charts", "Find trends"]
    },
    {
      title: "Testing & QA",
      description: "Generate comprehensive test suites, perform code reviews, and identify potential issues.",
      icon: <BugAntIcon className="w-6 h-6" />,
      examples: ["Write unit tests", "Test edge cases", "Security audit"]
    },
    {
      title: "UI/UX Design",
      description: "Design user interfaces, create wireframes, and optimize user experience flows.",
      icon: <PaintBrushIcon className="w-6 h-6" />,
      examples: ["Design landing page", "Create wireframe", "UX feedback"]
    },
    {
      title: "DevOps & Infrastructure",
      description: "Configure deployments, optimize infrastructure, and automate development workflows.",
      icon: <ServerIcon className="w-6 h-6" />,
      examples: ["Setup CI/CD", "Docker configuration", "AWS deployment"]
    }
  ];

  // Welcome interface when no messages
  const WelcomeInterface = () => (
    <div className="flex flex-col items-center justify-center min-h-full px-4 py-8">
      <div className="max-w-6xl mx-auto w-full">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] mb-4">
            🚀 Let's Build Something
            <span className="text-brand-accent"> Amazing</span>
          </h1>
          <p className="text-xl text-[var(--text-secondary)] max-w-3xl mx-auto mb-8">
            Your AI development session is ready! Choose from specialized tasks below or describe what you'd like to build.
          </p>
        </div>

        {/* Intent Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {intents.map((intent, index) => (
            <IntentCard
              key={index}
              title={intent.title}
              description={intent.description}
              icon={intent.icon}
              examples={intent.examples}
              onClick={() => handleIntentClick(intent.title)}
            />
          ))}
        </div>

        {/* Quick Start Tips */}
        <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl p-6 text-center">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
            💡 Quick Start Tips
          </h3>
          <p className="text-[var(--text-secondary)]">
            Be specific about what you want to build, include relevant technologies, and don't hesitate to ask for explanations or modifications along the way.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col h-full ${blurred ? 'blur-sm' : ''}`}>
      {/* Chat Messages Area or Welcome Interface */}
      <div className="flex-1 overflow-y-auto pb-24">
        {messages.length === 0 ? (
          <WelcomeInterface />
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-4 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {(message.type === 'assistant' || message.type === 'system') && (
                  <div className="flex-shrink-0">
                    <div className={`w-8 h-8 rounded-full ${message.type === 'system' ? 'bg-blue-500' : 'bg-brand-accent'} flex items-center justify-center`}>
                      <CpuChipIcon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                )}
                
                <div className={`max-w-2xl ${message.type === 'user' ? 'order-1' : ''}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      message.type === 'user'
                        ? 'bg-brand-accent text-white ml-auto'
                        : message.type === 'system'
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100 border border-blue-200 dark:border-blue-800'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border)]'
                    }`}
                  >
                    {renderEventMessage(message)}
                    {message.isStreaming && (
                      <span className="inline-block w-2 h-4 bg-current opacity-75 animate-pulse ml-1"></span>
                    )}
                  </div>
                  <div className={`text-xs text-[var(--text-disabled)] mt-1 ${
                    message.type === 'user' ? 'text-right' : 'text-left'
                  }`}>
                    {message.timestamp}
                  </div>
                </div>

                {message.type === 'user' && (
                  <div className="flex-shrink-0 order-2">
                    <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border)] flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-[var(--text-secondary)]" />
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex gap-4 justify-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-brand-accent flex items-center justify-center">
                    <CpuChipIcon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="max-w-2xl">
                  <div className="rounded-2xl px-4 py-3 bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput 
        onSend={onSendMessage}
        placeholder="Describe what you'd like to build or ask any development question..."
        blurred={blurred}
        disabled={isLoading}
      />
    </div>
  );
};

export default ChatInterface; 