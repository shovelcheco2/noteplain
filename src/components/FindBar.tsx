import { useEffect, useRef, useState } from "react";
import "./FindBar.css";

interface FindBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  current: number;
  total: number;
  replaceMode: boolean;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
  onReplaceCurrent: (replacement: string) => void;
  onReplaceAll: (replacement: string) => void;
}

function FindBar({
  query,
  onQueryChange,
  current,
  total,
  replaceMode,
  onNext,
  onPrev,
  onClose,
  onReplaceCurrent,
  onReplaceAll,
}: FindBarProps) {
  const [replacement, setReplacement] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus();
    searchRef.current?.select();
  }, [replaceMode]);

  function onSearchKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey) onPrev();
      else onNext();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div className="findbar">
      <div className="findbar-row">
        <input
          ref={searchRef}
          className="findbar-input"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={onSearchKeyDown}
          placeholder="buscar"
          spellCheck={false}
        />
        <span className="findbar-count">
          {query ? (total > 0 ? `${current + 1}/${total}` : "0") : ""}
        </span>
        <button
          className="findbar-button"
          onClick={onPrev}
          aria-label="Anterior"
          title="Anterior (Shift+Enter)"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 6.5 5 2.5l4 4" fill="none" stroke="currentColor" />
          </svg>
        </button>
        <button
          className="findbar-button"
          onClick={onNext}
          aria-label="Próxima"
          title="Próxima (Enter)"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 3.5l4 4 4-4" fill="none" stroke="currentColor" />
          </svg>
        </button>
        <button
          className="findbar-button"
          onClick={onClose}
          aria-label="Fechar"
          title="Fechar (Esc)"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" />
          </svg>
        </button>
      </div>

      {replaceMode && (
        <div className="findbar-row">
          <input
            className="findbar-input"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onReplaceCurrent(replacement);
              } else if (e.key === "Escape") {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="substituir por"
            spellCheck={false}
          />
          <button
            className="findbar-button findbar-text"
            onClick={() => onReplaceCurrent(replacement)}
            title="Substituir a ocorrência atual"
          >
            um
          </button>
          <button
            className="findbar-button findbar-text"
            onClick={() => onReplaceAll(replacement)}
            title="Substituir todas as ocorrências"
          >
            todos
          </button>
        </div>
      )}
    </div>
  );
}

export default FindBar;
