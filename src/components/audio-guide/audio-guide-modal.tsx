"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { getAudioGuideScript } from "@/lib/audio-guide/content";
import { ARABIC_DIALECT_OPTIONS, ENGLISH_DIALECT_OPTIONS, resolveSpeechLang } from "@/lib/audio-guide/dialects";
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
import type { AudioGuidePlaybackStatus, AudioGuidePreferences } from "@/lib/audio-guide/types";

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

  const dialect = resolveSpeechLang(prefs.language, prefs.arabicDialect, prefs.englishDialect);
  const script = getAudioGuideScript(pathname, prefs.language);

  const dialectVoices = useMemo(
    () => filterVoicesForDialect(voices, dialect),
    [voices, dialect],
  );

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

  const play = async () => {
    if (!supported) return;
    if (status === "paused") {
      resumeSpeech();
      setStatus("playing");
      return;
    }
    if (status === "playing") {
      pauseSpeech();
      setStatus("paused");
      return;
    }
    await speakText(script, prefs, {
      onStart: () => setStatus("playing"),
      onEnd: () => setStatus("idle"),
      onError: () => setStatus("idle"),
    });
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
          <p className="audio-guide-warning">المتصفح الحالي لا يدعم القراءة الصوتية. جرّب Chrome أو Edge في نافذة عادية وليس التصفح الخفي.</p>
        ) : null}

        <div className="audio-guide-controls-grid">
          <label>
            اللغة
            <select
              value={prefs.language}
              onChange={(e) =>
                onPrefsChange({ ...prefs, language: e.target.value as "ar" | "en" })
              }
            >
              <option value="ar">العربية (أساسية)</option>
              <option value="en">English</option>
            </select>
          </label>

          <label>
            {prefs.language === "ar" ? "لهجة العربية" : "لهجة الإنجليزية"}
            <select
              value={prefs.language === "ar" ? prefs.arabicDialect : prefs.englishDialect}
              onChange={(e) =>
                onPrefsChange(
                  prefs.language === "ar"
                    ? { ...prefs, arabicDialect: e.target.value as AudioGuidePreferences["arabicDialect"] }
                    : { ...prefs, englishDialect: e.target.value as AudioGuidePreferences["englishDialect"] },
                )
              }
            >
              {(prefs.language === "ar" ? ARABIC_DIALECT_OPTIONS : ENGLISH_DIALECT_OPTIONS).map((opt) => (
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
              <option value="">تلقائي (أفضل صوت للهجة)</option>
              {dialectVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>

          <label>
            سرعة الكلام ({prefs.rate.toFixed(2)})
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

        <div className="audio-guide-actions">
          <button type="button" className="audio-guide-play" onClick={() => void play()} disabled={!supported}>
            <i className={`fas ${status === "playing" ? "fa-pause" : "fa-play"}`} />
            {status === "playing" ? "إيقاف مؤقت" : status === "paused" ? "متابعة" : "تشغيل الدليل"}
          </button>
          <button type="button" className="audio-guide-stop" onClick={stop} disabled={!supported || status === "idle"}>
            <i className="fas fa-stop" />
            إيقاف
          </button>
        </div>

        <p className="audio-guide-script-preview">{script}</p>
      </div>
    </aside>
  </>
  );
}