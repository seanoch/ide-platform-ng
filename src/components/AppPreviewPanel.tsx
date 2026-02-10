import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Smartphone, 
  Tablet, 
  Monitor, 
  RotateCcw, 
  ExternalLink,
  Maximize2,
  Check,
  Plus,
  Trash2,
  Calendar
} from 'lucide-react';

interface AppPreviewPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

const defaultTodos: Todo[] = [
  { id: '1', text: 'Build the todo list UI', completed: true, priority: 'high' },
  { id: '2', text: 'Add filtering functionality', completed: false, priority: 'medium', dueDate: 'Today' },
  { id: '3', text: 'Implement local storage', completed: false, priority: 'low' },
  { id: '4', text: 'Write unit tests', completed: false, priority: 'medium' },
];

export function AppPreviewPanel({ isOpen, onClose }: AppPreviewPanelProps) {
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [todos, setTodos] = useState<Todo[]>(defaultTodos);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [newTodo, setNewTodo] = useState('');

  const deviceSizes = {
    mobile: { width: 375, height: 667, label: 'iPhone SE' },
    tablet: { width: 768, height: 1024, label: 'iPad' },
    desktop: { width: 1280, height: 800, label: 'Desktop' },
  };

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const addTodo = () => {
    if (newTodo.trim()) {
      setTodos([...todos, {
        id: `new-${Date.now()}`,
        text: newTodo.trim(),
        completed: false,
        priority: 'medium',
      }]);
      setNewTodo('');
    }
  };

  const resetTodos = () => {
    setTodos(defaultTodos);
    setFilter('all');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-4 bg-[#0a0b12] rounded-2xl border border-[#1e2235] shadow-2xl z-[101] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e2235] bg-[#12141f]">
              <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold text-gray-100">App Preview</h2>
                <span className="px-2 py-1 rounded-md bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                  Live Preview
                </span>
              </div>

              {/* Device selector */}
              <div className="flex items-center gap-1 bg-[#1e2235] rounded-lg p-1">
                <DeviceButton 
                  icon={Smartphone} 
                  isActive={device === 'mobile'} 
                  onClick={() => setDevice('mobile')}
                  label="Mobile"
                />
                <DeviceButton 
                  icon={Tablet} 
                  isActive={device === 'tablet'} 
                  onClick={() => setDevice('tablet')}
                  label="Tablet"
                />
                <DeviceButton 
                  icon={Monitor} 
                  isActive={device === 'desktop'} 
                  onClick={() => setDevice('desktop')}
                  label="Desktop"
                />
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={resetTodos}
                  className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-[#1e2235] transition-colors"
                  title="Reset preview"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
                <button className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-[#1e2235] transition-colors">
                  <ExternalLink className="w-5 h-5" />
                </button>
                <button className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-[#1e2235] transition-colors">
                  <Maximize2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-[#1e2235] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Preview area */}
            <div className="flex-1 flex items-center justify-center p-8 bg-[#0a0b12] overflow-auto">
              <motion.div
                layout
                className="bg-white rounded-xl shadow-2xl overflow-hidden"
                style={{
                  width: device === 'desktop' ? '100%' : deviceSizes[device].width,
                  maxWidth: deviceSizes[device].width,
                  height: device === 'desktop' ? '100%' : 'auto',
                  maxHeight: deviceSizes[device].height,
                }}
              >
                {/* Device frame chrome */}
                <div className="bg-gray-100 px-4 py-2 flex items-center gap-3 border-b">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 bg-white rounded-md px-3 py-1.5 text-sm text-gray-500 flex items-center gap-2">
                    <span className="text-green-500">🔒</span>
                    todolist-app.wixvibe.dev
                  </div>
                </div>

                {/* App content */}
                <div className={`bg-gradient-to-br from-purple-50 to-indigo-50 ${device === 'desktop' ? 'min-h-[500px]' : ''}`}>
                  {/* Header */}
                  <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-6">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                      <div>
                        <h1 className="text-2xl font-bold text-white">My Todos</h1>
                        <p className="text-purple-200 text-sm mt-1">
                          {todos.filter(t => !t.completed).length} tasks remaining
                        </p>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
                        <Check className="w-7 h-7 text-white" />
                      </div>
                    </div>
                  </div>

                  <div className="max-w-md mx-auto p-6 space-y-5">
                    {/* Add Todo */}
                    <div className="flex gap-3">
                      <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-white shadow-md border border-gray-100 focus-within:border-purple-300 focus-within:ring-2 focus-within:ring-purple-100 transition-all">
                        <Plus className="w-5 h-5 text-gray-400" />
                        <input 
                          type="text" 
                          placeholder="Add a new task..." 
                          value={newTodo}
                          onChange={(e) => setNewTodo(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                          className="flex-1 bg-transparent text-gray-700 placeholder-gray-400 outline-none"
                        />
                      </div>
                      <motion.button
                        onClick={addTodo}
                        className="px-5 py-3 rounded-xl bg-purple-600 text-white shadow-lg shadow-purple-200 hover:bg-purple-700 transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Plus className="w-5 h-5" />
                      </motion.button>
                    </div>

                    {/* Filter Bar */}
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-white shadow-sm">
                      {(['all', 'active', 'completed'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setFilter(f)}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                            filter === f 
                              ? 'bg-purple-600 text-white shadow-md' 
                              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {f.charAt(0).toUpperCase() + f.slice(1)}
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            filter === f ? 'bg-white/20' : 'bg-gray-100'
                          }`}>
                            {f === 'all' ? todos.length : f === 'active' ? todos.filter(t => !t.completed).length : todos.filter(t => t.completed).length}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Todo List */}
                    <div className="space-y-3">
                      {filteredTodos.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl">
                          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
                            <Check className="w-10 h-10 text-purple-500" />
                          </div>
                          <p className="text-lg font-medium text-gray-600">
                            {filter === 'completed' ? 'No completed tasks' : 'All done!'}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">
                            {filter === 'all' ? 'Add a task to get started' : 'Switch filters to see more'}
                          </p>
                        </div>
                      ) : (
                        filteredTodos.map((todo, i) => (
                          <motion.div 
                            key={todo.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`group flex items-center gap-4 p-4 rounded-xl border transition-all ${
                              todo.completed 
                                ? 'bg-gray-50 border-gray-100' 
                                : 'bg-white border-gray-100 hover:border-purple-200 hover:shadow-lg'
                            }`}
                          >
                            <button 
                              onClick={() => toggleTodo(todo.id)}
                              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                                todo.completed 
                                  ? 'bg-purple-500 border-purple-500' 
                                  : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50'
                              }`}
                            >
                              {todo.completed && <Check className="w-4 h-4 text-white" />}
                            </button>
                            
                            <div className="flex-1 min-w-0">
                              <span className={`block ${
                                todo.completed ? 'text-gray-400 line-through' : 'text-gray-700'
                              }`}>
                                {todo.text}
                              </span>
                              {todo.dueDate && (
                                <div className="flex items-center gap-1 mt-1">
                                  <Calendar className="w-3 h-3 text-orange-400" />
                                  <span className="text-xs text-orange-500 font-medium">{todo.dueDate}</span>
                                </div>
                              )}
                            </div>

                            {todo.priority && (
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                todo.priority === 'high' ? 'bg-red-100 text-red-600' :
                                todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                                'bg-blue-100 text-blue-600'
                              }`}>
                                {todo.priority}
                              </span>
                            )}

                            <button 
                              onClick={() => deleteTodo(todo.id)}
                              className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </motion.div>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 text-sm text-gray-400">
                      <span>{todos.filter(t => t.completed).length} of {todos.length} completed</span>
                      {todos.some(t => t.completed) && (
                        <button 
                          onClick={() => setTodos(todos.filter(t => !t.completed))}
                          className="text-red-400 hover:text-red-500 font-medium transition-colors"
                        >
                          Clear completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Footer with device info */}
            <div className="px-6 py-3 border-t border-[#1e2235] bg-[#12141f] flex items-center justify-between text-sm">
              <div className="flex items-center gap-4 text-gray-400">
                <span>Device: {deviceSizes[device].label}</span>
                <span>•</span>
                <span>{deviceSizes[device].width} × {deviceSizes[device].height}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400">Live</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function DeviceButton({ icon: Icon, isActive, onClick, label }: {
  icon: React.ElementType;
  isActive: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-md transition-colors ${
        isActive 
          ? 'bg-purple-500/20 text-purple-400' 
          : 'text-gray-500 hover:text-gray-300'
      }`}
      title={label}
    >
      <Icon className="w-5 h-5" />
    </button>
  );
}

