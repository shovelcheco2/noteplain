import { useCallback, useEffect, useState } from "react";

export interface Settings {
  fontFamily: string;
  widthPct: number;
  notesDir: string | null;
}

export const FONT_OPTIONS = [
  "Cascadia Mono",
  "JetBrains Mono",
  "IBM Plex Mono",
  "Berkeley Mono",
  "Consolas",
  "DejaVu Sans Mono",
  "Ubuntu Mono",
  "Liberation Mono",
];

const DEFAULTS: Settings = {
  fontFamily: "Cascadia Mono",
  widthPct: 70,
  notesDir: null,
};

const STORAGE_KEY = "noteplain.settings";

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(loadSettings);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  return { settings, update };
}
