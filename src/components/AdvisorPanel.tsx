import React from "react";
import { AIRecommendation, Task } from "../types";
import { Sparkles, BrainCircuit, AlertTriangle, Lightbulb, Loader2 } from "lucide-react";

interface AdvisorPanelProps {
  recommendations: AIRecommendation[];
  tasks: Task[];
  onAnalyzeBoard: () => void;
  isAnalyzing: boolean;
  onSelectTask?: (taskId: string) => void;
}

export default function AdvisorPanel({
  recommendations,
  tasks,
  onAnalyzeBoard,
  isAnalyzing,
  onSelectTask,
}: AdvisorPanelProps) {
  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl" id="ai-advisor-panel">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#00d4ff]" />
          <h2 className="text-xs font-display font-bold tracking-widest uppercase text-white">
            Predictive Advisor
          </h2>
        </div>
        <button
          id="analyze-board-ref-btn"
          disabled={isAnalyzing}
          onClick={onAnalyzeBoard}
          className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all bg-[#00d4ff] text-black hover:bg-white disabled:opacity-50 flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,212,255,0.2)]`}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" /> ANALYZING...
            </>
          ) : (
            <>
              <BrainCircuit className="w-3.5 h-3.5" /> Analyze Board
            </>
          )}
        </button>
      </div>

      <p className="text-[11px] text-gray-400 leading-relaxed">
        Let Gemini audit your deadline dashboard automatically. It checks your task workload, highlights bottlenecks, and optimizes your focus sequence:
      </p>

      {/* RECOMMENDATION LIST OR STATES */}
      {isAnalyzing ? (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-3 bg-[#050505] rounded-xl border border-white/5" id="analysis-loading-holder">
          <Loader2 className="w-8 h-8 text-[#00d4ff] animate-spin" />
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-white font-display">
              Decrypting Deadlines...
            </h4>
            <p className="text-[10px] text-gray-400 max-w-xs leading-normal italic">
              "Sorting through priorities. Take a deep breath. Focus is the art of ignoring 99% of things."
            </p>
          </div>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="bg-[#050505] border border-white/5 rounded-xl p-5 text-center text-gray-400 text-xs py-7 italic" id="rec-empty-state">
          No current recommendations. Click <strong className="text-[#00d4ff]">Analyze Board</strong> above to let Gemini review your work list & layout custom plans.
        </div>
      ) : (
        <div className="space-y-3" id="recommendations-container">
          {recommendations.map((rec) => {
            // Find if there's a match for targeted tasks
            const targetedTask = rec.taskId ? tasks.find((t) => t.id === rec.taskId) : null;

            return (
              <div
                key={rec.id}
                id={`rec-item-${rec.id}`}
                className="bg-[#050505] border border-white/5 rounded-xl p-4 space-y-3 hover:border-white/10 transition-all"
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    {rec.type === "urgency" && (
                      <div className="p-1.5 rounded-lg bg-[#ff4d4d]/10 border border-[#ff4d4d]/20 text-[#ff4d4d]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {rec.type === "method" && (
                      <div className="p-1.5 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#00d4ff]">
                        <Lightbulb className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {rec.type === "rescue" && (
                      <div className="p-1.5 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/20 text-[#00ff88]">
                        <BrainCircuit className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1 py-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-display text-white">
                        {rec.title}
                      </span>
                      <span className="font-mono text-[8px] px-1.5 py-0.5 rounded-lg uppercase tracking-wider font-bold bg-[#111111] border border-white/5 text-gray-400">
                        {rec.type}
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-400 leading-normal">
                      {rec.content}
                    </p>
                  </div>
                </div>

                {/* Optional Quick Action to highlight user tasks */}
                {targetedTask && (
                  <div className="flex items-center justify-between pt-2 border-t border-white/5" id={`target-task-panel-${rec.id}`}>
                    <span className="text-[10px] text-gray-500 italic max-w-40 truncate">
                      Ref: "{targetedTask.title}"
                    </span>
                    <button
                      id={`rec-target-focus-btn-${rec.id}`}
                      onClick={() => onSelectTask && onSelectTask(targetedTask.id)}
                      className="text-[9px] font-bold text-[#00d4ff] hover:text-[#00d4ff]/80 uppercase font-mono tracking-wider"
                    >
                      Inspect Task &rarr;
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
