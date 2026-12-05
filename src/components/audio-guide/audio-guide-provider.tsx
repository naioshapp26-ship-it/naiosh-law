"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AudioGuideModal } from "./audio-guide-modal";
import {
  loadAudioGuidePreferences,
  saveAudioGuidePreferences,
} from "@/lib/audio-guide/preferences-storage";
import type { AudioGuidePreferences } from "@/lib/audio-guide/types";

type AudioGuideContextValue = {
  open: () => void;
  close: () => void;
  isOpen: boolean;
  prefs: AudioGuidePreferences;
  setPrefs: (next: AudioGuidePreferences) => void;
};

const AudioGuideContext = createContext<AudioGuideContextValue | null>(null);

export function AudioGuideProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefs, setPrefsState] = useState<AudioGuidePreferences>(() => loadAudioGuidePreferences());

  useEffect(() => {
    setPrefsState(loadAudioGuidePreferences());
  }, []);

  const setPrefs = useCallback((next: AudioGuidePreferences) => {
    setPrefsState(next);
    saveAudioGuidePreferences(next);
  }, []);

  const value = useMemo<AudioGuideContextValue>(
    () => ({
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      isOpen,
      prefs,
      setPrefs,
    }),
    [isOpen, prefs, setPrefs],
  );

  return (
    <AudioGuideContext.Provider value={value}>
      {children}
      <AudioGuideModal open={isOpen} onClose={() => setIsOpen(false)} prefs={prefs} onPrefsChange={setPrefs} />
    </AudioGuideContext.Provider>
  );
}

export function useAudioGuide(): AudioGuideContextValue {
  const ctx = useContext(AudioGuideContext);
  if (!ctx) throw new Error("useAudioGuide must be used within AudioGuideProvider");
  return ctx;
}