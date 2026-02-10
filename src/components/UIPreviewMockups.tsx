import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Circle, Trash2, Plus, Filter, Star, Calendar, Tag } from 'lucide-react';
import { UIPreview } from '../types';

interface UIPreviewRendererProps {
  preview: UIPreview;
  variant?: 'light' | 'dark';
  scale?: number;
}

export function UIPreviewRenderer({ preview, variant = 'light', scale = 1 }: UIPreviewRendererProps) {
  const bgClass = variant === 'light' ? 'bg-white' : 'bg-gray-900';
  
  return (
    <div 
      className={`${bgClass} rounded-lg overflow-hidden shadow-lg`}
      style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}
    >
      {preview.component === 'todo-app' && <TodoAppMockup {...(preview.props as TodoAppProps)} />}
      {preview.component === 'todo-list' && <TodoListMockup {...(preview.props as TodoListProps)} />}
      {preview.component === 'todo-item' && <TodoItemMockup {...(preview.props as TodoItemProps)} />}
      {preview.component === 'add-todo' && <AddTodoMockup {...(preview.props as AddTodoProps)} />}
      {preview.component === 'filter-bar' && <FilterBarMockup {...(preview.props as FilterBarProps)} />}
      {preview.component === 'empty-state' && <EmptyStateMockup />}
    </div>
  );
}

// Props types
interface TodoAppProps {
  todos?: TodoItemData[];
  filter?: 'all' | 'active' | 'completed';
  showPriority?: boolean;
  showDueDate?: boolean;
}

interface TodoListProps {
  todos?: TodoItemData[];
  showPriority?: boolean;
}

interface TodoItemProps {
  todo?: TodoItemData;
  showPriority?: boolean;
  showDueDate?: boolean;
}

interface AddTodoProps {
  expanded?: boolean;
  showPriority?: boolean;
  showDueDate?: boolean;
}

interface FilterBarProps {
  filter?: 'all' | 'active' | 'completed';
  count?: { all: number; active: number; completed: number };
}

interface TodoItemData {
  id: string;
  text: string;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
}

// Default mock data
const defaultTodos: TodoItemData[] = [
  { id: '1', text: 'Build the todo list UI', completed: true, priority: 'high' },
  { id: '2', text: 'Add filtering functionality', completed: false, priority: 'medium', dueDate: 'Today' },
  { id: '3', text: 'Implement local storage', completed: false, priority: 'low', tags: ['feature'] },
  { id: '4', text: 'Write unit tests', completed: false, priority: 'medium' },
];

// Full Todo App Mockup - Interactive version
function TodoAppMockup({ 
  todos: initialTodos = defaultTodos, 
  filter: initialFilter = 'all',
  showPriority = false,
  showDueDate = false 
}: TodoAppProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [filter, setFilter] = useState(initialFilter);
  const [newTodo, setNewTodo] = useState('');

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

  return (
    <div className="w-96 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">My Todos</h1>
            <p className="text-purple-200 text-sm mt-0.5">
              {todos.filter(t => !t.completed).length} tasks remaining
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
            <Check className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Add Todo - Interactive */}
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl bg-white shadow-sm border border-gray-100 focus-within:border-purple-300 focus-within:ring-2 focus-within:ring-purple-100 transition-all">
            <Plus className="w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Add a new task..." 
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
            />
          </div>
          <motion.button
            onClick={addTodo}
            className="px-4 py-3 rounded-xl bg-purple-600 text-white shadow-lg shadow-purple-200 hover:bg-purple-700 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Filter Bar - Interactive */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white shadow-sm">
          {(['all', 'active', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                filter === f 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                filter === f ? 'bg-white/20' : 'bg-gray-100'
              }`}>
                {f === 'all' ? todos.length : f === 'active' ? todos.filter(t => !t.completed).length : todos.filter(t => t.completed).length}
              </span>
            </button>
          ))}
        </div>

        {/* Todo List - Interactive */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-purple-100 flex items-center justify-center">
                <Check className="w-8 h-8 text-purple-500" />
              </div>
              <p className="text-sm font-medium text-gray-600">
                {filter === 'completed' ? 'No completed tasks yet' : 'All done!'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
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
                className={`group flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  todo.completed 
                    ? 'bg-gray-50 border-gray-100' 
                    : 'bg-white border-gray-100 hover:border-purple-200 hover:shadow-md'
                }`}
              >
                <button 
                  onClick={() => toggleTodo(todo.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    todo.completed 
                      ? 'bg-purple-500 border-purple-500' 
                      : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50'
                  }`}
                >
                  {todo.completed && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <span className={`text-sm ${
                    todo.completed ? 'text-gray-400 line-through' : 'text-gray-700'
                  }`}>
                    {todo.text}
                  </span>
                  {(showDueDate && todo.dueDate) && (
                    <div className="flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3 text-orange-400" />
                      <span className="text-xs text-orange-500 font-medium">{todo.dueDate}</span>
                    </div>
                  )}
                </div>

                {showPriority && todo.priority && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    todo.priority === 'high' ? 'bg-red-100 text-red-600' :
                    todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {todo.priority}
                  </span>
                )}

                <button 
                  onClick={() => deleteTodo(todo.id)}
                  className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))
          )}
        </div>

        {/* Footer stats */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-400">
          <span>{todos.filter(t => t.completed).length} completed</span>
          {todos.some(t => t.completed) && (
            <button 
              onClick={() => setTodos(todos.filter(t => !t.completed))}
              className="text-red-400 hover:text-red-500 transition-colors"
            >
              Clear completed
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Todo List Mockup
function TodoListMockup({ todos = defaultTodos, showPriority = false }: TodoListProps) {
  return (
    <div className="w-72 p-3 space-y-2">
      {todos.map(todo => (
        <TodoItemMockup key={todo.id} todo={todo} showPriority={showPriority} />
      ))}
    </div>
  );
}

// Single Todo Item Mockup
function TodoItemMockup({ 
  todo = defaultTodos[1], 
  showPriority = false,
  showDueDate = false 
}: TodoItemProps) {
  const priorityColors = {
    low: 'bg-blue-100 text-blue-600',
    medium: 'bg-yellow-100 text-yellow-600',
    high: 'bg-red-100 text-red-600',
  };

  return (
    <motion.div 
      className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
        todo.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-purple-300'
      }`}
      whileHover={{ x: 2 }}
    >
      <button className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
        todo.completed ? 'bg-purple-500 border-purple-500' : 'border-gray-300 hover:border-purple-400'
      }`}>
        {todo.completed && <Check className="w-3 h-3 text-white" />}
      </button>
      
      <div className="flex-1 min-w-0">
        <span className={`text-sm ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
          {todo.text}
        </span>
        {(showDueDate && todo.dueDate) && (
          <div className="flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-400">{todo.dueDate}</span>
          </div>
        )}
      </div>

      {showPriority && todo.priority && (
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${priorityColors[todo.priority]}`}>
          {todo.priority}
        </span>
      )}

      <button className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-colors">
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

// Add Todo Input Mockup
function AddTodoMockup({ expanded = false, showPriority = false, showDueDate = false }: AddTodoProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 p-3 rounded-lg border border-dashed border-gray-300 bg-gray-50">
        <Plus className="w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="Add a new task..." 
          className="flex-1 bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none"
          readOnly
        />
      </div>
      
      {(expanded || showPriority || showDueDate) && (
        <div className="flex items-center gap-2 px-3">
          {showPriority && (
            <button className="flex items-center gap-1 px-2 py-1 rounded text-xs text-gray-500 hover:bg-gray-100">
              <Star className="w-3 h-3" />
              Priority
            </button>
          )}
          {showDueDate && (
            <button className="flex items-center gap-1 px-2 py-1 rounded text-xs text-gray-500 hover:bg-gray-100">
              <Calendar className="w-3 h-3" />
              Due date
            </button>
          )}
          <button className="flex items-center gap-1 px-2 py-1 rounded text-xs text-gray-500 hover:bg-gray-100">
            <Tag className="w-3 h-3" />
            Tags
          </button>
        </div>
      )}
    </div>
  );
}

// Filter Bar Mockup
function FilterBarMockup({ 
  filter = 'all', 
  count = { all: 4, active: 3, completed: 1 } 
}: FilterBarProps) {
  const filters = [
    { id: 'all', label: 'All', count: count.all },
    { id: 'active', label: 'Active', count: count.active },
    { id: 'completed', label: 'Completed', count: count.completed },
  ];

  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100">
      {filters.map(f => (
        <button
          key={f.id}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            filter === f.id 
              ? 'bg-white text-purple-600 shadow-sm' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {f.label}
          <span className={`px-1.5 py-0.5 rounded-full text-xs ${
            filter === f.id ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-500'
          }`}>
            {f.count}
          </span>
        </button>
      ))}
    </div>
  );
}

// Empty State Mockup
function EmptyStateMockup() {
  return (
    <div className="w-72 p-8 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
        <Check className="w-8 h-8 text-purple-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-800 mb-1">All done!</h3>
      <p className="text-sm text-gray-500">You've completed all your tasks. Time to relax!</p>
    </div>
  );
}

// Comparison view for diffs
interface UIComparisonProps {
  before?: UIPreview;
  after?: UIPreview;
}

export function UIComparison({ before, after }: UIComparisonProps) {
  const [view, setView] = useState<'before' | 'after' | 'side-by-side' | 'slider'>('slider');
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value));
  };

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPosition(percentage);
  };

  return (
    <div className="space-y-4">
      {/* View toggle */}
      <div className="flex items-center justify-center gap-2 p-1 rounded-lg bg-[#1e2235]">
        <button
          onClick={() => setView('before')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
            view === 'before' ? 'bg-red-500/20 text-red-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          Before
        </button>
        <button
          onClick={() => setView('slider')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
            view === 'slider' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v18M3 12h18" />
            <rect x="8" y="8" width="8" height="8" rx="1" />
          </svg>
          Slider
        </button>
        <button
          onClick={() => setView('side-by-side')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
            view === 'side-by-side' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          Side by Side
        </button>
        <button
          onClick={() => setView('after')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
            view === 'after' ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          After
        </button>
      </div>

      {/* Slider view */}
      {view === 'slider' && (
        <div className="space-y-3">
          {/* Header */}
          <div className="flex justify-between items-center px-3 py-2 rounded-lg bg-[#1e2235]">
            <span className="text-red-400 text-xs font-medium">← Before</span>
            <span className="text-gray-500 text-xs">Drag slider to compare</span>
            <span className="text-emerald-400 text-xs font-medium">After →</span>
          </div>

          {/* Comparison container */}
          <div 
            ref={sliderRef}
            className="relative rounded-xl overflow-hidden bg-[#1e2235] cursor-col-resize select-none"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Both previews stacked - using grid to ensure same size */}
            <div className="grid grid-cols-1 grid-rows-1">
              {/* After layer (bottom) */}
              <div className="col-start-1 row-start-1 p-4 flex justify-center items-start min-h-[250px]">
                <div className="w-full max-w-sm">
                  {after ? (
                    <UIPreviewRenderer preview={after} />
                  ) : (
                    <div className="text-gray-500 text-sm py-8 text-center">Component removed</div>
                  )}
                </div>
              </div>

              {/* Before layer (top, clipped) */}
              <div 
                className="col-start-1 row-start-1 p-4 flex justify-center items-start min-h-[250px] bg-[#1e2235] overflow-hidden"
                style={{ 
                  clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`,
                }}
              >
                <div className="w-full max-w-sm">
                  {before ? (
                    <UIPreviewRenderer preview={before} />
                  ) : (
                    <div className="text-gray-500 text-sm py-8 text-center">No previous version</div>
                  )}
                </div>
              </div>
            </div>

            {/* Slider handle */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 cursor-col-resize z-10 pointer-events-auto"
              style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
              onMouseDown={handleMouseDown}
            >
              {/* Handle grip */}
              <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-cyan-500 border-2 border-cyan-300 shadow-lg flex items-center justify-center cursor-col-resize"
                onMouseDown={handleMouseDown}
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M8 6l-4 6 4 6M16 6l4 6-4 6" />
                </svg>
              </div>
            </div>

            {/* Labels on the comparison */}
            <div className="absolute top-2 left-2 px-2 py-1 rounded bg-red-500/80 text-white text-xs font-medium z-20">
              Before
            </div>
            <div className="absolute top-2 right-2 px-2 py-1 rounded bg-emerald-500/80 text-white text-xs font-medium z-20">
              After
            </div>
          </div>

          {/* Slider input for fine control */}
          <div className="flex items-center gap-3 px-2">
            <span className="text-red-400 text-xs font-medium w-12">Before</span>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={handleSliderChange}
              className="flex-1 h-2 bg-[#1e2235] rounded-lg appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 
                [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg
                [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full 
                [&::-moz-range-thumb]:bg-cyan-400 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-0"
            />
            <span className="text-emerald-400 text-xs font-medium w-12 text-right">After</span>
          </div>

          {/* Percentage indicator */}
          <div className="text-center text-gray-500 text-xs">
            {Math.round(sliderPosition)}% Before / {Math.round(100 - sliderPosition)}% After
          </div>
        </div>
      )}

      {/* Traditional preview views */}
      {view !== 'slider' && (
        <div className={`grid gap-4 ${view === 'side-by-side' ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {(view === 'before' || view === 'side-by-side') && (
            <div className={`rounded-xl overflow-hidden ${view === 'side-by-side' ? '' : 'max-w-md mx-auto'}`}>
              <div className="bg-red-500/10 px-3 py-1.5 border-b border-red-500/20">
                <span className="text-red-400 text-xs font-medium">Before</span>
              </div>
              <div className="p-4 bg-[#1e2235] flex justify-center">
                {before ? (
                  <UIPreviewRenderer preview={before} />
                ) : (
                  <div className="text-gray-500 text-sm py-8">No previous version</div>
                )}
              </div>
            </div>
          )}
          
          {(view === 'after' || view === 'side-by-side') && (
            <div className={`rounded-xl overflow-hidden ${view === 'side-by-side' ? '' : 'max-w-md mx-auto'}`}>
              <div className="bg-emerald-500/10 px-3 py-1.5 border-b border-emerald-500/20">
                <span className="text-emerald-400 text-xs font-medium">After</span>
              </div>
              <div className="p-4 bg-[#1e2235] flex justify-center">
                {after ? (
                  <UIPreviewRenderer preview={after} />
                ) : (
                  <div className="text-gray-500 text-sm py-8">Component removed</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

