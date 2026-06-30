import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, User, RefreshCw } from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export default function MitigationChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hello! I am your High-Calm Deadline Mitigation Specialist. I can help you calmly list tasks, identify absolute must-haves, draft high-empathy communications, or deconstruct paralyzing deadlines. What are we overcoming today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const predefinedPrompts = [
    "I have 2 hours left and am completely paralyzed.",
    "Help me draft a respectful email requesting a deadline extension.",
    "What is the best way to deconstruct a giant project quickly?"
  ];

  const handleSend = async (text: string) => {
    if (!text.trim() || isSending) return;

    const userMsg: Message = {
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsSending(true);

    try {
      const chatHistory = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          systemInstruction: "You are an elite, highly supportive, calm, and practical crisis productivity specialist named LifeSaver Chat. Speak directly to the user to reduce cortisol levels. Help them outline minimal actions to bypass writer's block, paralyzing deadlines, or build-errors. Be concise, clear-headed, and empathetic."
        }),
      });

      if (!response.ok) {
        throw new Error("Chat bot API returned an error.");
      }

      const data = await response.json();
      const modelMsg: Message = {
        role: "model",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: Message = {
        role: "model",
        text: "🚨 [LINK SEVERED] Sorry, my intelligence systems are experiencing transient spikes. Please retry speaking or typing.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending]);

  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-6 flex flex-col h-[520px]" id="mitigation-chat-panel">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#a855f7] to-[#00d4ff] flex items-center justify-center text-white">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-display font-bold tracking-wider uppercase text-neutral-200">
              Crisis Mitigation Chat
            </h2>
            <p className="text-[10px] uppercase tracking-[0.15em] text-[#a855f7] font-bold font-mono">
              Multi-turn Mode (gemini-3.5-flash Chatbot)
            </p>
          </div>
        </div>
      </div>

      {/* CHAT THREAD */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin" id="chat-scroller-view">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 max-w-[85%] ${
              m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 text-xs ${
              m.role === "user" 
                ? "bg-[#111111] border-white/10 text-gray-300"
                : "bg-gradient-to-br from-[#a855f7]/20 to-[#00d4ff]/20 border-white/5 text-[#00d4ff]"
            }`}>
              {m.role === "user" ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            </div>

            {/* Bubble */}
            <div className={`rounded-2xl px-4 py-2.5 text-xs font-sans leading-relaxed space-y-1 ${
              m.role === "user"
                ? "bg-[#a855f7]/10 text-white border border-[#a855f7]/20 rounded-tr-none"
                : m.text.startsWith("🚨") 
                ? "bg-rose-950/20 text-rose-200 border border-rose-500/10 rounded-tl-none"
                : "bg-[#050505] text-gray-200 border border-white/5 rounded-tl-none"
            }`}>
              <div className="whitespace-pre-wrap">{m.text}</div>
              <div className="text-[8px] font-mono text-gray-500 text-right">
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-start gap-3 max-w-[85%] mr-auto animate-pulse">
            <div className="w-7 h-7 rounded-lg bg-[#050505] border border-white/5 flex items-center justify-center text-gray-400">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00d4ff]" />
            </div>
            <div className="bg-[#050505] text-gray-400 border border-white/5 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs font-mono">
              Mitigation partner is drafting guidance...
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* SUGGESTIONS PANEL */}
      {messages.length === 1 && !isSending && (
        <div className="space-y-1.5 shrink-0 py-2 border-t border-white/5">
          <p className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">
            SUGGESTED DISPATCHES
          </p>
          <div className="flex flex-col gap-1.5">
            {predefinedPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p)}
                className="text-left px-3 py-2 bg-[#050505] hover:bg-white/5 border border-white/5 rounded-xl text-[10px] text-gray-300 font-mono truncate transition-all active:scale-98"
              >
                &rsaquo; {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FOOTER INPUT */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputText);
        }}
        className="flex gap-2 border-t border-white/5 pt-4 shrink-0"
        id="chat-send-form"
      >
        <input
          type="text"
          id="chat-user-text-input"
          placeholder="Ask a crisis question..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isSending}
          className="flex-1 px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#00d4ff] placeholder-gray-600 font-mono"
        />
        <button
          type="submit"
          id="chat-send-submit-btn"
          disabled={!inputText.trim() || isSending}
          className="p-2.5 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#00d4ff] text-white hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4 text-black" />
        </button>
      </form>
    </div>
  );
}
