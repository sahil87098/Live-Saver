import React, { useState } from "react";
import { motion } from "motion/react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Task, PlanStep } from "../types";
import { 
  Plus, Calendar, Clock, AlertTriangle, CheckCircle, Circle, 
  Trash2, ChevronDown, ChevronUp, RefreshCw, Star, 
  Sparkles, CheckSquare, ListTodo, Loader2, Mic, MicOff,
  Search, X
} from "lucide-react";

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (task: { 
    title: string; 
    description: string; 
    deadline: string; 
    urgency: Task["urgency"]; 
    impact: Task["impact"]; 
  }) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteMultipleTasks: (ids: string[]) => void;
  onToggleMultipleTasks: (ids: string[], completed: boolean) => void;
  onGenerateRoadmap: (taskId: string) => void;
  onToggleStep: (taskId: string, stepId: string) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  isGeneratingSpecificId: string | null;
}

export default function TaskBoard({
  tasks,
  onAddTask,
  onDeleteTask,
  onToggleTask,
  onDeleteMultipleTasks,
  onToggleMultipleTasks,
  onGenerateRoadmap,
  onToggleStep,
  selectedTaskId,
  setSelectedTaskId,
  isGeneratingSpecificId,
}: TaskBoardProps) {
  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineTime, setDeadlineTime] = useState("23:59");
  const [urgency, setUrgency] = useState<Task["urgency"]>("medium");
  const [impact, setImpact] = useState<Task["impact"]>("medium");

  // Bulk Selection State
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  // Speech Recognition State
  const [isListeningTitle, setIsListeningTitle] = useState(false);
  const [isListeningDesc, setIsListeningDesc] = useState(false);
  const titleRecognitionRef = React.useRef<any>(null);
  const descRecognitionRef = React.useRef<any>(null);

  const isSpeechSupported = typeof window !== "undefined" && (!!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition);

  React.useEffect(() => {
    return () => {
      if (titleRecognitionRef.current) {
        try {
          titleRecognitionRef.current.abort();
        } catch (e) {
          console.error(e);
        }
      }
      if (descRecognitionRef.current) {
        try {
          descRecognitionRef.current.abort();
        } catch (e) {
          console.error(e);
        }
      }
    };
  }, []);

  const toggleListenTitle = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    if (isListeningTitle) {
      if (titleRecognitionRef.current) {
        try {
          titleRecognitionRef.current.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListeningTitle(false);
      return;
    }

    if (isListeningDesc) {
      if (descRecognitionRef.current) {
        try {
          descRecognitionRef.current.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListeningDesc(false);
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListeningTitle(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setTitle((prev) => (prev ? prev + " " + transcript : transcript));
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Title Speech Recognition Error:", event.error);
        setIsListeningTitle(false);
      };

      recognition.onend = () => {
        setIsListeningTitle(false);
      };

      titleRecognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start title speech recognition:", err);
      setIsListeningTitle(false);
    }
  };

  const toggleListenDesc = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    if (isListeningDesc) {
      if (descRecognitionRef.current) {
        try {
          descRecognitionRef.current.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListeningDesc(false);
      return;
    }

    if (isListeningTitle) {
      if (titleRecognitionRef.current) {
        try {
          titleRecognitionRef.current.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListeningTitle(false);
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListeningDesc(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setDescription((prev) => (prev ? prev + " " + transcript : transcript));
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Description Speech Recognition Error:", event.error);
        setIsListeningDesc(false);
      };

      recognition.onend = () => {
        setIsListeningDesc(false);
      };

      descRecognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start description speech recognition:", err);
      setIsListeningDesc(false);
    }
  };

  // Filtering / Sorting State
  const [filter, setFilter] = useState<"all" | "critical" | "active" | "completed">("all");
  const [searchText, setSearchText] = useState("");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !deadlineDate) return;

    const mergedDeadline = `${deadlineDate}T${deadlineTime || "12:00"}:00`;
    onAddTask({
      title,
      description,
      deadline: mergedDeadline,
      urgency,
      impact,
    });

    // Reset Form
    setTitle("");
    setDescription("");
    setDeadlineDate("");
    setDeadlineTime("23:59");
    setUrgency("medium");
    setImpact("medium");
    setShowAddForm(false);
  };

  // Time remaining calculator
  const getTimeRemainingInfo = (deadlineStr: string) => {
    const diffMs = new Date(deadlineStr).getTime() - new Date().getTime();
    if (diffMs < 0) {
      return { text: "PASSED", isOverdue: true, isCritical: false };
    }
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 24) {
      if (diffHours === 0) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        return { text: `${diffMins}m remaining`, isOverdue: false, isCritical: true };
      }
      return { text: `${diffHours}h remaining`, isOverdue: false, isCritical: true };
    }
    if (diffDays === 1) {
      return { text: "Due Tomorrow", isOverdue: false, isCritical: true };
    }
    return { text: `${diffDays} days left`, isOverdue: false, isCritical: false };
  };

  // Filters & Sorters Logic
  const filteredTasks = tasks.filter((task) => {
    // Real-time search filter
    if (searchText) {
      const query = searchText.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchDesc = (task.description || "").toLowerCase().includes(query);
      if (!matchTitle && !matchDesc) return false;
    }

    if (filter === "completed") return task.completed;
    if (filter === "active") return !task.completed && task.roadmap !== null;
    if (filter === "critical") {
      if (task.completed) return false;
      const hours = (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60);
      return hours > 0 && hours < 24;
    }
    return true; // "all"
  }).sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  // Urgency distribution analytics
  const totalActive = tasks.filter(t => !t.completed).length;
  const criticalCount = tasks.filter(t => !t.completed && t.urgency === "critical").length;
  const highCount = tasks.filter(t => !t.completed && t.urgency === "high").length;
  const mediumCount = tasks.filter(t => !t.completed && t.urgency === "medium").length;
  const lowCount = tasks.filter(t => !t.completed && t.urgency === "low").length;

  const intensityScore = (criticalCount * 4) + (highCount * 3) + (mediumCount * 2) + (lowCount * 1);
  let intensityLevel = "Optimal";
  if (intensityScore > 12) {
    intensityLevel = "Critical Emergency";
  } else if (intensityScore > 7) {
    intensityLevel = "High Pressure";
  } else if (intensityScore > 3) {
    intensityLevel = "Elevated Stress";
  } else if (intensityScore > 0) {
    intensityLevel = "Optimal Focus";
  } else {
    intensityLevel = "Relaxed";
  }

  const chartData = [
    { name: "Low", count: lowCount, color: "#00ff88" },
    { name: "Medium", count: mediumCount, color: "#00d4ff" },
    { name: "High", count: highCount, color: "#fbbf24" },
    { name: "Critical", count: criticalCount, color: "#ff4d4d" },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0a0a0a]/95 border border-white/10 rounded-lg p-2 shadow-2xl font-mono text-[10px] space-y-1 backdrop-blur-sm">
          <p className="font-semibold uppercase tracking-wider" style={{ color: data.color }}>
            {data.name} Urgency
          </p>
          <p className="text-white">
            <span className="font-bold text-xs">{data.count}</span> {data.count === 1 ? "task" : "tasks"} active
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5" id="taskboard-container">
      {/* 1. SELECTION / CONTROLS PANEL */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#111111] border border-white/5 rounded-2xl p-4" id="board-controls">
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none" id="filter-triggers">
          <button
            id="filter-all-btn"
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filter === "all" 
                ? "bg-[#00d4ff] text-black font-bold tracking-wide shadow-[0_0_12px_rgba(0,212,255,0.25)]" 
                : "bg-[#050505] text-gray-400 border border-white/5 hover:border-white/10 hover:text-white"
            }`}
          >
            All ({tasks.length})
          </button>
          <button
            id="filter-critical-btn"
            onClick={() => setFilter("critical")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filter === "critical" 
                ? "bg-[#ff4d4d]/15 border-2 border-[#ff4d4d]/50 text-[#ff4d4d] shadow-[0_0_10px_rgba(255,77,77,0.15)]" 
                : "bg-[#050505] text-gray-400 border border-white/5 hover:border-white/10 hover:text-white"
            }`}
          >
            🔥 <span className="text-[10px] md:text-xs">Urgent (&lt;24h)</span>
          </button>
          <button
            id="filter-active-btn"
            onClick={() => setFilter("active")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filter === "active" 
                ? "bg-[#00d4ff]/15 border-2 border-[#00d4ff]/50 text-[#00d4ff] shadow-[0_0_10px_rgba(0,212,255,0.15)]" 
                : "bg-[#050505] text-gray-400 border border-white/5 hover:border-white/10 hover:text-white"
            }`}
          >
            ✨ Roadmaps
          </button>
          <button
            id="filter-completed-btn"
            onClick={() => setFilter("completed")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filter === "completed" 
                ? "bg-[#00ff88]/15 border border-[#00ff88]/30 text-[#00ff88]" 
                : "bg-[#050505] text-gray-400 border border-white/5 hover:border-white/10 hover:text-white"
            }`}
          >
            Completed
          </button>
        </div>

        <button
          id="toggle-add-form-btn"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-[#00d4ff] font-bold transition-all hover:border-[#00d4ff]/30"
        >
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      </div>

      {/* 2. RENDER ADD DEADLINE FORM */}
      {showAddForm && (
        <form onSubmit={handleFormSubmit} className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4 animate-fade-in" id="add-task-form">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h3 className="font-display font-bold text-xs text-[#00d4ff] uppercase tracking-widest flex items-center gap-1.5">
              <ListTodo className="w-4 h-4" /> Declare New Deadline Goal
            </h3>
            <button
              type="button"
              id="cancel-add-form-btn"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-gray-500 hover:text-gray-400"
            >
              Discard
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1" htmlFor="task-title">
                  DEADLINE TITLE *
                </label>
                <div className="relative flex items-center">
                  <input
                    required
                    type="text"
                    id="task-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={isListeningTitle ? "Listening... Speak now..." : "e.g. Turn in Chapter 3 Draft, Submit Stripe Invoice"}
                    className="w-full bg-[#050505] border border-white/5 hover:border-white/10 focus:border-[#00d4ff]/50 rounded-xl pl-3 pr-10 py-2 text-xs text-white outline-none transition-all"
                  />
                  {isSpeechSupported ? (
                    <button
                      type="button"
                      id="voice-title-btn"
                      onClick={toggleListenTitle}
                      title={isListeningTitle ? "Stop listening" : "Speak to write title"}
                      className={`absolute right-2 p-1.5 rounded-lg transition-all ${
                        isListeningTitle 
                          ? "bg-[#ff4d4d]/20 text-[#ff4d4d] animate-pulse" 
                          : "text-gray-500 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {isListeningTitle ? (
                        <MicOff className="w-3.5 h-3.5" />
                      ) : (
                        <Mic className="w-3.5 h-3.5 text-[#00d4ff]" />
                      )}
                    </button>
                  ) : (
                    <span 
                      title="Speech recognition not supported in this browser" 
                      className="absolute right-2 text-[9px] text-gray-600 font-mono"
                    >
                      [No Mic]
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1" htmlFor="task-description">
                  DESCRIPTION (KEY DELIVERABLES)
                </label>
                <div className="relative flex items-end">
                  <textarea
                    id="task-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={isListeningDesc ? "Listening... Describe key details..." : "What is the deliverable? Keep details lean so AI can schedule accurately."}
                    className="w-full bg-[#050505] border border-white/5 hover:border-white/10 focus:border-[#00d4ff]/50 rounded-xl pl-3 pr-10 py-2 text-xs text-white outline-none h-20 resize-none transition-all"
                  />
                  {isSpeechSupported ? (
                    <button
                      type="button"
                      id="voice-desc-btn"
                      onClick={toggleListenDesc}
                      title={isListeningDesc ? "Stop listening" : "Speak to write description"}
                      className={`absolute right-2 bottom-2 p-1.5 rounded-lg transition-all ${
                        isListeningDesc 
                          ? "bg-[#ff4d4d]/20 text-[#ff4d4d] animate-pulse" 
                          : "text-gray-500 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {isListeningDesc ? (
                        <MicOff className="w-3.5 h-3.5" />
                      ) : (
                        <Mic className="w-3.5 h-3.5 text-[#00d4ff]" />
                      )}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1" htmlFor="task-date">
                    DUE DATE *
                  </label>
                  <input
                     required
                     type="date"
                     id="task-date"
                     value={deadlineDate}
                     onChange={(e) => setDeadlineDate(e.target.value)}
                     className="w-full bg-[#050505] border border-white/5 focus:border-[#00d4ff]/50 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1" htmlFor="task-time">
                    DUE TIME
                  </label>
                  <input
                    type="time"
                    id="task-time"
                    value={deadlineTime}
                    onChange={(e) => setDeadlineTime(e.target.value)}
                    className="w-full bg-[#050505] border border-white/5 focus:border-[#00d4ff]/50 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-2">
                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1" htmlFor="task-urgency">
                    URGENCY SEVERITY
                  </label>
                  <select
                    id="task-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as Task["urgency"])}
                    className="w-full bg-[#050505] border border-white/5 focus:border-[#00d4ff]/50 rounded-xl px-2 py-1.5 text-xs text-white outline-none"
                  >
                    <option value="low">Low Urgency</option>
                    <option value="medium">Medium</option>
                    <option value="high">High Stress</option>
                    <option value="critical">Critical Rescue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-mono uppercase tracking-wider text-gray-400 mb-1" htmlFor="task-impact">
                    IMPACT/SIGNIFICANCE
                  </label>
                  <select
                    id="task-impact"
                    value={impact}
                    onChange={(e) => setImpact(e.target.value as Task["impact"])}
                    className="w-full bg-[#050505] border border-white/5 focus:border-[#00d4ff]/50 rounded-xl px-2 py-1.5 text-xs text-white outline-none"
                  >
                    <option value="low">Low Impact</option>
                    <option value="medium">Medium</option>
                    <option value="high">Major Value</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                id="submit-task-btn"
                className="w-full bg-white hover:bg-[#00d4ff] text-black font-bold font-display text-xs uppercase py-3 rounded-xl shadow-xl transition-all"
              >
                Launch Tracking Module
              </button>
            </div>
          </div>
        </form>
      )}

      {/* 2.5. WORKLOAD INTENSITY VISUALIZATION PANEL */}
      {tasks.length > 0 && (
        <div className="bg-[#111111] border border-white/5 rounded-2xl p-4 space-y-3" id="workload-intensity-panel">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00d4ff]" />
              <h3 className="text-xs font-bold font-display uppercase tracking-wider text-gray-300">
                Workload Intensity Analyzer
              </h3>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <span className="text-gray-500 uppercase">Intensity Index:</span>
              <span className={`font-bold uppercase tracking-wider ${
                intensityScore > 12 ? "text-[#ff4d4d]" :
                intensityScore > 7 ? "text-[#fbbf24]" :
                intensityScore > 3 ? "text-[#00d4ff]" : "text-[#00ff88]"
              }`}>
                {intensityLevel} ({intensityScore} pts)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Key stats card */}
            <div className="space-y-3 p-3 bg-[#050505] border border-white/5 rounded-xl flex flex-col justify-center h-[130px]">
              <div className="flex justify-between items-center text-[9px] font-mono text-gray-400 border-b border-white/5 pb-1.5">
                <span>SYSTEM STATUS</span>
                <span className="text-[#00d4ff] font-bold animate-pulse">ACTIVE</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-white/5 p-1.5 rounded-lg border border-white/5">
                  <div className="text-base font-bold text-white font-mono">{totalActive}</div>
                  <div className="text-[8px] font-mono text-gray-500 uppercase">Active</div>
                </div>
                <div className="bg-white/5 p-1.5 rounded-lg border border-white/5">
                  <div className="text-base font-bold text-[#ff4d4d] font-mono">{criticalCount}</div>
                  <div className="text-[8px] font-mono text-gray-500 uppercase">Critical</div>
                </div>
              </div>
              <div className="text-[9px] text-gray-400 text-center leading-relaxed">
                {intensityScore > 12 
                  ? "⚠️ Critical risk. Focus heavily on immediate, urgent burndown." 
                  : intensityScore > 7 
                  ? "⚡ High volume. Postpone non-essential operations." 
                  : intensityScore > 0
                  ? "✅ Optimal load level. Standard mitigation schedule is active."
                  : "🎉 All targets cleared! Perfect operational efficiency."}
              </div>
            </div>

            {/* The Recharts graph container */}
            <div className="md:col-span-2 h-[130px] bg-[#050505] border border-white/5 rounded-xl p-2 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -22, bottom: 0 }}>
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#888888', fontSize: 9, fontFamily: 'monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#888888', fontSize: 9, fontFamily: 'monospace' }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 3. TASKS RENDER BOARD */}
      <div className="space-y-3" id="taskboard-list-section">
        {tasks.length > 0 && (
          <div className="relative flex items-center" id="task-list-search-container">
            <Search className="absolute left-3.5 w-4 h-4 text-gray-500" />
            <input
              type="text"
              id="task-list-search-input"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search goals by title or description..."
              className="w-full bg-[#111111] border border-white/5 hover:border-white/10 focus:border-[#00d4ff]/50 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white outline-none transition-all placeholder:text-gray-500"
            />
            {searchText && (
              <button
                type="button"
                id="clear-search-btn"
                onClick={() => setSearchText("")}
                className="absolute right-3.5 p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all"
                title="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Bulk Action Bar */}
        {selectedTaskIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#111111] border border-[#00d4ff]/20 rounded-xl p-3 shadow-lg"
            id="bulk-action-bar"
          >
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Select All Toggle */}
              <button
                type="button"
                id="bulk-select-all-btn"
                onClick={() => {
                  const filteredIds = filteredTasks.map(t => t.id);
                  const allSelected = filteredTasks.length > 0 && filteredTasks.every(t => selectedTaskIds.includes(t.id));
                  if (allSelected) {
                    setSelectedTaskIds(prev => prev.filter(id => !filteredIds.includes(id)));
                  } else {
                    setSelectedTaskIds(prev => {
                      const newSelection = [...prev];
                      filteredIds.forEach(id => {
                        if (!newSelection.includes(id)) {
                          newSelection.push(id);
                        }
                      });
                      return newSelection;
                    });
                  }
                }}
                className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#00d4ff] hover:text-white transition-colors"
              >
                <div className="w-4 h-4 rounded border border-white/20 bg-[#050505] flex items-center justify-center">
                  {filteredTasks.length > 0 && filteredTasks.every(t => selectedTaskIds.includes(t.id)) ? (
                    <span className="w-2 h-2 rounded bg-[#00d4ff]" />
                  ) : filteredTasks.some(t => selectedTaskIds.includes(t.id)) ? (
                    <span className="w-2 h-0.5 bg-gray-400" />
                  ) : null}
                </div>
                <span>
                  {filteredTasks.length > 0 && filteredTasks.every(t => selectedTaskIds.includes(t.id)) ? "Deselect All" : "Select All Filtered"}
                </span>
              </button>

              <span className="text-[10px] font-mono text-gray-500 border-l border-white/10 pl-3">
                <strong className="text-white">{selectedTaskIds.length}</strong> selected
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                id="bulk-complete-btn"
                onClick={() => {
                  onToggleMultipleTasks(selectedTaskIds, true);
                  setSelectedTaskIds([]);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-[#00ff88]/20 hover:border-[#00ff88]/30 text-[#00ff88] rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Complete</span>
              </button>

              <button
                type="button"
                id="bulk-active-btn"
                onClick={() => {
                  onToggleMultipleTasks(selectedTaskIds, false);
                  setSelectedTaskIds([]);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00d4ff]/10 hover:bg-[#00d4ff]/20 border border-[#00d4ff]/20 hover:border-[#00d4ff]/30 text-[#00d4ff] rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Mark Active</span>
              </button>

              <button
                type="button"
                id="bulk-delete-btn"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete the ${selectedTaskIds.length} selected task(s)?`)) {
                    onDeleteMultipleTasks(selectedTaskIds);
                    setSelectedTaskIds([]);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ff4d4d]/10 hover:bg-[#ff4d4d]/20 border border-[#ff4d4d]/20 hover:border-[#ff4d4d]/30 text-[#ff4d4d] rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <button
                type="button"
                id="bulk-clear-selection-btn"
                onClick={() => setSelectedTaskIds([])}
                className="p-1.5 text-gray-500 hover:text-white rounded-lg hover:bg-white/5 transition-all"
                title="Cancel selection"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}

        {filteredTasks.length === 0 ? (
          <div className="bg-[#111111] border border-white/5 rounded-2xl p-8 py-10 text-center text-gray-400 flex flex-col justify-center items-center h-48" id="board-empty-state">
            <div className="space-y-2">
              <Calendar className="w-10 h-10 text-gray-600 mx-auto" />
              <p className="text-xs font-bold text-gray-300 font-display uppercase tracking-widest">
                {searchText ? "No matching search results" : "No matching goals"}
              </p>
              <p className="text-[10px] text-gray-500">
                {searchText 
                  ? "Try clearing your search query or adjusting filters." 
                  : "Add a deadline above to activate real-time mitigation protocols."}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5" id="task-list">
            {filteredTasks.map((task) => {
            const timeInfo = getTimeRemainingInfo(task.deadline);
            const isExpanded = selectedTaskId === task.id;

            // Compute total minutes for active roadmap
            const roadmapMinutes = task.roadmap 
              ? task.roadmap.reduce((sum, s) => sum + s.durationMinutes, 0)
              : 0;

            const completedSteps = task.roadmap
              ? task.roadmap.filter((s) => s.completed).length
              : 0;

            return (
              <div
                key={task.id}
                id={`task-card-${task.id}`}
                className={`transition-all rounded-xl overflow-hidden border ${
                  task.completed 
                    ? "bg-[#050505]/40 border-white/5 opacity-50" 
                    : isExpanded 
                    ? "border-[#00d4ff]/40 bg-[#161616] ring-1 ring-[#00d4ff]/15 shadow-[0_0_15px_rgba(0,212,255,0.05)]"
                    : "bg-[#111111] border-white/5 hover:border-white/10"
                }`}
              >
                {/* HEAD DETAILS */}
                <div 
                  className="p-4 flex items-start justify-between gap-4 cursor-pointer"
                  onClick={() => setSelectedTaskId(isExpanded ? null : task.id)}
                  id={`task-header-${task.id}`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Bulk select checkbox */}
                    <div 
                      className="p-1 flex items-center justify-center shrink-0"
                      onClick={(e) => e.stopPropagation()}
                      id={`task-bulk-select-container-${task.id}`}
                    >
                      <input
                        type="checkbox"
                        id={`task-bulk-select-input-${task.id}`}
                        checked={selectedTaskIds.includes(task.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTaskIds(prev => [...prev, task.id]);
                          } else {
                            setSelectedTaskIds(prev => prev.filter(id => id !== task.id));
                          }
                        }}
                        className="w-4 h-4 rounded border-white/15 bg-black text-[#00d4ff] focus:ring-[#00d4ff] focus:ring-offset-0 focus:ring-1 cursor-pointer transition-all accent-[#00d4ff]"
                      />
                    </div>

                    {/* Toggle completion circle */}
                    <button
                      id={`task-toggle-complete-btn-${task.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTask(task.id);
                      }}
                      className="p-0.5 text-gray-500 hover:text-[#00ff88] transition-colors mt-0.5"
                    >
                      {task.completed ? (
                        <CheckCircle className="w-5 h-5 text-[#00ff88] stroke-[2.5]" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-600 stroke-[2.5]" />
                      )}
                    </button>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm font-semibold font-display truncate leading-tight ${
                          task.completed ? "line-through text-gray-500 font-normal" : "text-white"
                        }`}>
                          {task.title}
                        </span>

                        {/* Deadline time tag */}
                        <div className={`flex items-center gap-1 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-lg border uppercase tracking-wider ${
                          timeInfo.isOverdue 
                            ? "bg-[#ff4d4d]/10 border-[#ff4d4d]/20 text-[#ff4d4d]"
                            : timeInfo.isCritical
                            ? "bg-[#ff4d4d]/15 border-[#ff4d4d]/30 text-[#ff4d4d] animate-pulse"
                            : "bg-[#00d4ff]/10 border-[#00d4ff]/20 text-[#00d4ff]"
                        }`}>
                          <Clock className="w-2.5 h-2.5" />
                          <span>{timeInfo.text}</span>
                        </div>
                      </div>

                      {task.description && (
                        <p className={`text-[11px] leading-relaxed line-clamp-2 ${
                          task.completed ? "text-gray-500" : "text-gray-400"
                        }`}>
                          {task.description}
                        </p>
                      )}

                      {/* Display minor metrics line */}
                      <div className="flex items-center gap-3 text-[10px] font-mono text-gray-500">
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-[#00d4ff]/60" />
                          Impact: <strong className="text-gray-400 uppercase font-bold">{task.impact}</strong>
                        </span>

                        {task.urgency === "critical" && (
                          <span className="text-[#ff4d4d] font-bold uppercase bg-[#ff4d4d]/10 px-1.5 py-0.2 border border-[#ff4d4d]/20 rounded-full text-[8px] tracking-wider">
                            ⚡ CRITICAL
                          </span>
                        )}
                        {task.urgency === "high" && (
                          <span className="text-[#ff4d4d]/80 font-bold uppercase bg-[#ff4d4d]/5 px-1.5 py-0.2 border border-[#ff4d4d]/15 rounded-full text-[8px] tracking-wider">
                            HIGH
                          </span>
                        )}
                      </div>

                      {/* Visual progress bar for completed roadmap steps */}
                      {task.roadmap && task.roadmap.length > 0 && (
                        <div className="space-y-1.5 pt-2" id={`task-card-header-progress-${task.id}`}>
                          <div className="flex items-center justify-between text-[9px] font-mono text-gray-400">
                            <span className="tracking-wider uppercase">ROADMAP SPRINT PROGRESS</span>
                            <span className="text-[#00d4ff] font-bold">
                              {completedSteps}/{task.roadmap.length} steps
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden border border-white/5">
                              <motion.div 
                                className="bg-[#00d4ff] h-1.5 rounded-full shadow-[0_0_8px_#00d4ff]" 
                                initial={false}
                                animate={{ width: `${(completedSteps / task.roadmap.length) * 100}%` }}
                                transition={{ type: "spring", stiffness: 80, damping: 15 }}
                              />
                            </div>
                            <span className="font-mono text-[10px] font-bold text-[#00d4ff] shrink-0 min-w-[28px] text-right">
                              {Math.round((completedSteps / task.roadmap.length) * 100)}%
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id={`delete-task-btn-${task.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTask(task.id);
                      }}
                      className="p-1 px-2 text-gray-600 hover:text-[#ff4d4d] transition-colors rounded-lg hover:bg-[#050505]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="text-gray-500">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* EXPANDABLE SECTION (AI ROADMAP WORKSPACE) */}
                {isExpanded && (
                  <div className="border-t border-white/5 bg-[#050505]/40 p-4 space-y-4 animate-fade-in" id={`task-workspace-${task.id}`}>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#00d4ff] animate-pulse" />
                        <span className="text-[10px] font-bold tracking-widest text-[#00d4ff] font-display uppercase">
                          AI Focus Roadmap
                        </span>
                      </div>

                      {task.roadmap && (
                        <span className="font-mono text-[9px] text-gray-500">
                          {completedSteps}/{task.roadmap.length} Steps completed ({roadmapMinutes}m)
                        </span>
                      )}
                    </div>

                    {!task.roadmap ? (
                      <div className="text-center py-6 space-y-3" id={`roadmap-empty-stage-${task.id}`}>
                        <p className="text-[11px] text-gray-400">
                          No active checklist generated. Let Gemini break down the milestones based on focus style rules.
                        </p>
                        <button
                          id={`generate-roadmap-btn-${task.id}`}
                          disabled={isGeneratingSpecificId === task.id}
                          onClick={() => onGenerateRoadmap(task.id)}
                          className="px-4 py-2.5 bg-[#00d4ff] disabled:opacity-50 text-black font-display font-bold text-[10px] uppercase rounded-xl hover:bg-[#00d4ff]/80 transition-all inline-flex items-center gap-1.5"
                        >
                          {isGeneratingSpecificId === task.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" /> MAPPING STEPS...
                            </>
                          ) : (
                            <>
                              <CheckSquare className="w-3.5 h-3.5" /> Generate Action Roadmap
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4" id={`roadmap-workspace-steps-${task.id}`}>
                        {/* Progress bar */}
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-[#050505] rounded-full h-1.5 overflow-hidden">
                            <motion.div 
                              className="bg-[#00d4ff] h-1.5 rounded-full shadow-[0_0_8px_#00d4ff]" 
                              initial={false}
                              animate={{ width: `${(completedSteps / task.roadmap.length) * 100}%` }}
                              transition={{ type: "spring", stiffness: 80, damping: 15 }}
                            />
                          </div>
                          <span className="font-mono text-[10px] font-bold text-[#00d4ff] shrink-0 min-w-[28px] text-right">
                            {Math.round((completedSteps / task.roadmap.length) * 100)}%
                          </span>
                        </div>

                        <div className="space-y-2" id="roadmap-steps-list">
                          {task.roadmap.map((step) => (
                            <div 
                              key={step.id} 
                              id={`step-card-${step.id}`}
                              className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                                step.completed 
                                  ? "bg-[#050505]/40 border-dashed border-white/5 text-gray-500 opacity-60" 
                                  : "bg-[#050505] border-white/5 hover:border-white/10"
                              }`}
                            >
                              <button
                                id={`toggle-step-btn-${task.id}-${step.id}`}
                                onClick={() => onToggleStep(task.id, step.id)}
                                className={`p-0.5 rounded transition-all mt-0.5 ${
                                  step.completed ? "text-[#00ff88]" : "text-gray-500 hover:text-[#00d4ff]"
                                }`}
                              >
                                {step.completed ? (
                                  <CheckCircle className="w-4.5 h-4.5" />
                                ) : (
                                  <Circle className="w-4.5 h-4.5" />
                                )}
                              </button>

                              <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className={`text-[11px] font-bold tracking-wide font-display ${
                                    step.completed ? "line-through text-gray-500" : "text-white"
                                  }`}>
                                    {step.title}
                                  </span>
                                  <span className="font-mono text-[9px] text-[#00d4ff]/80 font-semibold bg-[#111111] px-1.5 py-0.2 rounded border border-white/5">
                                    ⏱️ {step.durationMinutes}m
                                  </span>
                                </div>
                                {step.notes && (
                                  <p className="text-[10px] text-gray-400 leading-normal">
                                    {step.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-white/5" id="roadmap-footer">
                          <p className="text-[9px] text-gray-500 leading-normal max-w-[80%]">
                            *Protip: Check off milestones sequentially to sustain momentum.
                          </p>
                          <button
                            id={`regenerate-plan-btn-${task.id}`}
                            disabled={isGeneratingSpecificId === task.id}
                            onClick={() => onGenerateRoadmap(task.id)}
                            className="text-[9px] font-bold text-[#00d4ff]/80 hover:text-[#00d4ff] uppercase flex items-center gap-1 font-mono hover:underline whitespace-nowrap"
                          >
                            <RefreshCw className="w-3 h-3" /> Redo Plan
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
