# NotePlain

[![Versão](https://img.shields.io/github/v/release/shovelcheco2/noteplain?label=vers%C3%A3o)](https://github.com/shovelcheco2/noteplain/releases/latest)
[![Plataformas](https://img.shields.io/badge/plataformas-Linux%20%7C%20Windows-informational)](#instalação)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green)](LICENSE)

Editor de notas em texto puro. Cada nota é um arquivo `.txt` numa pasta
comum, salvo automaticamente enquanto você digita.

![NotePlain no tema escuro](docs/editor.png)

- O título da nota é o nome do arquivo
- Lista de notas com busca por título e conteúdo
- Localizar e substituir
- Tema claro e escuro, fonte e largura do texto ajustáveis
- Contagem de palavras e tempo de leitura
- Linux e Windows

| Lista de notas | Localizar e substituir | Tema claro |
| --- | --- | --- |
| ![Lista de notas](docs/list.png) | ![Localizar e substituir](docs/find.png) | ![Tema claro](docs/light.png) |

## Instalação

### Linux

```bash
curl -fsSL https://raw.githubusercontent.com/shovelcheco2/noteplain/main/scripts/install.sh | bash
```

Baixa a versão mais recente e instala o `.deb` (Ubuntu, Debian), o `.rpm`
(Fedora) ou o AppImage (outras distros, em `~/.local/bin`).

### Release

Em [Releases](https://github.com/shovelcheco2/noteplain/releases/latest):

| Sistema               | Arquivo                             | Instalar |
| --------------------- | ----------------------------------- | -------- |
| Ubuntu, Debian, Mint  | `NotePlain_<versão>_amd64.deb`       | `sudo apt install ./NotePlain_<versão>_amd64.deb` |
| Fedora, openSUSE      | `NotePlain-<versão>-1.x86_64.rpm`    | `sudo dnf install ./NotePlain-<versão>-1.x86_64.rpm` |
| Outras distros        | `NotePlain_<versão>_amd64.AppImage`  | `chmod +x` e executar |
| Windows 10 / 11       | `NotePlain_<versão>_x64-setup.exe`   | Executar |

O instalador do Windows não é assinado. Se o SmartScreen avisar, clique em
**Mais informações** › **Executar assim mesmo**.

### Código-fonte

Ubuntu 22.04 ou mais novo (o script instala as dependências, Rust e Node.js):

```bash
git clone https://github.com/shovelcheco2/noteplain.git
cd noteplain
bash scripts/setup-ubuntu.sh
sudo apt install ./src-tauri/target/release/bundle/deb/*.deb
```

Outros sistemas: instale os
[pré-requisitos do Tauri](https://tauri.app/start/prerequisites/) e rode
`npm install` e `npm run tauri build`. Os pacotes saem em
`src-tauri/target/release/bundle/`.

### Desinstalar

- `.deb`: `sudo apt remove note-plain`
- `.rpm`: `sudo dnf remove note-plain`
- AppImage: `rm ~/.local/bin/noteplain ~/.local/share/applications/noteplain.desktop`
- Windows: Configurações › Aplicativos › NotePlain

As notas não são apagadas.

## Notas

Ficam em `~/Notes` no Linux e em `Documentos\Notes` no Windows. A pasta muda
em Configurações (`Ctrl+,`) e pode ser uma pasta sincronizada.

O nome do arquivo acompanha o título; se já existir um igual, ganha um número.
Os nomes seguem as regras do Windows nos dois sistemas, então a mesma pasta
funciona em ambos.

O botão de lixeira na barra de título apaga a nota aberta, depois de pedir
confirmação. O arquivo vai para a lixeira do sistema e pode ser recuperado de lá.

Um arquivo `.txt` também abre direto pelo terminal ou por outros apps:
`noteplain caminho/da/nota.txt`. Se o NotePlain já estiver aberto, a nota abre
na mesma janela.

## Atalhos

| Atalho               | Ação                     |
| -------------------- | ------------------------ |
| `Ctrl+N`             | Nova nota                |
| `Ctrl+O`             | Abrir arquivo            |
| `Ctrl+P`             | Lista de notas           |
| `Ctrl+S`             | Salvar                   |
| `Ctrl+F`             | Localizar                |
| `Ctrl+H`             | Substituir               |
| `Ctrl+=` / `Ctrl+-`  | Fonte maior / menor      |
| `Ctrl+0`             | Fonte padrão             |
| `Ctrl+roda do mouse` | Tamanho da fonte         |
| `Ctrl+,`             | Configurações            |
| `Ctrl+W` / `Ctrl+Q`  | Fechar                   |

## Desenvolvimento

[Tauri 2](https://tauri.app/), React e TypeScript. Desenvolvido com auxílio de
ferramentas de IA.

```bash
npm install
npm run tauri dev
```

Para lançar uma versão, atualize o número em `package.json`,
`src-tauri/Cargo.toml` e `src-tauri/tauri.conf.json` e envie uma tag `v*`.
O GitHub Actions gera os pacotes e cria um rascunho de release.

## Licença

[MIT](LICENSE)
