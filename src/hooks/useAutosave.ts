import { useCallback, useEffect, useRef } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { deleteNote, saveNote } from "../services/notes";

const DEBOUNCE_MS = 500;

export interface LoadedNote {
  path: string;
  title: string;
  body: string;
}

export function useAutosave(
  title: string,
  body: string,
  notesDir: string | null,
) {
  const pathRef = useRef<string | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);
  const dirtyRef = useRef(false);

  const latestRef = useRef({ title, body });
  latestRef.current = { title, body };
  const dirRef = useRef(notesDir);
  dirRef.current = notesDir;

  const savedRef = useRef({ title, body });

  const saveNow = useCallback(async () => {
    while (inFlightRef.current) await inFlightRef.current;
    if (!dirtyRef.current) return;

    const snapshot = { ...latestRef.current };
    if (!pathRef.current && snapshot.title === "" && snapshot.body === "") {
      dirtyRef.current = false;
      return;
    }

    dirtyRef.current = false;
    const run = (async () => {
      try {
        pathRef.current = await saveNote(
          pathRef.current,
          snapshot.title,
          snapshot.body,
          dirRef.current,
        );
        savedRef.current = snapshot;
      } catch (error) {
        dirtyRef.current = true;
        console.error("autosave falhou:", error);
      }
    })();
    inFlightRef.current = run;
    try {
      await run;
    } finally {
      inFlightRef.current = null;
    }
  }, []);

  const setLoaded = useCallback((note: LoadedNote) => {
    pathRef.current = note.path;
    savedRef.current = { title: note.title, body: note.body };
    dirtyRef.current = false;
  }, []);

  const resetNote = useCallback(() => {
    pathRef.current = null;
    savedRef.current = { title: "", body: "" };
    dirtyRef.current = false;
  }, []);

  const deleteCurrent = useCallback(async () => {
    while (inFlightRef.current) await inFlightRef.current;
    const path = pathRef.current;
    const saved = savedRef.current;
    const wasDirty = dirtyRef.current;
    resetNote();
    if (!path) return;
    try {
      await deleteNote(path);
    } catch (error) {
      pathRef.current = path;
      savedRef.current = saved;
      dirtyRef.current = wasDirty;
      throw error;
    }
  }, [resetNote]);

  useEffect(() => {
    if (
      title === savedRef.current.title &&
      body === savedRef.current.body
    ) {
      return;
    }
    dirtyRef.current = true;
    const timer = setTimeout(() => void saveNow(), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [title, body, saveNow]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        dirtyRef.current = true;
        void saveNow();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveNow]);

  useEffect(() => {
    const appWindow = getCurrentWindow();
    const unlistenPromise = appWindow.onCloseRequested(async (event) => {
      if (!dirtyRef.current && !inFlightRef.current) return;
      event.preventDefault();
      await saveNow();
      await appWindow.destroy();
    });
    return () => {
      unlistenPromise.then((unlisten) => unlisten());
    };
  }, [saveNow]);

  return { saveNow, setLoaded, resetNote, deleteCurrent };
}
