import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  AlertTriangle, 
  Zap, 
  Send,
  MessageSquare,
  Bug,
  Lightbulb,
  ChevronDown,
  Package
} from 'lucide-react';
import { Asset } from '../types';

interface ReportIssueDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (issue: {
    title: string;
    description: string;
    severity: 'critical' | 'warning' | 'info';
    autoFix: boolean;
    featureId?: string;
    featureName?: string;
  }) => void;
  featureId?: string;
  featureName?: string;
  mode: 'issue' | 'question';
  assets: Asset[];
}

export function ReportIssueDialog({ 
  isOpen, 
  onClose, 
  onSubmit, 
  featureId: initialFeatureId,
  featureName: initialFeatureName,
  mode,
  assets
}: ReportIssueDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'critical' | 'warning' | 'info'>('warning');
  const [autoFix, setAutoFix] = useState(true);
  const [isFeatureDropdownOpen, setIsFeatureDropdownOpen] = useState(false);

  // Default to first feature if none provided (for issues, feature is required)
  const getDefaultFeatureId = () => {
    if (initialFeatureId) return initialFeatureId;
    if (mode === 'issue' && assets.length > 0) return assets[0].id;
    return undefined;
  };
  
  const [selectedFeatureId, setSelectedFeatureId] = useState<string | undefined>(getDefaultFeatureId());

  // Update selected feature when props change
  useEffect(() => {
    setSelectedFeatureId(initialFeatureId || (mode === 'issue' && assets.length > 0 ? assets[0].id : undefined));
  }, [initialFeatureId, mode, assets]);

  const selectedFeature = assets.find(a => a.id === selectedFeatureId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSubmit({
        title: title.trim(),
        description: description.trim(),
        severity,
        autoFix,
        featureId: selectedFeatureId,
        featureName: selectedFeature?.name,
      });
      // Reset form
      setTitle('');
      setDescription('');
      setSeverity('warning');
      setAutoFix(true);
      setSelectedFeatureId(undefined);
      onClose();
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setSeverity('warning');
    setAutoFix(true);
    setSelectedFeatureId(undefined);
    onClose();
  };

  const isQuestion = mode === 'question';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            onClick={handleClose}
          />

          {/* Dialog */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-[#12141f] rounded-2xl border border-[#2a2f45] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-[#1e2235]">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isQuestion ? 'bg-purple-500/20' : 'bg-orange-500/20'
                  }`}>
                    {isQuestion ? (
                      <MessageSquare className="w-5 h-5 text-purple-400" />
                    ) : (
                      <Bug className="w-5 h-5 text-orange-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-100">
                      {isQuestion ? 'Ask AI' : 'Report Issue'}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {isQuestion ? 'Get help from the AI assistant' : 'Report a bug or problem'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-[#1e2235] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* Feature selector - only for questions */}
                {isQuestion && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Related Feature (optional)
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsFeatureDropdownOpen(!isFeatureDropdownOpen)}
                        className="w-full flex items-center justify-between gap-3 h-11 px-4 rounded-lg 
                          bg-[#1e2235] border border-[#2a2f45] text-left
                          hover:border-[#3a3f55] transition-colors"
                      >
                        {selectedFeature ? (
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-cyan-400" />
                            <span className="text-gray-200">{selectedFeature.name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-500">Select a feature...</span>
                        )}
                        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isFeatureDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Dropdown */}
                      <AnimatePresence>
                        {isFeatureDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-[#1e2235] border border-[#2a2f45] 
                              rounded-lg shadow-xl overflow-hidden z-10 max-h-48 overflow-y-auto"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedFeatureId(undefined);
                                setIsFeatureDropdownOpen(false);
                              }}
                              className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors
                                ${!selectedFeatureId ? 'bg-cyan-500/10 text-cyan-400' : 'text-gray-400 hover:bg-[#252836]'}
                              `}
                            >
                              <span className="text-gray-500">—</span>
                              <span>General (no specific feature)</span>
                            </button>

                            {assets.map((asset) => (
                              <button
                                key={asset.id}
                                type="button"
                                onClick={() => {
                                  setSelectedFeatureId(asset.id);
                                  setIsFeatureDropdownOpen(false);
                                }}
                                className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors
                                  ${selectedFeatureId === asset.id ? 'bg-cyan-500/10 text-cyan-400' : 'text-gray-300 hover:bg-[#252836]'}
                                `}
                              >
                                <Package className="w-4 h-4 text-gray-500" />
                                <span>{asset.name}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {isQuestion ? 'Your question' : 'Issue title'}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={isQuestion ? "What would you like to know?" : "Brief description of the issue"}
                    className="w-full h-11 px-4 rounded-lg bg-[#1e2235] border border-[#2a2f45]
                      text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-purple-500/50"
                    autoFocus
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {isQuestion ? 'Additional context (optional)' : 'Details (optional)'}
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={isQuestion 
                      ? "Any additional context that might help..." 
                      : "Steps to reproduce, expected behavior, etc."}
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg bg-[#1e2235] border border-[#2a2f45]
                      text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:border-purple-500/50 resize-none"
                  />
                </div>

                {/* Severity (only for issues) */}
                {!isQuestion && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Severity
                    </label>
                    <div className="flex gap-2">
                      <SeverityButton
                        value="critical"
                        label="Critical"
                        icon={AlertTriangle}
                        selected={severity === 'critical'}
                        onClick={() => setSeverity('critical')}
                        color="red"
                      />
                      <SeverityButton
                        value="warning"
                        label="Warning"
                        icon={AlertTriangle}
                        selected={severity === 'warning'}
                        onClick={() => setSeverity('warning')}
                        color="orange"
                      />
                      <SeverityButton
                        value="info"
                        label="Info"
                        icon={Lightbulb}
                        selected={severity === 'info'}
                        onClick={() => setSeverity('info')}
                        color="cyan"
                      />
                    </div>
                  </div>
                )}

                {/* Auto-fix checkbox */}
                <div 
                  className={`
                    p-4 rounded-xl border transition-all cursor-pointer
                    ${autoFix 
                      ? 'bg-emerald-500/10 border-emerald-500/30' 
                      : 'bg-[#1e2235] border-[#2a2f45] hover:border-[#3a3f55]'}
                  `}
                  onClick={() => setAutoFix(!autoFix)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`
                      w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors
                      ${autoFix 
                        ? 'bg-emerald-500 border-emerald-500' 
                        : 'border-gray-500'}
                    `}>
                      {autoFix && (
                        <motion.svg 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-3 h-3 text-white" 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </motion.svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Zap className={`w-4 h-4 ${autoFix ? 'text-emerald-400' : 'text-gray-500'}`} />
                        <span className={`font-medium ${autoFix ? 'text-emerald-300' : 'text-gray-300'}`}>
                          {isQuestion ? 'Send to AI Chat' : 'Request Auto-fix'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {isQuestion 
                          ? 'Ask the AI assistant to help with this question'
                          : 'Let AI attempt to automatically fix this issue'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2.5 rounded-lg text-gray-400 hover:text-gray-200 
                      hover:bg-[#1e2235] transition-colors text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    disabled={!title.trim()}
                    className={`
                      px-5 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 transition-all
                      ${title.trim()
                        ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700'
                        : 'bg-[#1e2235] text-gray-500 cursor-not-allowed'}
                    `}
                    whileHover={title.trim() ? { scale: 1.02 } : {}}
                    whileTap={title.trim() ? { scale: 0.98 } : {}}
                  >
                    <Send className="w-4 h-4" />
                    {autoFix ? 'Submit & Send to Chat' : 'Submit'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function SeverityButton({ 
  label, 
  icon: Icon, 
  selected, 
  onClick, 
  color 
}: {
  value: string;
  label: string;
  icon: React.ElementType;
  selected: boolean;
  onClick: () => void;
  color: 'red' | 'orange' | 'cyan';
}) {
  const colorClasses = {
    red: selected ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'border-[#2a2f45] text-gray-400 hover:border-red-500/30',
    orange: selected ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' : 'border-[#2a2f45] text-gray-400 hover:border-orange-500/30',
    cyan: selected ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' : 'border-[#2a2f45] text-gray-400 hover:border-cyan-500/30',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border transition-all
        ${colorClasses[color]}
      `}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
