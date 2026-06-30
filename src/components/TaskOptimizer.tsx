import React, { useState } from "react";
import { Sparkles, Brain, Zap, Shield, RefreshCw, AlertCircle } from "lucide-react";
import { Task } from "../types";

interface TaskOptimizerProps {
  tasks: Task[];
  selectedProfile: string;
}

export default function TaskOptimizer({ tasks, selectedProfile }: TaskOptimizerProps) {
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [actionType, setActionType] = useState<"fast-simplify" | "standard-optimize" | "deep-stress-mitigation">("standard-optimize");
  const [useThinking, setUseThinking] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeTasks = tasks.filter((t) => !t.completed);

  const handleOptimize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId) {
      setErrorMsg("Please select an active task to optimize.");
      return;
    }

    const targetTask = tasks.find((t) => t.id === selectedTaskId);
    if (!targetTask) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const response = await fetch("/api/ai/smart-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: targetTask,
          focusStyle: selectedProfile,
          actionType,
          useThinking,
        }),
      });

      if (!response.ok) {
        throw new Error("Smart analysis server-side error. Please check your API credentials.");
      }

      const data = await response.json();
      setResult(data.text);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to process task optimization.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-6 space-y-5" id="task-optimizer-panel">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2.5">
          <Brain className="w-5 h-5 text-[#00d4ff]" />
          <div>
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-gray-300">
              Gemini Intelligence Optimizer
            </h3>
            <p className="text-[9px] uppercase font-mono text-gray-500 tracking-wider">
              Tailored Multi-Model Prioritization
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleOptimize} className="space-y-4" id="optimize-form">
        {/* SELECT TASK */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono uppercase text-gray-500 tracking-wider">
            Select Active Target
          </label>
          <select
            id="optimize-task-select"
            value={selectedTaskId}
            onChange={(e) => {
              setSelectedTaskId(e.target.value);
              setErrorMsg(null);
            }}
            disabled={isAnalyzing}
            className="w-full px-3 py-2.5 bg-[#050505] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#00d4ff] font-sans"
          >
            <option value="">-- Choose active task to analyze --</option>
            {activeTasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.urgency.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        {/* SELECT STRATEGY TYPE */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            id="strategy-fast-simplify-btn"
            disabled={isAnalyzing}
            onClick={() => {
              setActionType("fast-simplify");
              setUseThinking(false);
            }}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer ${
              actionType === "fast-simplify"
                ? "bg-[#00ff88]/5 border-[#00ff88]/30 text-[#00ff88]"
                : "bg-[#050505] border-white/5 text-gray-400 hover:bg-white/5"
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Instant</span>
            <span className="text-[8px] font-mono text-gray-500 font-semibold leading-none mt-0.5">LITE MODEL</span>
          </button>

          <button
            type="button"
            id="strategy-standard-optimize-btn"
            disabled={isAnalyzing}
            onClick={() => {
              setActionType("standard-optimize");
              setUseThinking(false);
            }}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer ${
              actionType === "standard-optimize"
                ? "bg-[#00d4ff]/5 border-[#00d4ff]/30 text-[#00d4ff]"
                : "bg-[#050505] border-white/5 text-gray-400 hover:bg-white/5"
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Standard</span>
            <span className="text-[8px] font-mono text-gray-500 font-semibold leading-none mt-0.5">FLASH MODEL</span>
          </button>

          <button
            type="button"
            id="strategy-deep-stress-mitigation-btn"
            disabled={isAnalyzing}
            onClick={() => setActionType("deep-stress-mitigation")}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer ${
              actionType === "deep-stress-mitigation"
                ? "bg-purple-500/10 border-purple-500/30 text-purple-400"
                : "bg-[#050505] border-white/5 text-gray-400 hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-wider leading-none">Deep Cog</span>
            <span className="text-[8px] font-mono text-gray-500 font-semibold leading-none mt-0.5">PRO MODEL</span>
          </button>
        </div>

        {/* THINKING MODE CONTROL (Only enabled for PRO model) */}
        {actionType === "deep-stress-mitigation" && (
          <div className="flex items-center justify-between p-3 bg-purple-950/20 border border-purple-500/10 rounded-xl">
            <div>
              <p className="text-[10px] font-bold text-purple-200">
                Enable High-Cognition Thinking Mode
              </p>
              <p className="text-[8px] text-purple-400 font-mono">
                Activates advanced, verbose reasoning loops.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                id="high-cognition-thinking-checkbox"
                checked={useThinking}
                onChange={(e) => setUseThinking(e.target.checked)}
                className="sr-only peer"
                disabled={isAnalyzing}
              />
              <div className="w-9 h-5 bg-neutral-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
          </div>
        )}

        <button
          type="submit"
          id="optimize-submit-btn"
          disabled={!selectedTaskId || isAnalyzing}
          className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gray-200 active:scale-98 transition-all disabled:opacity-50"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Processing Cognitive Logic...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Optimize Task
            </>
          )}
        </button>
      </form>

      {errorMsg && (
        <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-300 rounded-xl flex items-start gap-2.5 text-[10px] font-mono">
          <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
          <div>{errorMsg}</div>
        </div>
      )}

      {result && (
        <div className="bg-[#050505] p-4 border border-white/5 rounded-xl space-y-2 max-h-[180px] overflow-y-auto scrollbar-thin">
          <div className="flex items-center justify-between text-[8px] font-mono text-gray-500 border-b border-white/5 pb-1 uppercase">
            <span>Optimized Resulting Strategy</span>
            <span className={actionType === "fast-simplify" ? "text-[#00ff88]" : actionType === "deep-stress-mitigation" ? "text-purple-400" : "text-[#00d4ff]"}>
              {actionType === "fast-simplify" ? "Instant (Lite)" : actionType === "deep-stress-mitigation" ? "Deep Pro" : "Flash Standard"}
            </span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap font-sans">
            {result}
          </p>
        </div>
      )}
    </div>
  );
}
