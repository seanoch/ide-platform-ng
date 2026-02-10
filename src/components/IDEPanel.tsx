import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Code2, 
  GitCompare,
  X
} from 'lucide-react';
import { Asset, Message, ViewMode, FileNavigation } from '../types';
import { ProjectAssetsPanel } from './ProjectAssetsPanel';
import { CodePanel } from './CodePanel';
import { FeatureDiffPanel } from './FeatureDiffPanel';

interface IDEPanelProps {
  assets: Asset[];
  selectedMessage: Message | undefined;
  onDeselectMessage: () => void;
  selectedFile: FileNavigation | null;
  activeView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

export function IDEPanel({ 
  assets, 
  selectedMessage, 
  onDeselectMessage,
  selectedFile,
  activeView,
  onViewChange
}: IDEPanelProps) {
  const hasChanges = selectedMessage?.changes && selectedMessage.changes.length > 0;

  // Switch to diff view when message with changes is selected
  useEffect(() => {
    if (hasChanges) {
      onViewChange('diff');
    }
  }, [selectedMessage?.id]);

  const tabs = [
    { id: 'assets' as ViewMode, icon: LayoutDashboard, label: 'Project Assets' },
    { id: 'code' as ViewMode, icon: Code2, label: 'Code' },
  ];

  return (
    <div className="h-full flex flex-col bg-[#0a0b12]">
      {/* IDE Header with tabs */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-[#1e2235]/50 bg-[#12141f]">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onViewChange(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${activeView === tab.id 
                  ? 'bg-[#1e2235] text-cyan-400' 
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#1e2235]/50'}
              `}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
          
          {/* Diff tab - only visible when message with changes is selected */}
          <AnimatePresence>
            {hasChanges && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9, width: 0 }}
                animate={{ opacity: 1, scale: 1, width: 'auto' }}
                exit={{ opacity: 0, scale: 0.9, width: 0 }}
                onClick={() => onViewChange('diff')}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all overflow-hidden
                  ${activeView === 'diff' 
                    ? 'bg-purple-500/20 text-purple-400 ring-1 ring-purple-500/30' 
                    : 'text-purple-400 hover:bg-purple-500/10'}
                `}
              >
                <GitCompare className="w-4 h-4" />
                <span className="whitespace-nowrap">Changes</span>
                <span className="bg-purple-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {selectedMessage.changes!.length}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeselectMessage();
                    onViewChange('assets');
                  }}
                  className="ml-1 p-0.5 rounded hover:bg-purple-500/30"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search in project..."
            className="w-64 h-8 pl-3 pr-8 rounded-lg bg-[#1e2235] border border-[#2a2f45] 
              text-gray-300 placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeView === 'assets' && (
            <motion.div
              key="assets"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <ProjectAssetsPanel assets={assets} />
            </motion.div>
          )}
          {activeView === 'code' && (
            <motion.div
              key="code"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <CodePanel selectedFile={selectedFile} />
            </motion.div>
          )}
          {activeView === 'diff' && hasChanges && (
            <motion.div
              key="diff"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <FeatureDiffPanel 
                changes={selectedMessage.changes!}
                messageContent={selectedMessage.content}
                onChangesApplied={onDeselectMessage}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
