import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Send, 
  Mic,
  Plus,
  Sparkles,
  Check,
  FileCode,
  ChevronRight,
  Eye
} from 'lucide-react';
import { Message } from '../types';
import { agents, getAgentForMessage } from '../config/agents';

interface ChatSidebarProps {
  messages: Message[];
  selectedMessageId: string | null;
  onSelectMessage: (messageId: string | null) => void;
  onSendMessage: (content: string) => void;
}

export function ChatSidebar({ 
  messages, 
  selectedMessageId, 
  onSelectMessage, 
  onSendMessage 
}: ChatSidebarProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="w-80 border-r border-gray-200 bg-white flex flex-col shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className={`w-8 h-8 rounded-full bg-gradient-to-br ${agent.color} p-0.5 ring-2 ring-white`}
                title={`${agent.name} - ${agent.role}`}
              >
                <img 
                  src={agent.image} 
                  alt={agent.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            ))}
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 text-sm">AI Team</h2>
            <p className="text-xs text-gray-500">Tom, Daniel & Yiftach</p>
          </div>
        </div>
      </div>

      {/* Requirements summary */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Project Brief</h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Build a TodoList app with add, complete, delete, and filter functionality. Include priority levels and due dates.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isSelected={selectedMessageId === message.id}
            onSelect={() => onSelectMessage(
              selectedMessageId === message.id ? null : message.id
            )}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-gray-100">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What's next?"
            className="w-full h-12 pl-4 pr-24 rounded-xl bg-gray-100 border-none
              text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200/50 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-200/50 transition-colors"
            >
              <Mic className="w-5 h-5" />
            </button>
            <button
              type="submit"
              disabled={!input.trim()}
              className={`
                p-2 rounded-lg transition-colors
                ${input.trim() 
                  ? 'text-purple-600 hover:bg-purple-100' 
                  : 'text-gray-300'}
              `}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
        <p className="mt-2 text-xs text-gray-400 text-center">
          AI can make mistakes. Always double-check the results.
        </p>
      </div>
    </div>
  );
}

function MessageBubble({ 
  message, 
  isSelected,
  onSelect 
}: { 
  message: Message;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const isUser = message.role === 'user';
  const hasChanges = message.changes && message.changes.length > 0;
  const hasUIChanges = message.changes?.some(c => c.uiChanges);

  // Get agent for this message
  const agent = !isUser ? getAgentForMessage(message.content) : null;

  // Thinking indicator
  if (message.isThinking) {
    const thinkingAgent = agents[Math.floor(Math.random() * agents.length)];
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-2"
      >
        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${thinkingAgent.color} p-0.5 shrink-0`}>
          <img 
            src={thinkingAgent.image} 
            alt={thinkingAgent.name}
            className="w-full h-full rounded-full object-cover"
          />
        </div>
        <div className="bg-gray-100 rounded-2xl rounded-tl-md px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <motion.div
                className="w-2 h-2 bg-purple-400 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
              />
              <motion.div
                className="w-2 h-2 bg-purple-400 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
              />
              <motion.div
                className="w-2 h-2 bg-purple-400 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
              />
            </div>
            <span className="text-sm text-gray-500">{thinkingAgent.name} is thinking...</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group ${hasChanges ? 'cursor-pointer' : ''}`}
      onClick={hasChanges ? onSelect : undefined}
    >
      {/* User message */}
      {isUser ? (
        <div className="flex justify-end">
          <div className="max-w-[85%] bg-purple-600 text-white rounded-2xl rounded-br-md px-4 py-2.5">
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          </div>
        </div>
      ) : (
        /* Assistant message with agent avatar */
        <div className="flex gap-2">
          {agent && (
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${agent.color} p-0.5 shrink-0`}>
              <img 
                src={agent.image} 
                alt={agent.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          )}
          <div className="flex-1 space-y-1">
            {/* Agent name */}
            {agent && (
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold ${agent.textColor}`}>{agent.name}</span>
                <span className="text-xs text-gray-400">{agent.role}</span>
              </div>
            )}
            <div 
              className={`
                relative bg-gray-100 rounded-2xl rounded-tl-md px-4 py-3 transition-all
                ${hasChanges ? 'hover:bg-gray-150 hover:ring-2 hover:ring-purple-200' : ''}
                ${isSelected ? 'ring-2 ring-purple-500 bg-purple-50' : ''}
              `}
            >
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{message.content}</p>
              
              {/* Changes indicator */}
              {hasChanges && (
                <div className={`
                  mt-3 pt-3 border-t flex items-center justify-between
                  ${isSelected ? 'border-purple-200' : 'border-gray-200'}
                `}>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <FileCode className={`w-4 h-4 ${isSelected ? 'text-purple-600' : 'text-gray-400'}`} />
                      <span className={`text-xs font-medium ${isSelected ? 'text-purple-600' : 'text-gray-500'}`}>
                        {message.changes!.length} change{message.changes!.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    {hasUIChanges && (
                      <div className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-xs text-purple-500">UI</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {isSelected ? (
                      <span className="text-xs text-purple-600 font-medium flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Viewing
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400 group-hover:text-purple-500 flex items-center gap-1">
                        View changes
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Timestamp */}
            <p className="text-xs text-gray-400">
              {formatTime(message.timestamp)}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });
}
