import { useState, createContext, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, 
  LayoutDashboard, 
  Code2,
  ChevronDown,
  Github,
  Eye,
  RotateCcw,
  Clock
} from 'lucide-react';
import { Asset, Message, FileNavigation, Issue, FeatureChange } from './types';
import { ChatSidebar } from './components/ChatSidebar';
import { IDEPanel } from './components/IDEPanel';
import { ReportIssueDialog } from './components/ReportIssueDialog';
import { AppPreviewPanel } from './components/AppPreviewPanel';
import { LandingPage } from './components/LandingPage';

// Context for file navigation and issue management
interface AppContextType {
  navigateToFile: (file: FileNavigation) => void;
  openReportDialog: (featureId?: string, featureName?: string, mode?: 'issue' | 'question') => void;
  assets: Asset[];
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
  requestAutoFix: (issue: Issue, assetName: string) => void;
  markIssueSolved: (issueId: string, assetId: string) => void;
  applyFeatureChange: (change: FeatureChange) => void;
}

export const AppContext = createContext<AppContextType | null>(null);

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}

// Mock data for TodoList app
const initialAssets: Asset[] = [
  {
    id: '1',
    name: 'Todo List Display',
    description: 'Display list of todos with completion status',
    status: 'complete',
    type: 'feature',
    tests: [
      { id: 't1', name: 'Renders todo items correctly', type: 'functional', status: 'passed', duration: 45, hasVideo: true },
      { id: 't2', name: 'Handles empty list state', type: 'functional', status: 'passed', duration: 32, hasVideo: true },
      { id: 't3', name: 'List renders under 16ms', type: 'performance', status: 'passed', duration: 89 },
    ],
    issues: [],
    linkedFiles: [
      { path: 'src/components/TodoList.tsx', name: 'TodoList.tsx', type: 'component', lineStart: 1, lineEnd: 45 },
      { path: 'src/components/TodoItem.tsx', name: 'TodoItem.tsx', type: 'component', lineStart: 1, lineEnd: 38 },
      { path: 'src/hooks/useTodos.ts', name: 'useTodos.ts', type: 'hook', lineStart: 1, lineEnd: 52, functionName: 'useTodos' },
    ],
    lastUpdated: new Date(),
    progress: 100,
    uiPreview: {
      component: 'todo-app',
      props: { showPriority: false, showDueDate: false },
      description: 'Interactive todo list with add, complete, and delete functionality',
    },
    sequence: [
      { id: 's1', from: 'App', to: 'useTodos', action: 'Call hook', file: { path: 'src/hooks/useTodos.ts', name: 'useTodos.ts', type: 'hook', lineStart: 5, lineEnd: 15, functionName: 'useTodos' } },
      { id: 's2', from: 'useTodos', to: 'localStorage', action: 'Load saved todos', isAsync: true },
      { id: 's3', from: 'useTodos', to: 'TodoList', action: 'Return todos[]', file: { path: 'src/components/TodoList.tsx', name: 'TodoList.tsx', type: 'component', lineStart: 8, lineEnd: 12 } },
      { id: 's4', from: 'TodoList', to: 'TodoItem', action: 'Map each todo', file: { path: 'src/components/TodoItem.tsx', name: 'TodoItem.tsx', type: 'component', lineStart: 1, lineEnd: 38 } },
    ],
    monitoring: {
      status: 'warning',
      lastUpdated: new Date(),
      logs: [
        { id: 'l1', timestamp: new Date(Date.now() - 5000), level: 'info', message: 'TodoList component mounted', source: 'TodoList.tsx' },
        { id: 'l2', timestamp: new Date(Date.now() - 4500), level: 'debug', message: 'Fetching todos from localStorage', source: 'useTodos.ts' },
        { id: 'l3', timestamp: new Date(Date.now() - 4000), level: 'info', message: 'Loaded 4 todos from storage', source: 'useTodos.ts' },
        { id: 'l4', timestamp: new Date(Date.now() - 3000), level: 'info', message: 'Rendering 4 TodoItem components', source: 'TodoList.tsx' },
        { id: 'l5', timestamp: new Date(Date.now() - 1000), level: 'debug', message: 'All items rendered successfully', source: 'TodoList.tsx' },
        { id: 'l6', timestamp: new Date(Date.now() - 500), level: 'warn', message: 'Large list detected: 150+ items causing slow render', source: 'TodoList.tsx' },
      ],
      alerts: [
        {
          id: 'a-perf-1',
          type: 'performance',
          severity: 'warning',
          title: 'Slow render detected with large lists',
          message: 'TodoList component takes 340ms to render when list contains 150+ items. This exceeds the 100ms threshold and causes visible UI lag.',
          timestamp: new Date(Date.now() - 3600000),
          occurrences: 23,
          status: 'active',
          stackTrace: `Performance Warning: Slow component render
    at TodoList.tsx:24:5
    at renderWithHooks (react-dom.js:14985:18)
    at mountIndeterminateComponent (react-dom.js:17811:13)
    
Render time: 340ms (threshold: 100ms)
Items rendered: 156`,
          relatedLogs: [
            { id: 'l6', timestamp: new Date(Date.now() - 500), level: 'warn', message: 'Large list detected: 150+ items causing slow render', source: 'TodoList.tsx' },
          ],
          aiSummary: 'The TodoList component is re-rendering all items when the list grows large. This is a common React performance issue caused by lack of virtualization and missing memoization.',
          aiSuggestedFix: 'Implement react-window or react-virtualized for list virtualization. Wrap TodoItem in React.memo() to prevent unnecessary re-renders. Consider using useMemo for the filtered todos array.',
        },
      ],
    },
  },
  {
    id: '2',
    name: 'Add New Todo',
    description: 'Input field to create new todo items',
    status: 'complete',
    type: 'feature',
    tests: [
      { id: 't4', name: 'Creates todo on enter', type: 'functional', status: 'passed', duration: 28, hasVideo: true },
      { id: 't5', name: 'Clears input after submit', type: 'functional', status: 'passed', duration: 15, hasVideo: true },
      { id: 't6', name: 'Validates empty input', type: 'functional', status: 'passed', duration: 12 },
    ],
    issues: [],
    linkedFiles: [
      { path: 'src/components/AddTodo.tsx', name: 'AddTodo.tsx', type: 'component', lineStart: 1, lineEnd: 42 },
      { path: 'src/hooks/useTodos.ts', name: 'useTodos.ts', type: 'hook', lineStart: 18, lineEnd: 28, functionName: 'addTodo' },
    ],
    lastUpdated: new Date(),
    progress: 100,
    uiPreview: {
      component: 'add-todo',
      props: { expanded: false },
      description: 'Simple input with plus icon for adding todos',
    },
    sequence: [
      { id: 's1', from: 'User', to: 'AddTodo', action: 'Type text + Enter', file: { path: 'src/components/AddTodo.tsx', name: 'AddTodo.tsx', type: 'component', lineStart: 15, lineEnd: 25 } },
      { id: 's2', from: 'AddTodo', to: 'useTodos.addTodo', action: 'Call with text', file: { path: 'src/hooks/useTodos.ts', name: 'useTodos.ts', type: 'hook', lineStart: 18, lineEnd: 28, functionName: 'addTodo' } },
      { id: 's3', from: 'useTodos', to: 'localStorage', action: 'Persist', isAsync: true },
      { id: 's4', from: 'useTodos', to: 'TodoList', action: 'State update → re-render' },
    ],
    monitoring: {
      status: 'critical',
      lastUpdated: new Date(),
      logs: [
        { id: 'l1', timestamp: new Date(Date.now() - 120000), level: 'info', message: 'AddTodo component mounted', source: 'AddTodo.tsx' },
        { id: 'l2', timestamp: new Date(Date.now() - 60000), level: 'info', message: 'User typing: "Buy milk"', source: 'AddTodo.tsx' },
        { id: 'l3', timestamp: new Date(Date.now() - 55000), level: 'info', message: 'Form submitted', source: 'AddTodo.tsx' },
        { id: 'l4', timestamp: new Date(Date.now() - 54000), level: 'error', message: 'TypeError: Cannot read property "trim" of undefined', source: 'AddTodo.tsx' },
        { id: 'l5', timestamp: new Date(Date.now() - 54000), level: 'error', message: 'Uncaught error in AddTodo.handleSubmit', source: 'AddTodo.tsx' },
        { id: 'l6', timestamp: new Date(Date.now() - 30000), level: 'warn', message: 'Input validation bypassed - empty string submitted', source: 'useTodos.ts' },
      ],
      alerts: [
        {
          id: 'a-err-1',
          type: 'error',
          severity: 'critical',
          title: 'Unhandled TypeError in form submission',
          message: 'Users are encountering a crash when submitting todos under certain conditions. The error occurs when the input value is undefined instead of an empty string.',
          timestamp: new Date(Date.now() - 54000),
          occurrences: 89,
          status: 'active',
          stackTrace: `TypeError: Cannot read property 'trim' of undefined
    at handleSubmit (AddTodo.tsx:18:24)
    at HTMLFormElement.onSubmit (AddTodo.tsx:32:9)
    at Object.invokeGuardedCallback (react-dom.js:283:10)
    at invokeGuardedCallback (react-dom.js:3342:12)
    at safelyCallCommitHookLayoutEffects (react-dom.js:14578:7)`,
          relatedLogs: [
            { id: 'l4', timestamp: new Date(Date.now() - 54000), level: 'error', message: 'TypeError: Cannot read property "trim" of undefined', source: 'AddTodo.tsx' },
            { id: 'l5', timestamp: new Date(Date.now() - 54000), level: 'error', message: 'Uncaught error in AddTodo.handleSubmit', source: 'AddTodo.tsx' },
          ],
          aiSummary: 'The form submission handler assumes the input value is always a string, but in some cases (e.g., controlled input reset, race conditions) it can be undefined. This causes a crash when calling .trim() on undefined.',
          aiSuggestedFix: 'Add null/undefined check before calling trim(): `const text = (inputValue || "").trim()`. Also add optional chaining: `inputValue?.trim()`. Consider adding input validation with early return.',
        },
        {
          id: 'a-sec-1',
          type: 'security',
          severity: 'warning',
          title: 'XSS vulnerability in todo text display',
          message: 'User-provided todo text is rendered without sanitization, allowing potential XSS attacks through malicious todo content.',
          timestamp: new Date(Date.now() - 7200000),
          occurrences: 3,
          status: 'active',
          relatedLogs: [],
          aiSummary: 'The TodoItem component uses dangerouslySetInnerHTML or directly renders user input without escaping. This could allow attackers to inject malicious scripts through todo text.',
          aiSuggestedFix: 'Remove dangerouslySetInnerHTML and use React\'s default text rendering which auto-escapes. If HTML is needed, use a sanitization library like DOMPurify. Add Content Security Policy headers.',
        },
      ],
    },
  },
  {
    id: '3',
    name: 'Filter Todos',
    description: 'Filter by All, Active, or Completed status',
    status: 'in-progress',
    type: 'feature',
    tests: [
      { id: 't7', name: 'All filter shows everything', type: 'functional', status: 'passed', duration: 22 },
      { id: 't8', name: 'Active filter hides completed', type: 'functional', status: 'passed', duration: 18 },
      { id: 't9', name: 'Filter state persists on refresh', type: 'functional', status: 'failed', error: 'Filter resets to "all" on page reload' },
    ],
    issues: [
      { id: 'i1', title: 'Filter state not persisted', severity: 'warning', description: 'When page reloads, filter resets to "all" instead of last selected', autoFixAvailable: true, featureId: '3' },
    ],
    linkedFiles: [
      { path: 'src/components/FilterBar.tsx', name: 'FilterBar.tsx', type: 'component', lineStart: 1, lineEnd: 35 },
      { path: 'src/hooks/useFilter.ts', name: 'useFilter.ts', type: 'hook', lineStart: 1, lineEnd: 28 },
    ],
    lastUpdated: new Date(),
    progress: 75,
    uiPreview: {
      component: 'filter-bar',
      props: { filter: 'all', count: { all: 4, active: 3, completed: 1 } },
      description: 'Segmented control for filtering todos',
    },
    sequence: [
      { id: 's1', from: 'User', to: 'FilterBar', action: 'Click filter button', file: { path: 'src/components/FilterBar.tsx', name: 'FilterBar.tsx', type: 'component', lineStart: 12, lineEnd: 20 } },
      { id: 's2', from: 'FilterBar', to: 'useFilter', action: 'setFilter(value)', file: { path: 'src/hooks/useFilter.ts', name: 'useFilter.ts', type: 'hook', lineStart: 8, lineEnd: 15 } },
      { id: 's3', from: 'useFilter', to: 'TodoList', action: 'filteredTodos computed' },
      { id: 's4', from: 'TodoList', to: 'User', action: 'Shows filtered list' },
    ],
    monitoring: {
      status: 'warning',
      lastUpdated: new Date(),
      logs: [
        { id: 'l1', timestamp: new Date(Date.now() - 60000), level: 'info', message: 'FilterBar mounted with filter: all', source: 'FilterBar.tsx' },
        { id: 'l2', timestamp: new Date(Date.now() - 55000), level: 'info', message: 'User clicked "active" filter', source: 'FilterBar.tsx' },
        { id: 'l3', timestamp: new Date(Date.now() - 54000), level: 'debug', message: 'setFilter called with value: active', source: 'useFilter.ts' },
        { id: 'l4', timestamp: new Date(Date.now() - 30000), level: 'warn', message: 'localStorage.setItem failed: QuotaExceededError', source: 'useFilter.ts' },
        { id: 'l5', timestamp: new Date(Date.now() - 25000), level: 'error', message: 'Failed to persist filter state', source: 'useFilter.ts', metadata: { filter: 'active', error: 'QuotaExceededError' } },
        { id: 'l6', timestamp: new Date(Date.now() - 10000), level: 'info', message: 'Page reload detected', source: 'App.tsx' },
        { id: 'l7', timestamp: new Date(Date.now() - 9000), level: 'warn', message: 'Filter state not found in localStorage, defaulting to "all"', source: 'useFilter.ts' },
      ],
      alerts: [
        {
          id: 'a1',
          type: 'error',
          severity: 'warning',
          title: 'Filter state persistence failing',
          message: 'localStorage.setItem is throwing QuotaExceededError when saving filter state. Users are experiencing filter reset on page reload.',
          timestamp: new Date(Date.now() - 25000),
          occurrences: 47,
          status: 'active',
          stackTrace: `Error: QuotaExceededError
    at useFilter.ts:15:12
    at setFilter (useFilter.ts:12:5)
    at FilterBar.tsx:18:9
    at onClick (FilterBar.tsx:24:7)`,
          relatedLogs: [
            { id: 'l4', timestamp: new Date(Date.now() - 30000), level: 'warn', message: 'localStorage.setItem failed: QuotaExceededError', source: 'useFilter.ts' },
            { id: 'l5', timestamp: new Date(Date.now() - 25000), level: 'error', message: 'Failed to persist filter state', source: 'useFilter.ts' },
          ],
          aiSummary: 'The filter state is not being persisted because localStorage has exceeded its quota. This is likely due to accumulated data from other features. The filter defaults to "all" on page reload because the saved state cannot be retrieved.',
          aiSuggestedFix: 'Add error handling in useFilter.ts to catch QuotaExceededError. Consider clearing old localStorage data or using a fallback storage mechanism. Implement try-catch around localStorage.setItem and add a cleanup function for stale data.',
        },
        {
          id: 'a2',
          type: 'performance',
          severity: 'info',
          title: 'Unnecessary re-renders on filter change',
          message: 'Changing filter causes 3 additional re-renders due to cascading state updates. This is inefficient but not causing visible performance issues.',
          timestamp: new Date(Date.now() - 86400000),
          occurrences: 1250,
          status: 'active',
          relatedLogs: [],
          aiSummary: 'The filter state change triggers multiple cascading updates: 1) filter state update, 2) filtered todos recalculation, 3) URL sync. Each causes a separate render cycle.',
          aiSuggestedFix: 'Batch state updates using React 18\'s automatic batching or wrap in unstable_batchedUpdates. Consider using useReducer to combine related state. Move URL sync to useEffect with proper dependencies.',
        },
      ],
    },
  },
  {
    id: '4',
    name: 'Priority Levels',
    description: 'Add priority (low/medium/high) to todos',
    status: 'planning',
    type: 'feature',
    tests: [],
    issues: [],
    linkedFiles: [],
    lastUpdated: new Date(),
    progress: 10,
    uiPreview: {
      component: 'todo-item',
      props: { 
        showPriority: true,
        todo: { id: '1', text: 'High priority task', completed: false, priority: 'high' }
      },
      description: 'Todo item with priority badge',
    },
    sequence: [
      { id: 's1', from: 'User', to: 'AddTodo', action: 'Click priority button' },
      { id: 's2', from: 'AddTodo', to: 'PriorityPicker', action: 'Open picker modal' },
      { id: 's3', from: 'User', to: 'PriorityPicker', action: 'Select priority' },
      { id: 's4', from: 'AddTodo', to: 'useTodos.addTodo', action: 'Create with priority' },
    ],
  },
];

const initialMessages: Message[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'I want to add priority levels to my todos',
    timestamp: new Date(Date.now() - 120000),
  },
  {
    id: 'm2',
    role: 'assistant',
    content: "Great idea! I'll add priority levels (low, medium, high) with color-coded badges. Users will be able to set priority when creating a todo and filter by priority later.",
    timestamp: new Date(Date.now() - 110000),
    changes: [
      {
        id: 'c1',
        featureId: '4',
        featureName: 'Priority Levels',
        type: 'feature-add',
        description: 'Add priority support to todos with visual indicators',
        files: [
          { path: 'src/types/todo.ts', change: 'modified', lineStart: 1, lineEnd: 12 },
          { path: 'src/components/PriorityBadge.tsx', change: 'added' },
          { path: 'src/components/TodoItem.tsx', change: 'modified', lineStart: 15, lineEnd: 28 },
          { path: 'src/components/AddTodo.tsx', change: 'modified', lineStart: 8, lineEnd: 35 },
        ],
        sequenceChanges: {
          before: [
            { id: 's1', from: 'User', to: 'AddTodo', action: 'Type text + Enter' },
            { id: 's2', from: 'AddTodo', to: 'useTodos', action: 'addTodo(text)' },
          ],
          after: [
            { id: 's1', from: 'User', to: 'AddTodo', action: 'Type text + Enter' },
            { id: 's2', from: 'User', to: 'AddTodo', action: 'Select priority (optional)' },
            { id: 's3', from: 'AddTodo', to: 'useTodos', action: 'addTodo(text, priority)' },
            { id: 's4', from: 'TodoItem', to: 'PriorityBadge', action: 'Render badge' },
          ],
        },
        uiChanges: {
          before: { component: 'todo-app', props: { showPriority: false } },
          after: { component: 'todo-app', props: { showPriority: true } },
          description: 'Added priority badges to todo items and priority selector in add form',
        },
      },
    ],
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Can you also add due dates?',
    timestamp: new Date(Date.now() - 60000),
  },
  {
    id: 'm4',
    role: 'assistant',
    content: "Perfect! I'll add due dates with a date picker. Todos will show the due date below the text, and overdue items will be highlighted in red.",
    timestamp: new Date(Date.now() - 50000),
    changes: [
      {
        id: 'c2',
        featureId: '5',
        featureName: 'Due Dates',
        type: 'feature-add',
        description: 'Add due date support with date picker and overdue highlighting',
        files: [
          { path: 'src/types/todo.ts', change: 'modified', lineStart: 1, lineEnd: 15 },
          { path: 'src/components/DatePicker.tsx', change: 'added' },
          { path: 'src/components/TodoItem.tsx', change: 'modified', lineStart: 20, lineEnd: 45 },
          { path: 'src/components/AddTodo.tsx', change: 'modified', lineStart: 12, lineEnd: 48 },
          { path: 'src/utils/dateUtils.ts', change: 'added' },
        ],
        sequenceChanges: {
          before: [
            { id: 's1', from: 'User', to: 'AddTodo', action: 'Enter todo text' },
            { id: 's2', from: 'AddTodo', to: 'useTodos', action: 'addTodo(text, priority)' },
          ],
          after: [
            { id: 's1', from: 'User', to: 'AddTodo', action: 'Enter todo text' },
            { id: 's2', from: 'User', to: 'DatePicker', action: 'Select due date' },
            { id: 's3', from: 'AddTodo', to: 'useTodos', action: 'addTodo(text, priority, dueDate)' },
            { id: 's4', from: 'TodoItem', to: 'dateUtils', action: 'Check if overdue' },
            { id: 's5', from: 'TodoItem', to: 'User', action: 'Show date + overdue styling' },
          ],
        },
        uiChanges: {
          before: { component: 'todo-app', props: { showPriority: true, showDueDate: false } },
          after: { component: 'todo-app', props: { showPriority: true, showDueDate: true } },
          description: 'Added due date display and date picker in add form',
        },
      },
    ],
  },
];

export default function App() {
  // App phase: 'landing' shows the brainstorm page, 'editor' shows the full IDE
  const [appPhase, setAppPhase] = useState<'landing' | 'editor'>('landing');
  
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [activeTopTab, setActiveTopTab] = useState<'site' | 'dashboard' | 'code'>('code');
  const [selectedFile, setSelectedFile] = useState<FileNavigation | null>(null);
  const [activeIDEView, setActiveIDEView] = useState<'assets' | 'code' | 'diff'>('assets');
  
  // Report dialog state
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportDialogMode, setReportDialogMode] = useState<'issue' | 'question'>('issue');
  const [reportDialogFeature, setReportDialogFeature] = useState<{ id?: string; name?: string }>({});
  
  // Preview panel state
  const [previewOpen, setPreviewOpen] = useState(false);

  const selectedMessage = messages.find(m => m.id === selectedMessageId);

  const navigateToFile = (file: FileNavigation) => {
    setSelectedFile(file);
    setActiveIDEView('code');
  };

  const openReportDialog = (featureId?: string, featureName?: string, mode: 'issue' | 'question' = 'issue') => {
    setReportDialogFeature({ id: featureId, name: featureName });
    setReportDialogMode(mode);
    setReportDialogOpen(true);
  };

  // Auto-assign issue to the most relevant asset
  const findBestAssetForIssue = (issueTitle: string, issueDescription: string): Asset | undefined => {
    // Priority 1: Assets with existing issues (likely related problems)
    const assetsWithIssues = assets.filter(a => a.issues.length > 0 || a.status === 'issue');
    if (assetsWithIssues.length > 0) {
      // Try to match by keyword in title/description
      const keywords = [...issueTitle.toLowerCase().split(' '), ...issueDescription.toLowerCase().split(' ')];
      const matched = assetsWithIssues.find(a => 
        keywords.some(kw => a.name.toLowerCase().includes(kw) || a.description.toLowerCase().includes(kw))
      );
      if (matched) return matched;
      return assetsWithIssues[0];
    }

    // Priority 2: Assets in progress (active development)
    const inProgressAssets = assets.filter(a => a.status === 'in-progress' || a.status === 'testing');
    if (inProgressAssets.length > 0) {
      const keywords = [...issueTitle.toLowerCase().split(' '), ...issueDescription.toLowerCase().split(' ')];
      const matched = inProgressAssets.find(a => 
        keywords.some(kw => a.name.toLowerCase().includes(kw) || a.description.toLowerCase().includes(kw))
      );
      if (matched) return matched;
      return inProgressAssets[0];
    }

    // Priority 3: Try keyword matching across all assets
    const keywords = [...issueTitle.toLowerCase().split(' '), ...issueDescription.toLowerCase().split(' ')]
      .filter(kw => kw.length > 3); // Only meaningful words
    const matched = assets.find(a => 
      keywords.some(kw => a.name.toLowerCase().includes(kw) || a.description.toLowerCase().includes(kw))
    );
    if (matched) return matched;

    // Fallback: First asset
    return assets[0];
  };

  const handleReportSubmit = (data: {
    title: string;
    description: string;
    severity: 'critical' | 'warning' | 'info';
    autoFix: boolean;
    featureId?: string;
    featureName?: string;
  }) => {
    // For issues without a specified feature, auto-assign to best match
    let targetFeatureId = data.featureId;
    let targetFeatureName = data.featureName;
    
    if (reportDialogMode === 'issue' && !targetFeatureId) {
      const bestAsset = findBestAssetForIssue(data.title, data.description);
      if (bestAsset) {
        targetFeatureId = bestAsset.id;
        targetFeatureName = bestAsset.name;
      }
    }

    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      title: data.title,
      description: data.description,
      severity: data.severity,
      autoFixAvailable: data.autoFix,
      autoFixPending: data.autoFix,
      createdAt: new Date(),
      featureId: targetFeatureId,
    };

    // Add issue to the feature's issues list
    if (targetFeatureId) {
      setAssets(prev => prev.map(asset => {
        if (asset.id === targetFeatureId) {
          return {
            ...asset,
            issues: [...asset.issues, newIssue],
            status: asset.status === 'complete' ? 'issue' : asset.status,
          };
        }
        return asset;
      }));
    }

    // If auto-fix, send to chat
    if (data.autoFix) {
      const featureContext = targetFeatureName ? `[${targetFeatureName}] ` : '';
      const prompt = reportDialogMode === 'question' 
        ? `${featureContext}${data.title}${data.description ? `\n\n${data.description}` : ''}`
        : `${featureContext}Please fix: ${data.title}${data.description ? `\n\nDetails: ${data.description}` : ''}`;

      const newMessage: Message = {
        id: `m${Date.now()}`,
        role: 'user',
        content: prompt,
        timestamp: new Date(),
        isAutoFix: true,
        relatedFeatureId: targetFeatureId,
      };
      setMessages(prev => [...prev, newMessage]);
    }
  };

  // Generate AI response based on user message
  const generateAIResponse = (userMessage: string, relatedFeatureId?: string) => {
    // Add thinking indicator first
    const thinkingId = `thinking-${Date.now()}`;
    setMessages(prev => [...prev, {
      id: thinkingId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isThinking: true,
    }]);

    // Generate response after delay
    setTimeout(() => {
      const response = createAIResponse(userMessage, relatedFeatureId);
      
      // Replace thinking with actual response
      setMessages(prev => prev.map(m => 
        m.id === thinkingId ? response : m
      ));

      // Auto-select the response to show changes
      if (response.changes && response.changes.length > 0) {
        setSelectedMessageId(response.id);
        setActiveIDEView('diff');
      }
    }, 2000 + Math.random() * 1000);
  };

  const createAIResponse = (userMessage: string, relatedFeatureId?: string): Message => {
    const lowerMessage = userMessage.toLowerCase();
    const responseId = `ai-${Date.now()}`;
    
    // Check for fix-related messages
    if (lowerMessage.includes('fix') || lowerMessage.includes('error') || lowerMessage.includes('bug')) {
      const changes: FeatureChange[] = [];
      
      if (lowerMessage.includes('typeerror') || lowerMessage.includes('undefined') || lowerMessage.includes('trim')) {
        changes.push({
          id: `change-${Date.now()}`,
          featureId: relatedFeatureId || '2',
          featureName: 'Add New Todo',
          type: 'feature-modify',
          description: 'Fixed TypeError by adding null check before trim()',
          files: [
            { path: 'src/components/AddTodo.tsx', change: 'modified', lineStart: 15, lineEnd: 25 },
          ],
          sequenceChanges: {
            before: [
              { id: 's1', from: 'User', to: 'AddTodo', action: 'Submit form' },
              { id: 's2', from: 'AddTodo', to: 'useTodos', action: 'addTodo(input.value.trim())' },
            ],
            after: [
              { id: 's1', from: 'User', to: 'AddTodo', action: 'Submit form' },
              { id: 's2', from: 'AddTodo', to: 'Validation', action: 'Check input exists' },
              { id: 's3', from: 'Validation', to: 'useTodos', action: 'addTodo((value || "").trim())' },
            ],
          },
        });
        
        return {
          id: responseId,
          role: 'assistant',
          content: "I've fixed the TypeError issue! The problem was that `input.value` could be undefined in certain edge cases. I've added a null check with optional chaining and a fallback empty string:\n\n```typescript\nconst text = (inputValue || '').trim();\nif (!text) return;\n```\n\nThis ensures the code handles undefined values gracefully instead of crashing.",
          timestamp: new Date(),
          changes,
        };
      }

      if (lowerMessage.includes('filter') || lowerMessage.includes('persist') || lowerMessage.includes('localstorage') || lowerMessage.includes('quota')) {
        changes.push({
          id: `change-${Date.now()}`,
          featureId: relatedFeatureId || '3',
          featureName: 'Filter Todos',
          type: 'feature-modify',
          description: 'Added error handling for localStorage quota exceeded',
          files: [
            { path: 'src/hooks/useFilter.ts', change: 'modified', lineStart: 8, lineEnd: 20 },
            { path: 'src/utils/storage.ts', change: 'added' },
          ],
          sequenceChanges: {
            before: [
              { id: 's1', from: 'FilterBar', to: 'useFilter', action: 'setFilter(value)' },
              { id: 's2', from: 'useFilter', to: 'localStorage', action: 'setItem() - may fail!' },
            ],
            after: [
              { id: 's1', from: 'FilterBar', to: 'useFilter', action: 'setFilter(value)' },
              { id: 's2', from: 'useFilter', to: 'safeStorage', action: 'trySetItem()' },
              { id: 's3', from: 'safeStorage', to: 'localStorage', action: 'setItem with try-catch' },
              { id: 's4', from: 'safeStorage', to: 'useFilter', action: 'Return success/fallback' },
            ],
          },
        });

        return {
          id: responseId,
          role: 'assistant',
          content: "I've fixed the localStorage quota issue! I added a safe storage wrapper with proper error handling:\n\n```typescript\nexport const safeStorage = {\n  setItem: (key: string, value: string) => {\n    try {\n      localStorage.setItem(key, value);\n      return true;\n    } catch (e) {\n      if (e.name === 'QuotaExceededError') {\n        clearOldData();\n        return safeStorage.setItem(key, value);\n      }\n      return false;\n    }\n  }\n};\n```\n\nThe filter will now persist correctly even when storage is full.",
          timestamp: new Date(),
          changes,
        };
      }

      if (lowerMessage.includes('slow') || lowerMessage.includes('render') || lowerMessage.includes('performance')) {
        changes.push({
          id: `change-${Date.now()}`,
          featureId: relatedFeatureId || '1',
          featureName: 'Todo List Display',
          type: 'feature-modify',
          description: 'Added virtualization and memoization for better performance',
          files: [
            { path: 'src/components/TodoList.tsx', change: 'modified', lineStart: 1, lineEnd: 45 },
            { path: 'src/components/TodoItem.tsx', change: 'modified', lineStart: 1, lineEnd: 38 },
          ],
          uiChanges: {
            before: { component: 'todo-list', props: { showPriority: false } },
            after: { component: 'todo-list', props: { showPriority: false } },
            description: 'Added react-window virtualization - UI looks the same but performs 10x faster with large lists',
          },
          sequenceChanges: {
            before: [
              { id: 's1', from: 'TodoList', to: 'TodoItem', action: 'Map ALL items (slow!)' },
            ],
            after: [
              { id: 's1', from: 'TodoList', to: 'VirtualList', action: 'Wrap in FixedSizeList' },
              { id: 's2', from: 'VirtualList', to: 'TodoItem', action: 'Render only visible items' },
              { id: 's3', from: 'TodoItem', to: 'React.memo', action: 'Skip re-render if unchanged' },
            ],
          },
        });

        return {
          id: responseId,
          role: 'assistant',
          content: "I've optimized the TodoList performance! Here's what I did:\n\n1. **Added react-window virtualization** - Only renders visible items\n2. **Wrapped TodoItem in React.memo** - Prevents unnecessary re-renders\n3. **Memoized the filtered list** - Avoids recalculation on every render\n\n```typescript\nconst MemoizedTodoItem = React.memo(TodoItem);\n\n<FixedSizeList height={400} itemCount={todos.length} itemSize={60}>\n  {({ index, style }) => (\n    <MemoizedTodoItem todo={todos[index]} style={style} />\n  )}\n</FixedSizeList>\n```\n\nRender time went from 340ms to 12ms! 🚀",
          timestamp: new Date(),
          changes,
        };
      }

      if (lowerMessage.includes('xss') || lowerMessage.includes('security') || lowerMessage.includes('sanitiz')) {
        changes.push({
          id: `change-${Date.now()}`,
          featureId: relatedFeatureId || '2',
          featureName: 'Add New Todo',
          type: 'feature-modify',
          description: 'Fixed XSS vulnerability by removing dangerouslySetInnerHTML',
          files: [
            { path: 'src/components/TodoItem.tsx', change: 'modified', lineStart: 20, lineEnd: 35 },
          ],
        });

        return {
          id: responseId,
          role: 'assistant',
          content: "I've fixed the XSS vulnerability! The issue was using `dangerouslySetInnerHTML` to render todo text. I've replaced it with React's safe text rendering:\n\n```typescript\n// Before (vulnerable):\n<span dangerouslySetInnerHTML={{ __html: todo.text }} />\n\n// After (safe):\n<span>{todo.text}</span>\n```\n\nReact automatically escapes special characters, preventing script injection. I've also added Content-Security-Policy headers recommendation in the docs.",
          timestamp: new Date(),
          changes,
        };
      }
    }

    // Default response for other messages
    return {
      id: responseId,
      role: 'assistant',
      content: "I understand! Let me help you with that. Could you provide more details about what you'd like me to fix or improve? I can help with:\n\n• **Bug fixes** - Describe the error or unexpected behavior\n• **Performance issues** - Tell me what's slow\n• **New features** - Explain what you want to add\n• **Code improvements** - Share what you'd like refactored",
      timestamp: new Date(),
    };
  };

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: `m${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
    
    // Generate AI response after a delay
    generateAIResponse(content);
  };

  const handleSelectMessage = (messageId: string | null) => {
    setSelectedMessageId(messageId);
    if (messageId) {
      const msg = messages.find(m => m.id === messageId);
      if (msg?.changes && msg.changes.length > 0) {
        setActiveIDEView('diff');
      }
    }
  };

  const requestAutoFix = (issue: Issue, assetName: string) => {
    // Mark issue as pending auto-fix
    setAssets(prev => prev.map(asset => ({
      ...asset,
      issues: asset.issues.map(i => 
        i.id === issue.id ? { ...i, autoFixPending: true } : i
      ),
    })));

    // Send to chat
    const prompt = `[${assetName}] Please fix: ${issue.title}${issue.description ? `\n\nDetails: ${issue.description}` : ''}`;
    const newMessage: Message = {
      id: `m${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date(),
      isAutoFix: true,
      relatedFeatureId: issue.featureId,
    };
    setMessages(prev => [...prev, newMessage]);

    // Generate AI response for the fix
    generateAIResponse(prompt, issue.featureId);
  };

  const markIssueSolved = (issueId: string, assetId: string) => {
    setAssets(prev => prev.map(asset => {
      if (asset.id === assetId) {
        const updatedIssues = asset.issues.map(i => 
          i.id === issueId ? { ...i, solved: true } : i
        );
        // Check if all issues are solved
        const hasUnsolvedIssues = updatedIssues.some(i => !i.solved);
        return {
          ...asset,
          issues: updatedIssues,
          status: !hasUnsolvedIssues && asset.status === 'issue' ? 'complete' : asset.status,
        };
      }
      return asset;
    }));
  };

  // Apply a feature change - removes pending issues and resolves alerts
  const applyFeatureChange = useCallback((change: FeatureChange) => {
    console.log('[App.applyFeatureChange] Applying change for feature:', change.featureId);
    
    setAssets(prevAssets => {
      return prevAssets.map(asset => {
        if (asset.id === change.featureId) {
          console.log('[App.applyFeatureChange] Found asset:', asset.id, asset.name);
          console.log('[App.applyFeatureChange] Current issues:', asset.issues);
          
          // Find issues that were pending auto-fix
          const pendingIssues = asset.issues.filter(issue => issue.autoFixPending);
          console.log('[App.applyFeatureChange] Pending issues to remove:', pendingIssues);
          
          // Collect alert IDs from issues that have sourceAlertId set
          const alertIdsToResolve = new Set<string>();
          pendingIssues.forEach(issue => {
            if (issue.sourceAlertId) {
              alertIdsToResolve.add(issue.sourceAlertId);
            }
          });
          console.log('[App.applyFeatureChange] Alert IDs to resolve:', [...alertIdsToResolve]);

          // Remove issues that were pending auto-fix
          const resolvedIssues = asset.issues.filter(issue => !issue.autoFixPending);
          console.log('[App.applyFeatureChange] Remaining issues:', resolvedIssues);
          
          // Mark related alerts as resolved
          const updatedMonitoring = asset.monitoring ? {
            ...asset.monitoring,
            alerts: asset.monitoring.alerts.map(alert => 
              alertIdsToResolve.has(alert.id) 
                ? { ...alert, status: 'resolved' as const }
                : alert
            ),
            status: asset.monitoring.alerts.every(a => 
              alertIdsToResolve.has(a.id) || a.status === 'resolved'
            ) ? 'healthy' as const : asset.monitoring.status,
          } : asset.monitoring;
          
          console.log('[App.applyFeatureChange] Updated monitoring:', updatedMonitoring);
          
          const updatedAsset = {
            ...asset,
            issues: resolvedIssues,
            monitoring: updatedMonitoring,
            status: resolvedIssues.length === 0 ? 'complete' as const : asset.status,
          };
          
          console.log('[App.applyFeatureChange] Updated asset:', updatedAsset);
          return updatedAsset;
        }
        return asset;
      });
    });
  }, []);

  const contextValue: AppContextType = {
    navigateToFile,
    openReportDialog,
    assets,
    setAssets,
    requestAutoFix,
    markIssueSolved,
    applyFeatureChange,
  };

  // Show landing page or editor based on phase
  if (appPhase === 'landing') {
    return (
      <div key="landing-wrapper" className="fixed inset-0">
        <LandingPage 
          onStartProject={() => setAppPhase('editor')} 
        />
      </div>
    );
  }

  return (
    <AppContext.Provider value={contextValue} key="editor-wrapper">
      <div className="fixed inset-0 flex flex-col bg-white">
        {/* Wix Vibe Top Header */}
        <header className="h-12 flex items-center justify-between px-4 border-b border-gray-200 bg-white shrink-0 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="text-lg font-bold">
                <span className="text-gray-900">WIX</span>
                <span className="text-purple-600">Vibe</span>
              </div>
              <span className="text-xs text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded">BETA</span>
            </div>
            
            <div className="flex items-center gap-2 ml-4">
              <ChevronDown className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700 font-medium">TodoList App</span>
            </div>

            <div className="flex items-center gap-1 ml-4">
              <button className="p-1.5 rounded hover:bg-gray-100 text-gray-400">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button className="p-1.5 rounded hover:bg-gray-100 text-gray-400">
                <Clock className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <TopTab 
              label="Site" 
              icon={Globe} 
              isActive={activeTopTab === 'site'} 
              onClick={() => setActiveTopTab('site')} 
            />
            <TopTab 
              label="Dashboard" 
              icon={LayoutDashboard} 
              isActive={activeTopTab === 'dashboard'} 
              onClick={() => setActiveTopTab('dashboard')} 
            />
            <TopTab 
              label="Code" 
              icon={Code2} 
              isActive={activeTopTab === 'code'} 
              onClick={() => setActiveTopTab('code')} 
            />
          </div>

          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50">
              <Github className="w-4 h-4" />
              GitHub
            </button>
            <button 
              onClick={() => setPreviewOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700">
              Publish
            </button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden min-h-0">
          <ChatSidebar 
            messages={messages}
            selectedMessageId={selectedMessageId}
            onSelectMessage={handleSelectMessage}
            onSendMessage={handleSendMessage}
          />

          <main className="flex-1 overflow-hidden bg-[#0a0b12] min-h-0">
            <AnimatePresence mode="wait">
              {activeTopTab === 'code' && (
                <motion.div
                  key="code"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full"
                >
                  <IDEPanel 
                    assets={assets}
                    selectedMessage={selectedMessage}
                    onDeselectMessage={() => setSelectedMessageId(null)}
                    selectedFile={selectedFile}
                    activeView={activeIDEView}
                    onViewChange={setActiveIDEView}
                  />
                </motion.div>
              )}
              {activeTopTab === 'site' && (
                <motion.div
                  key="site"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full"
                >
                  <SitePreviewTab />
                </motion.div>
              )}
              {activeTopTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex items-center justify-center bg-gray-50"
                >
                  <div className="text-center text-gray-500">
                    <LayoutDashboard className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium">Project Dashboard</p>
                    <p className="text-sm">Analytics and settings would appear here</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>

        {/* Report Issue Dialog */}
        <ReportIssueDialog
          isOpen={reportDialogOpen}
          onClose={() => setReportDialogOpen(false)}
          onSubmit={handleReportSubmit}
          featureId={reportDialogFeature.id}
          featureName={reportDialogFeature.name}
          mode={reportDialogMode}
          assets={assets}
        />

        {/* App Preview Panel */}
        <AppPreviewPanel
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
        />
      </div>
    </AppContext.Provider>
  );
}

function TopTab({ label, icon: Icon, isActive, onClick }: {
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all
        ${isActive 
          ? 'bg-white text-gray-900 shadow-sm' 
          : 'text-gray-600 hover:text-gray-900'}
      `}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

// Site Preview Tab with embedded TodoList app
function SitePreviewTab() {
  const [todos, setTodos] = useState([
    { id: '1', text: 'Build the todo list UI', completed: true, priority: 'high' as const },
    { id: '2', text: 'Add filtering functionality', completed: false, priority: 'medium' as const, dueDate: 'Today' },
    { id: '3', text: 'Implement local storage', completed: false, priority: 'low' as const },
    { id: '4', text: 'Write unit tests', completed: false, priority: 'medium' as const },
  ]);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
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
        priority: 'medium' as const,
      }]);
      setNewTodo('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-100 to-slate-200">
      {/* Site editor toolbar */}
      <div className="h-10 flex items-center justify-between px-4 bg-white border-b border-gray-200 shrink-0">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Published
          </span>
          <span>•</span>
          <span>todolist-app.wixvibe.dev</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 rounded text-xs font-medium text-gray-600 hover:bg-gray-100">
            Edit Header
          </button>
          <button className="px-3 py-1 rounded text-xs font-medium text-gray-600 hover:bg-gray-100">
            Edit Footer
          </button>
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 flex items-start justify-center p-8 overflow-auto">
        <div className="w-full max-w-2xl">
          {/* Browser frame */}
          <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
            {/* Browser chrome */}
            <div className="bg-gray-100 px-4 py-3 flex items-center gap-3 border-b">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 bg-white rounded-lg px-4 py-2 text-sm text-gray-500 flex items-center gap-2 shadow-inner">
                <span className="text-green-500">🔒</span>
                todolist-app.wixvibe.dev
              </div>
            </div>

            {/* App content */}
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50">
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold text-white">My Todos</h1>
                    <p className="text-purple-200 text-lg mt-1">
                      {todos.filter(t => !t.completed).length} tasks remaining
                    </p>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-6">
                {/* Add Todo */}
                <div className="flex gap-3">
                  <div className="flex-1 flex items-center gap-3 px-5 py-4 rounded-xl bg-white shadow-md border border-gray-100 focus-within:border-purple-300 focus-within:ring-2 focus-within:ring-purple-100 transition-all">
                    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <input 
                      type="text" 
                      placeholder="Add a new task..." 
                      value={newTodo}
                      onChange={(e) => setNewTodo(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                      className="flex-1 bg-transparent text-gray-700 placeholder-gray-400 outline-none text-lg"
                    />
                  </div>
                  <button
                    onClick={addTodo}
                    className="px-6 py-4 rounded-xl bg-purple-600 text-white shadow-lg shadow-purple-200 hover:bg-purple-700 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>

                {/* Filter Bar */}
                <div className="flex items-center gap-1 p-1.5 rounded-xl bg-white shadow-sm">
                  {(['all', 'active', 'completed'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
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
                    <div className="text-center py-16 bg-white rounded-xl">
                      <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
                        <svg className="w-12 h-12 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p className="text-xl font-medium text-gray-600">
                        {filter === 'completed' ? 'No completed tasks' : 'All done!'}
                      </p>
                      <p className="text-gray-400 mt-2">
                        {filter === 'all' ? 'Add a task to get started' : 'Switch filters to see more'}
                      </p>
                    </div>
                  ) : (
                    filteredTodos.map((todo) => (
                      <div 
                        key={todo.id}
                        className={`group flex items-center gap-4 p-5 rounded-xl border transition-all ${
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
                          {todo.completed && (
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <span className={`block text-lg ${
                            todo.completed ? 'text-gray-400 line-through' : 'text-gray-700'
                          }`}>
                            {todo.text}
                          </span>
                          {todo.dueDate && (
                            <div className="flex items-center gap-1 mt-1">
                              <svg className="w-4 h-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="text-sm text-orange-500 font-medium">{todo.dueDate}</span>
                            </div>
                          )}
                        </div>

                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          todo.priority === 'high' ? 'bg-red-100 text-red-600' :
                          todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {todo.priority}
                        </span>

                        <button 
                          onClick={() => deleteTodo(todo.id)}
                          className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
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
          </div>
        </div>
      </div>
    </div>
  );
}
