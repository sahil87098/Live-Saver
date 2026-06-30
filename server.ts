import express from "express";
import path from "path";
import dotenv from "dotenv";
import http from "http";
import { WebSocketServer } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to prevent crash on startup if missing key
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please add it in the Secrets panel in AI Studio Settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Robust retry wrapper for Gemini requests
async function callGeminiWithRetry<T>(apiCall: () => Promise<T>): Promise<T> {
  let attempts = 0;
  const maxAttempts = 2;
  while (true) {
    try {
      return await apiCall();
    } catch (error: any) {
      attempts++;
      const errorMessage = String(error?.message || error?.status || "");
      const isTransient = errorMessage.includes("503") || 
                          errorMessage.includes("UNAVAILABLE") || 
                          errorMessage.includes("429") || 
                          errorMessage.includes("demand") ||
                          errorMessage.includes("Resource has been exhausted") ||
                          errorMessage.includes("limit");

      if (isTransient && attempts < maxAttempts) {
        console.warn(`Gemini transient failure: "${errorMessage}". Retry attempt ${attempts}/${maxAttempts} in 600ms...`);
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }
      throw error;
    }
  }
}

// -----------------------------------------------------------------------------
// HEURISTIC RESERVOIR (Fallback local intelligent generators during network spikes)
// -----------------------------------------------------------------------------

function getHeuristicPlan(focusStyle: string, title: string, description: string): any[] {
  const cleanStyle = String(focusStyle || "hyper").toLowerCase();
  const tipsHeader = "⚠️ Spikes in AI demand detected. Backup Focus Engine active:";

  if (cleanStyle === "hyper") {
    return [
      {
        title: `Pre-flight Fast Survey: ${title}`,
        durationMinutes: 10,
        notes: `${tipsHeader} Mute your phone. Strip goals down to 3 absolute core requirements. Speed and immediate task starting are everything here.`
      },
      {
        title: "Sprint Draft - Minimal Viable Output",
        durationMinutes: 25,
        notes: `${tipsHeader} Work without pause. Avoid editing typos, formatting, or styling. Get a rough, working preview completed.`
      },
      {
        title: "Incremental Assembly & Checks",
        durationMinutes: 20,
        notes: `${tipsHeader} Hook up your core structures. Add essential content/logic assets only; skip styling nice-to-haves for now.`
      },
      {
        title: "Rapid Quality Control Scan",
        durationMinutes: 10,
        notes: `${tipsHeader} Audit your work against the bare-minimum criteria. Verify standard correctness and lock in completion.`
      }
    ];
  } else if (cleanStyle === "slow") {
    return [
      {
        title: `Decompress Scope & Setup: ${title}`,
        durationMinutes: 15,
        notes: `${tipsHeader} Map out clear sub-tasks. Close high-noise browser tabs and set up your local workspace for uninterrupted deep focus.`
      },
      {
        title: "Steady Construction (Part I)",
        durationMinutes: 30,
        notes: `${tipsHeader} Establish deep momentum. Focus on details and high-quality implementation of core modules sequentially.`
      },
      {
        title: "Steady Construction (Part II)",
        durationMinutes: 30,
        notes: `${tipsHeader} Refine intermediate points. Connect the logic together calmly. Consistent flow is far superior to hurried rushing.`
      },
      {
        title: "Careful Review & Fine-Tuning",
        durationMinutes: 15,
        notes: `${tipsHeader} Evaluate correctness, verify all constraints are elegantly met, and check output before submission.`
      }
    ];
  } else if (cleanStyle === "anxious") {
    return [
      {
        title: "Adrenaline Dampener & Warm-up",
        durationMinutes: 10,
        notes: `${tipsHeader} Write down the absolute simplest first line. Tell yourself: 'This is just a temporary draft, it is 100% safe to be imperfect.'`
      },
      {
        title: "Low-Pressure micro-Sprint",
        durationMinutes: 15,
        notes: `${tipsHeader} Work for exactly 15 minutes. Put your focus entirely on putting ideas down, ignore all perfectionist instincts.`
      },
      {
        title: "Structure Assembly Block",
        durationMinutes: 20,
        notes: `${tipsHeader} Take the materials you just drafted and organize them. You are already past the hardest part of starting!`
      },
      {
        title: "Polishing & Gentle Verification",
        durationMinutes: 10,
        notes: `${tipsHeader} Review your structured block. Add minor finishing touches and celebrate breaking through the overwhelm.`
      }
    ];
  } else {
    // chunking (Pomodoro 25/5 visual cycles)
    return [
      {
        title: `Planning Break-down: ${title}`,
        durationMinutes: 10,
        notes: `${tipsHeader} Segment the task into 3 distinct, self-contained work blocks. Set up an offline visual alarm/timer.`
      },
      {
        title: "Focus Block 1: Prototype",
        durationMinutes: 25,
        notes: `${tipsHeader} Execute on the primary milestone. Minimize distraction. Take a 5-minute offline breathing break once finished.`
      },
      {
        title: "Focus Block 2: Complete",
        durationMinutes: 25,
        notes: `${tipsHeader} Work on the secondary elements. Consolidate your sections. Take another 5-minute stretching break.`
      },
      {
        title: "Focus Block 3: Verify & Polish",
        durationMinutes: 15,
        notes: `${tipsHeader} Run a final audit on your project deliverables against your task definition. Polish and package.`
      }
    ];
  }
}

function getHeuristicAnalysis(tasks: any[], focusStyle: string): any[] {
  const cleanTasks = tasks || [];
  const incompleteTasks = cleanTasks.filter(t => !t.completed);
  
  // Sort incomplete tasks by deadline ascending (soonest first)
  const soonestTask = incompleteTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())[0];
  const targetId = soonestTask ? soonestTask.id : undefined;
  const targetTitle = soonestTask ? soonestTask.title : "your main priority";

  return [
    {
      title: `Emergency Timeline Shield: ${targetTitle}`,
      type: "urgency",
      content: `Your soonest upcoming goal is "${targetTitle}". Shield yourself from distractions: turn off all instant messengers and complete a local 15-minute fast sprint.`,
      taskId: targetId
    },
    {
      title: "Tactical Micro-Progress Action",
      type: "method",
      content: "Commit immediately to the first step of your highest-priority goal. Momentum is built by starting, not by worrying about overall perfection.",
      taskId: targetId
    },
    {
      title: "Activate Cortisol Dampener Break",
      type: "rescue",
      content: "⚠️ Spikes in AI demand detected. Backup engine suggestion: Adrenaline-induced brain freeze slows progress. Use the Panic Cortisol Dampener guide to settle your nervous system.",
      taskId: undefined
    }
  ];
}

function getHeuristicPanicRescue(title: string, timeLeftDescription: string, focusStyleCode: string, notes: string): any {
  return {
    tacticalSprint: [
      {
        title: `Rapid Triage & Extraction`,
        duration: timeLeftDescription === "30 Minutes" ? "5m" : "15m",
        guidance: `⚠️ Spikes in AI demand active. Backup Survival Protocol engaged: Identify the single absolute must-have deliverable for "${title}". Ruthlessly ignore all formatting, style-polishing, and nice-to-have additions.`
      },
      {
        title: "Asymmetry Fast Assembly Block",
        duration: timeLeftDescription === "30 Minutes" ? "15m" : "45m",
        guidance: "Do not build from scratch if you can adapt existing templates. Combine modular elements, use placeholders, and focus strictly on core logic."
      },
      {
        title: "Survival Verification & Launch Prep",
        duration: timeLeftDescription === "30 Minutes" ? "10m" : "20m",
        guidance: "Complete a single validation checks process to ensure it works in basic setup. Package up your materials or write down your final findings."
      }
    ],
    emailTemplate: {
      subject: `Urgent Update & Project Delivery Status: ${title}`,
      recipientType: notes || "Supervisor",
      body: `Dear Representative,\n\nI am writing to provide a high-priority status update on the ${title} milestone.\n\nWhile I am actively finalizing the primary deliverables, I am experiencing temporary resource bottlenecks which may impact the optimal polish of the final product. To ensure you receive the precise quality and accuracy you deserve, I would be extremely grateful for a brief extension of [Additional Hours requested, e.g., 4-6 hours] to complete advanced verification checks.\n\nRegardless, I am prepared to share my current highly operative progress version immediately if needed.\n\nThank you so much for your understanding and continuous support.\n\nWarm regards,\n[Your Name]`
    },
    calmingScript: "⚠️ Emergency Survival Mode Active. Deep physiological sigh: inhale twice through your nose, then let out a long hum. Your value is not determined by a single rushed deadline. Let's move calmly with the tactical plan below."
  };
}

// 1. Generate Intelligent Break-down / Action Roadmap for a specific Task
app.post("/api/ai/plan-task", async (req, res) => {
  const { title, description, deadline, urgency, impact, focusStyle } = req.body;
  if (!title) {
    return res.status(400).json({ error: "Task title is required" });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `You are "The Last-Minute Life Saver" priority and mitigation engine.
Generate an actionable micro-roadmap for the following task to prevent procrastination and guarantee completion before the deadline.

Task Details:
- Title: ${title}
- Description: ${description || "No description provided"}
- Deadline: ${deadline}
- Urgency: ${urgency}
- Business/Personal Impact: ${impact}
- Selected Focus Profile: ${focusStyle} (hyper, slow, anxious, chunking)

Instructions for the roadmap:
1. Break down the task into 3 to 6 practical chronological steps.
2. For each step, estimate a realistic duration in minutes (total sum should be highly optimized, e.g., 30m to 120m, to make starting easy).
3. Provide useful, actionable advice with specific tactical tips (e.g., "Silence notifications and set a timer", "Draft first 150 words without correcting grammar") based on the designated Focus Profile style.
4. Output should strictly fit the schema specified. Ensure the steps are ordered logically.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "List of tactical roadmap steps",
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Short, action-oriented title of this step" },
                durationMinutes: { type: Type.INTEGER, description: "Estimated time in minutes (e.g., 15, 30)" },
                notes: { type: Type.STRING, description: "Highly specific focus tip tailored to the focus profile" },
              },
              required: ["title", "durationMinutes", "notes"],
            },
          },
        },
      })
    );

    const roadmapData = JSON.parse(response.text || "[]");
    return res.json(roadmapData);
  } catch (error: any) {
    console.error("Error in /api/ai/plan-task, switching to offline heuristic engine:", error);
    try {
      const fallbackPlan = getHeuristicPlan(focusStyle, title, description || "");
      return res.json(fallbackPlan);
    } catch (fallbackError: any) {
      return res.status(500).json({ error: error.message || "An error occurred with the AI Planner service." });
    }
  }
});

// 2. Perform global analysis on the task list and generate recommendations
app.post("/api/ai/analyze-board", async (req, res) => {
  const { tasks, focusStyle } = req.body;

  try {
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.json([
        {
          id: "rec_default",
          title: "Dashboard Ready",
          type: "urgency",
          content: "Add your first upcoming deadline or task! I'll instantly prioritize your list based on real deadlines and construct an optimized action roadmap."
        }
      ]);
    }

    const ai = getGeminiClient();

    const tasksSummary = tasks.map((t, idx) => `
Task #${idx + 1}:
- ID: ${t.id}
- Title: ${t.title}
- Description: ${t.description || ""}
- Deadline: ${t.deadline}
- Urgency Input: ${t.urgency}
- Impact: ${t.impact}
- Completed: ${t.completed ? "Yes" : "No"}
`).join("\n");

    const prompt = `You are "The Last-Minute Life Saver" tactical advisor. Analyze the following queue of user tasks and deadlines:

${tasksSummary}

Current User Focus Style: ${focusStyle}

Generate 3 high-impact, highly personalized and contextual productivity recommendations.
- Focus on deadline mitigation, Eisenhower priority shifting, and mental blocks.
- One recommendation MUST address the most critical/soonest uncompleted task by title.
- Tailor the suggestions to the user's Focus Style (e.g., anxious procrastination vs. hyper-focused sprinter).
- Do not make generic advice; write deep, micro-action statements.
- Return the list matching the requested output schema. Match the ID of the tasks analyzed if a recommendation targets a specific task.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Punchy headline for the advice (e.g. 'Decompress Project X')" },
                type: { type: Type.STRING, description: "Must be: urgency, method, or rescue" },
                content: { type: Type.STRING, description: "Detailed, actionable 1-2 sentence solution advising exactly what to do right now." },
                taskId: { type: Type.STRING, description: "Optional. The ID of the primary task this recommendation refers to, if applicable." }
              },
              required: ["title", "type", "content"]
            }
          }
        }
      })
    );

    const recommendations = JSON.parse(response.text || "[]");
    return res.json(recommendations);
  } catch (error: any) {
    console.error("Error in /api/ai/analyze-board, switching to offline heuristic engine:", error);
    try {
      const fallbackAnalysis = getHeuristicAnalysis(tasks, focusStyle);
      return res.json(fallbackAnalysis);
    } catch (fallbackError: any) {
      return res.status(500).json({ error: error.message || "An error occurred with the AI Advisor." });
    }
  }
});

// 3. Panic Mode / Crisis Rescue tool
app.post("/api/ai/panic-rescue", async (req, res) => {
  const { title, timeLeftDescription, focusStyleCode, notes } = req.body;
  if (!title || !timeLeftDescription) {
    return res.status(400).json({ error: "Crisis title and Time Left are required" });
  }

  try {
    const ai = getGeminiClient();

    const prompt = `CRITICAL PANIC EMERGENCY RESCUE REQUEST.
A user has an extremely short-fuse deadline and is feeling paralyzed by stress.

Crisis Context:
- Event/Task: ${title}
- Actual Time Remaining: ${timeLeftDescription} (e.g. "2 hours", "45 minutes")
- Focus Profile Code: ${focusStyleCode}
- Context/Additional Notes: ${notes || "None"}

Please generate a 3-part Emergency Rescue Strategy:
1. "tacticalSprint": A minute-by-minute action plan tailored to fit *exactly* within the remaining timeframe. List 3 to 4 sequential steps, explaining exactly what high-yield action to focus on and what to safely discard (e.g. "Abandon custom animations; focus strictly on core API logic!").
2. "emailTemplate": A highly professional, polite, and persuasive request for a brief extension, custom-drafted based on this task and recipient type (could be boss, professor, client). It must state a clear plan and build immediate goodwill, containing placeholders like [Name] and [Proposed Time] where appropriate, but fully tailored to "${title}".
3. "calmingScript": A brief, highly effective, empathetic, scientific statement to lower the user's stress levels (cortisol dampener) so they can start moving instead of worrying (approx 2 sentences, elegant).`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tacticalSprint: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Step focus (e.g., 'Core Extraction (25 mins)')" },
                    duration: { type: Type.STRING, description: "Duration string (e.g., '15m', '25m')" },
                    guidance: { type: Type.STRING, description: "Action advice, stating exactly what to ignore and what to build (e.g., 'Write placeholder comments for utility helpers, code the controller first')." }
                  },
                  required: ["title", "duration", "guidance"]
                }
              },
              emailTemplate: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING, description: "Persuasive email subject line" },
                  recipientType: { type: Type.STRING, description: "Boss, Advisor, Client, or Supervisor" },
                  body: { type: Type.STRING, description: "Complete, highly polished email template" }
                },
                required: ["subject", "recipientType", "body"]
              },
              calmingScript: { type: Type.STRING, description: "Reassuring, stress-reducing sentence based on cognitive science." }
            },
            required: ["tacticalSprint", "emailTemplate", "calmingScript"]
          }
        }
      })
    );

    const rescuePlan = JSON.parse(response.text || "{}");
    return res.json(rescuePlan);
  } catch (error: any) {
    console.error("Error in /api/ai/panic-rescue, switching to offline heuristic engine:", error);
    try {
      const fallbackRescue = getHeuristicPanicRescue(title, timeLeftDescription, focusStyleCode, notes || "");
      return res.json(fallbackRescue);
    } catch (fallbackError: any) {
      return res.status(500).json({ error: error.message || "An error occurred with the Panic Rescue service." });
    }
  }
});


// 4. Grounded Search Endpoint (Uses gemini-3.5-flash with googleSearch tool)
app.post("/api/ai/grounded-search", async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  try {
    const ai = getGeminiClient();
    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: query,
        config: {
          systemInstruction: "You are an elite research mitigation assistant. Search the web to retrieve the most up-to-date and accurate troubleshooting guidelines, fast workflows, or syntax references to solve the user's current project crisis. Provide direct, highly technical, and immediately actionable steps.",
          tools: [{ googleSearch: {} }],
        },
      })
    );

    const text = response.text || "";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return res.json({ text, chunks });
  } catch (error: any) {
    console.error("Error in grounded search:", error);
    return res.status(500).json({ error: error.message || "An error occurred with Grounded Search." });
  }
});

// 5. Smart Analyze Endpoint (Integrates pro thinking, general flash, and low-latency lite)
app.post("/api/ai/smart-analyze", async (req, res) => {
  const { task, focusStyle, actionType, useThinking } = req.body;
  if (!task) {
    return res.status(400).json({ error: "Task is required" });
  }

  let modelName = "gemini-3.5-flash";
  let systemInstruction = "You are an advanced tactical advisor.";
  let config: any = {};

  if (actionType === "fast-simplify") {
    // Low-latency with gemini-3.1-flash-lite
    modelName = "gemini-3.1-flash-lite";
    systemInstruction = "You are a ultra-low-latency simplification tool. Take the user's task and immediately break it down into exactly 1 or 2 simple, direct sub-steps to destroy paralysis. Be extremely brief.";
  } else if (actionType === "deep-stress-mitigation") {
    // Advanced reasoning with gemini-3.1-pro-preview (optionally with high thinking level)
    modelName = "gemini-3.1-pro-preview";
    systemInstruction = "You are a clinical productivity psychologist. Analyze the user's extreme deadline stress, advise on breaking through cortisol freeze, and outline a robust cognitive and task division strategy.";
    if (useThinking) {
      config.thinkingConfig = { thinkingLevel: "HIGH" };
    }
  } else {
    // General task analysis with gemini-3.5-flash
    modelName = "gemini-3.5-flash";
    systemInstruction = "You are a professional workflow optimization engineer. Analyze the task plan under high-pressure constraints and optimize it for skeleton delivery.";
  }

  config.systemInstruction = systemInstruction;

  try {
    const ai = getGeminiClient();
    const contents = `Task: ${task.title}
Description: ${task.description || "None"}
Urgency: ${task.urgency}
Impact: ${task.impact}
Focus Style Profile: ${focusStyle}`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: modelName,
        contents,
        config,
      })
    );

    return res.json({ text: response.text || "" });
  } catch (error: any) {
    console.error("Error in smart-analyze:", error);
    return res.status(500).json({ error: error.message || "An error occurred with Smart Analyze." });
  }
});

// 6. Gemini Multi-turn Chatbot (Calm Deadline Specialist Chat)
app.post("/api/ai/chat", async (req, res) => {
  const { messages, systemInstruction } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  try {
    const ai = getGeminiClient();
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction || "You are an empathetic, high-contrast, clear-headed crisis productivity specialist. Help the user calmly prioritize and outline quick wins.",
        },
      })
    );

    return res.json({ text: response.text || "" });
  } catch (error: any) {
    console.error("Error in chat:", error);
    return res.status(500).json({ error: error.message || "An error occurred in Chat." });
  }
});


// -----------------------------------------------------------------------------
// Vite middleware / Public static server routing / HTTP & WS bootstrap
// -----------------------------------------------------------------------------
async function bootstrap() {
  const server = http.createServer(app);

  // Set up WebSocket server for the real-time Gemini Live API Voice Conversation
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const pathname = path.parse(request.url || "").dir + "/" + path.parse(request.url || "").base;
    if (pathname === "/api/live-ws") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", async (clientWs) => {
    console.log("Client connected to Live WS voice conversation bridge");
    let session: any = null;

    try {
      const ai = getGeminiClient();
      session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: ["audio" as any],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are a calming, supportive, direct voice task companion. Speak very briefly (under 2 sentences). Encourage the user to start their task immediately and defeat cortisol anxiety.",
        },
        callbacks: {
          onmessage: (message: any) => {
            const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audio) {
              clientWs.send(JSON.stringify({ audio }));
            }
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
        },
      });

      clientWs.on("message", (rawData) => {
        try {
          const parsed = JSON.parse(rawData.toString());
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
            });
          }
        } catch (e) {
          console.error("Error processing client live audio packet:", e);
        }
      });

      clientWs.on("close", () => {
        console.log("Client closed live voice connection");
        if (session) {
          session.close();
        }
      });
    } catch (err: any) {
      console.error("Failed to establish Gemini Live API session:", err);
      clientWs.send(JSON.stringify({ error: err.message || "Failed to establish Live session" }));
      clientWs.close();
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`The Last-Minute Life Saver dev backend online on http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to bootstrap server:", err);
  process.exit(1);
});
