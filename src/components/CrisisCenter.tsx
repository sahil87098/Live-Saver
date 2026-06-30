import React, { useState } from "react";
import { CrisisResponse, FocusProfile } from "../types";
import { Play, Flame, AlertOctagon, HelpCircle, Copy, Check, Sparkles, RefreshCw, X, Loader2 } from "lucide-react";

interface CrisisCenterProps {
  selectedProfile: FocusProfile;
  onRunPanicRescue: (params: {
    title: string;
    timeLeftDescription: string;
    notes: string;
  }) => Promise<CrisisResponse | null>;
  currentCrisisResponse: CrisisResponse | null;
  setCurrentCrisisResponse: (res: CrisisResponse | null) => void;
}

export default function CrisisCenter({
  selectedProfile,
  onRunPanicRescue,
  currentCrisisResponse,
  setCurrentCrisisResponse,
}: CrisisCenterProps) {
  // Panic form inputs
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [timeLeft, setTimeLeft] = useState("2 Hours");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const handleSubmitCrisis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setIsSubmitting(true);
    setEmailCopied(false);
    try {
      const response = await onRunPanicRescue({
        title,
        timeLeftDescription: timeLeft,
        notes,
      });
      if (response && !response.error) {
        // Success
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyEmail = (body: string) => {
    navigator.clipboard.writeText(body);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const resetCrisis = () => {
    setCurrentCrisisResponse(null);
    setTitle("");
    setNotes("");
    setTimeLeft("2 Hours");
  };

  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl" id="crisis-center-module">
      {/* TRIGGER DISPLAY / HEADER */}
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff4d4d] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff4d4d]"></span>
            </span>
            <h2 className="text-xs font-display font-bold tracking-widest uppercase text-white">
              Crisis Emergency Rescue
            </h2>
          </div>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Locked in complete panic? Generate an immediate down-to-the-minute rescue checklist and a professional extension-seeking letter.
          </p>
        </div>
      </div>

      {!currentCrisisResponse && !isOpen && (
        <button
          id="trigger-panic-btn"
          onClick={() => setIsOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-4 bg-[#ff4d4d] hover:bg-white text-black hover:text-black rounded-xl font-display font-bold text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(255,77,77,0.3)] transform active:scale-[0.98]"
        >
          <AlertOctagon className="w-4 h-4 fill-black stroke-[2.5]" />
          Activate Panic Mode
        </button>
      )}

      {/* PANIC MODAL OR EXPANDED PREPARATORY VIEW */}
      {isOpen && !currentCrisisResponse && (
        <form onSubmit={handleSubmitCrisis} className="bg-[#050505] border border-white/5 rounded-2xl p-4 space-y-4 animate-fade-in" id="panic-config-form">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-xs font-bold tracking-widest text-[#ff4d4d] font-mono uppercase">
              Emergency Protocol Setup
            </span>
            <button
              type="button"
              id="close-panic-prep-btn"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-[#111111] text-gray-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[9px] font-mono tracking-wider uppercase text-gray-400 mb-1">
                DEADLINE GOAL COMPONENT
              </label>
              <input
                type="text"
                required
                id="panic-input-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. CS101 Final Project, Quarterly Budget Sheet etc."
                className="w-full bg-[#111111] border border-white/5 hover:border-white/10 focus:border-[#ff4d4d]/50 rounded-xl px-3 py-2 text-xs text-white outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-mono tracking-wider uppercase text-gray-400 mb-1">
                  ACTUAL TIME LEFT
                </label>
                <select
                  id="panic-select-timeleft"
                  value={timeLeft}
                  onChange={(e) => setTimeLeft(e.target.value)}
                  className="w-full bg-[#111111] border border-white/5 focus:border-[#ff4d4d]/50 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none"
                >
                  <option value="30 Minutes">30 Minutes</option>
                  <option value="1 Hour">1 Hour</option>
                  <option value="2 Hours">2 Hours</option>
                  <option value="4 Hours">4 Hours</option>
                  <option value="12 Hours">12 Hours</option>
                  <option value="Tommorow morning">Tomorrow Morning</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider uppercase text-gray-400 mb-1">
                  TARGET AUDIENCE / AUDITOR
                </label>
                <input
                  type="text"
                  id="panic-input-context"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Professor Smith, Boss Sarah"
                  className="w-full bg-[#111111] border border-white/5 hover:border-white/10 focus:border-[#ff4d4d]/50 rounded-xl px-3 py-1.5 text-xs text-white outline-none transition-all"
                />
              </div>
            </div>

            <div className="bg-[#ff4d4d]/5 border border-[#ff4d4d]/10 rounded-xl p-3">
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Applying focuses: <strong className="text-[#00d4ff] uppercase font-bold">{selectedProfile.name}</strong> rules will govern the emergency compression scheduler.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              id="cancel-panic-btn"
              onClick={() => setIsOpen(false)}
              className="flex-1 bg-[#111111] hover:bg-neutral-900 text-gray-400 border border-white/5 text-xs font-semibold py-2 rounded-xl transition-all"
            >
              Back
            </button>
            <button
              type="submit"
              id="submit-panic-calc-btn"
              disabled={isSubmitting}
              className="flex-1 bg-[#ff4d4d] hover:bg-white text-black font-semibold text-xs py-2 rounded-xl transition-all inline-flex items-center justify-center gap-1.5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> ANALYZING...
                </>
              ) : (
                <>
                  <Flame className="w-4 h-4 fill-black text-black" /> Rescue Triage
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* RENDER CRISIS OUTPUT */}
      {currentCrisisResponse && (
        <div className="bg-[#050505] border border-white/5 rounded-2xl p-4 space-y-4 animate-fade-in" id="crisis-result-stage">
          {/* Rescue Title Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#ff4d4d]" />
              <span className="text-xs font-bold tracking-widest text-[#ff4d4d] font-mono uppercase">
                Active Tactical Rescue
              </span>
            </div>
            <button
              id="reset-crisis-btn"
              onClick={resetCrisis}
              className="flex items-center gap-1 text-[9px] text-gray-500 hover:text-gray-400 font-mono transition-colors uppercase tracking-wider font-bold"
            >
              <RefreshCw className="w-3 h-3" /> Dismiss
            </button>
          </div>

          {/* Calming neuroscience quote */}
          <div className="border-l-2 border-[#ff4d4d] bg-[#ff4d4d]/5 rounded-r-xl p-3.5 italic text-gray-300 text-xs leading-relaxed" id="cortisol-reassurance">
            "{currentCrisisResponse.calmingScript}"
          </div>

          {/* Part 1: Combat Triage Sprint */}
          <div className="space-y-3" id="crisis-tactical-sprint">
            <h3 className="text-[11px] font-bold tracking-widest font-display text-gray-300 uppercase flex items-center gap-1.5">
              <span className="text-[#00d4ff] font-mono">I.</span> CRISIS SPRINT BLOCK MAP
            </h3>
            <div className="space-y-2">
              {currentCrisisResponse.tacticalSprint.map((step, idx) => (
                <div key={idx} className="bg-[#111111] border border-white/5 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      Step {idx + 1}: {step.title}
                    </span>
                    <span className="font-mono text-[9px] text-[#00d4ff] font-bold bg-[#050505] px-2 py-0.5 rounded border border-white/5">
                      ⏱️ {step.duration}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    {step.guidance}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Part 2: Emergency Request Letter */}
          <div className="space-y-2.5" id="crisis-email-composer">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-bold tracking-widest font-display text-gray-300 uppercase flex items-center gap-1.5">
                <span className="text-[#00d4ff] font-mono">II.</span> DELAY REQUEST WRITING
              </h3>
              <button
                type="button"
                id="copy-crisis-email-btn"
                onClick={() => handleCopyEmail(currentCrisisResponse.emailTemplate?.body || "")}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#111111] border border-white/10 hover:border-white/20 text-[9px] text-white font-bold font-mono transition-all"
              >
                {emailCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#00ff88]" /> COPIED
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#00d4ff]" /> COPY MAIL
                  </>
                )}
              </button>
            </div>

            <div className="bg-[#111111] border border-white/5 rounded-xl p-3.5 space-y-3 font-mono text-[10px] leading-relaxed">
              <div className="border-b border-light-white/5 pb-1.5 text-gray-400 flex flex-col gap-1">
                <div>
                  <strong>To:</strong>{" "}
                  <span className="text-gray-500 italic">
                    [{currentCrisisResponse.emailTemplate?.recipientType || "Recipient"}]
                  </span>
                </div>
                <div>
                  <strong>Subject:</strong> {currentCrisisResponse.emailTemplate?.subject}
                </div>
              </div>
              <p className="text-gray-300 whitespace-pre-wrap select-all">
                {currentCrisisResponse.emailTemplate?.body}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
