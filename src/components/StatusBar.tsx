import type { Alignment } from "../hooks/useAlignment";
import { countWords, readingTime } from "../utils/text";
import "./StatusBar.css";

interface StatusBarProps {
  text: string;
  align: Alignment;
  onAlignChange: (align: Alignment) => void;
}

const ICONS: Record<Alignment, string[]> = {
  left: ["M0 1h12", "M0 4h8", "M0 7h12", "M0 10h8"],
  justify: ["M0 1h12", "M0 4h12", "M0 7h12", "M0 10h12"],
  right: ["M0 1h12", "M4 4h8", "M0 7h12", "M4 10h8"],
};

const LABELS: Record<Alignment, string> = {
  left: "Alinhar à esquerda",
  justify: "Justificar",
  right: "Alinhar à direita",
};

function StatusBar({ text, align, onAlignChange }: StatusBarProps) {
  const words = countWords(text);

  return (
    <footer className="statusbar">
      <div className="statusbar-align" role="group" aria-label="Alinhamento">
        {(Object.keys(ICONS) as Alignment[]).map((a) => (
          <button
            key={a}
            className={`statusbar-align-button${align === a ? " is-active" : ""}`}
            onClick={() => onAlignChange(a)}
            title={LABELS[a]}
            aria-label={LABELS[a]}
          >
            <svg width="12" height="11" viewBox="0 0 12 11" aria-hidden="true">
              {ICONS[a].map((d) => (
                <path key={d} d={d} stroke="currentColor" />
              ))}
            </svg>
          </button>
        ))}
      </div>

      <div className="statusbar-stats">
        <span>{words} palavras</span>
        <span>{text.length} caracteres</span>
        <span>{readingTime(words)}</span>
      </div>
    </footer>
  );
}

export default StatusBar;
