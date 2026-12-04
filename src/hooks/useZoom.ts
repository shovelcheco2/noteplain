import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "note.zoom";
export const FONT_SIZE_MIN = 10;
export const FONT_SIZE_MAX = 28;
const DEFAULT = 15;

function clamp(size: number): number {
  return Math.min(Math.max(Math.round(size), FONT_SIZE_MIN), FONT_SIZE_MAX);
}

function loadZoom(): number {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  return saved >= FONT_SIZE_MIN && saved <= FONT_SIZE_MAX ? saved : DEFAULT;
}

export function useZoom() {
  const [fontSize, setFontSize] = useState(loadZoom);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!e.ctrlKey || e.altKey) return;

      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        setFontSize((s) => clamp(s + 1));
      } else if (e.key === "-") {
        e.preventDefault();
        setFontSize((s) => clamp(s - 1));
      } else if (e.key === "0") {
        e.preventDefault();
        setFontSize(DEFAULT);
      }
    }

    function onWheel(e: WheelEvent) {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setFontSize((s) => clamp(s + (e.deltaY < 0 ? 1 : -1)));
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  const setSize = useCallback((size: number) => setFontSize(clamp(size)), []);

  return { fontSize, setFontSize: setSize };
}
