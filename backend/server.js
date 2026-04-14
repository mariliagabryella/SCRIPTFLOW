const express = require("express");
const multer = require("multer");
const { Client } = require("ssh2");
const fs = require("fs-extra");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

const BUTTONS_PATH = path.join(__dirname, "config/buttons.json");
// --- Helper SSH ---
const executeInVM = (scriptName, inputFile) => {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn
      .on("ready", () => {
        // 1. Enviar ficheiro via SFTP
        conn.sftp((err, sftp) => {
          if (err) return reject(err);

          const remoteInput = `/tmp/${inputFile.filename}`;
          const remoteOutput = `/tmp/out_${inputFile.filename}`;

          sftp.fastPut(inputFile.path, remoteInput, (err) => {
            if (err) return reject(err);

            // 2. Executar Script (Passando o input e definindo o output)
            // Segurança: scriptName é validado antes
            const cmd = `bash /opt/scripts/${scriptName} ${remoteInput} ${remoteOutput}`;

            conn.exec(cmd, (err, stream) => {
              if (err) return reject(err);

              stream
                .on("close", () => {
                  // 3. Trazer resultado de volta
                  sftp.fastGet(
                    remoteOutput,
                    `./uploads/processed_${inputFile.filename}`,
                    (err) => {
                      conn.end();
                      if (err) reject(err);
                      else resolve(`processed_${inputFile.filename}`);
                    },
                  );
                })
                .stderr.on("data", (data) => console.error("STDERR: " + data));
            });
          });
        });
      })
      .connect({
        host: process.env.VM_HOST,
        port: 22,
        username: process.env.VM_USER,
        privateKey: fs.readFileSync(process.env.SSH_KEY_PATH),
      });
  });
};

// --- Rotas ---

// Listar Botões
app.get("/api/buttons", async (req, res) => {
  const data = await fs.readJson(BUTTONS_PATH);
  res.json(data);
});

// Processar Ficheiro
app.post("/api/process/:buttonId", upload.single("file"), async (req, res) => {
  try {
    const buttons = await fs.readJson(BUTTONS_PATH);
    const button = buttons.find((b) => b.id === req.params.buttonId);

    if (!button) return res.status(404).send("Comando não encontrado.");

    const resultFile = await executeInVM(button.script, req.file);

    // Limpar temporário original
    await fs.remove(req.file.path);

    res.json({ downloadUrl: `/api/download/${resultFile}` });
  } catch (error) {
    console.error(error);
    res.status(500).send("Erro no processamento.");
  }
});

// Download
app.get("/api/download/:filename", (req, res) => {
  const filePath = path.join(__dirname, "uploads", req.params.filename);
  res.download(filePath, () => fs.remove(filePath)); // Apaga após download
});

app.listen(3001, () => console.log("Backend rodando em http://localhost:3001"));
