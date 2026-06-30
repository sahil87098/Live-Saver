import React, { useState } from "react";
import { Search, Globe, Link as LinkIcon, RefreshCw, AlertCircle, Sparkles } from "lucide-react";

interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export default function CrisisResearch() {
  const [queryInput, setQueryInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;

    setIsSearching(true);
    setErrorMsg(null);
    setAnswer(null);
    setSources([]);

    try {
      const response = await fetch("/api/ai/grounded-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryInput }),
      });

      if (!response.ok) {
        throw new Error("Grounded search request failed. Please check your network and try again.");
      }

      const data = await response.json();
      setAnswer(data.text);
      setSources(data.chunks || []);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong during research routing.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-6 space-y-6" id="crisis-research-panel">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00d4ff] to-[#0055ff] flex items-center justify-center text-white">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-display font-bold tracking-wider uppercase text-neutral-200">
              Grounded Crisis Research
            </h2>
            <p className="text-[10px] uppercase tracking-[0.15em] text-[#00d4ff] font-bold font-mono">
              Search Grounding Mode (gemini-3.5-flash with Google Search)
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-400 leading-relaxed font-sans">
        Stuck on a highly technical error, missing documentation, or package mismatch during a final rush? Enter your query below. Gemini will perform real-time searches and compile grounded action points.
      </p>

      {/* SEARCH FORM */}
      <form onSubmit={handleSearch} className="flex gap-2" id="grounded-search-form">
        <input
          type="text"
          id="grounded-search-input"
          placeholder="e.g., 'Vite typescript bundling error: dev.js not found' or 'React 19 build breaking changes'"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          disabled={isSearching}
          className="flex-1 px-4 py-3 bg-[#050505] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#00d4ff] placeholder-gray-600 font-mono"
        />
        <button
          type="submit"
          id="grounded-search-submit-btn"
          disabled={isSearching}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#0055ff] text-white text-xs uppercase tracking-wider font-bold hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {isSearching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {isSearching ? "Searching..." : "Research"}
        </button>
      </form>

      {errorMsg && (
        <div className="p-4 bg-rose-950/20 border border-rose-500/10 text-rose-300 rounded-xl text-xs font-mono flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>{errorMsg}</div>
        </div>
      )}

      {/* LOADING PULSAR */}
      {isSearching && (
        <div className="py-12 flex flex-col items-center justify-center gap-4 text-center">
          <div className="relative flex h-8 w-8">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00d4ff] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-8 w-8 bg-[#00d4ff]/20 border border-[#00d4ff] flex items-center justify-center">
              <Globe className="w-4 h-4 text-[#00d4ff] animate-pulse" />
            </span>
          </div>
          <p className="text-[10px] uppercase font-mono text-gray-500 tracking-widest animate-pulse">
            Querying Google Search Grounding Index...
          </p>
        </div>
      )}

      {/* RESULTS DISPLAY */}
      {answer && (
        <div className="space-y-4 animate-fade-in" id="grounded-search-results">
          {/* Answer details */}
          <div className="bg-[#050505] p-5 border border-white/5 rounded-2xl space-y-3">
            <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#00d4ff]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GROUNDED SYNTAX & WORKFLOW GUIDE</span>
            </div>
            <div className="text-xs text-gray-200 leading-relaxed font-sans whitespace-pre-wrap">
              {answer}
            </div>
          </div>

          {/* Reference sources links */}
          {sources.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                Grounded Web References ({sources.filter(s => s.web).length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {sources.map((src, idx) => {
                  if (!src.web) return null;
                  return (
                    <a
                      key={idx}
                      href={src.web.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 bg-[#0a0a0a] border border-white/5 rounded-xl flex items-center gap-3 hover:border-[#00d4ff]/30 hover:bg-[#00d4ff]/5 transition-all text-left"
                    >
                      <div className="w-7 h-7 bg-white/5 rounded-lg border border-white/5 flex items-center justify-center text-gray-400 shrink-0">
                        <LinkIcon className="w-3.5 h-3.5 text-[#00d4ff]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-gray-200 truncate leading-tight">
                          {src.web.title || "Grounded Source Link"}
                        </p>
                        <p className="text-[8px] font-mono text-gray-500 truncate mt-0.5">
                          {src.web.uri}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
