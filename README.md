# NotePlain

Editor de texto puro, minimalista e rápido. Cada nota é um arquivo `.txt`
numa pasta comum: sem banco de dados, sem formato proprietário, sem conta,
sem nuvem. Dá para abrir, sincronizar e fazer backup das notas com qualquer
ferramenta.

![Editor do NotePlain com uma nota aberta no tema escuro](docs/editor.png)

## Recursos

- **Salvamento automático** meio segundo depois da última alteração, e também ao fechar a janela.
- **O título é o nome do arquivo.** Mudou o título, o arquivo é renomeado. Nomes repetidos ganham um número.
- **Lista de notas** (`Ctrl+P`) com busca instantânea por título e conteúdo.
- **Localizar e substituir** (`Ctrl+F`, `Ctrl+H`) com as ocorrências destacadas no texto.
- Tema claro e escuro, fonte, tamanho e largura do texto ajustáveis.
- Contagem de palavras, caracteres e tempo de leitura.
- Alinhamento à esquerda, justificado ou à direita.
- Linux e Windows, com a mesma pasta de notas funcionando nos dois.

| Lista de notas | Localizar e substituir | Tema claro |
| --- | --- | --- |
| ![Lista de notas com busca](docs/list.png) | ![Barra de localizar e substituir](docs/find.png) | ![Tema claro](docs/light.png) |

## Instalação

### Linux, em um comando

```bash
curl -fsSL https://raw.githubusercontent.com/shovelcheco2/noteplain/main/scripts/install.sh | bash
```

O script baixa a versão mais recente e usa o formato certo para o seu sistema:
`.deb` no Ubuntu e Debian, `.rpm` no Fedora, AppImage nas outras distribuições.
Ele pede a senha de administrador só para instalar `.deb` e `.rpm`.

### Pelo release

Baixe o arquivo do seu sistema em
[Releases](https://github.com/shovelcheco2/noteplain/releases/latest):

| Sistema                  | Arquivo                       | Como instalar |
| ------------------------ | ----------------------------- | ------------- |
| Ubuntu, Debian, Mint     | `NotePlain_<versão>_amd64.deb` | `sudo apt install ./NotePlain_<versão>_amd64.deb` |
| Fedora, openSUSE         | `NotePlain-<versão>-1.x86_64.rpm` | `sudo dnf install ./NotePlain-<versão>-1.x86_64.rpm` |
| Qualquer Linux           | `NotePlain_<versão>_amd64.AppImage` | `chmod +x NotePlain_*.AppImage` e abrir |
| Windows 10 e 11          | `NotePlain_<versão>_x64-setup.exe` | Abrir e seguir o instalador |

No Windows, o SmartScreen pode avisar que o instalador não é assinado. Clique
em **Mais informações** e depois em **Executar assim mesmo**.

### Pelo código-fonte

No Ubuntu 22.04 ou mais novo, um script instala as dependências (incluindo
Rust e Node.js, se faltarem) e gera os pacotes:

```bash
git clone https://github.com/shovelcheco2/noteplain.git
cd noteplain
bash scripts/setup-ubuntu.sh
sudo apt install ./src-tauri/target/release/bundle/deb/*.deb
```

Em outros sistemas, instale os
[pré-requisitos do Tauri](https://tauri.app/start/prerequisites/) e rode:

```bash
npm install
npm run tauri build
```

Os pacotes ficam em `src-tauri/target/release/bundle/`.

### Desinstalar

| Instalado por | Comando |
| ------------- | ------- |
| `.deb`        | `sudo apt remove note-plain` |
| `.rpm`        | `sudo dnf remove note-plain` |
| AppImage pelo script | `rm ~/.local/bin/noteplain ~/.local/share/applications/noteplain.desktop` |
| Windows       | Configurações › Aplicativos › NotePlain › Desinstalar |

As notas não são apagadas em nenhum dos casos.

## Onde ficam as notas

| Sistema | Pasta padrão       |
| ------- | ------------------ |
| Linux   | `~/Notes`          |
| Windows | `Documentos\Notes` |

Dá para trocar a pasta em Configurações (`Ctrl+,`), inclusive para uma pasta
sincronizada (Syncthing, Dropbox, Nextcloud). Os nomes de arquivo seguem as
regras do Windows nos dois sistemas, então a mesma pasta funciona em ambos.

## Atalhos

| Atalho               | Ação                        |
| -------------------- | --------------------------- |
| `Ctrl+N` / `Ctrl+W`  | Nova nota                   |
| `Ctrl+O`             | Abrir arquivo               |
| `Ctrl+P`             | Lista de notas              |
| `Ctrl+S`             | Salvar agora                |
| `Ctrl+F`             | Localizar                   |
| `Ctrl+H`             | Localizar e substituir      |
| `Ctrl+=` / `Ctrl+-`  | Aumentar / diminuir a fonte |
| `Ctrl+0`             | Tamanho de fonte padrão     |
| `Ctrl+roda do mouse` | Ajustar a fonte             |
| `Ctrl+,`             | Configurações               |
| `Ctrl+Q`             | Sair                        |

## Desenvolvimento

Feito com [Tauri 2](https://tauri.app/), React e TypeScript.

```bash
npm install
npm run tauri dev
```

Para publicar uma versão, atualize o número em `package.json`,
`src-tauri/Cargo.toml` e `src-tauri/tauri.conf.json` e crie uma tag `v*`
(por exemplo, `v0.2.0`). O GitHub Actions compila para Linux e Windows e
cria um rascunho de release com os pacotes.

## Licença

[MIT](LICENSE)
