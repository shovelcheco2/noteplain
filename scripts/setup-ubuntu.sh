#!/usr/bin/env bash
# Uso: bash scripts/setup-ubuntu.sh
set -euo pipefail

echo "==> Dependências de sistema (Tauri v2 / WebKitGTK)"
sudo apt update
sudo apt install -y \
  libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libxdo-dev \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  patchelf

if ! command -v cargo >/dev/null 2>&1; then
  echo "==> Instalando Rust"
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
  # shellcheck disable=SC1091
  source "$HOME/.cargo/env"
else
  echo "==> Rust já instalado: $(cargo --version)"
fi

if ! command -v node >/dev/null 2>&1; then
  echo "==> Instalando Node.js 22 (NodeSource)"
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt install -y nodejs
else
  echo "==> Node já instalado: $(node --version)"
fi

echo "==> Instalando dependências npm"
npm install

echo "==> Compilando (release)"
npm run tauri build

echo
echo "Pronto. Artefatos gerados em src-tauri/target/release/bundle/:"
find src-tauri/target/release/bundle -maxdepth 2 -type f \
  \( -name '*.deb' -o -name '*.AppImage' \) -print 2>/dev/null || true
