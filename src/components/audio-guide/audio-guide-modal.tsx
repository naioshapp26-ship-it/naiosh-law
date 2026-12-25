"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { getAudioGuideScript } from "@/lib/audio-guide/content";
import {
  ARABIC_DIALECT_OPTIONS,
  ENGLISH_DIALECT_OPTIONS,
  URDU_DIALECT_OPTIONS,
  resolveSpeechLang,
} from "@/lib/audio-guide/dialects";
import {
  filterVoicesForDialect,
  getSpeechStatus,
  isSpeechSynthesisSupported,
  loadSpeechVoices,
  pauseSpeech,
  resumeSpeech,
  speakText,
  stopSpeech,
} from "@/lib/audio-guide/speech-engine";
import type { AudioGuideLanguage, AudioGuidePlaybackStatus, AudioGuidePreferences } from "@/lib/audio-guide/types";

type Props = {
  open: boolean;
  onClose: () => void;
  prefs: AudioGuidePreferences;
  onPrefsChange: (next: AudioGuidePreferences) => void;
};

export function AudioGuideModal({ open, onClose, prefs, onPrefsChange }: Props) {
  const pathname = usePathname() || "/";
  const [status, setStatus] = useState<AudioGuidePlaybackStatus>("idle");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const supported = isSpeechSynthesisSupported();

  const dialect = resolveSpeechLang(prefs);
  const script = getAudioGuideScript(pathname, prefs.language);

  const dialectOptions =
    prefs.language === "ar"
      ? ARABIC_DIALECT_OPTIONS
      : prefs.language === "ur"
        ? URDU_DIALECT_OPTIONS
        : ENGLISH_DIALECT_OPTIONS;

  const dialectValue =
    prefs.language === "ar"
      ? prefs.arabicDialect
      : prefs.language === "ur"
        ? prefs.urduDialect
        : prefs.englishDialect;

  const dialectVoices = useMemo(() => filterVoicesForDialect(voices, dialect), [voices, dialect]);

  useEffect(() => {
    if (!open) return;
    void loadSpeechVoices().then(setVoices);
  }, [open]);

  useEffect(() => {
    if (!open) {
      stopSpeech();
      setStatus("idle");
    }
  }, [open, pathname]);

  const syncStatus = useCallback(() => {
    setStatus(getSpeechStatus());
  }, []);

  useEffect(() => {
    if (!open || status === "idle") return;
    const id = window.setInterval(syncStatus, 350);
    return () => window.clearInterval(id);
  }, [open, status, syncStatus]);

  const startPlay = async () => {
    if (!supported) return;
    await speakText(script, prefs, {
      onStart: () => setStatus("playing"),
      onEnd: () => setStatus("idle"),
      onError: () => setStatus("idle"),
    });
  };

  // استماع بضغطة واحدة: يبدأ الدليل فور فتحه
  const startRef = useRef(startPlay);
  useEffect(() => {
    startRef.current = startPlay;
  });
  useEffect(() => {
    if (open) void startRef.current();
  }, [open]);

  const pause = () => {
    pauseSpeech();
    setStatus("paused");
  };

  const resume = () => {
    resumeSpeech();
    setStatus("playing");
  };

  const stop = () => {
    stopSpeech();
    setStatus("idle");
  };

  if (!open) return null;

  return (
    <>
      <button type="button" className="audio-guide-backdrop" aria-label="إغلاق" onClick={onClose} />
      <aside className="audio-guide-panel is-open" role="dialog" aria-labelledby="audio-guide-title" aria-modal="true">
        <header className="audio-guide-header">
          <h2 id="audio-guide-title">
            <i className="fas fa-headphones" aria-hidden="true" />
            الدليل الصوتي
          </h2>
          <button type="button" className="audio-guide-close" onClick={onClose} aria-label="إغلاق">
            <i className="fas fa-xmark" />
          </button>
        </header>

        <div className="audio-guide-body">
          {!supported ? (
            <p className="audio-guide-warning">
              المتصفح الحالي لا يدعم القراءة الصوتية. جرّب Chrome أو Edge في نافذة عادية وليس التصفح الخفي.
            </p>
          ) : null}

          <div className="audio-guide-controls-grid">
            <label>
              اللغة
              <select
                value={prefs.language}
                onChange={(e) => onPrefsChange({ ...prefs, language: e.target.value as AudioGuideLanguage })}
              >
                <option value="ar">العربية (افتراضي)</option>
                <option value="en">English</option>
                <option value="ur">اردو / Urdu</option>
              </select>
            </label>

            <label>
              {prefs.language === "ar"
                ? "الفصحى أو لهجة الدولة"
                : prefs.language === "ur"
                  ? "لهجة الأوردو"
                  : "لهجة الإنجليزية"}
              <select
                value={dialectValue}
                onChange={(e) => {
                  const value = e.target.value;
                  if (prefs.language === "ar") {
                    onPrefsChange({ ...prefs, arabicDialect: value as AudioGuidePreferences["arabicDialect"] });
                  } else if (prefs.language === "ur") {
                    onPrefsChange({ ...prefs, urduDialect: value as AudioGuidePreferences["urduDialect"] });
                  } else {
                    onPrefsChange({ ...prefs, englishDialect: value as AudioGuidePreferences["englishDialect"] });
                  }
                }}
              >
                {dialectOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="audio-guide-full">
              الصوت
              <select
                value={prefs.voiceURI || ""}
                onChange={(e) => onPrefsChange({ ...prefs, voiceURI: e.target.value || null })}
              >
                <option value="">تلقائي (أفضل صوت للغة المختارة)</option>
                {dialectVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>

            <label className="audio-guide-full">
              سرعة الكلام ({prefs.rate.toFixed(2)}×)
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                value={prefs.rate}
                onChange={(e) => onPrefsChange({ ...prefs, rate: Number(e.target.value) })}
              />
            </label>

            <label>
              حدة الصوت ({prefs.pitch.toFixed(2)})
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                value={prefs.pitch}
                onChange={(e) => onPrefsChange({ ...prefs, pitch: Number(e.target.value) })}
              />
            </label>

            <label>
              مستوى الصوت ({Math.round(prefs.volume * 100)}%)
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={prefs.volume}
                onChange={(e) => onPrefsChange({ ...prefs, volume: Number(e.target.value) })}
              />
            </label>
          </div>

          <div className="audio-guide-actions audio-guide-actions-triple">
            <button
              type="button"
              className="audio-guide-play"
              onClick={() => void startPlay()}
              disabled={!supported || status === "playing"}
            >
              <i className="fas fa-play" aria-hidden="true" />
              تشغيل
            </button>
            <button
              type="button"
              className="audio-guide-pause"
              onClick={() => (status === "paused" ? resume() : pause())}
              disabled={!supported || status === "idle"}
            >
              <i className={`fas ${status === "paused" ? "fa-forward-step" : "fa-pause"}`} aria-hidden="true" />
              {status === "paused" ? "متابعة" : "إيقاف مؤقت"}
            </button>
            <button type="button" className="audio-guide-stop" onClick={stop} disabled={!supported || status === "idle"}>
              <i className="fas fa-stop" aria-hidden="true" />
              إيقاف
            </button>
          </div>

          <p className="audio-guide-script-preview">{script}</p>
        </div>
      </aside>
    </>
  );
}