import { useEffect, useState } from "react";

export type Alignment = "left" | "justify" | "right";

const STORAGE_KEY = "note.align";

function loadAlignment(): Alignment {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "justify" || saved === "right" ? saved : "left";
}

export function useAlignment() {
  const [align, setAlign] = useState<Alignment>(loadAlignment);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, align);
  }, [align]);

  return { align, setAlign };
}
