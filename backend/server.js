import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { runScript } from "./terminal.js";
import dotenv from "dotenv";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// ─── Auth (cookie-based) ──────────────────────────────────────────────────────
const COOKIE_NAME = "sf_session";

function requireAuth(req, res, next) {
  if (req.path === "/login" && req.method === "POST") return next();
  const cookie = req.headers.cookie || "";
  const match  = cookie.split(";").map(c => c.trim()).find(c => c.startsWith(COOKIE_NAME + "="));
  const value  = match ? match.split("=")[1] : null;
  if (!value || value !== process.env.APP_PASSWORD) {
    return res.status(401).json({ error: "Não autorizado." });
  }
  next();
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// ─── Login ─────────────────────────────────────────────────────────────────────
app.post("/api/login", (req, res) => {
  const { password } = req.body;
  const expected = process.env.APP_PASSWORD;
  if (!expected) return res.status(500).json({ error: "APP_PASSWORD não definida." });
  if (password !== expected) return res.status(401).json({ error: "Senha incorreta." });
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${password}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  res.json({ ok: true });
});

app.post("/api/logout", (_req, res) => {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; Path=/; Max-Age=0`);
  res.json({ ok: true });
});

// Protege todas as rotas /api/* exceto /api/login
app.use("/api", requireAuth);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// ─── Directories ───────────────────────────────────────────────────────────────
const SCRIPTS_DIR = path.resolve("scripts");
const TMP_DIR     = path.resolve("tmp");
const OUTPUTS_DIR = path.resolve("outputs");
[SCRIPTS_DIR, TMP_DIR, OUTPUTS_DIR].forEach(d => fs.mkdirSync(d, { recursive: true }));

// ─── Buttons storage (JSON file) ───────────────────────────────────────────────
const BUTTONS_FILE = path.resolve("buttons.json");
function loadButtons() {
  try { return JSON.parse(fs.readFileSync(BUTTONS_FILE, "utf8")); }
  catch { return []; }
}
function saveButtons(b) {
  fs.writeFileSync(BUTTONS_FILE, JSON.stringify(b, null, 2));
}

// ─── Multer (upload to tmp/) ───────────────────────────────────────────────────
const upload = multer({ dest: TMP_DIR });

// ══════════════════════════════════════════════════════════════════════════════
//  SCRIPTS API
// ══════════════════════════════════════════════════════════════════════════════

app.get("/api/scripts", (_req, res) => {
  const files = fs.readdirSync(SCRIPTS_DIR).filter(f => f.endsWith(".sh"));
  res.json(files);
});

app.post("/api/scripts", (req, res) => {
  const { filename, code } = req.body;
  if (!filename || code === undefined)
    return res.status(400).json({ error: "filename e code obrigatórios" });
  const safe = filename.endsWith(".sh") ? filename : filename + ".sh";
  const fp   = path.join(SCRIPTS_DIR, path.basename(safe));
  fs.writeFileSync(fp, code, { mode: 0o755 });
  res.json({ ok: true, filename: safe });
});

app.get("/api/scripts/:filename", (req, res) => {
  const fp = path.join(SCRIPTS_DIR, path.basename(req.params.filename));
  if (!fs.existsSync(fp)) return res.status(404).json({ error: "Não encontrado" });
  res.json({ filename: req.params.filename, code: fs.readFileSync(fp, "utf8") });
});

app.delete("/api/scripts/:filename", (req, res) => {
  const fp = path.join(SCRIPTS_DIR, path.basename(req.params.filename));
  if (fs.existsSync(fp)) fs.unlinkSync(fp);
  res.json({ ok: true });
});

// ══════════════════════════════════════════════════════════════════════════════
//  BUTTONS API
// ══════════════════════════════════════════════════════════════════════════════

app.get("/api/buttons", (_req, res) => res.json(loadButtons()));

app.post("/api/buttons", (req, res) => {
  const { id, name, script, description, params, flags } = req.body;
  if (!id || !name || !script)
    return res.status(400).json({ error: "id, name, script obrigatórios" });

  const buttons = loadButtons();
  const idx = buttons.findIndex(b => b.id === id);
  const btn = {
    id, name, script,
    description: description || "",
    params:  Array.isArray(params)  ? params  : [],
    flags:   Array.isArray(flags)   ? flags   : [],
  };

  if (idx >= 0) buttons[idx] = btn;
  else          buttons.push(btn);
  saveButtons(buttons);
  res.json({ ok: true });
});

app.delete("/api/buttons/:id", (req, res) => {
  saveButtons(loadButtons().filter(b => b.id !== req.params.id));
  res.json({ ok: true });
});

// ══════════════════════════════════════════════════════════════════════════════
//  UPLOAD
// ══════════════════════════════════════════════════════════════════════════════

app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Nenhum ficheiro" });
  res.json({ token: req.file.filename, originalName: req.file.originalname });
});

// ══════════════════════════════════════════════════════════════════════════════
//  DOWNLOAD
// ══════════════════════════════════════════════════════════════════════════════

app.get("/api/download/:filename", (req, res) => {
  const fp = path.join(OUTPUTS_DIR, path.basename(req.params.filename));
  if (!fs.existsSync(fp)) return res.status(404).json({ error: "Não encontrado" });
  res.download(fp);
});

// ══════════════════════════════════════════════════════════════════════════════
//  SOCKET.IO
// ══════════════════════════════════════════════════════════════════════════════

io.on("connection", (socket) => {
  console.log("✔ Cliente conectado");

  socket.on("run-script", ({ fileToken, originalName, buttonId, params, flags }) => {
    const button = loadButtons().find(b => b.id === buttonId);
    if (!button) {
      socket.emit("output", "\r\n\x1b[31m❌ Botão não encontrado\x1b[0m\r\n");
      socket.emit("script-done", { exitCode: 1 });
      return;
    }

    const inputFile = path.join(TMP_DIR, fileToken);
    if (!fs.existsSync(inputFile)) {
      socket.emit("output", "\r\n\x1b[31m❌ Ficheiro de entrada não encontrado no servidor\x1b[0m\r\n");
      socket.emit("script-done", { exitCode: 1 });
      return;
    }

    const scriptPath = path.join(SCRIPTS_DIR, button.script);
    if (!fs.existsSync(scriptPath)) {
      socket.emit("output", `\r\n\x1b[31m❌ Script não encontrado: ${button.script}\x1b[0m\r\n`);
      socket.emit("script-done", { exitCode: 1 });
      return;
    }

    const ts         = Date.now();
    const ext        = path.extname(originalName || "resultado") || ".out";
    const baseName   = path.basename(originalName || "resultado", ext);
    const safeBase   = baseName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const outputName = `${safeBase}_resultado_${ts}${ext}`;
    const outputFile = path.join(OUTPUTS_DIR, outputName);

    const envVars = {
      ORIGINAL_NAME: originalName || "file",
      OUTPUT_FILE:   outputFile,
    };
    if (params && typeof params === "object") {
      Object.entries(params).forEach(([k, v]) => {
        envVars[`PARAM_${k.toUpperCase()}`] = String(v);
      });
    }

    const extraArgs = Array.isArray(flags) ? flags : [];

    socket.emit("output", `\x1b[36m▶ ${button.name}\x1b[0m\r\n`);
    socket.emit("output", `\x1b[90m  ficheiro : ${originalName}\x1b[0m\r\n`);
    socket.emit("output", `\x1b[90m  script   : ${button.script}\x1b[0m\r\n`);
    if (extraArgs.length)
      socket.emit("output", `\x1b[90m  flags    : ${extraArgs.join(" ")}\x1b[0m\r\n`);
    socket.emit("output", "\r\n");

    runScript(
      scriptPath,
      [inputFile, outputFile, ...extraArgs],
      envVars,
      (data) => socket.emit("output", data),
      (exitCode) => {
        try { fs.unlinkSync(inputFile); } catch { /* ignore */ }

        if (exitCode === 0) {
          socket.emit("output", "\r\n\x1b[32m✔ Concluído com sucesso\x1b[0m\r\n");
          const exists = fs.existsSync(outputFile);
          socket.emit("script-done", {
            exitCode:     0,
            downloadUrl:  exists ? `/api/download/${outputName}` : null,
            outputName:   exists ? outputName : null,
            originalName: originalName,
          });
        } else {
          socket.emit("output", `\r\n\x1b[31m✗ Terminou com erro (código ${exitCode})\x1b[0m\r\n`);
          socket.emit("script-done", { exitCode });
        }
      }
    );
  });

  socket.on("run-test", ({ filename, inputContent, params, flags }) => {
    const scriptPath = path.join(SCRIPTS_DIR, path.basename(filename));
    if (!fs.existsSync(scriptPath)) {
      socket.emit("output", `\r\n\x1b[31m❌ Script não encontrado: ${filename}\x1b[0m\r\n`);
      socket.emit("test-done", { exitCode: 1 });
      return;
    }

    const ts         = Date.now();
    const baseName   = path.basename(filename, ".sh");
    const outputName = `test_${baseName}_${ts}.txt`;
    const inputFile  = path.join(TMP_DIR,     `test_in_${ts}.txt`);
    const outputFile = path.join(OUTPUTS_DIR, outputName);

    fs.writeFileSync(inputFile, inputContent || "linha1\nlinha2\nlinha3\n");

    const envVars = { ORIGINAL_NAME: "test_input.txt", OUTPUT_FILE: outputFile };
    if (params && typeof params === "object") {
      Object.entries(params).forEach(([k, v]) => {
        envVars[`PARAM_${k.toUpperCase()}`] = String(v);
      });
    }
    const extraArgs = Array.isArray(flags) ? flags : [];

    socket.emit("output", `\x1b[36m🚀 Teste: ${filename}\x1b[0m\r\n`);
    socket.emit("output", `\x1b[90m  input  → ${inputFile}\x1b[0m\r\n`);
    socket.emit("output", `\x1b[90m  output → ${outputFile}\x1b[0m\r\n\r\n`);

    runScript(
      scriptPath,
      [inputFile, outputFile, ...extraArgs],
      envVars,
      (data) => socket.emit("output", data),
      (exitCode) => {
        try { fs.unlinkSync(inputFile); } catch { /* ignore */ }

        if (exitCode === 0) {
          socket.emit("output", "\r\n\x1b[32m✔ Script concluído\x1b[0m\r\n");

          const exists = fs.existsSync(outputFile);
          if (exists) {
            try {
              const content = fs.readFileSync(outputFile, "utf8");
              socket.emit("output", `\r\n\x1b[33m── output ──\x1b[0m\r\n${content}\r\n\x1b[33m────────────\x1b[0m\r\n`);
            } catch { /* ignore */ }
          }

          socket.emit("test-done", {
            exitCode: 0,
            downloadUrl:  exists ? `/api/download/${outputName}` : null,
            outputName:   exists ? outputName : null,
          });
        } else {
          socket.emit("output", `\r\n\x1b[31m✗ Erro (código ${exitCode})\x1b[0m\r\n`);
          socket.emit("test-done", { exitCode });
        }
      }
    );
  });
});

// ─── Serve Frontend (corrigido) ───────────────────────────────────────────────
// ─── Serve Frontend (Express 5 compatible) ─────────────────────────────────────
app.use(express.static(path.join(__dirname, "public")));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


server.listen(3001, () => console.log("🚀 Backend na porta 3001"));
