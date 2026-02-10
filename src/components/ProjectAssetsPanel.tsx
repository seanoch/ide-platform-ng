import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  XCircle,
  ChevronDown,
  FileCode,
  TestTube,
  Bug,
  Zap,
  Search,
  Lightbulb,
  Hammer,
  Package,
  RefreshCw,
  ExternalLink,
  Eye,
  GitBranch,
  ArrowRight,
  Zap as AsyncIcon,
  MessageSquare,
  Play,
  X,
  Activity,
  Terminal,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Asset, TestResult, Issue, LinkedFile, SequenceStep, AssetMonitoring, MonitoringAlert, LogEntry } from '../types';
import { UIPreviewRenderer } from './UIPreviewMockups';
import { useAppContext } from '../App';
import { getAgentForAsset, Agent } from '../config/agents';

interface ProjectAssetsPanelProps {
  assets: Asset[];
}

const statusConfig = {
  'idea': { icon: Lightbulb, color: 'text-gray-400', bg: 'bg-gray-600/20', label: 'Idea' },
  'planning': { icon: Clock, color: 'text-cyan-400', bg: 'bg-cyan-500/20', label: 'Planning' },
  'in-progress': { icon: Hammer, color: 'text-orange-400', bg: 'bg-orange-500/20', label: 'In Progress' },
  'testing': { icon: TestTube, color: 'text-purple-400', bg: 'bg-purple-500/20', label: 'Testing' },
  'complete': { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/20', label: 'Complete' },
  'issue': { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/20', label: 'Issue' },
};

export function ProjectAssetsPanel({ assets }: ProjectAssetsPanelProps) {
  const { openReportDialog } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedAsset, setExpandedAsset] = useState<string | null>(assets[0]?.id || null);

  const filteredAssets = assets.filter(asset => 
    asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#1e2235]/50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-100">Project Assets</h2>
            <p className="text-gray-500 text-sm mt-0.5">Features, components, and integrations</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                {assets.filter(a => a.status === 'complete').length} complete
              </span>
              <span className="flex items-center gap-1.5 text-orange-400">
                <Hammer className="w-4 h-4" />
                {assets.filter(a => a.status === 'in-progress' || a.status === 'testing').length} in progress
              </span>
            </div>
            <div className="w-px h-6 bg-[#2a2f45]" />
            <button
              onClick={() => openReportDialog(undefined, undefined, 'issue')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 
                hover:border-orange-500/30 transition-colors"
            >
              <Bug className="w-4 h-4" />
              Report Issue
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#1e2235] border border-[#2a2f45]
              text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Assets list */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {filteredAssets.map((asset, index) => (
            <AssetCard 
              key={asset.id} 
              asset={asset}
              index={index}
              isExpanded={expandedAsset === asset.id}
              onToggle={() => setExpandedAsset(expandedAsset === asset.id ? null : asset.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function AssetCard({ asset, index, isExpanded, onToggle }: { 
  asset: Asset; 
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { openReportDialog } = useAppContext();
  const status = statusConfig[asset.status];
  const [activeTab, setActiveTab] = useState<'flow' | 'preview' | 'tests' | 'issues' | 'files' | 'monitoring'>('flow');
  
  const alertCount = asset.monitoring?.alerts.filter(a => a.status === 'active').length || 0;

  const passedTests = asset.tests.filter(t => t.status === 'passed').length;
  const totalTests = asset.tests.length;
  
  // Get assigned agent for this asset
  const assignedAgent = getAgentForAsset(asset.type, asset.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className={`
        rounded-xl overflow-hidden border transition-all bg-[#12141f]
        ${isExpanded ? 'border-cyan-500/30 ring-1 ring-cyan-500/10' : 'border-[#1e2235] hover:border-[#2a2f45]'}
      `}
    >
      {/* Header row */}
      <div 
        className="p-4 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div className={`w-10 h-10 rounded-xl ${status.bg} flex items-center justify-center shrink-0`}>
            <Package className={`w-5 h-5 ${status.color}`} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-100 truncate">{asset.name}</h3>
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${status.bg} ${status.color}`}>
                {status.label}
              </span>
              {/* Assigned agent */}
              <div 
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${assignedAgent.bgColor} border ${assignedAgent.borderColor}`}
                title={`Assigned to ${assignedAgent.name}`}
              >
                <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${assignedAgent.color} p-px`}>
                  <img 
                    src={assignedAgent.image} 
                    alt={assignedAgent.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <span className={`text-xs font-medium ${assignedAgent.textColor}`}>{assignedAgent.name}</span>
              </div>
            </div>
            <p className="text-gray-500 text-sm truncate mt-0.5">{asset.description}</p>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-5 text-sm shrink-0">
            {asset.sequence && (
              <div className="flex items-center gap-1.5 text-gray-400">
                <GitBranch className="w-4 h-4" />
                <span>{asset.sequence.length} steps</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <TestTube className="w-4 h-4 text-gray-500" />
              <span className={totalTests > 0 && passedTests === totalTests ? 'text-emerald-400' : 'text-gray-400'}>
                {passedTests}/{totalTests}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bug className="w-4 h-4 text-gray-500" />
              <span className={asset.issues.length > 0 ? 'text-red-400' : 'text-gray-400'}>
                {asset.issues.length}
              </span>
            </div>
            <div className="w-20">
              <div className="h-1.5 bg-[#1e2235] rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-purple-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${asset.progress}%` }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                />
              </div>
            </div>
            <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
              <ChevronDown className="w-5 h-5 text-gray-500" />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-[#1e2235]"
          >
            {/* Tabs + Action buttons */}
            <div className="flex items-center justify-between border-b border-[#1e2235] px-4">
              <div className="flex">
                <TabButton 
                  label="Flow" 
                  icon={GitBranch}
                  isActive={activeTab === 'flow'} 
                  onClick={() => setActiveTab('flow')}
                  count={asset.sequence?.length}
                />
                <TabButton 
                  label="UI Preview" 
                  icon={Eye}
                  isActive={activeTab === 'preview'} 
                  onClick={() => setActiveTab('preview')}
                  hasContent={!!asset.uiPreview}
                />
                <TabButton 
                  label="Tests" 
                  icon={TestTube}
                  isActive={activeTab === 'tests'} 
                  onClick={() => setActiveTab('tests')}
                  count={asset.tests.length}
                />
                <TabButton 
                  label="Issues" 
                  icon={Bug}
                  isActive={activeTab === 'issues'} 
                  onClick={() => setActiveTab('issues')}
                  count={asset.issues.length}
                  highlight={asset.issues.length > 0}
                />
                <TabButton 
                  label="Files" 
                  icon={FileCode}
                  isActive={activeTab === 'files'} 
                  onClick={() => setActiveTab('files')}
                  count={asset.linkedFiles.length}
                />
                <TabButton 
                  label="Monitoring" 
                  icon={Activity}
                  isActive={activeTab === 'monitoring'} 
                  onClick={() => setActiveTab('monitoring')}
                  count={alertCount}
                  highlight={alertCount > 0}
                  hasContent={!!asset.monitoring}
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 py-2">
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    openReportDialog(asset.id, asset.name, 'question');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                    text-purple-400 hover:bg-purple-500/10 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Ask AI
                </motion.button>
              </div>
            </div>

            {/* Tab content */}
            <div className="p-4">
              {activeTab === 'flow' && (
                <FlowTab sequence={asset.sequence} />
              )}
              {activeTab === 'preview' && (
                <PreviewTab preview={asset.uiPreview} />
              )}
              {activeTab === 'tests' && (
                <TestsTab tests={asset.tests} />
              )}
              {activeTab === 'issues' && (
                <IssuesTab issues={asset.issues} assetId={asset.id} assetName={asset.name} />
              )}
              {activeTab === 'files' && (
                <FilesTab files={asset.linkedFiles} />
              )}
              {activeTab === 'monitoring' && (
                <MonitoringTab monitoring={asset.monitoring} assetId={asset.id} assetName={asset.name} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function TabButton({ label, icon: Icon, isActive, onClick, count, highlight, hasContent }: {
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  onClick: () => void;
  count?: number;
  highlight?: boolean;
  hasContent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors
        ${isActive 
          ? 'border-cyan-500 text-cyan-400' 
          : 'border-transparent text-gray-500 hover:text-gray-300'}
      `}
    >
      <Icon className="w-4 h-4" />
      {label}
      {count !== undefined && count > 0 && (
        <span className={`
          px-1.5 py-0.5 rounded text-xs
          ${highlight ? 'bg-red-500/20 text-red-400' : 'bg-[#1e2235] text-gray-400'}
        `}>
          {count}
        </span>
      )}
      {hasContent && (
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
      )}
    </button>
  );
}

function FlowTab({ sequence }: { sequence?: SequenceStep[] }) {
  if (!sequence || sequence.length === 0) {
    return (
      <div className="text-center py-8">
        <GitBranch className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <p className="text-gray-500 text-sm">No flow defined yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {sequence.map((step, i) => (
        <InteractiveSequenceStep key={step.id} step={step} index={i} isLast={i === sequence.length - 1} />
      ))}
    </div>
  );
}

function InteractiveSequenceStep({ step, index, isLast }: { 
  step: SequenceStep; 
  index: number;
  isLast: boolean;
}) {
  const { navigateToFile } = useAppContext();
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    if (step.file) {
      navigateToFile({
        path: step.file.path,
        lineStart: step.file.lineStart,
        lineEnd: step.file.lineEnd,
        functionName: step.file.functionName,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="relative"
    >
      {/* Connection line */}
      {!isLast && (
        <div className="absolute left-[22px] top-[44px] bottom-0 w-0.5 bg-gradient-to-b from-cyan-500/50 to-purple-500/50" />
      )}

      <motion.div
        className={`
          relative flex items-start gap-4 p-3 rounded-xl transition-all
          ${step.file ? 'cursor-pointer hover:bg-cyan-500/10 hover:ring-1 hover:ring-cyan-500/30' : 'hover:bg-[#1e2235]'}
          ${isHovered && step.file ? 'bg-cyan-500/10 ring-1 ring-cyan-500/30' : 'bg-[#1e2235]/50'}
        `}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
        whileHover={{ x: step.file ? 4 : 0 }}
      >
        {/* Step number */}
        <div className={`
          w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors
          ${isHovered && step.file ? 'bg-cyan-500/30' : 'bg-[#1e2235]'}
        `}>
          <span className="text-cyan-400 font-mono font-bold">{index + 1}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 py-1">
          {/* From → To */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-1 rounded-md bg-purple-500/20 text-purple-300 text-sm font-medium">
              {step.from}
            </span>
            <ArrowRight className={`w-4 h-4 ${step.isAsync ? 'text-yellow-400' : 'text-gray-500'}`} />
            {step.isAsync && <AsyncIcon className="w-3 h-3 text-yellow-400" />}
            <span className="px-2 py-1 rounded-md bg-cyan-500/20 text-cyan-300 text-sm font-medium">
              {step.to}
            </span>
          </div>
          
          {/* Action */}
          <p className="text-gray-400 text-sm mt-1.5">{step.action}</p>

          {/* File link */}
          {step.file && (
            <div className="flex items-center gap-2 mt-2 group">
              <FileCode className="w-3.5 h-3.5 text-cyan-500" />
              <code className="text-xs text-cyan-400 font-medium">
                {step.file.path}
                {step.file.lineStart && (
                  <span className="text-cyan-600">
                    :{step.file.lineStart}
                    {step.file.lineEnd && step.file.lineEnd !== step.file.lineStart && `-${step.file.lineEnd}`}
                  </span>
                )}
              </code>
              {step.file.functionName && (
                <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 text-xs font-mono">
                  {step.file.functionName}()
                </span>
              )}
              <ExternalLink className="w-3 h-3 text-cyan-500" />
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function PreviewTab({ preview }: { preview?: { component: string; props?: Record<string, unknown>; description?: string } }) {
  if (!preview) {
    return (
      <div className="text-center py-8">
        <Eye className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <p className="text-gray-500 text-sm">No UI preview available</p>
        <p className="text-gray-600 text-xs mt-1">This might be a backend feature</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {preview.description && (
        <p className="text-gray-400 text-sm">{preview.description}</p>
      )}
      <div className="flex justify-center p-6 bg-[#1e2235] rounded-xl">
        <UIPreviewRenderer preview={preview as any} />
      </div>
    </div>
  );
}

function TestsTab({ tests }: { tests: TestResult[] }) {
  if (tests.length === 0) {
    return (
      <div className="text-center py-8">
        <TestTube className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <p className="text-gray-500 text-sm">No tests defined yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tests.map((test) => (
        <TestRow key={test.id} test={test} />
      ))}
    </div>
  );
}

function TestRow({ test }: { test: TestResult }) {
  const [showVideo, setShowVideo] = useState(false);
  
  const statusIcons = {
    passed: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    failed: <XCircle className="w-4 h-4 text-red-400" />,
    pending: <Clock className="w-4 h-4 text-gray-500" />,
    running: <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
      <RefreshCw className="w-4 h-4 text-purple-400" />
    </motion.div>,
  };

  const typeColors = {
    functional: 'text-cyan-400 bg-cyan-500/10',
    performance: 'text-orange-400 bg-orange-500/10',
    quality: 'text-purple-400 bg-purple-500/10',
  };

  return (
    <div className="space-y-2">
      <div className={`
        flex items-center gap-3 p-3 rounded-lg transition-colors
        ${test.status === 'failed' ? 'bg-red-500/5 border border-red-500/20' : 'bg-[#1e2235]/50 hover:bg-[#1e2235]'}
      `}>
        {statusIcons[test.status]}
        <span className={`flex-1 text-sm ${test.status === 'failed' ? 'text-red-300' : 'text-gray-200'}`}>
          {test.name}
        </span>
        <span className={`px-2 py-0.5 rounded text-xs ${typeColors[test.type]}`}>
          {test.type}
        </span>
        {test.duration && (
          <span className="text-gray-500 text-xs">{test.duration}ms</span>
        )}
        {test.error && (
          <span className="text-red-400 text-xs max-w-48 truncate" title={test.error}>
            {test.error}
          </span>
        )}
        {test.hasVideo && (
          <motion.button
            onClick={() => setShowVideo(!showVideo)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              showVideo 
                ? 'bg-purple-500/30 text-purple-300 ring-1 ring-purple-500/50' 
                : 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Play className="w-3 h-3" />
            {showVideo ? 'Hide' : 'Watch'}
          </motion.button>
        )}
      </div>
      
      {/* Video Player */}
      <AnimatePresence>
        {showVideo && test.hasVideo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <TestVideoPlayer testName={test.name} onClose={() => setShowVideo(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simulated test video player with animated test flow
function TestVideoPlayer({ testName, onClose }: { testName: string; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Simulated test steps based on test name
  const getTestSteps = () => {
    if (testName.includes('Renders todo')) {
      return [
        { action: 'Mount TodoList component', element: 'TodoList', highlight: 'component' },
        { action: 'Fetch todos from localStorage', element: 'useTodos hook', highlight: 'data' },
        { action: 'Render 4 todo items', element: 'TodoItem[]', highlight: 'render' },
        { action: 'Verify checkbox states', element: 'checkboxes', highlight: 'assert' },
        { action: '✓ Test passed', element: 'result', highlight: 'success' },
      ];
    }
    if (testName.includes('Creates todo')) {
      return [
        { action: 'Focus input field', element: 'AddTodo input', highlight: 'focus' },
        { action: 'Type "Buy groceries"', element: 'input value', highlight: 'type' },
        { action: 'Press Enter key', element: 'keydown event', highlight: 'event' },
        { action: 'Call addTodo()', element: 'useTodos.addTodo', highlight: 'call' },
        { action: 'Verify new item in list', element: 'TodoList', highlight: 'assert' },
        { action: '✓ Test passed', element: 'result', highlight: 'success' },
      ];
    }
    if (testName.includes('Clears input')) {
      return [
        { action: 'Type in input field', element: 'AddTodo input', highlight: 'type' },
        { action: 'Submit todo', element: 'form submit', highlight: 'event' },
        { action: 'Check input value', element: 'input.value', highlight: 'check' },
        { action: 'Assert input is empty', element: 'expect("")', highlight: 'assert' },
        { action: '✓ Test passed', element: 'result', highlight: 'success' },
      ];
    }
    if (testName.includes('empty list')) {
      return [
        { action: 'Mount with empty todos[]', element: 'TodoList', highlight: 'mount' },
        { action: 'Check for empty state', element: 'EmptyState', highlight: 'check' },
        { action: 'Verify illustration visible', element: 'img.empty', highlight: 'assert' },
        { action: '✓ Test passed', element: 'result', highlight: 'success' },
      ];
    }
    return [
      { action: 'Initialize test', element: 'test setup', highlight: 'init' },
      { action: 'Execute test steps', element: 'test body', highlight: 'run' },
      { action: '✓ Test passed', element: 'result', highlight: 'success' },
    ];
  };

  const steps = getTestSteps();

  // Auto-advance steps
  useState(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setStep(s => (s < steps.length - 1 ? s + 1 : s));
    }, 1200);
    return () => clearInterval(interval);
  });

  const highlightColors: Record<string, string> = {
    component: 'bg-cyan-500/30 border-cyan-500',
    data: 'bg-purple-500/30 border-purple-500',
    render: 'bg-emerald-500/30 border-emerald-500',
    assert: 'bg-orange-500/30 border-orange-500',
    success: 'bg-emerald-500/50 border-emerald-400',
    focus: 'bg-blue-500/30 border-blue-500',
    type: 'bg-yellow-500/30 border-yellow-500',
    event: 'bg-pink-500/30 border-pink-500',
    call: 'bg-indigo-500/30 border-indigo-500',
    check: 'bg-gray-500/30 border-gray-500',
    mount: 'bg-cyan-500/30 border-cyan-500',
    init: 'bg-gray-500/30 border-gray-500',
    run: 'bg-purple-500/30 border-purple-500',
  };

  return (
    <div className="bg-[#0d0e14] rounded-xl border border-[#2a2f45] overflow-hidden">
      {/* Video header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#12141f] border-b border-[#1e2235]">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <span className="text-xs text-gray-400 ml-2">Test Recording: {testName}</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-[#1e2235] rounded">
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Video content - simulated browser */}
      <div className="p-4">
        <div className="bg-white rounded-lg overflow-hidden shadow-lg">
          {/* Browser chrome */}
          <div className="bg-gray-100 px-3 py-2 flex items-center gap-2 border-b">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
              <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
              <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
            </div>
            <div className="flex-1 bg-white rounded px-3 py-1 text-xs text-gray-500">
              localhost:3000
            </div>
          </div>

          {/* App preview with highlights */}
          <div className="p-4 min-h-[200px] relative">
            {/* Mini todo app mockup */}
            <div className="max-w-xs mx-auto space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">My Todos</h3>
              
              {/* Add input - highlighted during type/focus steps */}
              <motion.div 
                className={`flex items-center gap-2 p-2 rounded border transition-all ${
                  ['focus', 'type'].includes(steps[step]?.highlight) 
                    ? 'border-purple-400 ring-2 ring-purple-200 bg-purple-50' 
                    : 'border-gray-200'
                }`}
                animate={{ 
                  scale: ['focus', 'type'].includes(steps[step]?.highlight) ? 1.02 : 1 
                }}
              >
                <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                <span className="text-xs text-gray-400">
                  {steps[step]?.highlight === 'type' ? 'Buy groceries|' : 'Add a new task...'}
                </span>
              </motion.div>

              {/* Todo items */}
              {['Build todo UI', 'Add filtering', 'Write tests'].map((item, i) => (
                <motion.div 
                  key={i}
                  className={`flex items-center gap-2 p-2 rounded border transition-all ${
                    steps[step]?.highlight === 'render' || steps[step]?.highlight === 'assert'
                      ? 'border-emerald-400 bg-emerald-50' 
                      : 'border-gray-100'
                  }`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ 
                    opacity: 1, 
                    y: 0,
                    scale: steps[step]?.highlight === 'render' ? [1, 1.02, 1] : 1
                  }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    i === 0 ? 'bg-purple-500 border-purple-500' : 'border-gray-300'
                  }`}>
                    {i === 0 && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <span className={`text-xs ${i === 0 ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {item}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Test step indicator overlay */}
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`absolute bottom-2 left-2 right-2 px-3 py-2 rounded-lg border ${
                highlightColors[steps[step]?.highlight] || 'bg-gray-500/30 border-gray-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-800">{steps[step]?.action}</p>
                  <p className="text-xs text-gray-500">{steps[step]?.element}</p>
                </div>
                <span className="text-xs text-gray-400">{step + 1}/{steps.length}</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 flex items-center gap-3">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-1.5 rounded bg-[#1e2235] text-gray-400 hover:text-white"
          >
            <Play className="w-4 h-4" />
          </button>
          <div className="flex-1 h-1 bg-[#1e2235] rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-purple-500 to-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">{step + 1}/{steps.length}</span>
        </div>

        {/* Step timeline */}
        <div className="mt-3 flex gap-1">
          {steps.map((s, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`flex-1 h-1.5 rounded-full transition-colors ${
                i <= step ? 'bg-purple-500' : 'bg-[#1e2235]'
              } ${i === step ? 'ring-2 ring-purple-500/50' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function IssuesTab({ issues, assetId, assetName }: { issues: Issue[]; assetId: string; assetName: string }) {
  // Separate solved and unsolved issues
  const unsolvedIssues = issues.filter(i => !i.solved);
  const solvedIssues = issues.filter(i => i.solved);

  return (
    <div className="space-y-3">
      {issues.length === 0 ? (
        <div className="text-center py-8">
          <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
          <p className="text-emerald-400 text-sm font-medium">No issues found</p>
          <p className="text-gray-500 text-xs mt-1">This feature is issue-free!</p>
        </div>
      ) : (
        <>
          {/* Active issues */}
          {unsolvedIssues.map((issue) => (
            <IssueRow key={issue.id} issue={issue} assetId={assetId} assetName={assetName} />
          ))}
          
          {/* Solved issues (collapsed) */}
          {solvedIssues.length > 0 && (
            <div className="pt-2 border-t border-[#1e2235]">
              <p className="text-xs text-gray-500 mb-2">Solved ({solvedIssues.length})</p>
              {solvedIssues.map((issue) => (
                <IssueRow key={issue.id} issue={issue} assetId={assetId} assetName={assetName} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function IssueRow({ issue, assetId, assetName }: { issue: Issue; assetId: string; assetName: string }) {
  const { requestAutoFix, markIssueSolved } = useAppContext();
  
  const severityConfig = {
    critical: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
    warning: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
    info: { color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30' },
  };

  const config = severityConfig[issue.severity];

  if (issue.solved) {
    return (
      <div className="p-3 rounded-lg bg-[#1e2235]/30 border border-[#2a2f45]/50 opacity-60">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <p className="text-sm text-gray-400 line-through">{issue.title}</p>
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-xs">
            Solved
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-lg ${config.bg} border ${config.border}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className={`text-sm font-medium ${config.color}`}>{issue.title}</p>
            {issue.autoFixPending && (
              <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 text-xs flex items-center gap-1">
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <RefreshCw className="w-3 h-3" />
                </motion.div>
                AI Processing...
              </span>
            )}
          </div>
          <p className="text-gray-400 text-xs mt-1">{issue.description}</p>
          {issue.createdAt && (
            <p className="text-gray-600 text-xs mt-2">
              Reported {issue.createdAt.toLocaleString()}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          {/* Auto-fix button */}
          {!issue.autoFixPending && (
            <motion.button
              onClick={() => requestAutoFix(issue, assetName)}
              className="px-3 py-1.5 rounded-lg bg-purple-500/20 text-purple-400 text-xs font-medium
                border border-purple-500/30 flex items-center gap-1.5 hover:bg-purple-500/30 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Zap className="w-3 h-3" />
              Auto-fix
            </motion.button>
          )}
          
          {/* Mark as solved button */}
          <motion.button
            onClick={() => markIssueSolved(issue.id, assetId)}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-medium
              border border-emerald-500/30 flex items-center gap-1.5 hover:bg-emerald-500/30 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <CheckCircle2 className="w-3 h-3" />
            Mark Solved
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function FilesTab({ files }: { files: LinkedFile[] }) {
  const { navigateToFile } = useAppContext();

  if (files.length === 0) {
    return (
      <div className="text-center py-8">
        <FileCode className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <p className="text-gray-500 text-sm">No files linked yet</p>
      </div>
    );
  }

  const typeIcons: Record<string, string> = {
    component: '⚛️',
    hook: '🪝',
    api: '🔌',
    util: '🔧',
    style: '🎨',
    test: '🧪',
    type: '📝',
  };

  const typeColors: Record<string, string> = {
    component: 'text-cyan-400',
    hook: 'text-purple-400',
    api: 'text-orange-400',
    util: 'text-gray-400',
    style: 'text-pink-400',
    test: 'text-emerald-400',
    type: 'text-yellow-400',
  };

  return (
    <div className="space-y-2">
      {files.map((file, i) => (
        <motion.button
          key={file.path}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.03 }}
          className="w-full flex items-center gap-3 p-3 rounded-lg bg-[#1e2235]/50 hover:bg-cyan-500/10 
            hover:ring-1 hover:ring-cyan-500/30 transition-all group text-left"
          onClick={() => navigateToFile({
            path: file.path,
            lineStart: file.lineStart,
            lineEnd: file.lineEnd,
            functionName: file.functionName,
          })}
          whileHover={{ x: 4 }}
        >
          <span className="text-lg">{typeIcons[file.type] || '📄'}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className={`text-sm font-medium ${typeColors[file.type] || 'text-gray-300'}`}>
                {file.name}
              </p>
              {file.functionName && (
                <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 text-xs font-mono">
                  {file.functionName}()
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 font-mono">
              {file.path}
              {file.lineStart && (
                <span className="text-cyan-600">
                  :{file.lineStart}{file.lineEnd && file.lineEnd !== file.lineStart && `-${file.lineEnd}`}
                </span>
              )}
            </p>
          </div>
          <ExternalLink className="w-4 h-4 text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </motion.button>
      ))}
    </div>
  );
}

// Monitoring Tab with logs and alerts
function MonitoringTab({ monitoring, assetId, assetName }: { 
  monitoring?: AssetMonitoring; 
  assetId: string; 
  assetName: string;
}) {
  const [activeSection, setActiveSection] = useState<'alerts' | 'logs'>('alerts');
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  if (!monitoring) {
    return (
      <div className="text-center py-8">
        <Activity className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <p className="text-gray-500 text-sm">No monitoring data available</p>
        <p className="text-gray-600 text-xs mt-1">Deploy this feature to see production metrics</p>
      </div>
    );
  }

  const statusColors = {
    healthy: 'text-emerald-400 bg-emerald-500/20',
    warning: 'text-orange-400 bg-orange-500/20',
    critical: 'text-red-400 bg-red-500/20',
  };

  const activeAlerts = monitoring.alerts.filter(a => a.status === 'active');

  return (
    <div className="space-y-4">
      {/* Status header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${statusColors[monitoring.status]}`}>
            <span className="flex items-center gap-2">
              {monitoring.status === 'healthy' && <CheckCircle2 className="w-4 h-4" />}
              {monitoring.status === 'warning' && <AlertTriangle className="w-4 h-4" />}
              {monitoring.status === 'critical' && <XCircle className="w-4 h-4" />}
              {monitoring.status.charAt(0).toUpperCase() + monitoring.status.slice(1)}
            </span>
          </div>
          {activeAlerts.length > 0 && (
            <span className="text-sm text-orange-400">
              {activeAlerts.length} active alert{activeAlerts.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
        <span className="text-xs text-gray-500">
          Updated {monitoring.lastUpdated.toLocaleTimeString()}
        </span>
      </div>

      {/* Section tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-[#1e2235]">
        <button
          onClick={() => setActiveSection('alerts')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === 'alerts' 
              ? 'bg-orange-500/20 text-orange-400' 
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          Alerts
          {activeAlerts.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-orange-500/30 text-xs">
              {activeAlerts.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSection('logs')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === 'logs' 
              ? 'bg-cyan-500/20 text-cyan-400' 
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Terminal className="w-4 h-4" />
          Logs
          <span className="px-1.5 py-0.5 rounded-full bg-[#2a2f45] text-xs text-gray-400">
            {monitoring.logs.length}
          </span>
        </button>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeSection === 'alerts' ? (
          <motion.div
            key="alerts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            {monitoring.alerts.length === 0 ? (
              <div className="text-center py-8 bg-[#1e2235]/50 rounded-xl">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
                <p className="text-emerald-400 text-sm font-medium">No alerts</p>
                <p className="text-gray-500 text-xs mt-1">Everything is running smoothly</p>
              </div>
            ) : (
              monitoring.alerts.map((alert) => (
                <AlertCard 
                  key={alert.id} 
                  alert={alert} 
                  isExpanded={expandedAlert === alert.id}
                  onToggle={() => setExpandedAlert(expandedAlert === alert.id ? null : alert.id)}
                  assetId={assetId}
                  assetName={assetName}
                />
              ))
            )}
          </motion.div>
        ) : (
          <motion.div
            key="logs"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <LogViewer logs={monitoring.logs} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AlertCard({ alert, isExpanded, onToggle, assetId, assetName }: {
  alert: MonitoringAlert;
  isExpanded: boolean;
  onToggle: () => void;
  assetId: string;
  assetName: string;
}) {
  const { requestAutoFix, setAssets } = useAppContext();
  const [showStackTrace, setShowStackTrace] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const severityConfig = {
    critical: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: XCircle },
    warning: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', icon: AlertTriangle },
    info: { color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', icon: Activity },
  };

  const config = severityConfig[alert.severity];
  const Icon = config.icon;

  const handleAutoFix = () => {
    setIsProcessing(true);
    
    // Create an issue from the alert
    const issueFromAlert: Issue = {
      id: `alert-${alert.id}-${Date.now()}`,
      title: alert.title,
      description: `${alert.message}\n\nAI Analysis: ${alert.aiSummary || 'No analysis available'}\n\nSuggested Fix: ${alert.aiSuggestedFix || 'No suggestion available'}`,
      severity: alert.severity,
      autoFixAvailable: true,
      autoFixPending: true,
      createdAt: new Date(),
      featureId: assetId,
      sourceAlertId: alert.id, // Store the alert ID for later resolution
    };

    console.log('[AlertCard] Creating issue from alert:', issueFromAlert);
    console.log('[AlertCard] Asset ID:', assetId, 'Asset Name:', assetName);

    // Add the issue to the feature's issues list
    setAssets(prev => {
      console.log('[AlertCard] Current assets before update:', prev.map(a => ({ id: a.id, issues: a.issues.map(i => i.id) })));
      
      return prev.map(asset => {
        if (asset.id === assetId) {
          // Check if issue already exists (by alert id)
          const alreadyExists = asset.issues.some(i => i.id.includes(alert.id));
          if (alreadyExists) {
            console.log('[AlertCard] Issue already exists, skipping');
            return asset;
          }
          console.log('[AlertCard] Adding issue to asset:', asset.id);
          return {
            ...asset,
            issues: [...asset.issues, issueFromAlert],
            status: asset.status === 'complete' ? 'issue' : asset.status,
          };
        }
        return asset;
      });
    });

    // Send to chat for AI fix
    requestAutoFix(issueFromAlert, assetName);
  };

  return (
    <div className={`rounded-xl overflow-hidden ${config.bg} border ${config.border}`}>
      {/* Header */}
      <div 
        className="p-4 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          <Icon className={`w-5 h-5 ${config.color} shrink-0 mt-0.5`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className={`text-sm font-medium ${config.color}`}>{alert.title}</p>
              <span className="px-1.5 py-0.5 rounded bg-[#1e2235] text-gray-400 text-xs">
                {alert.occurrences} occurrences
              </span>
              {alert.status === 'active' && (
                <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 text-xs animate-pulse">
                  Active
                </span>
              )}
            </div>
            <p className="text-gray-400 text-xs mt-1 line-clamp-2">{alert.message}</p>
          </div>
          <motion.div animate={{ rotate: isExpanded ? 90 : 0 }}>
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </motion.div>
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-[#1e2235]"
          >
            <div className="p-4 space-y-4">
              {/* AI Summary */}
              {alert.aiSummary && (
                <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span className="text-purple-400 text-xs font-medium">AI Analysis</span>
                  </div>
                  <p className="text-gray-300 text-sm">{alert.aiSummary}</p>
                </div>
              )}

              {/* Suggested Fix */}
              {alert.aiSuggestedFix && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400 text-xs font-medium">Suggested Fix</span>
                  </div>
                  <p className="text-gray-300 text-sm">{alert.aiSuggestedFix}</p>
                </div>
              )}

              {/* Stack Trace */}
              {alert.stackTrace && (
                <div>
                  <button
                    onClick={() => setShowStackTrace(!showStackTrace)}
                    className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-300"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    {showStackTrace ? 'Hide' : 'Show'} Stack Trace
                    <motion.div animate={{ rotate: showStackTrace ? 90 : 0 }}>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {showStackTrace && (
                      <motion.pre
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-2 p-3 rounded-lg bg-[#0a0b12] text-red-300 text-xs font-mono overflow-x-auto"
                      >
                        {alert.stackTrace}
                      </motion.pre>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Related Logs */}
              {alert.relatedLogs.length > 0 && (
                <div>
                  <p className="text-xs text-gray-400 mb-2">Related Logs ({alert.relatedLogs.length})</p>
                  <div className="space-y-1">
                    {alert.relatedLogs.map((log) => (
                      <LogRow key={log.id} log={log} compact />
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#1e2235]">
                <motion.button
                  onClick={handleAutoFix}
                  disabled={isProcessing}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    isProcessing 
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 cursor-default'
                      : 'bg-purple-500/20 text-purple-400 border-purple-500/30 hover:bg-purple-500/30'
                  }`}
                  whileHover={isProcessing ? {} : { scale: 1.02 }}
                  whileTap={isProcessing ? {} : { scale: 0.98 }}
                >
                  {isProcessing ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                        <RefreshCw className="w-4 h-4" />
                      </motion.div>
                      Issue Created & Sent to AI
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      Auto-fix with AI
                    </>
                  )}
                </motion.button>
                <motion.button
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e2235] text-gray-400 text-sm font-medium
                    hover:text-gray-200 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Acknowledge
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LogViewer({ logs }: { logs: LogEntry[] }) {
  const [filter, setFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'debug'>('all');
  
  const filteredLogs = logs.filter(log => filter === 'all' || log.level === filter);
  const sortedLogs = [...filteredLogs].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  return (
    <div className="space-y-3">
      {/* Filter buttons */}
      <div className="flex gap-1">
        {(['all', 'error', 'warn', 'info', 'debug'] as const).map((level) => {
          const count = level === 'all' ? logs.length : logs.filter(l => l.level === level).length;
          const colors = {
            all: 'text-gray-400',
            error: 'text-red-400',
            warn: 'text-orange-400',
            info: 'text-cyan-400',
            debug: 'text-gray-500',
          };
          return (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filter === level 
                  ? `${colors[level]} bg-[#1e2235]` 
                  : 'text-gray-600 hover:text-gray-400'
              }`}
            >
              {level.toUpperCase()} ({count})
            </button>
          );
        })}
      </div>

      {/* Log entries */}
      <div className="bg-[#0a0b12] rounded-xl border border-[#1e2235] overflow-hidden">
        <div className="max-h-64 overflow-y-auto">
          {sortedLogs.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              No logs matching filter
            </div>
          ) : (
            <div className="divide-y divide-[#1e2235]/50">
              {sortedLogs.map((log) => (
                <LogRow key={log.id} log={log} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LogRow({ log, compact = false }: { log: LogEntry; compact?: boolean }) {
  const levelConfig = {
    info: { color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
    warn: { color: 'text-orange-400', bg: 'bg-orange-500/20' },
    error: { color: 'text-red-400', bg: 'bg-red-500/20' },
    debug: { color: 'text-gray-500', bg: 'bg-gray-500/20' },
  };

  const config = levelConfig[log.level];

  return (
    <div className={`flex items-start gap-3 ${compact ? 'p-2' : 'px-4 py-2.5'} hover:bg-[#1e2235]/30 font-mono`}>
      <span className="text-gray-600 text-xs shrink-0">
        {log.timestamp.toLocaleTimeString()}
      </span>
      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${config.color} ${config.bg} shrink-0`}>
        {log.level.toUpperCase()}
      </span>
      <span className="text-gray-300 text-xs flex-1 break-all">
        {log.message}
      </span>
      {log.source && (
        <span className="text-gray-600 text-xs shrink-0">
          {log.source}
        </span>
      )}
    </div>
  );
}
