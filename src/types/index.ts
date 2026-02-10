// Linked file with line number support
export interface LinkedFile {
  path: string;
  name: string;
  type: 'component' | 'hook' | 'api' | 'util' | 'style' | 'test' | 'type';
  lineStart?: number;
  lineEnd?: number;
  functionName?: string;
}

// Sequence diagram step with file references
export interface SequenceStep {
  id: string;
  from: string;
  to: string;
  action: string;
  file?: LinkedFile;
  isAsync?: boolean;
}

// Asset/Feature types for the dashboard
export interface Asset {
  id: string;
  name: string;
  description: string;
  status: 'idea' | 'planning' | 'in-progress' | 'testing' | 'complete' | 'issue';
  type: 'feature' | 'component' | 'integration' | 'fix' | 'refactor';
  tests: TestResult[];
  issues: Issue[];
  linkedFiles: LinkedFile[];
  lastUpdated: Date;
  progress: number;
  uiPreview?: UIPreview;
  sequence?: SequenceStep[];
  monitoring?: AssetMonitoring;
}

// UI Preview with component mockup
export interface UIPreview {
  component: 'todo-list' | 'todo-item' | 'add-todo' | 'filter-bar' | 'empty-state' | 'todo-app';
  props?: Record<string, unknown>;
  description?: string;
}

export interface TestResult {
  id: string;
  name: string;
  type: 'functional' | 'performance' | 'quality';
  status: 'passed' | 'failed' | 'pending' | 'running';
  duration?: number;
  error?: string;
  videoUrl?: string; // URL to test recording
  hasVideo?: boolean;
}

// Monitoring types
export interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source?: string;
  metadata?: Record<string, unknown>;
}

export interface MonitoringAlert {
  id: string;
  type: 'error' | 'performance' | 'security';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  occurrences: number;
  stackTrace?: string;
  relatedLogs: LogEntry[];
  aiSummary?: string;
  aiSuggestedFix?: string;
  status: 'active' | 'acknowledged' | 'resolved';
}

export interface AssetMonitoring {
  logs: LogEntry[];
  alerts: MonitoringAlert[];
  lastUpdated: Date;
  status: 'healthy' | 'warning' | 'critical';
}

export interface Issue {
  id: string;
  title: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  autoFixAvailable: boolean;
  autoFixPending?: boolean;
  solved?: boolean;
  createdAt?: Date;
  featureId?: string;
  sourceAlertId?: string; // ID of the alert that created this issue (if any)
}

// File change in a feature modification
export interface FileChange {
  path: string;
  change: 'added' | 'modified' | 'deleted';
  lineStart?: number;
  lineEnd?: number;
}

// UI changes with before/after component previews
export interface UIChange {
  before?: UIPreview;
  after?: UIPreview;
  description: string;
}

// Sequence diagram changes
export interface SequenceChange {
  before: SequenceStep[];
  after: SequenceStep[];
}

// Feature-level change (from AI message)
export interface FeatureChange {
  id: string;
  featureId: string;
  featureName: string;
  type: 'feature-add' | 'feature-modify' | 'feature-delete';
  description: string;
  files: FileChange[];
  sequenceChanges?: SequenceChange;
  uiChanges?: UIChange;
}

// Chat/AI types
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  changes?: FeatureChange[];
  isThinking?: boolean;
  isAutoFix?: boolean;
  relatedFeatureId?: string;
}

export interface Suggestion {
  id: string;
  text: string;
  confidence: number;
}

// Navigation context for file links
export interface FileNavigation {
  path: string;
  lineStart?: number;
  lineEnd?: number;
  functionName?: string;
}

// Legacy types (keeping for compatibility)
export interface CodeChange {
  id: string;
  file: string;
  description: string;
  before: string;
  after: string;
  type: 'addition' | 'modification' | 'deletion';
  status: 'pending' | 'applied' | 'rejected';
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  color: string;
  isActive: boolean;
}

// View mode
export type ViewMode = 'assets' | 'code' | 'diff';
