import React, { useState } from 'react';
import { Trash2, AlertTriangle, X, Sparkles, RotateCcw } from 'lucide-react';
import { Roadmap } from '../types';

interface DeleteRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  roadmap: Roadmap | null;
  onConfirmDelete: (clearNotesAndProgress: boolean) => void;
}

export const DeleteRoadmapModal: React.FC<DeleteRoadmapModalProps> = ({
  isOpen,
  onClose,
  roadmap,
  onConfirmDelete,
}) => {
  const [clearProgress, setClearProgress] = useState(true);

  if (!isOpen || !roadmap) return null;

  const handleDelete = () => {
    onConfirmDelete(clearProgress);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#0A0A0C] border border-[#27272a] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#18181b] flex items-center justify-between bg-[#050507]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Delete Current Roadmap</h3>
              <p className="text-[11px] text-slate-400">Start fresh with a new learning goal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#121216] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-500/25 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-red-200">
                Are you sure you want to delete this study plan?
              </p>
              <p className="text-slate-400 leading-relaxed">
                Current goal: <strong className="text-slate-200">{roadmap.targetRole}</strong> ({roadmap.timeline}, {roadmap.dailyTime}/day).
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Deleting this roadmap will return you to the AI Curriculum Architect form where you can specify any new target role, timeline, and tutorial language.
          </p>

          {/* Reset progress option */}
          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#050507] border border-[#18181b] cursor-pointer hover:border-[#27272a] transition-all">
            <input
              type="checkbox"
              checked={clearProgress}
              onChange={(e) => setClearProgress(e.target.checked)}
              className="w-4 h-4 text-red-600 bg-slate-900 border-slate-700 rounded focus:ring-red-500 cursor-pointer"
            />
            <span className="text-xs text-slate-300 font-medium">
              Also reset completed lesson checkpoints and notes
            </span>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-[#121216] border border-transparent hover:border-[#27272a] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/30 flex items-center gap-1.5 transition-all hover:scale-[1.02]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete & Make New</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
