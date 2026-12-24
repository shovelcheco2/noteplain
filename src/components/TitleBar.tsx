import type { Theme } from "../hooks/useTheme";
import type { ButtonLayout } from "../services/buttonLayout";
import WindowControls from "./WindowControls";
import "./TitleBar.css";

interface TitleBarProps {
  theme: Theme;
  onToggleTheme: () => void;
  onToggleList: () => void;
  onOpenSettings: () => void;
  onDelete: () => void;
  buttonLayout: ButtonLayout;
}

function TitleBar({
  theme,
  onToggleTheme,
  onToggleList,
  onOpenSettings,
  onDelete,
  buttonLayout,
}: TitleBarProps) {
  const controls = <WindowControls {...buttonLayout} />;

  return (
    <header className="titlebar" data-tauri-drag-region>
      <div className="titlebar-left" data-tauri-drag-region>
        {buttonLayout.side === "left" && controls}
        <button
          className="titlebar-button titlebar-list"
          onClick={onToggleList}
          aria-label="Notas"
          title="Notas (Ctrl+P)"
        >
          <svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true">
            <path d="M0 1h12M0 5h12M0 9h12" stroke="currentColor" />
          </svg>
        </button>
        <span className="titlebar-name" data-tauri-drag-region>
          NotePlain
        </span>
      </div>

      <div className="titlebar-actions">
        <button
          className="titlebar-button"
          onClick={onDelete}
          aria-label="Apagar nota"
          title="Apagar nota"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path
              d="M1 2.5h10M4.5 2.5V1h3v1.5M2.5 2.5l.6 9h5.8l.6-9M5 5v4.5M7 5v4.5"
              fill="none"
              stroke="currentColor"
            />
          </svg>
        </button>
        <button
          className="titlebar-button"
          onClick={onOpenSettings}
          aria-label="Configurações"
          title="Configurações (Ctrl+,)"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M0 3.5h12M0 8.5h12" stroke="currentColor" />
            <circle cx="8" cy="3.5" r="1.8" fill="var(--bg)" stroke="currentColor" />
            <circle cx="4" cy="8.5" r="1.8" fill="var(--bg)" stroke="currentColor" />
          </svg>
        </button>
        <button
          className="titlebar-button"
          onClick={onToggleTheme}
          aria-label="Alternar tema"
          title="Alternar tema"
        >
          {theme === "dark" ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" />
              <path d="M6 1.5 A 4.5 4.5 0 0 1 6 10.5 Z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" />
              <path d="M6 1.5 A 4.5 4.5 0 0 0 6 10.5 Z" fill="currentColor" />
            </svg>
          )}
        </button>

        {buttonLayout.side === "right" && controls}
      </div>
    </header>
  );
}

export default TitleBar;
