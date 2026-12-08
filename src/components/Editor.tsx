import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Alignment } from "../hooks/useAlignment";
import FindBar from "./FindBar";
import "./Editor.css";

interface EditorProps {
  title: string;
  body: string;
  align: Alignment;
  onTitleChange: (title: string) => void;
  onBodyChange: (body: string) => void;
}

interface FindState {
  open: boolean;
  replace: boolean;
  query: string;
  index: number;
}

const FIND_CLOSED: FindState = {
  open: false,
  replace: false,
  query: "",
  index: 0,
};

type EditKind = "insert" | "delete" | "other";

const HISTORY_LIMIT = 500;
const GROUP_MS = 1000;

function editKind(inputType: string | undefined): EditKind {
  if (inputType === "insertText") return "insert";
  if (inputType?.startsWith("delete") && inputType !== "deleteByCut") return "delete";
  return "other";
}

interface Snapshot {
  text: string;
  start: number;
  end: number;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Editor({ title, body, align, onTitleChange, onBodyChange }: EditorProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const [find, setFind] = useState<FindState>(FIND_CLOSED);
  const undoRef = useRef<Snapshot[]>([]);
  const redoRef = useRef<Snapshot[]>([]);
  const selectionRef = useRef<[number, number]>([0, 0]);
  const lastEditRef = useRef<{ time: number; kind: EditKind | null }>({
    time: 0,
    kind: null,
  });
  const pendingSelectionRef = useRef<[number, number] | null>(null);

  useLayoutEffect(() => {
    const selection = pendingSelectionRef.current;
    const textarea = bodyRef.current;
    if (selection === null || !textarea) return;
    pendingSelectionRef.current = null;
    textarea.focus();
    textarea.setSelectionRange(selection[0], selection[1]);
    selectionRef.current = selection;
  }, [body]);

  function rememberSelection() {
    const textarea = bodyRef.current;
    if (textarea) {
      selectionRef.current = [textarea.selectionStart, textarea.selectionEnd];
    }
  }

  function snapshot(): Snapshot {
    const [start, end] = selectionRef.current;
    return { text: body, start, end };
  }

  function commitBody(next: string, kind: EditKind) {
    if (next === body) return;
    const now = Date.now();
    const last = lastEditRef.current;
    const startsGroup =
      kind === "other" || kind !== last.kind || now - last.time > GROUP_MS;
    if (startsGroup) {
      undoRef.current.push(snapshot());
      if (undoRef.current.length > HISTORY_LIMIT) undoRef.current.shift();
    }
    lastEditRef.current = { time: now, kind };
    redoRef.current = [];
    onBodyChange(next);
  }

  function restore(from: Snapshot[], to: Snapshot[]) {
    const target = from.pop();
    if (target === undefined) return;
    rememberSelection();
    to.push(snapshot());
    lastEditRef.current = { time: 0, kind: null };
    pendingSelectionRef.current = [target.start, target.end];
    onBodyChange(target.text);
  }

  const undo = () => restore(undoRef.current, redoRef.current);
  const redo = () => restore(redoRef.current, undoRef.current);

  useEffect(() => {
    bodyRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "f") {
        e.preventDefault();
        setFind((f) => ({ ...f, open: true, replace: false }));
      } else if (key === "h") {
        e.preventDefault();
        setFind((f) => ({ ...f, open: true, replace: true }));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const matches = useMemo(() => {
    if (!find.open || find.query === "") return [];
    const q = find.query.toLowerCase();
    const text = body.toLowerCase();
    const found: number[] = [];
    let i = text.indexOf(q);
    while (i !== -1 && found.length < 5000) {
      found.push(i);
      i = text.indexOf(q, i + q.length);
    }
    return found;
  }, [body, find.open, find.query]);

  const current = Math.min(find.index, Math.max(matches.length - 1, 0));

  useEffect(() => {
    if (!find.open || matches.length === 0) return;
    const textarea = bodyRef.current;
    if (!textarea) return;
    const start = matches[current];
    textarea.setSelectionRange(start, start + find.query.length);
    const mark = mirrorRef.current?.querySelector<HTMLElement>("[data-current]");
    if (mark) {
      const target = mark.offsetTop - textarea.clientHeight / 2;
      textarea.scrollTop = Math.max(0, target);
      if (mirrorRef.current) mirrorRef.current.scrollTop = textarea.scrollTop;
    }
  }, [find.open, find.query, current, matches]);

  const highlighted = useMemo(() => {
    if (!find.open || matches.length === 0) return null;
    const parts: React.ReactNode[] = [];
    let last = 0;
    matches.forEach((m, i) => {
      parts.push(body.slice(last, m));
      parts.push(
        <mark key={m} data-current={i === current ? "" : undefined}>
          {body.slice(m, m + find.query.length)}
        </mark>,
      );
      last = m + find.query.length;
    });
    parts.push(body.slice(last));
    return parts;
  }, [matches, body, current, find.open, find.query]);

  function closeFind() {
    setFind(FIND_CLOSED);
    bodyRef.current?.focus();
  }

  function next() {
    if (matches.length > 0) {
      setFind((f) => ({ ...f, index: (current + 1) % matches.length }));
    }
  }

  function prev() {
    if (matches.length > 0) {
      setFind((f) => ({
        ...f,
        index: (current - 1 + matches.length) % matches.length,
      }));
    }
  }

  function replaceCurrent(replacement: string) {
    if (matches.length === 0) return;
    const start = matches[current];
    commitBody(
      body.slice(0, start) + replacement + body.slice(start + find.query.length),
      "other",
    );
  }

  function replaceAll(replacement: string) {
    if (find.query === "" || matches.length === 0) return;
    const pattern = new RegExp(escapeRegExp(find.query), "gi");
    commitBody(body.replace(pattern, () => replacement), "other");
  }

  return (
    <div className="editor">
      {find.open && (
        <FindBar
          query={find.query}
          onQueryChange={(query) => setFind((f) => ({ ...f, query, index: 0 }))}
          current={current}
          total={matches.length}
          replaceMode={find.replace}
          onNext={next}
          onPrev={prev}
          onClose={closeFind}
          onReplaceCurrent={replaceCurrent}
          onReplaceAll={replaceAll}
        />
      )}
      <div className="editor-column">
        <input
          ref={titleRef}
          className="editor-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "ArrowDown") {
              e.preventDefault();
              bodyRef.current?.focus();
              bodyRef.current?.setSelectionRange(0, 0);
            }
          }}
          placeholder="Sem título"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
        />
        <div className="editor-bodywrap">
          {highlighted && (
            <div
              ref={mirrorRef}
              className="editor-body editor-mirror"
              style={{ textAlign: align }}
              aria-hidden="true"
            >
              {highlighted}
            </div>
          )}
          <textarea
            ref={bodyRef}
            className="editor-body"
            style={{ textAlign: align }}
            value={body}
            onChange={(e) =>
              commitBody(
                e.target.value,
                editKind((e.nativeEvent as InputEvent).inputType),
              )
            }
            onScroll={(e) => {
              if (mirrorRef.current) {
                mirrorRef.current.scrollTop = e.currentTarget.scrollTop;
              }
            }}
            onSelect={rememberSelection}
            onKeyDown={(e) => {
              rememberSelection();
              if (e.ctrlKey && !e.altKey) {
                const key = e.key.toLowerCase();
                if (key === "z" && !e.shiftKey) {
                  e.preventDefault();
                  undo();
                  return;
                }
                if ((key === "z" && e.shiftKey) || key === "y") {
                  e.preventDefault();
                  redo();
                  return;
                }
              }
              if (e.key === "Escape" && find.open) {
                e.preventDefault();
                closeFind();
                return;
              }
              if (e.key === "ArrowUp") {
                const textarea = e.currentTarget;
                const caret = textarea.selectionStart;
                const onFirstLine = !textarea.value.slice(0, caret).includes("\n");
                if (onFirstLine && caret === textarea.selectionEnd) {
                  e.preventDefault();
                  const input = titleRef.current;
                  input?.focus();
                  input?.setSelectionRange(title.length, title.length);
                }
              }
            }}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
          />
        </div>
      </div>
    </div>
  );
}

export default Editor;
