import React, { useState, useEffect } from "react";
import { Task, Habit, FocusProfile, AIRecommendation, CrisisResponse } from "./types";
import TaskBoard from "./components/TaskBoard";
import FocusHabits from "./components/FocusHabits";
import AdvisorPanel from "./components/AdvisorPanel";
import CrisisCenter from "./components/CrisisCenter";
import VoiceCompanion from "./components/VoiceCompanion";
import CrisisResearch from "./components/CrisisResearch";
import MitigationChat from "./components/MitigationChat";
import TaskOptimizer from "./components/TaskOptimizer";
import SubmissionReport from "./components/SubmissionReport";
import { auth, googleProvider, db, signInWithPopup, signOut, collection, doc, setDoc, getDocs, deleteDoc, writeBatch } from "./firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { Clock, ShieldCheck, Sparkles, Brain, AlertOctagon, RefreshCw, Layers, LogIn, LogOut, MessageSquare, Globe, Volume2, LayoutGrid, FileText } from "lucide-react";

// Predefined available focus strategies
const FOCUS_PROFILES: FocusProfile[] = [
  {
    id: "hyper",
    name: "Sprinter Mode",
    description: "Extremely aggressive task compression. Focuses purely on skeleton deliverables to bypass paralysis.",
    tips: [
      "Silence all cellular communications now.",
      "Build a skeleton prototype of the outcome first, then add color/text.",
      "Limit research to 7 minutes maximum."
    ]
  },
  {
    id: "slow",
    name: "Steady Flow",
    description: "Deep flow state scheduling. Deconstructs goals into large structured focus segments.",
    tips: [
      "Complete the absolute hardest part in the first 20 minutes.",
      "Ignore editing as you write; fix mistakes only at the end. Flow over form."
    ]
  },
  {
    id: "anxious",
    name: "Cortisol Safe",
    description: "High empathy, low adrenaline structure. Focuses on breathing breaks and soft starting rules.",
    tips: [
      "Write 3 bad sentences on purpose to break writer's block.",
      "Do not try to make it perfect; a mediocre attempt is 100% better than not starting."
    ]
  },
  {
    id: "chunking",
    name: "25/5 Visual Block",
    description: "Pomodoro rhythm segmentation. Forces strict rest cycles to sustain maximum focus.",
    tips: [
      "Stand up and stretch for 5 minutes after every step.",
      "Maintain strict boundaries: no working during the rest interval."
    ]
  }
];

// Predefined habits
const DEFAULT_HABITS: Habit[] = [
  { id: "habit_review", title: "Review tomorrow's schedule before midnight", completedDates: [], streak: 0 },
  { id: "habit_clean", title: "Clear desk / close extra browser tabs", completedDates: [], streak: 0 },
  { id: "habit_breathe", title: "Take 3 box breaths before beginning any work", completedDates: [], streak: 0 }
];

// Robust memory backup in case third-party iframe blocks localStorage
const memStorage = new Map<string, string>();
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("localStorage.getItem blocked; fallback activated.", e);
      return memStorage.get(key) || null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("localStorage.setItem blocked; fallback activated.", e);
      memStorage.set(key, value);
    }
  }
};

// Default mockup tasks for initial hydration
const DEFAULT_TASKS: Task[] = [
  {
    id: "task_demo_1",
    title: "Draft Project Proposal Slides",
    description: "Need to finish 4 primary slides outlining budget assumptions and core features for Sarah. Submit via email.",
    deadline: (() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(17, 0, 0, 0); // 5:00 PM tomorrow
      return tomorrow.toISOString();
    })(),
    urgency: "critical",
    impact: "high",
    completed: false,
    createdAt: new Date().toISOString(),
    roadmap: null
  },
  {
    id: "task_demo_2",
    title: "Review Server Integration Guidelines",
    description: "Crosscheck Express routing and verify that port 3000 mapping functions clean.",
    deadline: (() => {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 4);
      nextWeek.setHours(9, 0, 0, 0);
      return nextWeek.toISOString();
    })(),
    urgency: "low",
    impact: "medium",
    completed: false,
    createdAt: new Date().toISOString(),
    roadmap: [
      { id: "step_demo_1", title: "Map dependencies in package.json", durationMinutes: 15, completed: true, notes: "Verify express is installed.", order: 1 },
      { id: "step_demo_2", title: "Write server endpoints for Gemini integration", durationMinutes: 30, completed: false, notes: "Double check user agents.", order: 2 }
    ]
  }
];

export default function App() {
  // Application State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<FocusProfile["id"]>("hyper");
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [currentCrisisResponse, setCurrentCrisisResponse] = useState<CrisisResponse | null>(null);

  // Authentication & Navigation State
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "voice" | "research" | "chat" | "report">("dashboard");

  // Loading States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingSpecificId, setIsGeneratingSpecificId] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Selected Task context inside board
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Time metrics for Header Clock
  const [systemTime, setSystemTime] = useState(new Date());

  // 1. Authentication State listener and Firestore hydration
  useEffect(() => {
    // Clock tick
    const timer = setInterval(() => setSystemTime(new Date()), 1000);

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Fetch user's tasks and habits from Firestore
        const tasksRef = collection(db, "users", currentUser.uid, "tasks");
        const habitsRef = collection(db, "users", currentUser.uid, "habits");

        try {
          const tasksSnap = await getDocs(tasksRef);
          const fetchedTasks: Task[] = [];
          tasksSnap.forEach((doc) => fetchedTasks.push({ id: doc.id, ...doc.data() } as Task));

          const habitsSnap = await getDocs(habitsRef);
          const fetchedHabits: Habit[] = [];
          habitsSnap.forEach((doc) => fetchedHabits.push({ id: doc.id, ...doc.data() } as Habit));

          if (fetchedTasks.length > 0) {
            setTasks(fetchedTasks);
          } else {
            // Seed default tasks to Firestore
            const batch = writeBatch(db);
            DEFAULT_TASKS.forEach((t) => {
              const ref = doc(db, "users", currentUser.uid, "tasks", t.id);
              batch.set(ref, t);
            });
            await batch.commit();
            setTasks(DEFAULT_TASKS);
          }

          if (fetchedHabits.length > 0) {
            setHabits(fetchedHabits);
          } else {
            // Seed default habits to Firestore
            const batch = writeBatch(db);
            DEFAULT_HABITS.forEach((h) => {
              const ref = doc(db, "users", currentUser.uid, "habits", h.id);
              batch.set(ref, h);
            });
            await batch.commit();
            setHabits(DEFAULT_HABITS);
          }
        } catch (err: any) {
          console.error("Failed to load Firestore data, falling back:", err);
          // Fallback to local storage if firestore block occurs
          const storedTasks = safeLocalStorage.getItem("saver_tasks");
          const storedHabits = safeLocalStorage.getItem("saver_habits");
          if (storedTasks) setTasks(JSON.parse(storedTasks));
          else setTasks(DEFAULT_TASKS);

          if (storedHabits) setHabits(JSON.parse(storedHabits));
          else setHabits(DEFAULT_HABITS);
        }
      } else {
        // Load from LocalStorage safely
        const storedTasks = safeLocalStorage.getItem("saver_tasks");
        const storedHabits = safeLocalStorage.getItem("saver_habits");
        
        if (storedTasks) {
          setTasks(JSON.parse(storedTasks));
        } else {
          setTasks(DEFAULT_TASKS);
          safeLocalStorage.setItem("saver_tasks", JSON.stringify(DEFAULT_TASKS));
        }

        if (storedHabits) {
          setHabits(JSON.parse(storedHabits));
        } else {
          setHabits(DEFAULT_HABITS);
          safeLocalStorage.setItem("saver_habits", JSON.stringify(DEFAULT_HABITS));
        }
      }
    });

    const storedProfile = safeLocalStorage.getItem("saver_profile");
    const storedRecs = safeLocalStorage.getItem("saver_recommendations");

    if (storedProfile) {
      setSelectedProfileId(storedProfile as FocusProfile["id"]);
    }

    if (storedRecs) {
      setRecommendations(JSON.parse(storedRecs));
    } else {
      const defaultRec: AIRecommendation[] = [
        {
          id: "rec_onboarding",
          title: "Setup Task Board Strategy",
          type: "method",
          content: "Use the filter options on your board to view critical items. Select your focus strategy above to guide AI generated action plans."
        }
      ];
      setRecommendations(defaultRec);
      safeLocalStorage.setItem("saver_recommendations", JSON.stringify(defaultRec));
    }

    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, []);

  // Login / Logout Handlers
  const handleGoogleSignIn = async () => {
    setGlobalError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error("Sign-in failure:", err);
      setGlobalError(err.message || "Failed to sign in with Google.");
    }
  };

  const handleGoogleSignOut = async () => {
    setGlobalError(null);
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error("Sign-out failure:", err);
      setGlobalError(err.message || "Failed to sign out.");
    }
  };

  // 2. Persistent State Sync Helpers
  const syncTasks = async (newTasks: Task[], taskIdToUpdate?: string, isDeletion?: boolean) => {
    setTasks(newTasks);
    safeLocalStorage.setItem("saver_tasks", JSON.stringify(newTasks));

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        if (taskIdToUpdate) {
          if (isDeletion) {
            await deleteDoc(doc(db, "users", uid, "tasks", taskIdToUpdate));
          } else {
            const task = newTasks.find((t) => t.id === taskIdToUpdate);
            if (task) {
              await setDoc(doc(db, "users", uid, "tasks", taskIdToUpdate), task);
            }
          }
        } else {
          // Sync all tasks (e.g., initial seed)
          const batch = writeBatch(db);
          newTasks.forEach((t) => {
            const ref = doc(db, "users", uid, "tasks", t.id);
            batch.set(ref, t);
          });
          await batch.commit();
        }
      } catch (e) {
        console.error("Firestore tasks sync failed:", e);
      }
    }
  };

  const syncHabits = async (newHabits: Habit[], habitIdToUpdate?: string) => {
    setHabits(newHabits);
    safeLocalStorage.setItem("saver_habits", JSON.stringify(newHabits));

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        if (habitIdToUpdate) {
          const habit = newHabits.find((h) => h.id === habitIdToUpdate);
          if (habit) {
            await setDoc(doc(db, "users", uid, "habits", habitIdToUpdate), habit);
          }
        } else {
          const batch = writeBatch(db);
          newHabits.forEach((h) => {
            const ref = doc(db, "users", uid, "habits", h.id);
            batch.set(ref, h);
          });
          await batch.commit();
        }
      } catch (e) {
        console.error("Firestore habits sync failed:", e);
      }
    }
  };

  // 3. Focus Profile Manager
  const currentProfile = FOCUS_PROFILES.find((p) => p.id === selectedProfileId) || FOCUS_PROFILES[0];
  const handleProfileChange = (profileId: FocusProfile["id"]) => {
    setSelectedProfileId(profileId);
    safeLocalStorage.setItem("saver_profile", profileId);
    setGlobalError(null);
  };

  // 4. Deadline Form Dispatchers
  const handleAddTask = (newTaskData: { 
    title: string; 
    description: string; 
    deadline: string; 
    urgency: Task["urgency"]; 
    impact: Task["impact"]; 
  }) => {
    const freshId = "raw_task_" + Date.now();
    const freshTask: Task = {
      id: freshId,
      title: newTaskData.title,
      description: newTaskData.description,
      deadline: newTaskData.deadline,
      urgency: newTaskData.urgency,
      impact: newTaskData.impact,
      completed: false,
      createdAt: new Date().toISOString(),
      roadmap: null,
    };
    syncTasks([...tasks, freshTask], freshId);
    setGlobalError(null);
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    if (selectedTaskId === id) setSelectedTaskId(null);
    syncTasks(updated, id, true);
  };

  const handleDeleteMultipleTasks = async (ids: string[]) => {
    const updated = tasks.filter((t) => !ids.includes(t.id));
    if (selectedTaskId && ids.includes(selectedTaskId)) setSelectedTaskId(null);
    setTasks(updated);
    safeLocalStorage.setItem("saver_tasks", JSON.stringify(updated));

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const batch = writeBatch(db);
        ids.forEach((id) => {
          const ref = doc(db, "users", uid, "tasks", id);
          batch.delete(ref);
        });
        await batch.commit();
      } catch (e) {
        console.error("Firestore batch delete failed:", e);
      }
    }
  };

  const handleToggleTask = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    syncTasks(updated, id);
  };

  const handleToggleMultipleTasks = async (ids: string[], completed: boolean) => {
    const updated = tasks.map((t) => {
      if (ids.includes(t.id)) {
        return { ...t, completed };
      }
      return t;
    });
    setTasks(updated);
    safeLocalStorage.setItem("saver_tasks", JSON.stringify(updated));

    if (auth.currentUser) {
      const uid = auth.currentUser.uid;
      try {
        const batch = writeBatch(db);
        ids.forEach((id) => {
          const task = updated.find((t) => t.id === id);
          if (task) {
            const ref = doc(db, "users", uid, "tasks", id);
            batch.set(ref, task);
          }
        });
        await batch.commit();
      } catch (e) {
        console.error("Firestore batch update failed:", e);
      }
    }
  };

  // 5. Intelligent Roadmap Generator (Calls real server-side Gemini API)
  const handleGenerateRoadmap = async (taskId: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    setIsGeneratingSpecificId(taskId);
    setGlobalError(null);

    try {
      const response = await fetch("/api/ai/plan-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: targetTask.title,
          description: targetTask.description,
          deadline: targetTask.deadline,
          urgency: targetTask.urgency,
          impact: targetTask.impact,
          focusStyle: currentProfile.id,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Could not retrieve action plan from Gemini.");
      }

      const rawSteps = await response.json();
      
      const newPlanSteps = rawSteps.map((step: any, idx: number) => ({
        id: `plan_step_${taskId}_${idx}_${Date.now()}`,
        title: step.title,
        durationMinutes: step.durationMinutes || 15,
        completed: false,
        notes: step.notes || "",
        order: idx + 1,
      }));

      const updatedTasks = tasks.map((t) => {
        if (t.id === taskId) {
          return { ...t, roadmap: newPlanSteps };
        }
        return t;
      });
      
      syncTasks(updatedTasks, taskId);
    } catch (err: any) {
      console.error(err);
      setGlobalError(err.message || "The server could not contact Gemini. Verify your setup configuration.");
    } finally {
      setIsGeneratingSpecificId(null);
    }
  };

  // 6. Milestone Checkbox Switcher
  const handleToggleStep = (taskId: string, stepId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId && t.roadmap) {
        const revisedSteps = t.roadmap.map((s) => {
          if (s.id === stepId) {
            return { ...s, completed: !s.completed };
          }
          return s;
        });
        return { ...t, roadmap: revisedSteps };
      }
      return t;
    });
    syncTasks(updated, taskId);
  };

  // 7. Anti-Rush Habits Check off
  const handleToggleHabit = (habitId: string) => {
    const today = new Date().toISOString().split("T")[0];
    const updated = habits.map((h) => {
      if (h.id === habitId) {
        const isCompletedToday = h.completedDates.includes(today);
        let dates = [...h.completedDates];
        let newStreak = h.streak;

        if (isCompletedToday) {
          dates = dates.filter((d) => d !== today);
          newStreak = Math.max(0, newStreak - 1);
        } else {
          dates.push(today);
          newStreak += 1;
        }

        return { ...h, completedDates: dates, streak: newStreak };
      }
      return h;
    });
    syncHabits(updated, habitId);
  };

  // 8. Board Optimizer Analysis (Calls real server-side Gemini analytical service)
  const handleAnalyzeBoard = async () => {
    setIsAnalyzing(true);
    setGlobalError(null);
    try {
      const response = await fetch("/api/ai/analyze-board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks,
          focusStyle: currentProfile.name,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "The server could not perform layout analysis.");
      }

      const advisoryRecommendations = await response.json();
      
      const hydratedRecs = advisoryRecommendations.map((r: any, idx: number) => ({
        id: `advisor_rec_${idx}_${Date.now()}`,
        title: r.title,
        type: r.type,
        content: r.content,
        taskId: r.taskId,
      }));

      setRecommendations(hydratedRecs);
      safeLocalStorage.setItem("saver_recommendations", JSON.stringify(hydratedRecs));
    } catch (err: any) {
      console.error(err);
      setGlobalError(err.message || "Failed to analyze layout priorities.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 9. Crisis Mode Runner (Panic Dispatch)
  const handleRunPanicRescue = async (params: {
    title: string;
    timeLeftDescription: string;
    notes: string;
  }): Promise<CrisisResponse | null> => {
    setGlobalError(null);
    try {
      const response = await fetch("/api/ai/panic-rescue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: params.title,
          timeLeftDescription: params.timeLeftDescription,
          focusStyleCode: currentProfile.id,
          notes: params.notes,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Tactical mitigation request failed.");
      }

      const plan: CrisisResponse = await response.json();
      setCurrentCrisisResponse(plan);
      return plan;
    } catch (err: any) {
      console.error(err);
      setGlobalError(err.message || "The crisis mitigation engine returned an error. Try again.");
      return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-col font-sans selection:bg-[#00d4ff] selection:text-black" id="main-application-frame">
      {/* GLOBAL DISMISSABLE ERROR BANNER */}
      {globalError && (
        <div className="bg-rose-950/80 border-b border-[#ff4d4d]/30 text-rose-200 px-4 py-3 text-xs font-mono flex items-center justify-between sticky top-0 z-50 backdrop-blur-sm" id="global-error-banner">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#ff4d4d] uppercase">[SYSTEM CONFLICT]</span>
            <span>{globalError}</span>
          </div>
          <button 
            id="close-error-banner-btn"
            onClick={() => setGlobalError(null)} 
            className="text-neutral-400 hover:text-neutral-200 transition-colors bg-neutral-900 border border-white/5 rounded px-1.5 py-0.5"
          >
            Acknowledge
          </button>
        </div>
      )}

      {/* STUNNING WORKSPACE HEADER */}
      <header className="border-b border-white/5 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-20" id="header-frame">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00d4ff] to-[#0055ff] flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,212,255,0.25)]">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-display font-bold text-lg md:text-xl tracking-tight text-white leading-tight">
                  LifeSaver<span className="text-[#00d4ff]">.AI</span>
                </h1>
                <span className="font-mono text-[9px] bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#00d4ff] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Engine Ready
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* DYNAMIC SYSTEM METRIC BOARD */}
            <div className="hidden md:flex items-center gap-6 bg-[#111111] border border-white/5 rounded-xl px-4 py-2" id="header-metrics">
              <div className="flex items-center gap-3 border-r border-white/5 pr-4">
                <Clock className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-wider">Current Time</span>
                  <span className="font-mono text-xs font-semibold text-white">
                    {systemTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff88] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00ff88]"></span>
                </span>
                <div>
                  <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-wider">System State</span>
                  <span className="text-xs font-semibold text-[#00ff88] font-mono">Predictive Active</span>
                </div>
              </div>
            </div>

            {/* FIREBASE AUTH CONTROLS */}
            <div className="flex items-center gap-2" id="auth-controls">
              {user ? (
                <div className="flex items-center gap-3 bg-[#111111] border border-white/5 rounded-xl p-1.5 pr-3">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.displayName || "User"} 
                      className="w-7 h-7 rounded-lg border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-[#00d4ff]/10 text-[#00d4ff] flex items-center justify-center font-bold text-xs border border-[#00d4ff]/20 font-mono">
                      {user.displayName?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                  <div className="hidden lg:block text-left">
                    <p className="text-[10px] font-semibold text-white truncate max-w-[100px] leading-tight">
                      {user.displayName}
                    </p>
                    <p className="text-[8px] font-mono text-gray-500 leading-none">
                      Cloud Synced
                    </p>
                  </div>
                  <button
                    id="auth-signout-btn"
                    onClick={handleGoogleSignOut}
                    className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  id="auth-signin-btn"
                  onClick={handleGoogleSignIn}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#0055ff] hover:opacity-90 active:scale-95 text-white text-[10px] font-bold uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,212,255,0.2)] cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Google Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* SUB-HEADER WORKSPACE TABS */}
      <div className="border-b border-white/5 bg-[#0a0a0a] py-2 shrink-0" id="workspace-tabs-bar">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center overflow-x-auto gap-2 scrollbar-none">
          <button
            id="tab-dashboard-btn"
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-white/5 text-[#00d4ff] border border-[#00d4ff]/20"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Workspace
          </button>

          <button
            id="tab-voice-btn"
            onClick={() => setActiveTab("voice")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "voice"
                ? "bg-white/5 text-[#00ff88] border border-[#00ff88]/20"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Live voice Loop
          </button>

          <button
            id="tab-research-btn"
            onClick={() => setActiveTab("research")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "research"
                ? "bg-white/5 text-[#00d4ff] border border-[#00d4ff]/20"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Crisis Research
          </button>

          <button
            id="tab-chat-btn"
            onClick={() => setActiveTab("chat")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "chat"
                ? "bg-white/5 text-[#a855f7] border border-[#a855f7]/20"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Mitigation Chat
          </button>

          <button
            id="tab-report-btn"
            onClick={() => setActiveTab("report")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "report"
                ? "bg-white/5 text-amber-400 border border-amber-400/20"
                : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Submission PDF
          </button>
        </div>
      </div>

      {/* CORE WORKSPACE CONTENT PANEL */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "dashboard" && (
          <main className="max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6" id="app-bento-grid">
            {/* ROW 1: LEFT SIDEBAR (FOCUS PROFILES, CORTISOL REGULATION, ANTI-RUSH DAILY RITUALS) - SPANS 4 COLS */}
            <div className="lg:col-span-4 space-y-6" id="bento-column-left">
              <FocusHabits
                habits={habits}
                onToggleHabit={handleToggleHabit}
                selectedProfile={currentProfile}
                onChangeProfile={handleProfileChange}
                availableProfiles={FOCUS_PROFILES}
              />

              <TaskOptimizer
                tasks={tasks}
                selectedProfile={currentProfile.id}
              />
            </div>

            {/* ROW 2: CENTER WORKSPACE (MAIN DEADLINES BOARD & ADVISORY) - SPANS 5 COLS */}
            <div className="lg:col-span-5 space-y-6" id="bento-column-center">
              <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4" id="central-deadline-board">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#00d4ff]" />
                    <h2 className="text-sm font-display font-semibold tracking-wider uppercase text-neutral-300">
                      Targeted Deadlines Board
                    </h2>
                  </div>
                  <span className="font-mono text-[9px] text-gray-500 uppercase tracking-widest font-semibold">
                    CHRONO-SORTED
                  </span>
                </div>

                <TaskBoard
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onDeleteTask={handleDeleteTask}
                  onToggleTask={handleToggleTask}
                  onDeleteMultipleTasks={handleDeleteMultipleTasks}
                  onToggleMultipleTasks={handleToggleMultipleTasks}
                  onGenerateRoadmap={handleGenerateRoadmap}
                  onToggleStep={handleToggleStep}
                  selectedTaskId={selectedTaskId}
                  setSelectedTaskId={setSelectedTaskId}
                  isGeneratingSpecificId={isGeneratingSpecificId}
                />
              </div>
            </div>

            {/* ROW 3: RIGHT PANEL (AI ADVISOR AUDITOR & CRISIS EMERGENCY BUTTONS) - SPANS 3 COLS */}
            <div className="lg:col-span-3 space-y-6" id="bento-column-right">
              <CrisisCenter
                selectedProfile={currentProfile}
                onRunPanicRescue={handleRunPanicRescue}
                currentCrisisResponse={currentCrisisResponse}
                setCurrentCrisisResponse={setCurrentCrisisResponse}
              />

              <AdvisorPanel
                recommendations={recommendations}
                tasks={tasks}
                onAnalyzeBoard={handleAnalyzeBoard}
                isAnalyzing={isAnalyzing}
                onSelectTask={(id) => setSelectedTaskId(id)} // Focuses task in center view
              />
            </div>
          </main>
        )}

        {activeTab === "voice" && (
          <div className="max-w-4xl mx-auto p-4 md:p-6">
            <VoiceCompanion />
          </div>
        )}

        {activeTab === "research" && (
          <div className="max-w-4xl mx-auto p-4 md:p-6">
            <CrisisResearch />
          </div>
        )}

        {activeTab === "chat" && (
          <div className="max-w-4xl mx-auto p-4 md:p-6">
            <MitigationChat />
          </div>
        )}

        {activeTab === "report" && (
          <div className="max-w-5xl mx-auto p-4 md:p-6">
            <SubmissionReport user={user} tasksCount={tasks.length} />
          </div>
        )}
      </div>

      {/* HUMBLE PROFESSIONAL FOOTER */}
      <footer className="border-t border-white/5 bg-[#050505] py-6 shrink-0" id="footer-frame">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-gray-500 text-[11px] font-mono">
          <div>
            &copy; 2026 LifeSaver.AI. Guided by Predictive Gemini Intelligence.
          </div>
          <div className="flex items-center gap-4 text-gray-600">
            <span>Durable Micro State Persistence</span>
            <span>Port 3000 Ingress Protected</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
