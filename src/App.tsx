import { useCallback, useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { ask, message, open } from "@tauri-apps/plugin-dialog";
import TitleBar from "./components/TitleBar";
import Editor from "./components/Editor";
import StatusBar from "./components/StatusBar";
import NoteList from "./components/NoteList";
import SettingsPanel from "./components/SettingsPanel";
import { useTheme } from "./hooks/useTheme";
import { useZoom } from "./hooks/useZoom";
import { useAlignment } from "./hooks/useAlignment";
import { useAutosave } from "./hooks/useAutosave";
import { useSettings } from "./hooks/useSettings";
import type { ButtonLayout } from "./services/buttonLayout";
import { notesDirPath, readNote, takePendingFile } from "./services/notes";

function App({ buttonLayout }: { buttonLayout: ButtonLayout }) {
  const { theme, toggleTheme } = useTheme();
  const { fontSize, setFontSize } = useZoom();
  const { align, setAlign } = useAlignment();
  const { settings, update } = useSettings();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [listOpen, setListOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editorKey, setEditorKey] = useState(0);

  const { saveNow, setLoaded, resetNote, deleteCurrent } = useAutosave(
    title,
    body,
    settings.notesDir,
  );

  const loadNote = useCallback(
    async (path: string) => {
      await saveNow();
      const note = await readNote(path);
      setLoaded({ path: note.path, title: note.title, body: note.content });
      setTitle(note.title);
      setBody(note.content);
      setListOpen(false);
      setEditorKey((k) => k + 1);
    },
    [saveNow, setLoaded],
  );

  const newNote = useCallback(async () => {
    await saveNow();
    resetNote();
    setTitle("");
    setBody("");
    setListOpen(false);
    setEditorKey((k) => k + 1);
  }, [saveNow, resetNote]);

  const deleteNote = useCallback(async () => {
    if (title === "" && body === "") return;
    const confirmed = await ask(
      `Apagar a nota “${title.trim() || "Sem título"}”? Ela vai para a lixeira.`,
      {
        title: "Apagar nota",
        kind: "warning",
        okLabel: "Apagar",
        cancelLabel: "Cancelar",
      },
    );
    if (!confirmed) return;
    try {
      await deleteCurrent();
    } catch (error) {
      await message(`Não foi possível apagar a nota: ${error}`, {
        title: "Apagar nota",
        kind: "error",
      });
      return;
    }
    setTitle("");
    setBody("");
    setEditorKey((k) => k + 1);
  }, [title, body, deleteCurrent]);

  useEffect(() => {
    const openFile = (path: string) =>
      loadNote(path).catch((error) =>
        console.error("falha ao abrir arquivo:", error),
      );
    takePendingFile().then((path) => {
      if (path) openFile(path);
    });
    const unlisten = listen<string>("open-file", (event) =>
      openFile(event.payload),
    );
    return () => {
      unlisten.then((stop) => stop());
    };
  }, [loadNote]);

  useEffect(() => {
    const appWindow = getCurrentWindow();
    appWindow.show();
    appWindow.setFocus();
  }, []);

  useEffect(() => {
    async function openDialog() {
      const dir = await notesDirPath(settings.notesDir);
      const selected = await open({
        defaultPath: dir,
        filters: [{ name: "Texto", extensions: ["txt"] }],
      });
      if (typeof selected === "string") {
        await loadNote(selected);
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (!e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === "n") {
        e.preventDefault();
        void newNote();
      } else if (key === "o") {
        e.preventDefault();
        openDialog().catch((error) =>
          console.error("falha ao abrir nota:", error),
        );
      } else if (key === "p") {
        e.preventDefault();
        setListOpen((v) => !v);
      } else if (key === ",") {
        e.preventDefault();
        setSettingsOpen((v) => !v);
      } else if (key === "w" || key === "q") {
        e.preventDefault();
        void getCurrentWindow().close();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loadNote, newNote, settings.notesDir]);

  return (
    <div
      className="app"
      style={
        {
          "--editor-font-size": `${fontSize}px`,
          "--editor-width": `max(${settings.widthPct}%, 420px)`,
          "--font-mono": `"${settings.fontFamily}", "Cascadia Mono", Consolas, "DejaVu Sans Mono", "Ubuntu Mono", monospace`,
        } as React.CSSProperties
      }
    >
      <TitleBar
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleList={() => setListOpen((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
        onDelete={() => void deleteNote()}
        buttonLayout={buttonLayout}
      />
      <Editor
        key={editorKey}
        title={title}
        body={body}
        align={align}
        onTitleChange={setTitle}
        onBodyChange={setBody}
      />
      <StatusBar text={body} align={align} onAlignChange={setAlign} />
      {listOpen && (
        <NoteList
          notesDir={settings.notesDir}
          onSelect={(path) =>
            loadNote(path).catch((error) =>
              console.error("falha ao carregar nota:", error),
            )
          }
          onClose={() => setListOpen(false)}
        />
      )}
      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          fontSize={fontSize}
          theme={theme}
          onUpdate={update}
          onFontSize={setFontSize}
          onToggleTheme={toggleTheme}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
