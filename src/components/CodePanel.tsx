import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  FileCode, 
  Folder, 
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Search,
  Plus,
  Terminal,
  Play,
  X
} from 'lucide-react';
import { FileNavigation } from '../types';

interface CodePanelProps {
  selectedFile: FileNavigation | null;
}

interface FileNode {
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  path?: string;
}

const mockFileTree: FileNode[] = [
  {
    name: 'src',
    type: 'folder',
    children: [
      {
        name: 'components',
        type: 'folder',
        children: [
          { name: 'AddTodo.tsx', type: 'file', path: 'src/components/AddTodo.tsx' },
          { name: 'FilterBar.tsx', type: 'file', path: 'src/components/FilterBar.tsx' },
          { name: 'TodoItem.tsx', type: 'file', path: 'src/components/TodoItem.tsx' },
          { name: 'TodoList.tsx', type: 'file', path: 'src/components/TodoList.tsx' },
          { name: 'PriorityBadge.tsx', type: 'file', path: 'src/components/PriorityBadge.tsx' },
        ],
      },
      {
        name: 'hooks',
        type: 'folder',
        children: [
          { name: 'useTodos.ts', type: 'file', path: 'src/hooks/useTodos.ts' },
          { name: 'useFilter.ts', type: 'file', path: 'src/hooks/useFilter.ts' },
          { name: 'useLocalStorage.ts', type: 'file', path: 'src/hooks/useLocalStorage.ts' },
        ],
      },
      {
        name: 'types',
        type: 'folder',
        children: [
          { name: 'todo.ts', type: 'file', path: 'src/types/todo.ts' },
        ],
      },
      { name: 'App.tsx', type: 'file', path: 'src/App.tsx' },
      { name: 'main.tsx', type: 'file', path: 'src/main.tsx' },
    ],
  },
  { name: 'package.json', type: 'file', path: 'package.json' },
  { name: 'tsconfig.json', type: 'file', path: 'tsconfig.json' },
];

// Mock code files
const mockCodeFiles: Record<string, string> = {
  'src/components/TodoItem.tsx': `import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Trash2 } from 'lucide-react';
import { Todo } from '../types/todo';
import { PriorityBadge } from './PriorityBadge';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={\`
        flex items-center gap-3 p-3 rounded-lg border transition-all
        \${todo.completed 
          ? 'bg-gray-50 border-gray-200' 
          : 'bg-white border-gray-200 hover:border-purple-300'}
      \`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id)}
        className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
      >
        {todo.completed && <Check className="w-3 h-3 text-white" />}
      </button>

      {/* Text */}
      <span className="flex-1 text-sm">{todo.text}</span>

      {/* Priority Badge */}
      {todo.priority && <PriorityBadge priority={todo.priority} />}

      {/* Delete button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        onClick={() => onDelete(todo.id)}
        className="p-1 rounded hover:bg-red-50 text-gray-400"
      >
        <Trash2 className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}`,
  'src/components/TodoList.tsx': `import { AnimatePresence } from 'framer-motion';
import { TodoItem } from './TodoItem';
import { Todo } from '../types/todo';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoList({ todos, onToggle, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>No todos yet. Add one above!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}`,
  'src/hooks/useTodos.ts': `import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Todo } from '../types/todo';

export function useTodos() {
  const [todos, setTodos] = useLocalStorage<Todo[]>('todos', []);

  const addTodo = useCallback((text: string, priority?: 'low' | 'medium' | 'high') => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      priority,
      createdAt: new Date(),
    };
    setTodos(prev => [...prev, newTodo]);
  }, [setTodos]);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  }, [setTodos]);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, [setTodos]);

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
  };
}`,
  'src/components/FilterBar.tsx': `import { motion } from 'framer-motion';

type Filter = 'all' | 'active' | 'completed';

interface FilterBarProps {
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
  counts: { all: number; active: number; completed: number };
}

export function FilterBar({ filter, onFilterChange, counts }: FilterBarProps) {
  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
      {filters.map(f => (
        <button
          key={f.id}
          onClick={() => onFilterChange(f.id)}
          className={\`
            flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md
            text-sm font-medium transition-colors
            \${filter === f.id ? 'bg-white shadow-sm' : 'hover:bg-gray-50'}
          \`}
        >
          {f.label}
          <span className="text-xs text-gray-400">
            {counts[f.id]}
          </span>
        </button>
      ))}
    </div>
  );
}`,
  'src/hooks/useFilter.ts': `import { useState, useMemo } from 'react';
import { Todo } from '../types/todo';

type Filter = 'all' | 'active' | 'completed';

export function useFilter(todos: Todo[]) {
  const [filter, setFilter] = useState<Filter>('all');

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(t => !t.completed);
      case 'completed':
        return todos.filter(t => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const counts = useMemo(() => ({
    all: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  }), [todos]);

  return { filter, setFilter, filteredTodos, counts };
}`,
  'src/components/AddTodo.tsx': `import { useState } from 'react';
import { Plus } from 'lucide-react';

interface AddTodoProps {
  onAdd: (text: string) => void;
}

export function AddTodo({ onAdd }: AddTodoProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim());
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="flex-1 flex items-center gap-2 px-4 py-3 
        rounded-lg border border-dashed border-gray-300 bg-gray-50">
        <Plus className="w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 bg-transparent outline-none text-gray-700"
        />
      </div>
    </form>
  );
}`,
};

export function CodePanel({ selectedFile }: CodePanelProps) {
  const [currentFile, setCurrentFile] = useState('src/components/TodoItem.tsx');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(['src', 'src/components', 'src/hooks', 'src/types'])
  );
  const codeRef = useRef<HTMLDivElement>(null);

  // Update current file when selectedFile changes
  useEffect(() => {
    if (selectedFile) {
      setCurrentFile(selectedFile.path);
      
      // Scroll to line if specified
      if (selectedFile.lineStart && codeRef.current) {
        setTimeout(() => {
          const lineElement = codeRef.current?.querySelector(`[data-line="${selectedFile.lineStart}"]`);
          lineElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [selectedFile]);

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const currentCode = mockCodeFiles[currentFile] || '// File not found';
  const currentFileName = currentFile.split('/').pop() || currentFile;

  // Determine highlighted lines
  const highlightedLines = selectedFile?.path === currentFile && selectedFile.lineStart
    ? { start: selectedFile.lineStart, end: selectedFile.lineEnd || selectedFile.lineStart }
    : null;

  return (
    <div className="h-full flex">
      {/* File tree sidebar */}
      <div className="w-56 border-r border-[#1e2235] flex flex-col shrink-0 bg-[#0a0b12]">
        <div className="h-10 px-3 flex items-center justify-between border-b border-[#1e2235]">
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Explorer</span>
          <div className="flex gap-1">
            <button className="p-1 rounded hover:bg-[#1e2235] text-gray-500 hover:text-gray-300">
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 rounded hover:bg-[#1e2235] text-gray-500 hover:text-gray-300">
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {mockFileTree.map((node) => (
            <FileTreeNode
              key={node.name}
              node={node}
              path={node.name}
              depth={0}
              selectedFile={currentFile}
              expandedFolders={expandedFolders}
              onSelectFile={setCurrentFile}
              onToggleFolder={toggleFolder}
            />
          ))}
        </div>
      </div>

      {/* Code editor area */}
      <div className="flex-1 flex flex-col bg-[#0a0b12]">
        {/* Tabs */}
        <div className="h-10 flex items-center border-b border-[#1e2235] px-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1e2235] rounded-t border-b-2 border-cyan-500">
            <FileCode className="w-4 h-4 text-cyan-400" />
            <span className="text-gray-200 text-sm">{currentFileName}</span>
            <button className="ml-1 p-0.5 rounded hover:bg-[#2a2f45] text-gray-500 hover:text-gray-300">
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* File info banner when navigated from asset */}
        {selectedFile && selectedFile.path === currentFile && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="px-4 py-2 bg-cyan-500/10 border-b border-cyan-500/20 flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-cyan-400 text-sm">
              <FileCode className="w-4 h-4" />
              <span>
                Viewing <code className="font-mono">{currentFile}</code>
                {selectedFile.lineStart && (
                  <span className="text-cyan-600"> lines {selectedFile.lineStart}-{selectedFile.lineEnd || selectedFile.lineStart}</span>
                )}
                {selectedFile.functionName && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 text-xs font-mono">
                    {selectedFile.functionName}()
                  </span>
                )}
              </span>
            </div>
          </motion.div>
        )}

        {/* Code content */}
        <div ref={codeRef} className="flex-1 overflow-auto">
          <div className="flex min-h-full">
            {/* Line numbers */}
            <div className="py-4 pl-4 pr-3 text-right select-none shrink-0 bg-[#0a0b12] border-r border-[#1e2235]/50">
              {currentCode.split('\n').map((_, i) => {
                const lineNum = i + 1;
                const isHighlighted = highlightedLines && lineNum >= highlightedLines.start && lineNum <= highlightedLines.end;
                return (
                  <div 
                    key={i} 
                    data-line={lineNum}
                    className={`text-sm font-mono leading-6 h-6 ${
                      isHighlighted ? 'text-cyan-400 font-bold' : 'text-gray-600'
                    }`}
                  >
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Code */}
            <pre className="flex-1 py-4 px-4 overflow-x-auto">
              <code className="text-sm font-mono leading-6">
                {currentCode.split('\n').map((line, i) => {
                  const lineNum = i + 1;
                  const isHighlighted = highlightedLines && lineNum >= highlightedLines.start && lineNum <= highlightedLines.end;
                  return (
                    <div 
                      key={i} 
                      data-line={lineNum}
                      className={`h-6 ${
                        isHighlighted 
                          ? 'bg-cyan-500/20 border-l-2 border-cyan-500 -ml-1 pl-1' 
                          : 'hover:bg-[#1e2235]/30'
                      }`}
                    >
                      <CodeLine line={line} />
                    </div>
                  );
                })}
              </code>
            </pre>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="h-7 flex items-center justify-between px-4 border-t border-[#1e2235] text-xs bg-[#12141f]">
          <div className="flex items-center gap-4 text-gray-500">
            <span>TypeScript React</span>
            <span>UTF-8</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-[#1e2235] text-gray-500 hover:text-gray-300">
              <Terminal className="w-3 h-3" />
              <span>Terminal</span>
            </button>
            <button className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-[#1e2235] text-gray-500 hover:text-gray-300">
              <Play className="w-3 h-3" />
              <span>Run</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FileTreeNode({ 
  node, 
  path,
  depth, 
  selectedFile,
  expandedFolders,
  onSelectFile,
  onToggleFolder
}: { 
  node: FileNode; 
  path: string;
  depth: number;
  selectedFile: string;
  expandedFolders: Set<string>;
  onSelectFile: (path: string) => void;
  onToggleFolder: (path: string) => void;
}) {
  const isFolder = node.type === 'folder';
  const isExpanded = expandedFolders.has(path);
  const filePath = node.path || path;
  const isSelected = selectedFile === filePath;

  const handleClick = () => {
    if (isFolder) {
      onToggleFolder(path);
    } else {
      onSelectFile(filePath);
    }
  };

  const getFileColor = () => {
    const ext = node.name.split('.').pop();
    const colors: Record<string, string> = {
      tsx: 'text-cyan-400',
      ts: 'text-cyan-400',
      js: 'text-yellow-400',
      json: 'text-emerald-400',
    };
    return colors[ext || ''] || 'text-gray-400';
  };

  return (
    <div>
      <motion.button
        onClick={handleClick}
        className={`
          w-full flex items-center gap-1.5 px-2 py-1 text-sm transition-colors
          ${isSelected 
            ? 'bg-cyan-500/10 text-cyan-300' 
            : 'text-gray-400 hover:bg-[#1e2235]/50 hover:text-gray-200'}
        `}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        whileHover={{ x: 1 }}
      >
        {isFolder && (
          isExpanded ? <ChevronDown className="w-3 h-3 shrink-0" /> : <ChevronRight className="w-3 h-3 shrink-0" />
        )}
        {isFolder ? (
          isExpanded ? <FolderOpen className="w-4 h-4 text-orange-400 shrink-0" /> : <Folder className="w-4 h-4 text-orange-400 shrink-0" />
        ) : (
          <FileCode className={`w-4 h-4 shrink-0 ${getFileColor()}`} />
        )}
        <span className="truncate">{node.name}</span>
      </motion.button>

      {isFolder && isExpanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.name}
              node={child}
              path={`${path}/${child.name}`}
              depth={depth + 1}
              selectedFile={selectedFile}
              expandedFolders={expandedFolders}
              onSelectFile={onSelectFile}
              onToggleFolder={onToggleFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CodeLine({ line }: { line: string }) {
  const highlightLine = (text: string) => {
    const tokens: { text: string; className: string }[] = [];
    const keywords = ['import', 'from', 'export', 'function', 'const', 'let', 'return', 'if', 'else', 'interface', 'type', 'switch', 'case', 'default'];
    const types = ['useState', 'useEffect', 'useCallback', 'useMemo', 'motion', 'AnimatePresence'];
    
    let remaining = text;
    
    while (remaining.length > 0) {
      if (remaining.startsWith('//')) {
        tokens.push({ text: remaining, className: 'text-gray-500' });
        break;
      }
      
      const stringMatch = remaining.match(/^(['"`]).*?\1/);
      if (stringMatch) {
        tokens.push({ text: stringMatch[0], className: 'text-emerald-400' });
        remaining = remaining.slice(stringMatch[0].length);
        continue;
      }

      if (remaining.startsWith('`') || remaining.startsWith('${')) {
        tokens.push({ text: remaining[0], className: 'text-emerald-400' });
        remaining = remaining.slice(1);
        continue;
      }
      
      const keywordMatch = remaining.match(new RegExp(`^\\b(${keywords.join('|')})\\b`));
      if (keywordMatch) {
        tokens.push({ text: keywordMatch[0], className: 'text-purple-400' });
        remaining = remaining.slice(keywordMatch[0].length);
        continue;
      }
      
      const typeMatch = remaining.match(new RegExp(`^\\b(${types.join('|')})\\b`));
      if (typeMatch) {
        tokens.push({ text: typeMatch[0], className: 'text-cyan-400' });
        remaining = remaining.slice(typeMatch[0].length);
        continue;
      }
      
      const tagMatch = remaining.match(/^<\/?[A-Z][a-zA-Z]*/);
      if (tagMatch) {
        tokens.push({ text: tagMatch[0], className: 'text-orange-400' });
        remaining = remaining.slice(tagMatch[0].length);
        continue;
      }

      if (remaining.startsWith('className')) {
        tokens.push({ text: 'className', className: 'text-yellow-400' });
        remaining = remaining.slice(9);
        continue;
      }
      
      tokens.push({ text: remaining[0], className: 'text-gray-200' });
      remaining = remaining.slice(1);
    }
    
    return tokens;
  };

  const tokens = highlightLine(line);
  
  return (
    <>
      {tokens.map((token, i) => (
        <span key={i} className={token.className}>{token.text}</span>
      ))}
    </>
  );
}
