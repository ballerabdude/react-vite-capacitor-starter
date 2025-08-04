import React, { useState, useEffect, useRef } from 'react';
import {
  XMarkIcon,
  PaperAirplaneIcon,
  UserIcon,
  CpuChipIcon,
  TrashIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { chatService } from '../../services/ChatService';
import type { Agent } from '../../types/agent';
import type { ChatSession, ChatMessage, StreamingChatResponse } from '../../types/chat';

interface ChatSidebarProps {
  agent: Agent;
  isOpen: boolean;
  onClose: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ agent, isOpen, onClose }) => {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamingMessage, setStreamingMessage] = useState<{
    id: string;
    content: string;
  } | null>(null);
  const [toolExecutionMessage, setToolExecutionMessage] = useState<{
    id: string;
    content: string;
  } | null>(null);

  // Resize functionality
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    // Initialize width from localStorage if available
    const savedWidth = localStorage.getItem('chatSidebarWidth');
    if (savedWidth) {
      const width = parseInt(savedWidth, 10);
      const MIN_WIDTH = 320; // 20rem
      const currentMaxWidth = Math.floor(window.innerWidth * 0.75);
      if (width >= MIN_WIDTH && width <= currentMaxWidth) {
        return width;
      } else if (width > currentMaxWidth) {
        return currentMaxWidth;
      }
    }
    return 384; // Default 24rem (384px)
  });
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Resize constraints
  const MIN_WIDTH = 320; // 20rem

  // Save sidebar width to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('chatSidebarWidth', sidebarWidth.toString());
  }, [sidebarWidth]);

  // Handle window resize to adjust sidebar width if needed
  useEffect(() => {
    const handleWindowResize = () => {
      const currentMaxWidth = Math.floor(window.innerWidth * 0.75);
      if (sidebarWidth > currentMaxWidth) {
        setSidebarWidth(currentMaxWidth);
      }
    };

    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, [sidebarWidth]);

  // Handle mouse events for resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !sidebarRef.current) return;

      const newWidth = window.innerWidth - e.clientX;
      const currentMaxWidth = Math.floor(window.innerWidth * 0.75);
      const clampedWidth = Math.max(MIN_WIDTH, Math.min(currentMaxWidth, newWidth));
      setSidebarWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      if (isResizing) {
        setIsResizing(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    if (isResizing) {
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage, toolExecutionMessage]);

  // Load existing chat session when sidebar opens (if one exists)
  useEffect(() => {
    if (isOpen && agent) {
      loadExistingChatSession();
    }
  }, [isOpen, agent]);

  const loadExistingChatSession = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check for existing session in localStorage
      const storedSessionId = chatService.getStoredChatSessionId(agent.id);
      
      if (storedSessionId) {
        try {
          const existingSession = await chatService.getChatSession(storedSessionId);
          setSession(existingSession);
          setMessages(existingSession.messages);
        } catch (err) {
          // Session might not exist anymore, remove from storage
          chatService.removeStoredChatSessionId(agent.id);
          setSession(null);
          setMessages([]);
        }
      } else {
        // No existing session, start fresh
        setSession(null);
        setMessages([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load chat session');
      setSession(null);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isStreaming) return;

    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      content: inputMessage.trim(),
      role: 'user',
      timestamp: new Date()
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsStreaming(true);
    setError(null);

    // Resize textarea back to single line
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      let currentSession = session;

      // Create session if it doesn't exist (first message)
      if (!currentSession) {
        try {
          currentSession = await chatService.createChatSession(agent.id);
          setSession(currentSession);
          chatService.storeChatSessionId(agent.id, currentSession.id);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to create chat session');
          setIsStreaming(false);
          return;
        }
      }

      let accumulatedContent = '';
      let messageId = '';
      let toolExecutionId = '';
      let isToolPhase = false;
      let toolCalls: Array<{
        id: string;
        type: 'function';
        function: {
          name: string;
          arguments: string;
        };
      }> = [];
      let toolResults: Array<{
        toolCallId: string;
        result: any;
      }> = [];

      await chatService.sendMessageStream(
        {
          message: userMessage.content,
          sessionId: currentSession.id,
          agentId: agent.id
        },
        // onChunk
        (chunk: StreamingChatResponse) => {
          // Handle tool execution events
          if (chunk.metadata?.type === 'tool_execution_start') {
            isToolPhase = true;
            toolExecutionId = chunk.messageId;
            
            // Capture tool calls
            if (chunk.metadata.tool_calls) {
              toolCalls = chunk.metadata.tool_calls.map(tc => ({
                id: tc.id,
                type: 'function' as const,
                function: {
                  name: tc.name,
                  arguments: tc.arguments
                }
              }));
            }
            
            setToolExecutionMessage({
              id: toolExecutionId,
              content: '🔧 Executing tools...'
            });
          } else if (chunk.metadata?.type === 'tool_execution_complete') {
            // Capture tool results
            if (chunk.metadata.tool_results) {
              toolResults = chunk.metadata.tool_results.map(tr => ({
                toolCallId: tr.toolCallId,
                result: tr.result
              }));
            }
            
            setToolExecutionMessage({
              id: toolExecutionId,
              content: '✅ Tool execution complete. Generating response...'
            });
            // Keep tool execution message visible, prepare for response content
            isToolPhase = false;
          } else {
            // Regular content streaming
            if (!isToolPhase) {
              messageId = chunk.messageId;
              accumulatedContent += chunk.content;
              setStreamingMessage({
                id: messageId,
                content: accumulatedContent
              });
            }
          }
        },
        // onComplete
        () => {
          const newMessages: ChatMessage[] = [];
          
          // Add assistant message with tool calls if there were tools used
          if (toolExecutionId && toolCalls.length > 0) {
            const assistantMessageWithTools: ChatMessage = {
              id: toolExecutionId,
              content: '',
              role: 'assistant',
              timestamp: new Date(),
              tool_calls: toolCalls
            };
            newMessages.push(assistantMessageWithTools);
          }
          
          // Add tool result messages
          toolResults.forEach(toolResult => {
            const toolMessage: ChatMessage = {
              id: `tool-${toolResult.toolCallId}`,
              content: JSON.stringify(toolResult.result, null, 2),
              role: 'tool',
              timestamp: new Date(),
              tool_call_id: toolResult.toolCallId
            };
            newMessages.push(toolMessage);
          });
          
          // Add final assistant response message
          if (messageId && accumulatedContent) {
            const assistantMessage: ChatMessage = {
              id: messageId,
              content: accumulatedContent,
              role: 'assistant',
              timestamp: new Date()
            };
            newMessages.push(assistantMessage);
          }
          
          if (newMessages.length > 0) {
            setMessages(prev => [...prev, ...newMessages]);
          }
          
          setStreamingMessage(null);
          setToolExecutionMessage(null);
          setIsStreaming(false);
        },
        // onError
        (errorMessage: string) => {
          setError(errorMessage);
          setStreamingMessage(null);
          setToolExecutionMessage(null);
          setIsStreaming(false);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      setStreamingMessage(null);
      setToolExecutionMessage(null);
      setIsStreaming(false);
    }
  };



  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  const clearChat = async () => {
    if (!session || !confirm('Are you sure you want to clear this chat?')) return;

    try {
      await chatService.deleteChatSession(session.id);
      chatService.removeStoredChatSessionId(agent.id);
      setMessages([]);
      setSession(null);
      setStreamingMessage(null);
      setToolExecutionMessage(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear chat');
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatToolContent = (content: string): string => {
    try {
      const parsed = JSON.parse(content);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return content;
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={sidebarRef}
      className="fixed inset-y-0 right-0 bg-[var(--bg-secondary)] border-l border-[var(--border)] shadow-lg z-50 flex flex-col"
      style={{ width: `${sidebarWidth}px` }}
    >
      {/* Resize Handle */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize bg-transparent hover:bg-brand-accent/20 transition-colors group"
        onMouseDown={handleResizeStart}
      >
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-[var(--border)] group-hover:bg-brand-accent transition-colors rounded-r"></div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-accent rounded-full flex items-center justify-center">
            <CpuChipIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-[var(--text-primary)]">{agent.name}</h3>
            <p className="text-xs text-[var(--text-secondary)]">AI Assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearChat}
            className="p-2 text-[var(--text-secondary)] hover:text-red-500 hover:bg-[var(--bg-tertiary)] rounded-lg transition-colors"
            title="Clear chat"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-lg transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-8 mx-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-accent"></div>
          </div>
        ) : (
          <>
            {messages.length === 0 && !isLoading && (
              <div className="text-center py-8 mx-4">
                <CpuChipIcon className="w-12 h-12 text-[var(--text-disabled)] mx-auto mb-3" />
                <p className="text-[var(--text-secondary)] text-sm">
                  Start a conversation with {agent.name}
                </p>
                <p className="text-[var(--text-disabled)] text-xs mt-2">
                  Your first message will create a new chat session
                </p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`w-full py-3 px-4 border-l-4 ${
                  message.role === 'user'
                    ? 'border-brand-accent bg-brand-accent/5'
                    : message.role === 'tool'
                    ? 'border-orange-300 dark:border-orange-600 bg-orange-50 dark:bg-orange-900/10'
                    : 'border-gray-300 dark:border-gray-600 bg-[var(--bg-tertiary)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user'
                      ? 'bg-brand-accent'
                      : message.role === 'tool'
                      ? 'bg-orange-500'
                      : 'bg-gray-400 dark:bg-gray-500'
                  }`}>
                    {message.role === 'user' ? (
                      <UserIcon className="w-3 h-3 text-white" />
                    ) : message.role === 'tool' ? (
                      <WrenchScrewdriverIcon className="w-3 h-3 text-white" />
                    ) : (
                      <CpuChipIcon className="w-3 h-3 text-white" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium ${
                        message.role === 'user'
                          ? 'text-brand-accent'
                          : message.role === 'tool'
                          ? 'text-orange-600 dark:text-orange-400'
                          : 'text-[var(--text-secondary)]'
                      }`}>
                        {message.role === 'user' ? 'You' : message.role === 'tool' ? 'Tool Result' : agent.name}
                      </span>
                      <span className="text-xs text-[var(--text-disabled)]">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                    
                    {/* Show tool call ID for tool messages */}
                    {message.role === 'tool' && message.tool_call_id && (
                      <div className="text-xs text-orange-600 dark:text-orange-400 mb-2 font-mono">
                        Tool Call: {message.tool_call_id}
                      </div>
                    )}
                    
                    {/* Show tool calls for assistant messages */}
                    {message.role === 'assistant' && message.tool_calls && message.tool_calls.length > 0 && (
                      <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded">
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">
                          🔧 Used {message.tool_calls.length} tool{message.tool_calls.length > 1 ? 's' : ''}:
                        </div>
                        {message.tool_calls.map((toolCall, index) => (
                          <div key={toolCall.id} className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                            {index + 1}. {toolCall.function.name}({toolCall.function.arguments})
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="text-sm text-[var(--text-primary)] prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0 prose-headings:my-2">
                      {message.role === 'tool' ? (
                        <pre className="text-xs bg-[var(--bg-primary)] p-2 rounded border border-[var(--border)] overflow-x-auto">
                          <code>{formatToolContent(message.content)}</code>
                        </pre>
                      ) : (
                        <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        components={{
                          // Custom styling for different elements
                          p: ({ children }) => <p className="my-1">{children}</p>,
                          ul: ({ children }) => <ul className="my-1 ml-4">{children}</ul>,
                          ol: ({ children }) => <ol className="my-1 ml-4">{children}</ol>,
                          li: ({ children }) => <li className="my-0">{children}</li>,
                          code: ({ children, ...props }) => {
                            const isInline = !props.className || !props.className.includes('language-');
                            return isInline ? (
                              <code 
                                className="px-1 py-0.5 rounded text-xs bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border)]"
                                {...props}
                              >
                                {children}
                              </code>
                            ) : (
                              <code 
                                className="block p-2 rounded text-xs overflow-x-auto bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border)]"
                                {...props}
                              >
                                {children}
                              </code>
                            );
                          },
                          pre: ({ children }) => <pre className="my-2 overflow-x-auto">{children}</pre>,
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-[var(--border)] pl-3 my-2">
                              {children}
                            </blockquote>
                          ),
                          h1: ({ children }) => <h1 className="text-lg font-bold my-2">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-base font-bold my-2">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-sm font-bold my-2">{children}</h3>,
                          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                          a: ({ children, href }) => (
                            <a 
                              href={href} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="underline hover:no-underline text-brand-accent hover:text-brand-accent-light"
                            >
                              {children}
                            </a>
                          ),
                        }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Tool execution message */}
            {toolExecutionMessage && (
              <div className="w-full py-3 px-4 border-l-4 border-orange-300 dark:border-orange-600 bg-orange-50 dark:bg-orange-900/10">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <WrenchScrewdriverIcon className="w-3 h-3 text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-orange-600 dark:text-orange-400">
                        Tool Execution
                      </span>
                      <span className="text-xs text-[var(--text-disabled)]">
                        processing...
                      </span>
                    </div>
                    
                    <div className="text-sm text-[var(--text-primary)]">
                      {toolExecutionMessage.content}
                      <span className="inline-block w-2 h-4 bg-orange-500 ml-1 animate-pulse"></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Streaming message */}
            {streamingMessage && (
              <div className="w-full py-3 px-4 border-l-4 border-gray-300 dark:border-gray-600 bg-[var(--bg-tertiary)]">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-gray-400 dark:bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <CpuChipIcon className="w-3 h-3 text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        {agent.name}
                      </span>
                      <span className="text-xs text-[var(--text-disabled)]">
                        typing...
                      </span>
                    </div>
                    
                    <div className="text-sm text-[var(--text-primary)] prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0 prose-headings:my-2">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        components={{
                          // Custom styling for different elements
                          p: ({ children }) => <p className="my-1">{children}</p>,
                          ul: ({ children }) => <ul className="my-1 ml-4">{children}</ul>,
                          ol: ({ children }) => <ol className="my-1 ml-4">{children}</ol>,
                          li: ({ children }) => <li className="my-0">{children}</li>,
                          code: ({ children, ...props }) => {
                            const isInline = !props.className || !props.className.includes('language-');
                            return isInline ? (
                              <code 
                                className="px-1 py-0.5 rounded text-xs bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border)]"
                                {...props}
                              >
                                {children}
                              </code>
                            ) : (
                              <code 
                                className="block p-2 rounded text-xs overflow-x-auto bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border)]"
                                {...props}
                              >
                                {children}
                              </code>
                            );
                          },
                          pre: ({ children }) => <pre className="my-2 overflow-x-auto">{children}</pre>,
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-[var(--border)] pl-3 my-2">
                              {children}
                            </blockquote>
                          ),
                          h1: ({ children }) => <h1 className="text-lg font-bold my-2">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-base font-bold my-2">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-sm font-bold my-2">{children}</h3>,
                          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                          a: ({ children, href }) => (
                            <a 
                              href={href} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="underline hover:no-underline text-brand-accent hover:text-brand-accent-light"
                            >
                              {children}
                            </a>
                          ),
                        }}
                      >
                        {streamingMessage.content}
                      </ReactMarkdown>
                      <span className="inline-block w-2 h-4 bg-brand-accent ml-1 animate-pulse"></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} className="h-4" />
          </>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="p-4 bg-red-500/10 border-t border-red-500/20">
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-[var(--border)]">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={inputMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={`Message ${agent.name}...`}
              disabled={isStreaming}
              rows={1}
              className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-[var(--text-primary)] placeholder-[var(--text-disabled)] focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/20 disabled:opacity-50"
              style={{ minHeight: '38px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isStreaming}
            className="p-2 bg-brand-accent hover:bg-brand-accent-light disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex-shrink-0"
          >
            <PaperAirplaneIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar; 