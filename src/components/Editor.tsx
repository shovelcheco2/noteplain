import { useEffect, useMemo, useRef, useState } from "react";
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

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Editor({ title, body, align, onTitleChange, onBodyChange }: EditorProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const [find, setFind] = useState<FindState>(FIND_CLOSED);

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
    onBodyChange(
      body.slice(0, start) + replacement + body.slice(start + find.query.length),
    );
  }

  function replaceAll(replacement: string) {
    if (find.query === "" || matches.length === 0) return;
    const pattern = new RegExp(escapeRegExp(find.query), "gi");
    onBodyChange(body.replace(pattern, () => replacement));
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
            onChange={(e) => onBodyChange(e.target.value)}
            onScroll={(e) => {
              if (mirrorRef.current) {
                mirrorRef.current.scrollTop = e.currentTarget.scrollTop;
              }
            }}
            onKeyDown={(e) => {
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
