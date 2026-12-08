import { useEffect, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import {
  FONT_OPTIONS,
  type Settings,
} from "../hooks/useSettings";
import { notesDirPath } from "../services/notes";
import { FONT_SIZE_MAX, FONT_SIZE_MIN } from "../hooks/useZoom";
import type { Theme } from "../hooks/useTheme";
import "./SettingsPanel.css";

interface SettingsPanelProps {
  settings: Settings;
  fontSize: number;
  theme: Theme;
  onUpdate: (patch: Partial<Settings>) => void;
  onFontSize: (size: number) => void;
  onToggleTheme: () => void;
  onClose: () => void;
}

function SettingsPanel({
  settings,
  fontSize,
  theme,
  onUpdate,
  onFontSize,
  onToggleTheme,
  onClose,
}: SettingsPanelProps) {
  const [defaultDir, setDefaultDir] = useState("");
  const [sizeDraft, setSizeDraft] = useState(String(fontSize));

  useEffect(() => {
    setSizeDraft(String(fontSize));
  }, [fontSize]);

  function commitSize() {
    const size = Number(sizeDraft);
    if (sizeDraft.trim() !== "" && Number.isFinite(size)) onFontSize(size);
    else setSizeDraft(String(fontSize));
  }

  useEffect(() => {
    notesDirPath(null).then(setDefaultDir).catch(() => setDefaultDir(""));
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  async function pickFolder() {
    const selected = await open({
      directory: true,
      defaultPath: settings.notesDir ?? undefined,
    });
    if (typeof selected === "string") {
      onUpdate({ notesDir: selected });
    }
  }

  return (
    <div className="settings-backdrop" onMouseDown={onClose}>
      <div className="settings" onMouseDown={(e) => e.stopPropagation()}>
        <div className="settings-row">
          <span className="settings-label">fonte</span>
          <select
            className="settings-select"
            value={settings.fontFamily}
            onChange={(e) => onUpdate({ fontFamily: e.target.value })}
          >
            {FONT_OPTIONS.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </div>

        <div className="settings-row">
          <span className="settings-label">tamanho da fonte</span>
          <input
            className="settings-number"
            type="number"
            min={FONT_SIZE_MIN}
            max={FONT_SIZE_MAX}
            value={sizeDraft}
            onChange={(e) => {
              const value = e.target.value;
              setSizeDraft(value);
              const size = Number(value);
              if (size >= FONT_SIZE_MIN && size <= FONT_SIZE_MAX) {
                onFontSize(size);
              }
            }}
            onBlur={commitSize}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitSize();
            }}
          />
        </div>

        <div className="settings-row">
          <span className="settings-label">largura do texto</span>
          <div className="settings-range">
            <input
              type="range"
              min={50}
              max={95}
              value={settings.widthPct}
              onChange={(e) => onUpdate({ widthPct: Number(e.target.value) })}
            />
            <span className="settings-value">{settings.widthPct}%</span>
          </div>
        </div>

        <div className="settings-row">
          <span className="settings-label">tema</span>
          <button className="settings-button" onClick={onToggleTheme}>
            {theme === "dark" ? "escuro" : "claro"}
          </button>
        </div>

        <div className="settings-row">
          <span className="settings-label">pasta das notas</span>
          <div className="settings-folder">
            <span
              className="settings-path"
              title={settings.notesDir ?? defaultDir}
            >
              {settings.notesDir ?? defaultDir}
            </span>
            <button className="settings-button" onClick={pickFolder}>
              alterar
            </button>
            {settings.notesDir && (
              <button
                className="settings-button"
                onClick={() => onUpdate({ notesDir: null })}
              >
                padrão
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPanel;
