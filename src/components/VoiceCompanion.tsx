import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Volume2, Sparkles, Brain, AlertTriangle } from "lucide-react";

export default function VoiceCompanion() {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<"Disconnected" | "Connecting..." | "Listening & Speaking" | "Error">("Disconnected");
  const [logs, setLogs] = useState<string[]>(["Welcome to the Live Voice Workspace.", "Click 'Initialize Voice' to establish a real-time audio loop."]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  // For visualizer waveform animation
  const [waveformData, setWaveformData] = useState<number[]>(Array(24).fill(10));
  const visualizerInterval = useRef<any>(null);

  const addLog = (message: string) => {
    setLogs((prev) => [message, ...prev.slice(0, 15)]);
  };

  const pcmToBase64 = (float32Array: Float32Array): string => {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  const playAudioChunk = (audioCtx: AudioContext, base64PCM: string) => {
    try {
      const arrayBuffer = base64ToArrayBuffer(base64PCM);
      const int16Array = new Int16Array(arrayBuffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768;
      }

      const audioBuffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      audioBuffer.copyToChannel(float32Array, 0);

      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (nextStartTimeRef.current < now) {
        nextStartTimeRef.current = now + 0.05;
      }

      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;

      // Animate visualizer based on audio outputs
      setWaveformData(Array(24).fill(0).map(() => Math.floor(Math.random() * 45) + 15));
    } catch (e: any) {
      console.error("Failed to play audio chunk:", e);
    }
  };

  const startVoiceSession = async () => {
    setErrorMsg(null);
    setStatus("Connecting...");
    addLog("Requesting audio hardware access...");

    try {
      // 1. Establish WebSocket Connection to Backend
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // 2. Initialize Audio Contexts
      const inputAudioCtx = new AudioContext({ sampleRate: 16000 });
      inputAudioCtxRef.current = inputAudioCtx;

      const outputAudioCtx = new AudioContext({ sampleRate: 24000 });
      outputAudioCtxRef.current = outputAudioCtx;
      nextStartTimeRef.current = 0;

      // 3. Capture mic input
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const source = inputAudioCtx.createMediaStreamSource(stream);
      const processor = inputAudioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(inputAudioCtx.destination);

      processor.onaudioprocess = (e) => {
        if (ws.readyState === WebSocket.OPEN) {
          const inputData = e.inputBuffer.getChannelData(0);
          const base64Audio = pcmToBase64(inputData);
          ws.send(JSON.stringify({ audio: base64Audio }));
        }
      };

      ws.onopen = () => {
        setStatus("Listening & Speaking");
        setIsActive(true);
        addLog("WebSocket link active. Real-time Gemini Live session is online!");
        
        // Start random visualizer pulse
        visualizerInterval.current = setInterval(() => {
          setWaveformData(Array(24).fill(0).map(() => Math.floor(Math.random() * 15) + 8));
        }, 150);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.audio) {
            playAudioChunk(outputAudioCtx, msg.audio);
          }
          if (msg.interrupted) {
            addLog("Model stream interrupted by user speak-over.");
            // Reset start time to cancel current queue delay
            nextStartTimeRef.current = outputAudioCtx.currentTime + 0.01;
          }
          if (msg.error) {
            setErrorMsg(msg.error);
            setStatus("Error");
            addLog(`Error: ${msg.error}`);
            stopVoiceSession();
          }
        } catch (err: any) {
          console.error("Error processing websocket payload:", err);
        }
      };

      ws.onerror = (e) => {
        console.error("WebSocket error:", e);
        setStatus("Error");
        setErrorMsg("WebSocket connection failed. Ensure server.ts is active.");
        stopVoiceSession();
      };

      ws.onclose = () => {
        addLog("Live voice session closed.");
        stopVoiceSession();
      };

    } catch (err: any) {
      console.error("Live Audio init error:", err);
      setStatus("Error");
      setErrorMsg(err.message || "Failed to access microphone. Please allow camera/microphone permissions.");
      addLog(`Initialization Failure: ${err.message || "Permissions blocked"}`);
      stopVoiceSession();
    }
  };

  const stopVoiceSession = () => {
    setIsActive(false);
    if (status !== "Error") {
      setStatus("Disconnected");
    }

    if (visualizerInterval.current) {
      clearInterval(visualizerInterval.current);
    }
    setWaveformData(Array(24).fill(10));

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
      wsRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, []);

  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-6 space-y-6" id="voice-companion-panel">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00ff88] to-[#00d4ff] flex items-center justify-center text-black">
            <Volume2 className="w-5 h-5 text-black" />
          </div>
          <div>
            <h2 className="text-sm font-display font-bold tracking-wider uppercase text-neutral-200">
              Gemini Real-Time Voice Partner
            </h2>
            <p className="text-[10px] uppercase tracking-[0.15em] text-[#00ff88] font-bold font-mono">
              Live API Mode (gemini-3.1-flash-live-preview)
            </p>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
          <span className={`relative flex h-2.5 w-2.5`}>
            {isActive && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff88] opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              status === "Listening & Speaking" ? "bg-[#00ff88]" :
              status === "Connecting..." ? "bg-[#fbbf24] animate-pulse" :
              status === "Error" ? "bg-[#ff4d4d]" : "bg-neutral-600"
            }`}></span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider text-gray-300">
            {status}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-300 rounded-xl flex items-start gap-2.5 text-xs font-mono">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-red-400">[HARDWARE/API CONFLICT]:</span> {errorMsg}
          </div>
        </div>
      )}

      {/* Visualizer & Playback Area */}
      <div className="h-[180px] bg-[#050505] border border-white/5 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated wave */}
        <div className="flex items-end gap-[3px] h-[60px]" id="audio-visualizer-wave">
          {waveformData.map((height, i) => (
            <div
              key={i}
              className={`w-[4px] rounded-full transition-all duration-100 ${
                status === "Listening & Speaking"
                  ? "bg-gradient-to-t from-[#00d4ff] to-[#00ff88]"
                  : "bg-neutral-800"
              }`}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>

        <div className="mt-6 text-center space-y-1 z-10">
          <p className="text-xs font-semibold text-gray-200">
            {isActive ? "Audio Bridge Engaged" : "Bridge Idle"}
          </p>
          <p className="text-[10px] text-gray-500 font-mono">
            {isActive ? "Start speaking. Gemini hears and speaks back instantly." : "Tap below to begin a zero-friction panic counseling session."}
          </p>
        </div>

        {/* Ambient grids */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
      </div>

      {/* Action triggers */}
      <div className="flex items-center justify-center gap-4">
        {!isActive ? (
          <button
            id="start-live-voice-btn"
            onClick={startVoiceSession}
            className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#00ff88] to-[#00d4ff] text-black font-semibold text-xs uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-[0_0_20px_rgba(0,255,136,0.2)]"
          >
            <Mic className="w-4 h-4" />
            Initialize Voice Loop
          </button>
        ) : (
          <button
            id="stop-live-voice-btn"
            onClick={stopVoiceSession}
            className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-neutral-900 border border-[#ff4d4d]/30 text-[#ff4d4d] font-semibold text-xs uppercase tracking-wider hover:bg-[#ff4d4d]/5 active:scale-95 transition-all"
          >
            <MicOff className="w-4 h-4" />
            Disconnect Voice Loop
          </button>
        )}
      </div>

      {/* Real-time streaming log */}
      <div className="space-y-2">
        <h3 className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
          Bridge Logs (Latest First)
        </h3>
        <div className="bg-[#050505] rounded-xl p-3 border border-white/5 h-[110px] overflow-y-auto font-mono text-[9px] text-gray-400 space-y-1.5 scrollbar-thin">
          {logs.map((log, idx) => (
            <div key={idx} className="flex gap-2">
              <span className="text-[#00d4ff] shrink-0">&raquo;</span>
              <span>{log}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
