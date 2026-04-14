const express = require("express");
const multer = require("multer");
const { exec } = require("child_process"); // Mudámos de ssh2 para child_process
const fs = require("fs-extra");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Garante que as pastas necessárias existem
fs.ensureDirSync(path.join(__dirname, "uploads"));
fs.ensureDirSync(path.join(__dirname, "scripts"));
fs.ensureDirSync(path.join(__dirname, "config"));

const BUTTONS_PATH = path.join(__dirname, "config/buttons.json");

// Inicializa o JSON se não existir
if (!fs.existsSync(BUTTONS_PATH)) {
  fs.writeJsonSync(BUTTONS_PATH, []);
}

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 10 * 1024 * 1024 }, 
});

// --- Execução Local com Logs de Consola ---
const executeLocalScript = (scriptName, inputFile) => {
  return new Promise((resolve, reject) => {
    const inputPath = path.resolve(inputFile.path);
    const outputFilename = `out_${inputFile.filename}`;
    const outputPath = path.resolve(__dirname, "uploads", outputFilename);
    const scriptPath = path.resolve(__dirname, "scripts", scriptName);

    const command = `bash "${scriptPath}" "${inputPath}" "${outputPath}"`;

    // Agora capturamos stdout e stderr
    exec(command, (error, stdout, stderr) => {
      const logs = `> CONSOLA SCRIPTFLOW\n\nSTDOUT:\n${stdout}\n\nSTDERR:\n${stderr}`;
      
      if (error) {
        return reject({ error, logs });
      }
      resolve({ outputFilename, logs });
    });
  });
};

// --- Rota de Processamento Atualizada ---
app.post("/api/process/:buttonId", upload.single("file"), async (req, res) => {
  try {
    const buttons = await fs.readJson(BUTTONS_PATH);
    const button = buttons.find((b) => b.id === req.params.buttonId);

    if (!button) return res.status(404).send("Comando não encontrado.");

    // Executamos e recebemos o ficheiro + os logs
    const result = await executeLocalScript(button.script, req.file);

    await fs.remove(req.file.path);

    // Enviamos TUDO para o frontend
    res.json({ 
      downloadUrl: `/api/download/${result.outputFilename}`,
      consoleLogs: result.logs 
    });
  } catch (err) {
    // Mesmo que dê erro, enviamos os logs para o utilizador ver o porquê
    res.status(500).json({ 
      error: "Erro no processamento", 
      consoleLogs: err.logs || "Erro fatal ao executar script." 
    });
  }
});
// --- Rotas ---

// Listar Botões
app.get("/api/buttons", async (req, res) => {
  const data = await fs.readJson(BUTTONS_PATH);
  res.json(data);
});

// Criar Novo Botão + Criar Ficheiro .sh (O MINI TERMINAL)
app.post("/api/buttons", async (req, res) => {
  try {
    const { id, name, script, code } = req.body;
    const buttons = await fs.readJson(BUTTONS_PATH);
    
    // 1. Guardar no JSON
    buttons.push({ id, name, script });
    await fs.writeJson(BUTTONS_PATH, buttons);

    // 2. Criar o ficheiro .sh fisicamente com o código do editor
    const scriptPath = path.join(__dirname, "scripts", script);
    const finalCode = code.startsWith("#!") ? code : `#!/bin/bash\n${code}`;
    
    await fs.writeFile(scriptPath, finalCode, { mode: 0o755 });
    
    res.status(201).json({ message: "Botão e script criados!" });
  } catch (err) {
    res.status(500).send("Erro ao salvar comando.");
  }
});

// Apagar Botão
app.delete("/api/buttons/:id", async (req, res) => {
  let buttons = await fs.readJson(BUTTONS_PATH);
  const button = buttons.find(b => b.id === req.params.id);
  
  if (button) {
    // Opcional: apagar o ficheiro .sh também
    await fs.remove(path.join(__dirname, "scripts", button.script)).catch(() => {});
  }
  
  buttons = buttons.filter((b) => b.id !== req.params.id);
  await fs.writeJson(BUTTONS_PATH, buttons);
  res.json({ message: "Botão apagado." });
});



// Download
app.get("/api/download/:filename", (req, res) => {
  const filePath = path.join(__dirname, "uploads", req.params.filename);
  res.download(filePath, (err) => {
    if (!err) fs.remove(filePath); // Apaga o ficheiro "out_" depois do download
  });
});

app.listen(3001, () => console.log("✅ Backend pronto em http://localhost:3001"));
