import type { NyayaLanguageCode } from "./types";
import { LANGUAGES } from "../data/i18n";

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

type SpeechCtor = new () => SpeechRecognitionInstance;

function getSpeechCtor(): SpeechCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isVoiceInputSupported(): boolean {
  return typeof window !== "undefined" && getSpeechCtor() !== null;
}

export function startVoiceDictation(params: {
  language: NyayaLanguageCode;
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  const Ctor = getSpeechCtor();
  if (!Ctor) {
    params.onError("Voice input is not supported in this browser. Try Chrome or Edge.");
    return null;
  }

  stopSpeechSynthesis();
  const recognition = new Ctor();
  const meta = LANGUAGES.find((l) => l.code === params.language);
  recognition.lang = meta?.bcp47 || "en-IN";
  recognition.continuous = false;
  recognition.interimResults = true;

  let finalTranscript = "";
  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res[0]?.transcript || "";
      if (res.isFinal) {
        finalTranscript += text + " ";
      } else {
        interim += text;
      }
    }
    if (interim.trim()) params.onInterim(interim.trim());
    if (finalTranscript.trim()) params.onFinal(finalTranscript.trim());
  };

  recognition.onerror = (e) => {
    if (e.error !== "aborted") {
      params.onError(
        e.error === "not-allowed"
          ? "Microphone permission was denied. Please allow microphone access in your browser."
          : "Voice recognition could not hear clearly. Please try again."
      );
    }
  };

  recognition.onend = params.onEnd;
  recognition.start();
  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}

export function speakText(text: string, language: NyayaLanguageCode, onEnd?: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  stopSpeechSynthesis();
  const clean = text.replace(/[#*_`>]/g, "").slice(0, 2200);
  const utterance = new SpeechSynthesisUtterance(clean);
  const meta = LANGUAGES.find((l) => l.code === language);
  utterance.lang = meta?.bcp47 || "en-IN";
  utterance.rate = 0.98;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeechSynthesis(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
