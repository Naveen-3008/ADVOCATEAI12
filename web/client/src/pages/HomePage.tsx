import {
  ArrowRight,
  BookOpen,
  FileSearch,
  FileText,
  FolderOpen,
  Gavel,
  Mic,
  MicOff,
  Scale,
  Shield,
  Sparkles
} from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../contexts/AppContext";
import { SUGGESTED_PROMPTS } from "../data/catalog";
import { startVoiceDictation } from "../lib/voice";

export function HomePage() {
  const { user, strings, language, responseMode, setResponseMode, showToast } = useApp();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [listening, setListening] = useState(false);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  const launchAsk = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    navigate("/ask", { state: { initialPrompt: clean } });
  };

  const toggleVoice = () => {
    if (listening) {
      stopVoiceRef.current?.();
      setListening(false);
      return;
    }
    const base = prompt;
    setListening(true);
    const stop = startVoiceDictation({
      language,
      onInterim: (interim) => setPrompt(base ? `${base} ${interim}` : interim),
      onFinal: (finalText) => setPrompt(base ? `${base} ${finalText}` : finalText),
      onError: (msg) => showToast(msg, "danger"),
      onEnd: () => setListening(false)
    });
    if (!stop) setListening(false);
    stopVoiceRef.current = stop;
  };

  const shortcuts = [
    { label: "Find Legal Sections", desc: "BNS, BNSS, BSA & IPC", icon: Scale, to: "/legal-help?tool=sections" },
    { label: "IPC ↔ BNS Compare", desc: "Transition rules", icon: Gavel, to: "/legal-help?tool=ipc-bns" },
    { label: "Analyze Document / FIR", desc: "PDF, DOCX, Photos", icon: FileSearch, to: "/legal-help?tool=doc-analyzer" },
    { label: "Draft Legal Notice", desc: "Complaints & RTI", icon: FileText, to: "/legal-help?tool=doc-generator" },
    { label: "Know Your Rights", desc: "10 everyday guides", icon: Shield, to: "/legal-help?tool=rights" },
    { label: "My Matters & Cases", desc: "Track hearings & notes", icon: FolderOpen, to: "/matters" }
  ];

  return (
    <div className="stack">
      <section className="card-hero">
        <div className="hero-body">
          <span
            className="badge"
            style={{ width: "fit-content", background: "rgba(255,255,255,0.18)", color: "#fff" }}
          >
            <Sparkles size={14} />
            NYAYA AI &bull; Know Your Rights. Understand Your Law.
          </span>
          <h1 className="h1" style={{ color: "#ffffff" }}>
            {strings.greetingPrefix}, {user?.displayName?.split(" ")[0] || "Citizen"}
          </h1>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.9)", maxWidth: 520 }}>
            {strings.homeHeadline} Ask in 12 Indian languages, upload FIRs or legal notices, identify
            applicable BNS/BNSS/BSA sections, and organize your legal matters privately.
          </p>
          <div className="row" style={{ marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/ask")}>
              Open AI Advocate
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn"
              style={{ background: "rgba(255,255,255,0.16)", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
              onClick={() => navigate("/legal-help?tool=rights")}
            >
              <BookOpen size={16} />
              Know Your Rights
            </button>
          </div>
        </div>
        <div className="hero-media">
          <img src="/icons/hero-advocate.jpg" alt="NYAYA AI – Your Pocket Advocate" />
        </div>
      </section>

      <section className="card stack">
        <div className="row-between">
          <h2 className="h2">Ask Your Legal Question</h2>
          <div className="segmented" role="group" aria-label="AI Response Mode">
            <button
              type="button"
              className={responseMode === "QUICK_ANSWER" ? "active" : ""}
              onClick={() => setResponseMode("QUICK_ANSWER")}
            >
              {strings.quickAnswer}
            </button>
            <button
              type="button"
              className={responseMode === "LEGAL_RESEARCH" ? "active" : ""}
              onClick={() => setResponseMode("LEGAL_RESEARCH")}
            >
              {strings.legalResearch}
            </button>
          </div>
        </div>

        <form
          className="stack-sm"
          onSubmit={(e) => {
            e.preventDefault();
            launchAsk(prompt);
          }}
        >
          <textarea
            className="textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={strings.homeInputPlaceholder}
            aria-label="Describe your legal question"
          />
          <div className="row-between">
            <div className="row">
              <button
                type="button"
                className={`icon-btn ${listening ? "listening" : ""}`}
                onClick={toggleVoice}
                aria-label={listening ? "Stop voice input" : "Start voice input"}
                title="Voice input"
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <span className="subtle">
                {listening
                  ? "Listening… speak clearly"
                  : responseMode === "QUICK_ANSWER"
                    ? "Fast direct answer mode"
                    : "Deep statutory research mode"}
              </span>
            </div>
            <button type="submit" className="btn btn-primary" disabled={!prompt.trim()}>
              {strings.askNyayaButton}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>

        <div className="row" style={{ gap: 8 }}>
          {SUGGESTED_PROMPTS.slice(0, 6).map((item) => (
            <button key={item} type="button" className="chip" onClick={() => launchAsk(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="stack-sm">
        <h2 className="h2">Quick Legal Tools</h2>
        <div className="grid-3">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.label}
                type="button"
                className="card row"
                style={{ cursor: "pointer", textAlign: "left", justifyContent: "flex-start" }}
                onClick={() => navigate(s.to)}
              >
                <span
                  className="badge badge-primary"
                  style={{ width: 42, height: 42, borderRadius: 12, justifyContent: "center" }}
                >
                  <Icon size={20} />
                </span>
                <span className="stack-sm" style={{ gap: 2 }}>
                  <span className="h3">{s.label}</span>
                  <span className="subtle">{s.desc}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="banner banner-info">
        <strong>Emergency Helplines (India):</strong> Police <strong>112</strong> &bull; Women Helpline{" "}
        <strong>181</strong> &bull; Cyber Crime <strong>1930</strong> &bull; Free Legal Aid (NALSA){" "}
        <strong>15100</strong>. NYAYA AI provides legal information only — not formal advocate advice.
      </section>
    </div>
  );
}
