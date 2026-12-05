import { resolveSpeechLang } from "./dialects";
import type { AudioGuidePreferences } from "./types";

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export async function loadSpeechVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSynthesisSupported()) return [];
  const synth = window.speechSynthesis;
  const initial = synth.getVoices();
  if (initial.length > 0) return initial;

  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    window.setTimeout(done, 1500);
  });
}

function voiceMatchesDialect(voice: SpeechSynthesisVoice, dialect: string): boolean {
  const lang = voice.lang.toLowerCase();
  const target = dialect.toLowerCase();
  if (target === "ar") return lang.startsWith("ar");
  if (target.startsWith("ar-")) {
    return lang === target || lang.startsWith(`${target}-`) || lang.startsWith(target);
  }
  if (target.startsWith("en-")) {
    return lang === target || lang.startsWith(`${target}-`) || lang.startsWith("en");
  }
  if (target.startsWith("ur")) {
    return lang.startsWith("ur");
  }
  return lang.startsWith(target);
}

export function filterVoicesForDialect(voices: SpeechSynthesisVoice[], dialect: string): SpeechSynthesisVoice[] {
  const matched = voices.filter((v) => voiceMatchesDialect(v, dialect));
  if (matched.length > 0) return matched;
  if (dialect.startsWith("ar")) return voices.filter((v) => v.lang.toLowerCase().startsWith("ar"));
  if (dialect.startsWith("en")) return voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  if (dialect.startsWith("ur")) return voices.filter((v) => v.lang.toLowerCase().startsWith("ur"));
  return voices;
}

export function pickVoice(
  voices: SpeechSynthesisVoice[],
  dialect: string,
  preferredURI: string | null,
): SpeechSynthesisVoice | undefined {
  const pool = filterVoicesForDialect(voices, dialect);
  if (preferredURI) {
    const exact = pool.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }
  return pool.find((v) => !v.localService) || pool[0];
}

let activeUtterance: SpeechSynthesisUtterance | null = null;

export async function speakText(text: string, prefs: AudioGuidePreferences, handlers?: {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}): Promise<void> {
  if (!isSpeechSynthesisSupported()) {
    handlers?.onError?.();
    return;
  }

  stopSpeech();

  const dialect = resolveSpeechLang(prefs);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = dialect;
  utterance.rate = prefs.rate;
  utterance.pitch = prefs.pitch;
  utterance.volume = prefs.volume;

  const voices = await loadSpeechVoices();
  const voice = pickVoice(voices, dialect, prefs.voiceURI);
  if (voice) utterance.voice = voice;

  utterance.onstart = () => handlers?.onStart?.();
  utterance.onend = () => {
    activeUtterance = null;
    handlers?.onEnd?.();
  };
  utterance.onerror = () => {
    activeUtterance = null;
    handlers?.onError?.();
  };

  activeUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function pauseSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  if (window.speechSynthesis.paused) window.speechSynthesis.resume();
}

export function stopSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
  activeUtterance = null;
}

export function getSpeechStatus(): "idle" | "playing" | "paused" {
  if (!isSpeechSynthesisSupported()) return "idle";
  if (window.speechSynthesis.paused) return "paused";
  if (window.speechSynthesis.speaking) return "playing";
  return "idle";
}