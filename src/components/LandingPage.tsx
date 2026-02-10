import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  Plus, 
  Palette, 
  Globe, 
  Figma,
  Send,
  Check,
  Sparkles,
  ArrowRight,
  ChevronDown,
  MessageSquare,
  Loader2
} from 'lucide-react';

import { agents, getAgentById } from '../config/agents';

interface BrainstormMessage {
  id: string;
  agentId: string;
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

interface LandingPageProps {
  onStartProject: () => void;
}

export function LandingPage({ onStartProject }: LandingPageProps) {
  const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [phase, setPhase] = useState<'select' | 'brainstorm'>('select');
  const [messages, setMessages] = useState<BrainstormMessage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const toggleAgent = (agentId: string) => {
    setSelectedAgents(prev => 
      prev.includes(agentId) 
        ? prev.filter(id => id !== agentId)
        : [...prev, agentId]
    );
  };

  const generateAgentResponses = async (userPrompt: string) => {
    setIsGenerating(true);
    
    // Simulate agent discussions
    const responses: { agentId: string; content: string; delay: number }[] = [];
    
    if (selectedAgents.includes('yiftach')) {
      responses.push({
        agentId: 'yiftach',
        content: `Great idea! Let me break down the key features we need for "${userPrompt}". I'm thinking we should prioritize:\n\n1. **Core functionality** - The main user flow\n2. **User authentication** - If needed for personalization\n3. **Data persistence** - How we'll store user data\n\nWhat's the primary use case you're envisioning?`,
        delay: 1500,
      });
    }
    
    if (selectedAgents.includes('daniel')) {
      responses.push({
        agentId: 'daniel',
        content: `From a UX perspective, I'd suggest we focus on:\n\n• **Clean, minimal interface** - Users should immediately understand what to do\n• **Mobile-first design** - 60%+ of users will be on mobile\n• **Micro-interactions** - Subtle animations to delight users\n\nI'm already sketching out some wireframes in my head! 🎨`,
        delay: 3500,
      });
    }
    
    if (selectedAgents.includes('tom')) {
      responses.push({
        agentId: 'tom',
        content: `Looking at the technical architecture, I recommend:\n\n\`\`\`\n├── Frontend (React + TypeScript)\n├── State Management (Context/Zustand)\n├── API Layer (REST or GraphQL)\n└── Database (PostgreSQL/MongoDB)\n\`\`\`\n\nThis stack gives us flexibility and scalability. Should we discuss the component structure?`,
        delay: 5500,
      });
    }

    // Add a collaborative summary
    responses.push({
      agentId: selectedAgents[selectedAgents.length - 1],
      content: `I think we're aligned on the vision! 🎯\n\nReady to start building? Click **"Start Building"** above to move to the editor where we can implement these ideas together.`,
      delay: selectedAgents.length > 1 ? 7500 : 3500,
    });

    // Animate responses one by one
    for (const response of responses) {
      await new Promise(resolve => setTimeout(resolve, response.delay - (responses.indexOf(response) > 0 ? responses[responses.indexOf(response) - 1].delay : 0)));
      
      // Show typing indicator
      setMessages(prev => [...prev, {
        id: `typing-${response.agentId}`,
        agentId: response.agentId,
        content: '',
        timestamp: new Date(),
        isTyping: true,
      }]);

      await new Promise(resolve => setTimeout(resolve, 1000));

      // Replace typing with actual message
      setMessages(prev => [
        ...prev.filter(m => m.id !== `typing-${response.agentId}`),
        {
          id: `msg-${Date.now()}`,
          agentId: response.agentId,
          content: response.content,
          timestamp: new Date(),
        }
      ]);
    }

    setIsGenerating(false);
    setShowConfirmation(true);
  };

  const handleSubmitPrompt = () => {
    if (!prompt.trim() || selectedAgents.length === 0) return;
    
    // Add user message
    setMessages([{
      id: 'user-prompt',
      agentId: 'user',
      content: prompt,
      timestamp: new Date(),
    }]);
    
    setPhase('brainstorm');
    generateAgentResponses(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitPrompt();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e8e4f0] via-[#d4e4f0] to-[#e0f0e8] flex flex-col">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-6 bg-white/50 backdrop-blur-sm border-b border-gray-200/50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1">
            <span className="text-xl font-bold text-gray-900">WIX</span>
            <span className="text-xl font-bold text-purple-600">Vibe</span>
            <span className="text-[10px] text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded ml-1">BETA</span>
          </div>
          <nav className="flex items-center gap-4">
            <button className="text-gray-600 hover:text-gray-900 text-sm font-medium">All Sites</button>
            <button className="text-gray-600 hover:text-gray-900 text-sm font-medium flex items-center gap-1">
              Help <ChevronDown className="w-4 h-4" />
            </button>
          </nav>
        </div>
        <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold">
          S
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <AnimatePresence mode="wait">
          {phase === 'select' ? (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-3xl"
            >
              {/* Hero text */}
              <div className="text-center mb-10">
                <h1 className="text-5xl font-light text-gray-900 mb-3">
                  Turn <span className="text-purple-600 italic font-normal">your ideas</span> into beautiful sites
                </h1>
                <p className="text-gray-600 text-lg">
                  Describe your vision and get a production-ready website in minutes
                </p>
              </div>

              {/* Agent selection */}
              <div className="mb-8">
                <p className="text-center text-gray-600 mb-4 text-sm font-medium">
                  Choose your AI team to brainstorm with:
                </p>
                <div className="flex justify-center gap-4">
                  {agents.map((agent) => {
                    const isSelected = selectedAgents.includes(agent.id);
                    return (
                      <motion.button
                        key={agent.id}
                        onClick={() => toggleAgent(agent.id)}
                        className={`
                          relative p-4 rounded-2xl border-2 transition-all w-40
                          ${isSelected 
                            ? `${agent.bgColor} ${agent.borderColor} ring-2 ring-offset-2 ring-offset-transparent` 
                            : 'bg-white/80 border-gray-200 hover:border-gray-300'}
                        `}
                        style={{ 
                          ringColor: isSelected ? agent.borderColor.replace('border-', '').replace('/30', '') : undefined 
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {/* Selection checkmark */}
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              className={`absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-r ${agent.color} flex items-center justify-center shadow-lg`}
                            >
                              <Check className="w-4 h-4 text-white" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                        
                        {/* Agent avatar */}
                        <div className={`w-16 h-16 rounded-full mx-auto mb-3 bg-gradient-to-br ${agent.color} p-0.5`}>
                          <div className="w-full h-full rounded-full overflow-hidden">
                            <img 
                              src={agent.image} 
                              alt={agent.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                        
                        <div className="text-center">
                          <p className={`font-semibold ${isSelected ? agent.textColor : 'text-gray-900'}`}>
                            {agent.name}
                          </p>
                          <p className={`text-xs ${isSelected ? agent.textColor : 'text-gray-500'}`}>
                            {agent.role}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Prompt input */}
              <div className="bg-white rounded-2xl shadow-lg shadow-gray-200/50 p-2">
                <div className="relative">
                  <textarea
                    ref={inputRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g., A site for my yoga studio with class schedules, online booking, membership plans and..."
                    className="w-full h-24 px-4 py-3 resize-none border-0 focus:outline-none focus:ring-0 text-gray-700 placeholder-gray-400"
                  />
                </div>
                
                <div className="flex items-center justify-between px-2 py-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-sm">
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                    <div className="w-px h-5 bg-gray-200" />
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors text-sm">
                      <Palette className="w-4 h-4" />
                      Choose Your Style
                    </button>
                  </div>
                  
                  <button
                    onClick={handleSubmitPrompt}
                    disabled={!prompt.trim() || selectedAgents.length === 0}
                    className={`
                      w-10 h-10 rounded-xl flex items-center justify-center transition-all
                      ${prompt.trim() && selectedAgents.length > 0
                        ? 'bg-purple-600 text-white hover:bg-purple-700 cursor-pointer'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'}
                    `}
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Alternative options */}
              <div className="flex items-center justify-center gap-4 mt-6">
                <span className="text-gray-500 text-sm">More ways to get started:</span>
                <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 hover:border-gray-300 transition-colors text-sm text-gray-700">
                  <Globe className="w-4 h-4" />
                  Create from URL
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 hover:border-gray-300 transition-colors text-sm text-gray-700">
                  <Figma className="w-4 h-4" />
                  Import from Figma
                </button>
              </div>

              <p className="text-center text-gray-400 text-xs mt-6">
                AI can make mistakes. Always double-check the results.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="brainstorm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full max-w-4xl h-[calc(100vh-120px)] flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden"
            >
              {/* Brainstorm header */}
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-blue-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {selectedAgents.map((agentId) => {
                        const agent = getAgentById(agentId);
                        if (!agent) return null;
                        return (
                          <div
                            key={agent.id}
                            className={`w-8 h-8 rounded-full bg-gradient-to-br ${agent.color} p-0.5 ring-2 ring-white`}
                          >
                            <img 
                              src={agent.image} 
                              alt={agent.name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          </div>
                        );
                      })}
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        Brainstorming Session
                      </h2>
                      <p className="text-xs text-gray-500">
                        {selectedAgents.map(id => getAgentById(id)?.name).join(', ')} are collaborating
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {isGenerating && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        onClick={() => {
                          console.log('[LandingPage] Skip clicked!');
                          onStartProject();
                        }}
                        className="px-4 py-2 text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors"
                      >
                        Skip to Editor →
                      </motion.button>
                    )}
                    {showConfirmation && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => {
                          console.log('[LandingPage] Start Building clicked!');
                          onStartProject();
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium shadow-lg shadow-purple-200 hover:shadow-xl transition-all cursor-pointer"
                      >
                        Start Building
                        <ArrowRight className="w-4 h-4" />
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => {
                  if (message.agentId === 'user') {
                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-end"
                      >
                        <div className="max-w-lg bg-purple-600 text-white rounded-2xl rounded-br-sm px-4 py-3">
                          <p className="text-sm">{message.content}</p>
                        </div>
                      </motion.div>
                    );
                  }

                  const agent = getAgentById(message.agentId);
                  if (!agent) return null;

                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3"
                    >
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${agent.color} p-0.5 shrink-0`}>
                        <img 
                          src={agent.image} 
                          alt={agent.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`font-semibold ${agent.textColor}`}>{agent.name}</span>
                          <span className="text-xs text-gray-400">{agent.role}</span>
                        </div>
                        {message.isTyping ? (
                          <div className={`inline-flex items-center gap-1 px-4 py-3 rounded-2xl rounded-tl-sm ${agent.bgColor}`}>
                            <motion.div
                              animate={{ opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                              className="flex gap-1"
                            >
                              <div className={`w-2 h-2 rounded-full ${agent.textColor} bg-current`} />
                              <div className={`w-2 h-2 rounded-full ${agent.textColor} bg-current`} style={{ animationDelay: '0.2s' }} />
                              <div className={`w-2 h-2 rounded-full ${agent.textColor} bg-current`} style={{ animationDelay: '0.4s' }} />
                            </motion.div>
                          </div>
                        ) : (
                          <div className={`inline-block max-w-lg px-4 py-3 rounded-2xl rounded-tl-sm ${agent.bgColor}`}>
                            <div className="text-sm text-gray-700 whitespace-pre-wrap prose prose-sm">
                              {message.content.split('\n').map((line, i) => {
                                // Handle code blocks
                                if (line.startsWith('```')) return null;
                                if (line.includes('├──') || line.includes('└──')) {
                                  return <code key={i} className="block text-xs font-mono text-gray-600">{line}</code>;
                                }
                                // Handle bold text
                                const boldRegex = /\*\*(.*?)\*\*/g;
                                const parts = line.split(boldRegex);
                                return (
                                  <p key={i} className={line.startsWith('•') || line.match(/^\d\./) ? 'ml-2' : ''}>
                                    {parts.map((part, j) => 
                                      j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                                    )}
                                  </p>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input area */}
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder={isGenerating ? "Agents are thinking..." : "Reply to the team..."}
                    disabled={isGenerating}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100 disabled:text-gray-400"
                  />
                  <button
                    disabled={isGenerating}
                    className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center disabled:bg-gray-300"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

