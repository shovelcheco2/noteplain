import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type { ButtonLayout, WindowButton } from "../services/buttonLayout";
import "./WindowControls.css";

const appWindow = getCurrentWindow();

const LINE_ICONS = {
  minimize: "M0 5h10",
  maximize: "M.5.5h9v9h-9z",
  restore: "M2.5 2.5V.5h7v7h-2M.5 2.5h7v7h-7z",
  close: "M0 0l10 10M10 0L0 10",
};

const MAC_ICONS = {
  minimize: "M1.8 5h6.4",
  maximize: "M2.3 5.9v-3.6h3.6zM7.7 4.1v3.6h-3.6z",
  restore: "M4.7 1.2v3.5h-3.5zM5.3 8.8v-3.5h3.5z",
  close: "M2.4 2.4l5.2 5.2M7.6 2.4l-5.2 5.2",
};

function WindowControls({ side, buttons, textScale }: ButtonLayout) {
  const [maximized, setMaximized] = useState(false);
  const [focused, setFocused] = useState(true);

  useEffect(() => {
    let frame = 0;

    appWindow.isMaximized().then(setMaximized);
    const resized = appWindow.onResized(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        appWindow.isMaximized().then(setMaximized);
      });
    });
    const focusChanged = appWindow.onFocusChanged(({ payload }) =>
      setFocused(payload),
    );

    return () => {
      cancelAnimationFrame(frame);
      resized.then((unlisten) => unlisten());
      focusChanged.then((unlisten) => unlisten());
    };
  }, []);

  const mac = side === "left";
  const icons = mac ? MAC_ICONS : LINE_ICONS;
  const actions: Record<
    WindowButton,
    { label: string; icon: string; run: () => Promise<void> }
  > = {
    minimize: {
      label: "Minimizar",
      icon: icons.minimize,
      run: () => appWindow.minimize(),
    },
    maximize: {
      label: maximized ? "Restaurar" : "Maximizar",
      icon: maximized ? icons.restore : icons.maximize,
      run: () => appWindow.toggleMaximize(),
    },
    close: {
      label: "Fechar",
      icon: icons.close,
      run: () => appWindow.close(),
    },
  };

  return (
    <div
      className={mac ? "window-controls-mac" : "window-controls"}
      // O WebKitGTK amplia a página toda pelo tamanho de texto do sistema; os
      // botões das outras janelas não mudam com ele.
      style={mac ? { zoom: 1 / textScale } : undefined}
      data-inactive={!focused || undefined}
    >
      {buttons.map((name) => (
        <button
          key={name}
          className={
            mac ? `mac-button mac-${name}` : `titlebar-button titlebar-${name}`
          }
          onClick={() => void actions[name].run()}
          aria-label={actions[name].label}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d={actions[name].icon} />
          </svg>
        </button>
      ))}
    </div>
  );
}

export default WindowControls;
