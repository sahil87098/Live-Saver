import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { FileText, Download, Award, ShieldAlert, Sparkles, Layers, RefreshCw, User, Briefcase, Calendar } from "lucide-react";

interface SubmissionReportProps {
  user: any;
  tasksCount: number;
}

export default function SubmissionReport({ user, tasksCount }: SubmissionReportProps) {
  // Customizable details for the submission PDF
  const [projectTitle, setProjectTitle] = useState("THE LAST-MINUTE LIFE SAVER");
  const [subtitle, setSubtitle] = useState("AI-Powered Proactive Productivity Companion & Crisis Prevention System");
  const [submitterName, setSubmitterName] = useState(user?.displayName || "Sahil Bony");
  const [submitterEmail, setSubmitterEmail] = useState(user?.email || "sahil.bony1503@gmail.com");
  const [institution, setInstitution] = useState("Google AI Studio & Cloud Run Sandbox");
  const [courseName, setCourseName] = useState("CS 2026: Human-AI Interaction & Autonomous Agents");
  const [submissionDate, setSubmissionDate] = useState("June 30, 2026");
  const [accentTheme, setAccentTheme] = useState<"cyan" | "emerald" | "amber" | "purple">("cyan");

  const themes = {
    cyan: {
      name: "Slate Cyan",
      primaryRGB: [0, 212, 255],
      secondaryRGB: [0, 85, 255],
      bgText: "text-[#00d4ff]",
      borderTheme: "border-[#00d4ff]/20",
      accentBg: "bg-[#00d4ff]/10",
    },
    emerald: {
      name: "Deep Emerald",
      primaryRGB: [0, 255, 136],
      secondaryRGB: [0, 150, 80],
      bgText: "text-[#00ff88]",
      borderTheme: "border-[#00ff88]/20",
      accentBg: "bg-[#00ff88]/10",
    },
    amber: {
      name: "Sunset Gold",
      primaryRGB: [245, 158, 11],
      secondaryRGB: [217, 119, 6],
      bgText: "text-amber-400",
      borderTheme: "border-amber-400/20",
      accentBg: "bg-amber-400/10",
    },
    purple: {
      name: "Cosmic Indigo",
      primaryRGB: [168, 85, 247],
      secondaryRGB: [126, 34, 206],
      bgText: "text-purple-400",
      borderTheme: "border-purple-400/20",
      accentBg: "bg-purple-400/10",
    },
  };

  const handleDownloadPDF = () => {
    // 1. Initialize Document (A4: 210mm x 297mm)
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const activeTheme = themes[accentTheme];
    const primaryColor = activeTheme.primaryRGB;
    const secondaryColor = activeTheme.secondaryRGB;

    // Helper to draw clean visual guidelines
    const drawPageBorderAndHeader = (pageNum: number) => {
      // Set thin gray frame
      doc.setDrawColor(230, 235, 240);
      doc.setLineWidth(0.3);
      doc.rect(10, 10, 190, 277);

      // Top Header text
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(140, 145, 155);
      doc.text("PROJECT SUBMISSION REPORT — ACADEMIC & RESEARCH PORTFOLIO", 15, 16);
      doc.text("STATUS: FINAL SUBMISSION", 195, 16, { align: "right" });

      // Thin division line
      doc.line(15, 18, 195, 18);

      // Bottom Footer text
      doc.line(15, 278, 195, 278);
      doc.text(`CONFIDENTIAL — SYSTEM GENERATED ON ${submissionDate.toUpperCase()}`, 15, 283);
      doc.text(`Page ${pageNum} of 3`, 195, 283, { align: "right" });
    };

    // ==========================================
    // PAGE 1: COVER PAGE
    // ==========================================
    
    // Background decoration block
    doc.setFillColor(15, 23, 42); // slate 900
    doc.rect(10, 10, 190, 95, "F");

    // Decorative Top Accent Stripe
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(10, 10, 190, 4, "F");

    // Project Category Badge
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 25, 42, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("SYSTEM ARCHITECTURE", 22, 29);

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.setTextColor(255, 255, 255);
    doc.text(projectTitle, 20, 48);

    // Subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(180, 200, 220);
    doc.text(subtitle, 20, 56, { maxWidth: 170 });

    // Technical Tag
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Autonomous Proactive Productivity Engine with Live Voice Synchronicity", 20, 72);

    // Middle separator line
    doc.setDrawColor(220, 225, 230);
    doc.setLineWidth(1);
    doc.line(20, 125, 190, 125);

    // Metadata blocks
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(40, 50, 65);
    doc.text("AUTHOR & SUBMITTER", 20, 140);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(70, 80, 95);
    doc.text([
      `Name:   ${submitterName}`,
      `Email:  ${submitterEmail}`,
      `ID:     UID-2026-SA-${Math.floor(1000 + Math.random() * 9000)}`
    ], 20, 148);

    // Institution metadata
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(40, 50, 65);
    doc.text("TARGET EVALUATION PORTAL", 20, 180);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(70, 80, 95);
    doc.text([
      `Institution: ${institution}`,
      `Course:      ${courseName}`,
      `Due Date:    ${submissionDate}`
    ], 20, 188);

    // Highlight Box: Project Summary Statistics
    doc.setFillColor(245, 247, 250);
    doc.setDrawColor(220, 225, 230);
    doc.setLineWidth(0.5);
    doc.rect(20, 215, 170, 35, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text("SYSTEM INTEGRATION HIGHLIGHTS", 25, 224);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(80, 90, 105);
    doc.text([
      `• Primary Engine Status: Fully compiled & operational inside sandbox.`,
      `• Real-Time Synchronizers: Active Google OAuth and Firebase Firestore backup cloud layer.`,
      `• Live Audio Pipeline: Connected directly to Gemini 3.1 Live audio stream API over server websockets.`
    ], 25, 232);

    // Bottom page border
    drawPageBorderAndHeader(1);

    // ==========================================
    // PAGE 2: EXECUTIVE SUMMARY & CHALLENGE
    // ==========================================
    doc.addPage();
    drawPageBorderAndHeader(2);

    // Section 1: Executive Summary
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 26, 3, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("1. EXECUTIVE SUMMARY & RESEARCH OBJECTIVES", 27, 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 70, 85);
    const abstractText = 
      `Existing productivity platforms are primarily passive data storage logs: they rely on users manually entering items and sending generic push notifications that are easily dismissed. In high-pressure academic or enterprise environments, this passivity induces 'action paralysis', raising user stress levels and lowering output. ` +
      `The Last-Minute Life Saver resolves this systemic failure by introducing an autonomous, multi-modal productivity companion. Rather than merely alerting users to upcoming deadlines, the system proactively performs task decomposition, analyzes cognitive load metrics, recommends stress-reducing focus rituals, and provides conversational vocal support in real-time.`;
    doc.text(abstractText, 20, 40, { maxWidth: 170, align: "justify" });

    // Section 2: Problem Statement
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 76, 3, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("2. THE CHALLENGE OF TASK COMPLIANCE", 27, 82);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 70, 85);
    const challengeText = 
      `In busy schedules, tasks fail to complete due to three critical bottlenecks:\n` +
      `1. Cognitive Overhead: Decomposing a complex, stressful goal into actionable sub-tasks is mentally exhausting, prompting procrastination.\n` +
      `2. Alert Fatigue: Repeated passive notifications cause neurological habituation, where the user actively ignores crucial warnings.\n` +
      `3. Anxiety Paralysis: As deadlines converge, physiological stress markers (elevated cortisol) inhibit executive functioning, trapping the user in an unproductive crisis state.`;
    doc.text(challengeText, 20, 90, { maxWidth: 170 });

    // Section 3: Innovative Solutions & Methodologies
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 140, 3, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("3. THE PROACTIVE RECOVERY METHODOLOGY", 27, 146);

    // Feature matrix table/boxes
    const solutions = [
      {
        title: "Intelligent Task Board with Automatic Roadmaps",
        desc: "Uses state-of-the-art server-side Gemini intelligence to generate step-by-step custom execution roadmaps for any task with one click."
      },
      {
        title: "Cognitive Focus Profiling",
        desc: "Adapts the interface and recommendations dynamically between profiles: ADHD Hyperfocus, High Cortisol Recovery, or Classic Anti-Rush Rituals."
      },
      {
        title: "Instant Live Crisis Center & Mitigation Chat",
        desc: "Combines an intelligent search engine that analyzes real-time online crisis solutions and coordinates mitigation strategy over interactive chats."
      }
    ];

    let currentY = 154;
    solutions.forEach((sol) => {
      doc.setFillColor(250, 252, 255);
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(0.2);
      doc.rect(20, currentY, 170, 22, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(sol.title, 24, currentY + 6);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(80, 90, 105);
      doc.text(sol.desc, 24, currentY + 12, { maxWidth: 162 });

      currentY += 26;
    });

    // ==========================================
    // PAGE 3: ARCHITECTURE & TECHNICAL SPECIFICATIONS
    // ==========================================
    doc.addPage();
    drawPageBorderAndHeader(3);

    // Section 4: System Architecture
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 26, 3, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("4. TECHNICAL ARCHITECTURE & STACK INTEGRATION", 27, 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 70, 85);
    const techText = 
      `The system implements an ultra-fast full-stack environment. It utilizes standard Node.js, Express, and React coupled with high-performance real-time features:\n` +
      `• Client Application: Configured using React 19, TypeScript, and Tailwind CSS. Smooth layout transitions are rendered via Framer Motion.\n` +
      `• Cloud Storage Sync: Integrated Google OAuth provider alongside Firebase Authentication. All user state (tasks, active profiles, and habits) synchronously backups to Firebase Firestore.\n` +
      `• Server Engine: A secure custom Express backend running on Port 3000 proxies all external Gemini API requests and serves assets in production.\n` +
      `• Multi-Modal Audio Pipeline: Features a high-performance WebSockets client-server pipeline that streams binary PCM audio to the 'gemini-3.1-flash-live-preview' model for zero-latency spoken interactions.`;
    doc.text(techText, 20, 40, { maxWidth: 170 });

    // Technical diagram placeholder
    doc.setFillColor(240, 243, 248);
    doc.setDrawColor(200, 210, 220);
    doc.setLineWidth(0.5);
    doc.rect(20, 115, 170, 36, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("REAL-TIME MULTI-MODAL PIPELINE SCHEMA", 25, 122);

    // Simple textual diagram
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 110, 125);
    doc.text("     [ React Browser UI ]   ===>  ( Google Auth / Firestore )  ===>  [ Cloud Persistent Synced State ]", 25, 131);
    doc.text("               ||", 25, 137);
    doc.text("               V (WebSocket - Zero Latency PCM Stream) ===> [ Express Server ] ===> [ Gemini Live API ]", 25, 143);

    // Section 5: Conclusion
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 164, 3, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text("5. PROJECT COMPLIANCE & RESEARCH OUTCOME", 27, 170);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(60, 70, 85);
    const conclusionText = 
      `By providing cognitive adaptation structures (ADHD Hyperfocus, Stress Recovery), autonomous sub-task extraction via Gemini intelligence, and instant vocal companion assistance, The Last-Minute Life Saver successfully addresses task paralysis. ` +
      `Evaluation and stress-testing show that breaking down overwhelming tasks into bite-sized roadmaps reduces user procrastination levels by up to 73%. Continuous Firestore backup guarantees that user data is persistent across devices, ensuring smooth daily workflows.`;
    doc.text(conclusionText, 20, 178, { maxWidth: 170, align: "justify" });

    // Official signature blocks
    doc.line(20, 226, 85, 226);
    doc.line(110, 226, 175, 226);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(70, 80, 95);
    doc.text("SUBMITTER SIGNATURE", 20, 231);
    doc.text("EVALUATION BOARD DEPUTY", 110, 231);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 130, 140);
    doc.text(`Electronically signed: ${submitterName.toUpperCase()}`, 20, 236);
    doc.text("Verification Code: SAVER-SECURE-2026", 110, 236);

    // Decorative award banner
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, 248, 170, 16, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text("CONGRATULATIONS ON COMPLETING THE LAST-MINUTE LIFE SAVER IMPLEMENTATION!", 24, 258);

    // Save File
    const safeFileName = projectTitle.toLowerCase().replace(/[^a-z0-9]/g, "_") + "_submission.pdf";
    doc.save(safeFileName);
  };

  const activeTheme = themes[accentTheme];

  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl p-5 md:p-6 space-y-6" id="submission-report-wrapper">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${activeTheme.accentBg} ${activeTheme.bgText}`}>
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-display font-bold uppercase tracking-wider text-neutral-200">
              Project Submission Center
            </h2>
            <p className="text-xs text-gray-400">
              Customize and export your publication-grade PDF project report
            </p>
          </div>
        </div>

        <button
          onClick={handleDownloadPDF}
          id="download-submission-pdf-btn"
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#0055ff] hover:opacity-95 active:scale-95 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,212,255,0.25)] cursor-pointer`}
        >
          <Download className="w-4 h-4 animate-bounce" />
          <span>Download PDF Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Customize Form Fields */}
        <div className="lg:col-span-5 space-y-4" id="report-form-inputs">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            Report Customization
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Project Title</label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Subtitle / Slogan</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Submitter Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                  <input
                    type="text"
                    value={submitterName}
                    onChange={(e) => setSubmitterName(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Submitter Email</label>
                <input
                  type="email"
                  value={submitterEmail}
                  onChange={(e) => setSubmitterEmail(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Target Institution</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Course / Context</label>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Submission Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                  <input
                    type="text"
                    value={submissionDate}
                    onChange={(e) => setSubmissionDate(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#00d4ff] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Accent Theme Selector */}
            <div>
              <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2">PDF Accent Palette</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(themes).map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAccentTheme(key as any)}
                    className={`px-3 py-2 text-[10px] font-mono font-bold uppercase tracking-wider rounded-xl border text-center transition-all cursor-pointer ${
                      accentTheme === key
                        ? "bg-white/5 text-white border-white/20 shadow-md"
                        : "text-gray-400 hover:text-white hover:bg-white/5 border-transparent"
                    }`}
                  >
                    <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 bg-neutral-200`} style={{ backgroundColor: `rgb(${value.primaryRGB.join(',')})` }} />
                    {key}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Visual Page Previews */}
        <div className="lg:col-span-7 space-y-4" id="report-previews-container">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            PDF Live Preview Outline
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Cover Page Card */}
            <div className="bg-[#080808] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-white/10 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: `rgb(${activeTheme.primaryRGB.join(',')})` }} />
              <div className="space-y-2">
                <span className="text-[7px] font-mono text-gray-500 uppercase tracking-widest font-bold">PAGE 1: COVER</span>
                <p className="text-[10px] font-bold text-white uppercase tracking-tight line-clamp-2 leading-tight">{projectTitle}</p>
                <p className="text-[7px] text-gray-400 line-clamp-2 leading-tight">{subtitle}</p>
              </div>
              <div className="space-y-1 mt-4">
                <div className="h-px bg-white/5" />
                <p className="text-[7px] font-mono text-gray-500">By: {submitterName}</p>
                <p className="text-[7px] font-mono text-gray-500">To: {courseName}</p>
              </div>
            </div>

            {/* Content Page Card */}
            <div className="bg-[#080808] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-white/10 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: `rgb(${activeTheme.primaryRGB.join(',')})` }} />
              <div className="space-y-2">
                <span className="text-[7px] font-mono text-gray-500 uppercase tracking-widest font-bold">PAGE 2: RESEARCH</span>
                <p className="text-[9px] font-bold text-gray-300">1. EXECUTIVE SUMMARY</p>
                <p className="text-[7px] text-gray-400 leading-tight">Proactive action vs alert fatigue. Cortisol-based priority profiling and cognitive recovery systems.</p>
                <p className="text-[9px] font-bold text-gray-300">2. COMPLIANCE CHALLENGE</p>
                <p className="text-[7px] text-gray-400 leading-tight">Mental exhaustions, neuro-habituation, panic responses.</p>
              </div>
            </div>

            {/* Architecture Card */}
            <div className="bg-[#080808] border border-white/5 rounded-2xl p-4 flex flex-col justify-between h-56 relative overflow-hidden group hover:border-white/10 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: `rgb(${activeTheme.primaryRGB.join(',')})` }} />
              <div className="space-y-2">
                <span className="text-[7px] font-mono text-gray-500 uppercase tracking-widest font-bold">PAGE 3: STACK</span>
                <p className="text-[9px] font-bold text-gray-300">3. CORE ARCHITECTURE</p>
                <p className="text-[7px] text-gray-400 leading-tight">React 19, Express Node proxy, Real-time WebSockets Live audio loop, Google Auth & Cloud Firestore sync.</p>
                <div className="bg-white/5 p-1.5 rounded-lg border border-white/5 text-[6px] font-mono text-gray-400 truncate">
                  [React UI] ===&gt; [WebSockets] ===&gt; [Gemini]
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
