import { useEffect, useRef, useState } from "react";
import { listNotes, type NoteMeta } from "../services/notes";
import { timeAgo } from "../utils/time";
import "./NoteList.css";

interface NoteListProps {
  notesDir: string | null;
  onSelect: (path: string) => void;
  onClose: () => void;
}

function NoteList({ notesDir, onSelect, onClose }: NoteListProps) {
  const [notes, setNotes] = useState<NoteMeta[] | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      listNotes(query, notesDir)
        .then((result) => {
          setNotes(result);
          setSelected(0);
        })
        .catch((error) => console.error("falha ao listar notas:", error));
    }, 80);
    return () => clearTimeout(timer);
  }, [query, notesDir]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, (notes?.length ?? 1) - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const note = notes?.[selected];
        if (note) onSelect(note.path);
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [notes, selected, onSelect, onClose]);

  useEffect(() => {
    listRef.current
      ?.querySelector(".is-selected")
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <div className="notelist-backdrop" onMouseDown={onClose}>
      <div className="notelist" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="notelist-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="buscar"
          spellCheck={false}
        />
        <div className="notelist-items" ref={listRef}>
          {notes && notes.length === 0 && (
            <div className="notelist-empty">
              {query ? "nada encontrado" : "nenhuma nota"}
            </div>
          )}
          {notes?.map((note, i) => (
            <button
              key={note.path}
              className={`notelist-item${i === selected ? " is-selected" : ""}`}
              onClick={() => onSelect(note.path)}
              onMouseMove={() => setSelected(i)}
            >
              <span className="notelist-title">{note.title}</span>
              <span className="notelist-time">{timeAgo(note.modifiedMs)}</span>
              {note.preview && (
                <span className="notelist-preview">{note.preview}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default NoteList;
