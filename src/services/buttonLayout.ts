import { invoke } from "@tauri-apps/api/core";

export type WindowButton = "minimize" | "maximize" | "close";

export interface ButtonLayout {
  side: "left" | "right";
  buttons: WindowButton[];
  textScale: number;
}

interface WindowPreferences {
  buttonLayout: string;
  textScale: number;
}

const DEFAULT_ORDER: Record<ButtonLayout["side"], WindowButton[]> = {
  left: ["close", "minimize", "maximize"],
  right: ["minimize", "maximize", "close"],
};

function parseButtonLayout(value: string): Omit<ButtonLayout, "textScale"> {
  const [left = [], right = []] = value
    .split(":")
    .map((names) => names.split(",").map((name) => name.trim()));
  const side = left.includes("close") ? "left" : "right";
  const order = DEFAULT_ORDER[side];
  const listed = (side === "left" ? left : right).filter(
    (name): name is WindowButton => order.includes(name as WindowButton),
  );
  // O padrão do GNOME só lista o fechar; os outros dois continuam na janela.
  const missing = order.filter((name) => !listed.includes(name));
  return {
    side,
    buttons:
      side === "left" ? [...listed, ...missing] : [...missing, ...listed],
  };
}

export async function getButtonLayout(): Promise<ButtonLayout> {
  const preferences = await invoke<WindowPreferences | null>(
    "window_preferences",
  ).catch(() => null);
  return {
    ...parseButtonLayout(preferences?.buttonLayout ?? ""),
    textScale: preferences?.textScale ?? 1,
  };
}
