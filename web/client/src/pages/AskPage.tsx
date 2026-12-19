import {
  AlertTriangle,
  BookmarkPlus,
  ExternalLink,
  History,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useLocation } from "react-router-dom";
import { useApp } from "../contexts/AppContext";
import { extractUploadedFile, streamChat } from "../lib/api";
import {
  addChatMessage,
  createConversation,
  createMatter,
  deleteConversation,
  subscribeCollection,
  subscribeMessages
} from "../lib/firestoreRepo";
import type {
  ChatMessage,
  Conversation,
  DocAttachment,
  EmergencyAlertInfo,
  GroundedSource,
  ImageAttachment
} from "../lib/types";
import { speakText, startVoiceDictation, stopSpeechSynthesis } from "../lib/voice";

interface LocalMsg {
  id: string;
  role: "user" | "model";
  text: string;
}

export function AskPage() {
  const {
    user,
    firebaseReady,
    language,
    responseMode,
    setResponseMode,
    jurisdiction,
    strings,
    showToast,
    setAuthModalOpen
  } = useApp();
  const location = useLocation();
  const initialPromptHandled = useRef(false);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const [messages, setMessages] = useState<LocalMsg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [stageLabel, setStageLabel] = useState("");
  const [errorText, setErrorText] = useState("");
  const [sources, setSources] = useState<GroundedSource[]>([]);
  const [emergency, setEmergency] = useState<EmergencyAlertInfo | null>(null);
  const [lastModelUsed, setLastModelUsed] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");

  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [docAttachment, setDocAttachment] = useState<DocAttachment | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user || !firebaseReady) {
      setConversations([]);
      return;
    }
    return subscribeCollection<Conversation>(user.uid, "conversations", setConversations);
  }, [user, firebaseReady]);

  useEffect(() => {
    if (!user || !firebaseReady || !activeConvId) return;
    return subscribeMessages(user.uid, activeConvId, (docs: ChatMessage[]) => {
      setMessages(docs.map((d) => ({ id: d.id, role: d.role, text: d.text })));
    });
  }, [user, firebaseReady, activeConvId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streamingText]);

  useEffect(() => {
    const state = location.state as { initialPrompt?: string } | null;
    if (state?.initialPrompt && !initialPromptHandled.current) {
      initialPromptHandled.current = true;
      setInput(state.initialPrompt);
    }
  }, [location.state]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopVoiceRef.current?.();
      stopSpeechSynthesis();
    };
  }, []);

  const handleNewChat = () => {
    abortRef.current?.abort();
    setActiveConvId(null);
    setMessages([]);
    setStreamingText("");
    setErrorText("");
    setSources([]);
    setEmergency(null);
    setShowHistory(false);
  };

  const handleFilePick = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingFile(true);
    setErrorText("");
    try {
      for (const file of Array.from(fileList).slice(0, 4)) {
        const parsed = await extractUploadedFile(file);
        if (parsed.kind === "image" && parsed.base64Data) {
          const mime = parsed.mimeType as "image/jpeg" | "image/png" | "image/webp";
          setImages((prev) =>
            prev.length >= 4
              ? prev
              : [
                  ...prev,
                  {
                    name: parsed.fileName,
                    mimeType: mime,
                    base64Data: parsed.base64Data!,
                    previewUrl: `data:${mime};base64,${parsed.base64Data}`,
                    sizeBytes: parsed.sizeBytes
                  }
                ]
          );
        } else if (parsed.kind === "document" && parsed.extractedText) {
          setDocAttachment({
            name: parsed.fileName,
            extractedText: parsed.extractedText,
            sizeBytes: parsed.sizeBytes,
            truncated: parsed.truncated
          });
        }
      }
      showToast("Attachment ready for analysis.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setErrorText(msg);
      showToast(msg, "danger");
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || streaming) return;

    setLastPrompt(text);
    setInput("");
    setErrorText("");
    setStreaming(true);
    setStreamingText("");
    setStageLabel("Understanding your question...");

    const userLocalMsg: LocalMsg = { id: `u_${Date.now()}`, role: "user", text };
    const priorHistory = messages.map((m) => ({ role: m.role, text: m.text }));
    const nextCount = messages.length + 1;

    setMessages((prev) => [...prev, userLocalMsg]);

    let convId = activeConvId;
    if (user && firebaseReady) {
      try {
        if (!convId) {
          convId = await createConversation(user.uid, text.slice(0, 72), "Legal Consultation", language);
          setActiveConvId(convId);
        }
        await addChatMessage(user.uid, convId, "user", text, language, nextCount);
      } catch {
        // Continue chat even if Firestore rules block or offline
      }
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let finalReply = "";

    try {
      await streamChat(
        {
          history: priorHistory.slice(-10),
          userPrompt: text,
          attachedImages: images.map((i) => ({ mimeType: i.mimeType, base64Data: i.base64Data })),
          attachedDocText: docAttachment?.extractedText,
          language,
          jurisdiction,
          responseMode
        },
        (ev) => {
          if (ev.type === "stage" && ev.stage) {
            setStageLabel(ev.stage);
          } else if (ev.type === "meta") {
            if (ev.sources) setSources(ev.sources);
            if (ev.emergencyAlert !== undefined) setEmergency(ev.emergencyAlert);
          } else if (ev.type === "delta" && ev.text) {
            finalReply += ev.text;
            setStreamingText(finalReply);
          } else if (ev.type === "done") {
            finalReply = ev.text || finalReply;
            if (ev.modelUsed) setLastModelUsed(ev.modelUsed);
            if (ev.sources) setSources(ev.sources);
            if (ev.emergencyAlert !== undefined) setEmergency(ev.emergencyAlert);
          } else if (ev.type === "error") {
            throw new Error(ev.error || "Unable to generate AI response.");
          }
        },
        controller.signal
      );

      setImages([]);
      setDocAttachment(null);

      if (finalReply.trim()) {
        setMessages((prev) => [...prev, { id: `m_${Date.now()}`, role: "model", text: finalReply }]);
        if (user && firebaseReady && convId) {
          await addChatMessage(user.uid, convId, "model", finalReply, language, nextCount + 1).catch(() => {});
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const msg = err instanceof Error ? err.message : "Could not reach NYAYA AI server.";
        setErrorText(msg);
        if (msg.toLowerCase().includes("sign in") || msg.toLowerCase().includes("authentication")) {
          setAuthModalOpen(true);
        }
      }
    } finally {
      setStreaming(false);
      setStreamingText("");
      setStageLabel("");
      abortRef.current = null;
    }
  };

  const handleSaveAsMatter = async () => {
    if (!user || !firebaseReady) {
      setAuthModalOpen(true);
      return;
    }
    if (messages.length === 0) return;
    try {
      const summary = messages
        .slice(-4)
        .map((m) => `${m.role === "user" ? "Q" : "AI"}: ${m.text.slice(0, 600)}`)
        .join("\n\n");
      await createMatter(user.uid, {
        title: messages[0].text.slice(0, 120) || "Saved AI Consultation",
        category: "Legal Consultation",
        jurisdiction,
        status: "OPEN",
        description: summary,
        timelineEntries: [`${new Date().toLocaleDateString("en-IN")}: Saved from Ask NYAYA consultation`],
        evidenceChecklist: []
      });
      showToast("Saved to My Matters.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save matter.", "danger");
    }
  };

  const toggleVoice = () => {
    if (listening) {
      stopVoiceRef.current?.();
      setListening(false);
      return;
    }
    const base = input;
    setListening(true);
    const stop = startVoiceDictation({
      language,
      onInterim: (t) => setInput(base ? `${base} ${t}` : t),
      onFinal: (t) => setInput(base ? `${base} ${t}` : t),
      onError: (msg) => showToast(msg, "danger"),
      onEnd: () => setListening(false)
    });
    if (!stop) setListening(false);
    stopVoiceRef.current = stop;
  };

  const toggleSpeak = (msg: LocalMsg) => {
    if (speakingId === msg.id) {
      stopSpeechSynthesis();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(msg.id);
    const ok = speakText(msg.text, language, () => setSpeakingId(null));
    if (!ok) {
      setSpeakingId(null);
      showToast("Text-to-speech is not available in this browser.", "danger");
    }
  };

  return (
    <div className="chat-layout">
      <div className="row-between">
        <div className="row">
          <h1 className="h2">Ask NYAYA Advocate</h1>
          {lastModelUsed && <span className="badge badge-primary">{lastModelUsed}</span>}
        </div>
        <div className="row">
          <div className="segmented">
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
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowHistory((v) => !v)}
          >
            <History size={15} />
            History
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleNewChat}>
            <Plus size={15} />
            New
          </button>
          {messages.length > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleSaveAsMatter}>
              <BookmarkPlus size={15} />
              Save Matter
            </button>
          )}
        </div>
      </div>

      {showHistory && (
        <div className="card stack-sm">
          <div className="row-between">
            <h3 className="h3">Saved Consultations</h3>
            <button type="button" className="icon-btn" onClick={() => setShowHistory(false)} aria-label="Close history">
              <X size={16} />
            </button>
          </div>
          {!user ? (
            <div className="subtle">Sign in to view and save conversation history across devices.</div>
          ) : conversations.length === 0 ? (
            <div className="subtle">No saved consultations yet.</div>
          ) : (
            conversations.map((c) => (
              <div key={c.id} className="row-between" style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <button
                  type="button"
                  style={{ border: 0, background: "transparent", cursor: "pointer", textAlign: "left", flex: 1, color: "var(--text)" }}
                  onClick={() => {
                    setActiveConvId(c.id);
                    setShowHistory(false);
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{c.title}</div>
                  <div className="subtle">{c.lastMessagePreview?.slice(0, 90) || c.topic}</div>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Delete conversation"
                  onClick={async () => {
                    if (!user) return;
                    await deleteConversation(user.uid, c.id);
                    if (activeConvId === c.id) handleNewChat();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {emergency && (
        <div className="banner banner-danger row-between">
          <div className="row" style={{ alignItems: "flex-start" }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{emergency.title}</strong>: {emergency.message}
            </div>
          </div>
          <div className="row">
            {emergency.helplines.map((h) => (
              <a key={h.number} href={`tel:${h.number}`} className="badge badge-danger">
                Call {h.number} ({h.label})
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="chat-messages">
        {messages.length === 0 && !streaming && (
          <div className="card empty-state">
            <img src="/icons/hero-advocate.jpg" alt="NYAYA Advocate" />
            <h2 className="h2">Ask in Plain Words</h2>
            <p className="muted" style={{ maxWidth: 460, margin: 0 }}>
              Describe your issue in English, Tamil, Hindi, or any of the 12 supported Indian languages.
              Attach FIR copies, legal notices, or agreements (PDF, DOCX, TXT, or images).
            </p>
            <div className="row" style={{ justifyContent: "center" }}>
              {[
                "My employer hasn't paid my salary",
                "Police refused to register my FIR",
                "I received a cheque bounce notice",
                "Online UPI scam — what to do right now?"
              ].map((s) => (
                <button key={s} type="button" className="chip" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`msg-bubble ${m.role === "user" ? "msg-user" : "msg-model"}`}>
            {m.role === "model" ? (
              <>
                <ReactMarkdown>{m.text}</ReactMarkdown>
                <div className="row" style={{ marginTop: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleSpeak(m)}>
                    {speakingId === m.id ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    {speakingId === m.id ? "Stop" : "Listen"}
                  </button>
                </div>
              </>
            ) : (
              m.text
            )}
          </div>
        ))}

        {streaming && (
          <div className="msg-bubble msg-model">
            {streamingText ? (
              <ReactMarkdown>{streamingText}</ReactMarkdown>
            ) : (
              <div className="row">
                <span className="spinner" />
                <span className="subtle">{stageLabel || "Thinking..."}</span>
              </div>
            )}
          </div>
        )}

        {sources.length > 0 && !streaming && (
          <div className="card stack-sm" style={{ padding: 12 }}>
            <div className="subtle" style={{ fontWeight: 700 }}>
              Official Statutory References
            </div>
            <div className="row">
              {sources.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chip"
                >
                  {s.title}
                  <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </div>
        )}

        {errorText && (
          <div className="banner banner-danger row-between">
            <span>{errorText}</span>
            {lastPrompt && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => sendMessage(lastPrompt)}>
                <RotateCcw size={14} />
                Retry
              </button>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="composer stack-sm">
        {(images.length > 0 || docAttachment) && (
          <div className="row">
            {images.map((img, idx) => (
              <span key={idx} className="badge badge-primary">
                {img.name}
                <button
                  type="button"
                  style={{ border: 0, background: "transparent", cursor: "pointer", padding: 0 }}
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove image"
                >
                  &times;
                </button>
              </span>
            ))}
            {docAttachment && (
              <span className="badge badge-gold">
                {docAttachment.name}
                <button
                  type="button"
                  style={{ border: 0, background: "transparent", cursor: "pointer", padding: 0 }}
                  onClick={() => setDocAttachment(null)}
                  aria-label="Remove document"
                >
                  &times;
                </button>
              </span>
            )}
          </div>
        )}

        <div className="composer-row">
          <input
            ref={fileInputRef}
            type="file"
            hidden
            multiple
            accept=".pdf,.docx,.txt,image/jpeg,image/png,image/webp"
            onChange={(e) => handleFilePick(e.target.files)}
          />
          <button
            type="button"
            className="icon-btn"
            disabled={uploadingFile}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach PDF, DOCX, TXT, or image"
            title="Attach file or image"
          >
            {uploadingFile ? <span className="spinner" /> : <Paperclip size={18} />}
          </button>

          <button
            type="button"
            className={`icon-btn ${listening ? "listening" : ""}`}
            onClick={toggleVoice}
            aria-label={listening ? "Stop voice dictation" : "Start voice dictation"}
            title="Voice input"
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <textarea
            className="composer-input"
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={strings.chatPlaceholder}
            aria-label="Chat message"
          />

          {streaming ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => abortRef.current?.abort()}
              aria-label="Stop generation"
            >
              <Square size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!input.trim()}
              onClick={() => sendMessage()}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
