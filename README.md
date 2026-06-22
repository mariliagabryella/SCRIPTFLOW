<h1 align="center">⚡ ScriptFlow</h1>

<p align="center">
  Plataforma web self-hosted para correr scripts Bash a partir do browser, com terminal interativo em tempo real, upload de ficheiros e download dos resultados.
</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express%205-339933?logo=node.js&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white">
  <img alt="Socket.IO" src="https://img.shields.io/badge/Socket.IO-realtime-010101?logo=socket.io&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

---

## 📖 Sobre o projeto

O **ScriptFlow** transforma scripts Bash do dia a dia em "botões" clicáveis numa interface web — útil para deixar à disposição de qualquer pessoa (sem terminal nem conhecimentos técnicos) tarefas de manutenção, conversão de ficheiros, ou qualquer automação que normalmente só corre numa shell.

O fluxo é simples: carregas um ficheiro, escolhes o botão/script correspondente, e vês a execução **em tempo real** num terminal embutido no browser (via `xterm.js` + `Socket.IO` + `node-pty`), terminando com um link para descarregar o resultado.

Inclui também uma área de **Admin** onde é possível escrever/editar os próprios scripts `.sh` (com testes diretos), e configurar os parâmetros e *flags* de cada botão.

## ✨ Funcionalidades

- **Terminal em tempo real no browser** — output do script via `xterm.js`, ligado por WebSocket (`Socket.IO`) ao processo `node-pty` no servidor.
- **Botões configuráveis** — cada botão associa um nome, descrição, script `.sh`, parâmetros (`PARAM_*`) e *flags* extra.
- **Upload & Download** — upload do ficheiro de entrada (via `multer`) e download automático do resultado gerado pelo script.
- **Editor de scripts integrado** — cria, edita, apaga e testa scripts Bash diretamente na área de Admin, sem precisar de SSH.
- **Autenticação simples por password** — protege toda a API com um cookie de sessão validado contra uma password definida em `.env`.
- **Pronto para Docker** — `docker-compose.yml` com serviços separados para backend e frontend, com volumes persistentes para scripts, uploads e configuração de botões.

## 🏗️ Arquitetura / Stack tecnológica

| Camada   | Tecnologias |
|----------|-------------|
| Backend  | Node.js, Express 5, Socket.IO, `node-pty` (execução de processos com pseudo-terminal), `ssh2`, Multer, fs-extra |
| Frontend | React 19, Vite, `xterm` + `xterm-addon-fit`, `socket.io-client` |
| Execução | Scripts Bash arbitrários, correm dentro de um pseudo-terminal (`pty`) |
| Deploy   | Docker / Docker Compose (containers separados para backend e frontend) |

A execução de cada script passa sempre por `node-pty`, que faz spawn de uma shell (`bash`, ou `powershell.exe` no Windows) e transmite o output linha a linha para o frontend via WebSocket — incluindo cores ANSI, tal como num terminal real.

## 🧰 Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- npm
- (opcional) [Docker](https://www.docker.com/) e Docker Compose, para correr em containers
- Ambiente Linux/WSL recomendado no servidor (os scripts são Bash)

## ⚙️ Instalação

```bash
git clone https://github.com/mariliagabryella/SCRIPTFLOW.git
cd SCRIPTFLOW
```

### Backend

```bash
cd backend
npm install
cp .env.example .env   # define PORT, FRONTEND_URL e, sobretudo, APP_PASSWORD
npm run dev             # node server.js
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

A interface fica disponível em `http://localhost:5173` e a API/WebSocket do backend em `http://localhost:3001`.

### Com Docker Compose

```bash
docker compose up -d --build
```

Isto sobe o backend na porta `3001` e o frontend (servido em produção) na porta `80`, com os scripts, uploads e `buttons.json` persistidos em volumes.

## ▶️ Como usar

1. Faz login com a password definida em `APP_PASSWORD`.
2. Em **Admin**, escreve ou cola um script Bash (recebe sempre `$1` = ficheiro de entrada e `$2` = ficheiro de saída, além de variáveis `PARAM_*` para cada parâmetro definido) e testa-o diretamente ali.
3. Cria um **botão** associado a esse script, com nome, descrição, parâmetros e *flags* opcionais.
4. Em **Home**, carrega o ficheiro de entrada, escolhe o botão e acompanha a execução no terminal embutido.
5. No final, descarrega o resultado a partir do link gerado automaticamente.

## 🗂️ Estrutura do projeto

```
scriptflow/
├── backend/
│   ├── scripts/         # scripts .sh disponíveis (persistente)
│   ├── tmp/              # uploads temporários
│   ├── outputs/          # resultados gerados pelos scripts
│   ├── buttons.json      # configuração dos botões
│   ├── terminal.js       # spawn de processos via node-pty
│   ├── server.js         # API REST + Socket.IO + autenticação
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/   # TerminalComponent, ScriptEditor, ButtonList, ScriptList...
│   │   ├── pages/         # Home, Admin, Login
│   │   └── config.js      # URLs da API/Socket
│   └── Dockerfile
├── scripts/               # exemplos de scripts (convert_upper.sh, image_info.sh)
└── docker-compose.yml
```

## 🔌 Endpoints principais da API

| Método | Endpoint                  | Descrição |
|--------|----------------------------|-----------|
| POST   | `/api/login`               | Autentica e define o cookie de sessão |
| POST   | `/api/logout`               | Termina a sessão |
| GET    | `/api/scripts`              | Lista os scripts `.sh` disponíveis |
| POST   | `/api/scripts`              | Cria/atualiza um script |
| GET    | `/api/scripts/:filename`    | Lê o conteúdo de um script |
| DELETE | `/api/scripts/:filename`    | Remove um script |
| GET    | `/api/buttons`               | Lista os botões configurados |
| POST   | `/api/buttons`               | Cria/atualiza um botão |
| DELETE | `/api/buttons/:id`           | Remove um botão |
| POST   | `/api/upload`                | Faz upload do ficheiro de entrada |
| GET    | `/api/download/:filename`    | Descarrega o resultado gerado |
| WS     | `run-script` / `run-test`    | Eventos Socket.IO que disparam a execução e fazem stream do output |

## 🔒 Notas de segurança

- A autenticação é uma password única (`APP_PASSWORD`) partilhada por todos os utilizadores — adequado para uso interno/homelab, não para multi-utilizador com permissões distintas.
- Os scripts correm com os mesmos privilégios do processo Node — só deves adicionar scripts em que confias, já que o editor de Admin permite executar Bash arbitrário no servidor.
- O `.env` já está no `.gitignore`; nunca o comites com a password real.

## 🙏 Inspiração e créditos

Projeto construído para automatizar tarefas repetitivas de scripting num ambiente self-hosted, usando [xterm.js](https://xtermjs.org/), [Socket.IO](https://socket.io/) e [node-pty](https://github.com/microsoft/node-pty) como base para o terminal interativo no browser.

## 📄 Licença

Distribuído sob a licença MIT. Consulta o ficheiro `LICENSE` para mais detalhes.

## ✍️ Autor

Desenvolvido por **Marília**.