import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  X, 
  ChevronDown,
  FileCode,
  Plus,
  Minus,
  Edit3,
  GitBranch,
  Eye,
  ArrowRight,
  CheckCircle2,
  Package,
  Sparkles,
  ExternalLink,
  Zap,
  RefreshCw
} from 'lucide-react';
import { FeatureChange, SequenceStep } from '../types';
import { UIComparison } from './UIPreviewMockups';
import { useAppContext } from '../App';

interface FeatureDiffPanelProps {
  changes: FeatureChange[];
  messageContent: string;
  onChangesApplied?: () => void;
}

export function FeatureDiffPanel({ changes, messageContent, onChangesApplied }: FeatureDiffPanelProps) {
  const { applyFeatureChange, setAssets } = useAppContext();
  const [expandedChange, setExpandedChange] = useState<string | null>(changes[0]?.id || null);
  const [appliedChanges, setAppliedChanges] = useState<Set<string>>(new Set());
  const [isApplyingAll, setIsApplyingAll] = useState(false);
  const [allApplied, setAllApplied] = useState(false);

  const applyChange = (change: FeatureChange) => {
    console.log('[FeatureDiffPanel.applyChange] Calling applyFeatureChange for:', change.id);
    applyFeatureChange(change);
    setAppliedChanges(prev => new Set([...prev, change.id]));
  };

  const applyAllChanges = () => {
    setIsApplyingAll(true);
    
    // Apply changes one by one with animation delay
    changes.forEach((change, index) => {
      setTimeout(() => {
        applyChange(change);
        if (index === changes.length - 1) {
          setTimeout(() => {
            setIsApplyingAll(false);
            setAllApplied(true);
            onChangesApplied?.();
          }, 500);
        }
      }, index * 300);
    });
  };

  const rejectAllChanges = () => {
    // Mark issues as not auto-fix pending (don't apply the fix)
    setAssets(prev => prev.map(asset => ({
      ...asset,
      issues: asset.issues.map(issue => ({
        ...issue,
        autoFixPending: false,
      })),
    })));
    onChangesApplied?.();
  };

  const allChangesApplied = appliedChanges.size === changes.length || allApplied;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#1e2235]/50">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            allChangesApplied ? 'bg-emerald-500/20' : 'bg-purple-500/20'
          }`}>
            {allChangesApplied ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <Sparkles className="w-5 h-5 text-purple-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-100">
              {allChangesApplied ? 'Changes Applied!' : 'Proposed Changes'}
            </h2>
            <p className="text-gray-500 text-sm">
              {allChangesApplied 
                ? 'All changes have been applied successfully' 
                : 'Review AI-generated feature modifications'}
            </p>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-[#1e2235] border border-[#2a2f45]">
          <p className="text-gray-300 text-sm">{messageContent}</p>
        </div>
      </div>

      {/* Changes list */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {changes.map((change, index) => (
            <FeatureChangeCard
              key={change.id}
              change={change}
              index={index}
              isExpanded={expandedChange === change.id}
              onToggle={() => setExpandedChange(expandedChange === change.id ? null : change.id)}
              isApplied={appliedChanges.has(change.id)}
              onApply={() => applyChange(change)}
            />
          ))}
        </div>
      </div>

      {/* Action bar */}
      <div className="px-6 py-4 border-t border-[#1e2235]/50 flex items-center justify-between">
        {allChangesApplied ? (
          <div className="flex-1 flex items-center justify-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-medium">All changes applied - Issues resolved!</span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <motion.button
                onClick={rejectAllChanges}
                className="px-4 py-2.5 rounded-lg border border-red-500/30 text-red-400 
                  hover:bg-red-500/10 transition-colors flex items-center gap-2 text-sm font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <X className="w-4 h-4" />
                Reject All
              </motion.button>
            </div>
            <div className="flex items-center gap-3">
              <motion.button
                onClick={applyAllChanges}
                disabled={isApplyingAll}
                className={`px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 text-sm ${
                  isApplyingAll 
                    ? 'bg-emerald-500/50 text-white cursor-wait'
                    : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
                }`}
                whileHover={isApplyingAll ? {} : { scale: 1.02 }}
                whileTap={isApplyingAll ? {} : { scale: 0.98 }}
              >
                {isApplyingAll ? (
                  <>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                      <RefreshCw className="w-4 h-4" />
                    </motion.div>
                    Applying...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Apply All Changes
                  </>
                )}
              </motion.button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FeatureChangeCard({ change, index, isExpanded, onToggle, isApplied, onApply }: {
  change: FeatureChange;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  isApplied?: boolean;
  onApply?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'files' | 'flow' | 'ui'>('ui');
  
  const typeConfig = {
    'feature-add': { icon: Plus, color: 'text-emerald-400', bg: 'bg-emerald-500/20', label: 'New Feature' },
    'feature-modify': { icon: Edit3, color: 'text-cyan-400', bg: 'bg-cyan-500/20', label: 'Modified' },
    'feature-delete': { icon: Minus, color: 'text-red-400', bg: 'bg-red-500/20', label: 'Removed' },
  };

  const config = typeConfig[change.type];
  const TypeIcon = config.icon;

  const hasUI = !!change.uiChanges;
  const hasFlow = !!change.sequenceChanges;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`
        rounded-xl overflow-hidden border transition-all bg-[#12141f]
        ${isApplied ? 'border-emerald-500/30 ring-1 ring-emerald-500/10' : ''}
        ${isExpanded && !isApplied ? 'border-purple-500/30 ring-1 ring-purple-500/10' : ''}
        ${!isExpanded && !isApplied ? 'border-[#1e2235] hover:border-[#2a2f45]' : ''}
      `}
    >
      {/* Header */}
      <div 
        className="p-4 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center shrink-0`}>
            <Package className={`w-5 h-5 ${config.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-100">{change.featureName}</h3>
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${config.bg} ${config.color} flex items-center gap-1`}>
                <TypeIcon className="w-3 h-3" />
                {config.label}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-0.5">{change.description}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {isApplied ? (
              <span className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Applied
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1.5 text-gray-400 text-sm">
                  <FileCode className="w-4 h-4" />
                  {change.files.length} files
                </span>
                {hasUI && <Eye className="w-4 h-4 text-purple-400" />}
                {hasFlow && <GitBranch className="w-4 h-4 text-cyan-400" />}
              </>
            )}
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
            {/* Tabs */}
            <div className="flex border-b border-[#1e2235] px-4">
              {hasUI && (
                <button
                  onClick={() => setActiveTab('ui')}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                    activeTab === 'ui' ? 'border-purple-500 text-purple-400' : 'border-transparent text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  UI Changes
                </button>
              )}
              {hasFlow && (
                <button
                  onClick={() => setActiveTab('flow')}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                    activeTab === 'flow' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-gray-500 hover:text-gray-300'
                  }`}
                >
                  <GitBranch className="w-4 h-4" />
                  Flow Changes
                </button>
              )}
              <button
                onClick={() => setActiveTab('files')}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  activeTab === 'files' ? 'border-orange-500 text-orange-400' : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                <FileCode className="w-4 h-4" />
                Files ({change.files.length})
              </button>
            </div>

            <div className="p-4">
              {activeTab === 'ui' && change.uiChanges && (
                <div className="space-y-4">
                  <p className="text-gray-300 text-sm">{change.uiChanges.description}</p>
                  <UIComparison 
                    before={change.uiChanges.before} 
                    after={change.uiChanges.after} 
                  />
                </div>
              )}

              {activeTab === 'flow' && change.sequenceChanges && (
                <SequenceDiff 
                  before={change.sequenceChanges.before} 
                  after={change.sequenceChanges.after} 
                />
              )}

              {activeTab === 'files' && (
                <div className="space-y-2">
                  {change.files.map((file, i) => (
                    <FileChangeRow key={i} file={file} />
                  ))}
                </div>
              )}

              {/* Actions for this change */}
              <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-[#1e2235]">
                {isApplied ? (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Changes applied successfully</span>
                  </div>
                ) : (
                  <>
                    <motion.button
                      className="px-3 py-1.5 rounded-lg text-gray-400 hover:text-gray-200 
                        hover:bg-[#1e2235] transition-colors text-sm flex items-center gap-1.5"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <X className="w-4 h-4" />
                      Skip
                    </motion.button>
                    <motion.button
                      onClick={onApply}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 
                        hover:bg-emerald-500/30 transition-colors text-sm font-medium flex items-center gap-1.5"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Apply This
                    </motion.button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FileChangeRow({ file }: { file: { path: string; change: 'added' | 'modified' | 'deleted'; lineStart?: number; lineEnd?: number } }) {
  const changeConfig = {
    added: { icon: Plus, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Added' },
    modified: { icon: Edit3, color: 'text-cyan-400', bg: 'bg-cyan-500/10', label: 'Modified' },
    deleted: { icon: Minus, color: 'text-red-400', bg: 'bg-red-500/10', label: 'Deleted' },
  };

  const config = changeConfig[file.change];
  const ChangeIcon = config.icon;

  return (
    <motion.button
      className={`w-full flex items-center gap-3 p-3 rounded-lg ${config.bg} group cursor-pointer
        hover:ring-1 hover:ring-cyan-500/30 transition-all text-left`}
      whileHover={{ x: 4 }}
      onClick={() => console.log('View diff for:', file.path)}
    >
      <ChangeIcon className={`w-4 h-4 ${config.color} shrink-0`} />
      <div className="flex-1 min-w-0">
        <code className="text-sm font-mono text-gray-300 block truncate">{file.path}</code>
        {file.lineStart && (
          <span className="text-xs text-gray-500">
            Lines {file.lineStart}{file.lineEnd && `-${file.lineEnd}`}
          </span>
        )}
      </div>
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${config.bg} ${config.color}`}>
        {config.label}
      </span>
      <ExternalLink className="w-4 h-4 text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </motion.button>
  );
}

function SequenceDiff({ before, after }: { before: SequenceStep[]; after: SequenceStep[] }) {
  const [view, setView] = useState<'before' | 'after' | 'side-by-side'>('side-by-side');

  // Find which steps are new in 'after'
  const beforeStrs = new Set(before.map(s => `${s.from}-${s.to}-${s.action}`));
  const afterStrs = new Set(after.map(s => `${s.from}-${s.to}-${s.action}`));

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
          Before ({before.length})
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
          After ({after.length})
        </button>
      </div>

      {/* Content */}
      <div className={`grid gap-4 ${view === 'side-by-side' ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {(view === 'before' || view === 'side-by-side') && (
          <div className="rounded-xl overflow-hidden">
            <div className="bg-red-500/10 px-3 py-1.5 border-b border-red-500/20">
              <span className="text-red-400 text-xs font-medium">Before</span>
            </div>
            <div className="p-3 bg-[#1e2235] space-y-1">
              {before.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No previous flow</p>
              ) : (
                before.map((step, i) => (
                  <SequenceStepRow 
                    key={i} 
                    step={step} 
                    index={i} 
                    isNew={false} 
                    isRemoved={!afterStrs.has(`${step.from}-${step.to}-${step.action}`)} 
                  />
                ))
              )}
            </div>
          </div>
        )}
        
        {(view === 'after' || view === 'side-by-side') && (
          <div className="rounded-xl overflow-hidden">
            <div className="bg-emerald-500/10 px-3 py-1.5 border-b border-emerald-500/20">
              <span className="text-emerald-400 text-xs font-medium">After</span>
            </div>
            <div className="p-3 bg-[#1e2235] space-y-1">
              {after.map((step, i) => (
                <SequenceStepRow 
                  key={i} 
                  step={step} 
                  index={i} 
                  isNew={!beforeStrs.has(`${step.from}-${step.to}-${step.action}`)} 
                  isRemoved={false} 
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SequenceStepRow({ step, index, isNew, isRemoved }: { 
  step: SequenceStep; 
  index: number;
  isNew: boolean;
  isRemoved: boolean;
}) {
  return (
    <div className={`
      flex items-center gap-2 p-2 rounded-lg transition-colors text-sm
      ${isNew ? 'bg-emerald-500/10 border border-emerald-500/20' : ''}
      ${isRemoved ? 'bg-red-500/10 border border-red-500/20 opacity-60' : ''}
      ${!isNew && !isRemoved ? 'bg-[#12141f]' : ''}
    `}>
      <span className={`
        w-5 h-5 rounded-full text-xs flex items-center justify-center shrink-0 font-mono
        ${isNew ? 'bg-emerald-500/20 text-emerald-400' : ''}
        ${isRemoved ? 'bg-red-500/20 text-red-400' : ''}
        ${!isNew && !isRemoved ? 'bg-cyan-500/20 text-cyan-400' : ''}
      `}>
        {isNew ? '+' : isRemoved ? '-' : index + 1}
      </span>
      <span className="text-purple-400 font-medium shrink-0">{step.from}</span>
      <ArrowRight className="w-3 h-3 text-gray-600 shrink-0" />
      <span className="text-cyan-400 font-medium shrink-0">{step.to}</span>
      <span className={`truncate ${isNew ? 'text-emerald-300' : isRemoved ? 'text-red-300' : 'text-gray-400'}`}>
        {step.action}
      </span>
    </div>
  );
}
