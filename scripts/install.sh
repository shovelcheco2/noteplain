#!/usr/bin/env bash
# Uso: curl -fsSL https://raw.githubusercontent.com/shovelcheco2/noteplain/main/scripts/install.sh | bash
set -euo pipefail

REPO="shovelcheco2/noteplain"
RAW="https://raw.githubusercontent.com/$REPO/main"

if [[ "$(uname -m)" != "x86_64" ]]; then
  echo "Só há pacotes prontos para x86_64. Veja como compilar no README." >&2
  exit 1
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

assets="$(curl -fsSL "https://api.github.com/repos/$REPO/releases/latest" \
  | grep -o '"browser_download_url": *"[^"]*"' | cut -d'"' -f4)"

pick() { grep -E "$1" <<<"$assets" | head -n1 || true; }

deb="$(pick '_amd64\.deb$')"
rpm="$(pick '\.x86_64\.rpm$')"
appimage="$(pick '_amd64\.AppImage$')"

if command -v apt-get >/dev/null && [[ -n "$deb" ]]; then
  echo "Baixando $(basename "$deb")"
  curl -fL --progress-bar -o "$tmp/noteplain.deb" "$deb"
  sudo apt-get install -y "$tmp/noteplain.deb"
elif command -v dnf >/dev/null && [[ -n "$rpm" ]]; then
  echo "Baixando $(basename "$rpm")"
  curl -fL --progress-bar -o "$tmp/noteplain.rpm" "$rpm"
  sudo dnf install -y "$tmp/noteplain.rpm"
elif [[ -n "$appimage" ]]; then
  bin="$HOME/.local/bin"
  data="${XDG_DATA_HOME:-$HOME/.local/share}"
  echo "Baixando $(basename "$appimage")"
  curl -fL --progress-bar -o "$tmp/noteplain" "$appimage"
  install -Dm755 "$tmp/noteplain" "$bin/noteplain"
  curl -fsSL -o "$tmp/noteplain.png" "$RAW/src-tauri/icons/128x128.png"
  install -Dm644 "$tmp/noteplain.png" "$data/icons/hicolor/128x128/apps/noteplain.png"
  cat > "$tmp/noteplain.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=NotePlain
Comment=Editor de texto puro
Exec=$bin/noteplain %f
Icon=noteplain
Categories=Utility;TextEditor;
Terminal=false
DESKTOP
  install -Dm644 "$tmp/noteplain.desktop" "$data/applications/noteplain.desktop"
  update-desktop-database "$data/applications" 2>/dev/null || true
else
  echo "Nenhum pacote encontrado na última versão de $REPO." >&2
  exit 1
fi

echo "NotePlain instalado. Abra pelo menu de aplicativos."
