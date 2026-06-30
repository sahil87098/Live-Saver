import React, { useState, useEffect } from "react";
import { Habit, FocusProfile } from "../types";
import { Check, Wind, Brain, Trophy, Flame, Play, Square, Info } from "lucide-react";

interface FocusHabitsProps {
  habits: Habit[];
  onToggleHabit: (habitId: string) => void;
  selectedProfile: FocusProfile;
  onChangeProfile: (profileId: FocusProfile["id"]) => void;
  availableProfiles: FocusProfile[];
}

export default function FocusHabits({
  habits,
  onToggleHabit,
  selectedProfile,
  onChangeProfile,
  availableProfiles,
}: FocusHabitsProps) {
  // Breathing guide state
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"In" | "Hold" | "Out">("In");
  const [breathCountdown, setBreathCountdown] = useState(4);

  // Focus Habituating Streak Calculation
  const longestStreak = habits.length > 0 
    ? Math.max(...habits.map((h) => h.streak), 0)
    : 0;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isBreathing) {
      timer = setInterval(() => {
        setBreathCountdown((prev) => {
          if (prev <= 1) {
            // Transition phase
            if (breathPhase === "In") {
              setBreathPhase("Hold");
              return 4;
            } else if (breathPhase === "Hold") {
              setBreathPhase("Out");
              return 4;
            } else {
              setBreathPhase("In");
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathPhase("In");
      setBreathCountdown(4);
    }
    return () => clearInterval(timer);
  }, [isBreathing, breathPhase]);

  return (
    <div className="space-y-6" id="focus-habits-panel">
      {/* 1. FOCUS STYLE SELECTOR */}
      <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl relative overflow-hidden" id="focus-profile-card">
        {/* Subtle decorative subtle background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00d4ff]/5 blur-[40px] -mr-16 -mt-16 pointer-events-none"></div>

        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-[#00d4ff]" />
          <h2 className="text-xs font-display font-bold tracking-widest uppercase text-white">
            Focus Engine Mode
          </h2>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed">
          Tailor AI roadmaps and tactical advice to match your cognitive working style:
        </p>

        <div className="grid grid-cols-2 gap-2" id="profile-grid">
          {availableProfiles.map((profile) => (
            <button
              key={profile.id}
              id={`profile-btn-${profile.id}`}
              onClick={() => onChangeProfile(profile.id)}
              className={`p-3 rounded-xl text-left transition-all relative ${
                selectedProfile.id === profile.id
                  ? "bg-[#00d4ff]/10 border-2 border-[#00d4ff]/60 text-white shadow-[0_0_12px_rgba(0,212,255,0.1)]"
                  : "bg-[#050505] border border-white/5 hover:border-white/20 text-gray-400"
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wider">{profile.name}</div>
              <p className="text-[9px] mt-1 leading-relaxed opacity-70">
                {profile.id === "hyper" && "Speed Sprint State"}
                {profile.id === "slow" && "Steady Flow State"}
                {profile.id === "anxious" && "Anxiety Management"}
                {profile.id === "chunking" && "25/5 Visual Cycles"}
              </p>
            </button>
          ))}
        </div>

        {/* Profile specific focus tips */}
        <div className="mt-2 bg-[#050505]/60 border border-white/5 rounded-xl p-3" id="profile-tips-container">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-[#00d4ff]/60 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                AI Behavior Tip:
              </span>
              <ul className="list-disc pl-3 text-[11px] text-gray-400 space-y-1.5 leading-normal">
                {selectedProfile.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CORTISOL DAMPENER - GUIDED BREATHING */}
      <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl" id="cortisol-dampener-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-[#00d4ff] animate-pulse" />
            <h2 className="text-xs font-display font-bold tracking-widest uppercase text-white">
              Panic Cortisol Dampener
            </h2>
          </div>
          <button
            id="breather-toggle-btn"
            onClick={() => setIsBreathing(!isBreathing)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all ${
              isBreathing
                ? "bg-[#ff4d4d]/10 border border-[#ff4d4d]/30 text-[#ff4d4d] hover:bg-[#ff4d4d]/20"
                : "bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] hover:bg-[#00d4ff]/20"
            }`}
          >
            {isBreathing ? (
              <>
                <Square className="w-3 h-3 fill-[#ff4d4d]" /> Stop Guide
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-[#00d4ff]" /> Breathe Now
              </>
            )}
          </button>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed">
          Feeling paralyzed? Reset your adrenal response before diving into high-pressure tasks.
        </p>

        {isBreathing ? (
          <div className="flex flex-col items-center justify-center py-4 space-y-4 bg-[#050505]/60 rounded-xl border border-white/5" id="breathing-stage">
            <div className="relative w-24 h-24 flex items-center justify-center">
              {/* Pulsing visual circle code controlled by css animate-breathe */}
              <div className="absolute inset-0 rounded-full animate-breathe opacity-20" />
              <div className="w-16 h-16 rounded-full bg-[#00d4ff]/10 border border-[#00d4ff]/40 flex flex-col items-center justify-center text-center shadow-[0_0_15px_rgba(0,212,255,0.15)]">
                <span className="font-mono text-xs font-bold text-[#00d4ff]">{breathCountdown}s</span>
              </div>
            </div>

            <div className="text-center">
              <span className="text-[9px] font-mono tracking-widest text-gray-500 uppercase">
                Current Phase
              </span>
              <div className="text-sm font-bold font-display tracking-widest text-[#00d4ff] transition-all uppercase mt-0.5">
                {breathPhase === "In" && "BREATHE IN DEEPLY"}
                {breathPhase === "Hold" && "HOLD THE BREATH"}
                {breathPhase === "Out" && "EXHALE ALL STRESS"}
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                {breathPhase === "In" && "Fill lung starting from bottom"}
                {breathPhase === "Hold" && "Soften your jaw and shoulders"}
                {breathPhase === "Out" && "Let everything go with a sigh"}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-[#050505] border border-white/5 rounded-xl p-4 text-center text-gray-400 text-xs py-6 italic" id="breather-idle">
            "We make our best decisions when the nervous system is quiet."
          </div>
        )}
      </div>

      {/* 3. PROACTIVE ANTI-PROCRASTINATION HABITS */}
      <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl" id="habits-checker-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#00d4ff]" />
            <h2 className="text-xs font-display font-bold tracking-widest uppercase text-white">
              Anti-Rush Rituals
            </h2>
          </div>
          {longestStreak > 0 && (
            <div className="flex items-center gap-1 bg-[#050505] px-2.5 py-1 rounded-lg border border-white/5" id="habit-streak-badge">
              <Flame className="w-3.5 h-3.5 text-[#00ff88] fill-[#00ff88]/20 animate-pulse" />
              <span className="font-mono text-[10px] text-[#00ff88] font-bold tracking-wider">{longestStreak}D STREAK</span>
            </div>
          )}
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed">
          Complete these micro-tasks daily to build stress resilience and break the cycle of self-sabotage:
        </p>

        <div className="space-y-2.5" id="habits-list">
          {habits.map((habit) => {
            const today = new Date().toISOString().split("T")[0];
            const isCompletedToday = habit.completedDates.includes(today);

            return (
              <button
                key={habit.id}
                id={`habit-item-${habit.id}`}
                onClick={() => onToggleHabit(habit.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all border ${
                  isCompletedToday
                    ? "bg-[#050505]/40 border-white/5 opacity-60"
                    : "bg-[#050505] border-white/5 hover:border-white/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    isCompletedToday
                      ? "bg-[#00ff88] border-[#00ff88] text-black"
                      : "border-white/10 bg-[#050505]"
                  }`}>
                    {isCompletedToday && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div>
                    <span className={`text-xs font-medium ${isCompletedToday ? "line-through text-gray-500" : "text-gray-300"}`}>
                      {habit.title}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 font-mono text-[10px] text-gray-500">
                  <span>{habit.streak}d</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
