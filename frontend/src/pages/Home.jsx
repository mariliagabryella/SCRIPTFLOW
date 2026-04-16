import React, { useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import axios from "axios";

const API_BASE = "http://localhost:3001/api";

const STEPS = ["Ficheiro", "Script", "Executar", "Resultado"];

// ── ANSI stripping for plain output display ───────────────────────────────────
function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*[mGKHFJK]/g, "");
}

// ── File size formatter ───────────────────────────────────────────────────────
function formatSize(bytes) {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1048576)    return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

// ── File type icon ────────────────────────────────────────────────────────────
function fileIcon(name) {
  const ext = (name || "").split(".").pop().toLowerCase();
  const map = {
    pdf: "📄", png: "🖼", jpg: "🖼", jpeg: "🖼", gif: "🖼", svg: "🖼", webp: "🖼",
    mp4: "🎬", mov: "🎬", avi: "🎬",
    mp3: "🎵", wav: "🎵",
    zip: "📦", tar: "📦", gz: "📦", rar: "📦",
    sh: "⚙", py: "🐍", js: "📜", ts: "📜",
    csv: "📊", xlsx: "📊", xls: "📊",
    txt: "📝", md: "📝",
  };
  return map[ext] || "📁";
}

// ═══════════════════════════════════════════════════════════════════════════════
//  StepIndicator
// ═══════════════════════════════════════════════════════════════════════════════
function StepIndicator({ current }) {
  return (
    <div className="step-indicator">
      {STEPS.map((label, i) => (
        <React.Fragment key={label}>
          {i > 0 && (
            <div className={`step-connector ${i <= current ? "done" : ""}`} />
          )}
          <div className={`step-item ${i === current ? "active" : ""} ${i < current ? "done" : ""}`}>
            <div className={`step-dot ${i === current ? "active" : ""} ${i < current ? "done" : ""}`}>
              {i < current ? "✓" : i + 1}
            </div>
            <span className="step-label">{label}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Step 0 – Upload
// ═══════════════════════════════════════════════════════════════════════════════
function StepUpload({ file, setFile, onContinue, uploading, progress }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  }, [setFile]);

  return (
    <div className="anim-step-in">
      <div
        className={`dropzone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          style={{ display: "none" }}
          onChange={(e) => setFile(e.target.files[0])}
        />

        {!file ? (
          <>
            <span className="dropzone-icon">📂</span>
            <div className="dropzone-title">Arrasta aqui o teu ficheiro</div>
            <div className="dropzone-sub">ou usa o botão abaixo para procurar</div>
            <button className="dropzone-btn" onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}>
              Procurar ficheiro
            </button>
          </>
        ) : (
          <div className="file-preview" style={{ margin: 0 }}>
            <div className="file-icon">{fileIcon(file.name)}</div>
            <div className="file-info">
              <div className="file-name">{file.name}</div>
              <div className="file-size">{formatSize(file.size)}</div>
            </div>
            <button
              className="file-remove"
              onClick={(e) => { e.stopPropagation(); setFile(null); }}
            >✕</button>
          </div>
        )}
      </div>

      {file && (
        <>
          {uploading && (
            <div className="progress-bar" style={{ marginTop: 16 }}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          )}
          <button
            className="btn-primary"
            onClick={onContinue}
            disabled={uploading}
          >
            {uploading ? (
              <><div className="spinner" />A enviar… {progress}%</>
            ) : (
              <>Continuar →</>
            )}
          </button>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Step 1 – Choose script
// ═══════════════════════════════════════════════════════════════════════════════
function StepScript({ buttons, selected, onSelect, params, setParams, flags, setFlags, file, onRun, onBack }) {
  return (
    <div className="anim-step-in">
      {/* File reminder */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 14px",
        background: "var(--surface-2)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        marginBottom: 20,
        fontSize: 13,
      }}>
        <span>{fileIcon(file?.name)}</span>
        <span style={{ color: "var(--text)", fontWeight: 500 }}>{file?.name}</span>
        <span style={{ color: "var(--text-muted)", marginLeft: "auto" }}>{formatSize(file?.size)}</span>
        <button className="btn-ghost" onClick={onBack} style={{ marginLeft: 8, padding: "4px 12px" }}>
          Mudar ficheiro
        </button>
      </div>

      <div style={{ marginBottom: 12, fontSize: 13, color: "var(--text-muted)" }}>
        Escolhe o script a executar:
      </div>

      {buttons.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔧</div>
          Nenhum script disponível.<br />Cria scripts na página de Admin.
        </div>
      ) : (
        <div className="script-grid">
          {buttons.map((btn, i) => (
            <div
              key={btn.id}
              className={`script-card ${selected?.id === btn.id ? "selected" : ""}`}
              style={{ animationDelay: `${i * 0.05}s` }}
              onClick={() => onSelect(btn)}
            >
              <div className="script-card-header">
                <div className="script-card-icon">⚙</div>
                <div style={{ flex: 1 }}>
                  <div className="script-card-name">{btn.name}</div>
                  {btn.description && <div className="script-card-desc">{btn.description}</div>}
                  <div className="script-card-script">{btn.script}</div>
                </div>
                <div className="script-card-check">
                  {selected?.id === btn.id ? "✓" : ""}
                </div>
              </div>

              {/* Params + Flags panel when selected */}
              {selected?.id === btn.id && (
                <div className="params-panel" onClick={(e) => e.stopPropagation()}>

                  {/* Params */}
                  {(btn.params || []).length > 0 && (
                    <>
                      <div className="card-title" style={{ marginBottom: 10 }}>
                        Parâmetros
                      </div>
                      <div className="params-grid">
                        {btn.params.map((p) => (
                          <div key={p.id} className="param-field">
                            <label className="param-label">
                              {p.label}
                              {p.required && <span style={{ color: "var(--red)" }}> *</span>}
                            </label>
                            {p.type === "select" ? (
                              <select
                                className="param-input"
                                value={params[p.id] || p.default || ""}
                                onChange={(e) => setParams(prev => ({ ...prev, [p.id]: e.target.value }))}
                              >
                                {(p.options || []).map(opt => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={p.type || "text"}
                                className="param-input"
                                placeholder={p.placeholder || p.default || ""}
                                value={params[p.id] ?? (p.default || "")}
                                onChange={(e) => setParams(prev => ({ ...prev, [p.id]: e.target.value }))}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Flags */}
                  {(btn.flags || []).length > 0 && (
                    <>
                      <div className="card-title" style={{ margin: "12px 0 8px" }}>Flags</div>
                      <div className="flags-row">
                        {btn.flags.map((f) => (
                          <div
                            key={f.id}
                            className={`flag-chip ${flags.includes(f.id) ? "active" : ""}`}
                            onClick={() =>
                              setFlags(prev =>
                                prev.includes(f.id)
                                  ? prev.filter(x => x !== f.id)
                                  : [...prev, f.id]
                              )
                            }
                            title={f.description || ""}
                          >
                            {flags.includes(f.id) ? "✓" : "+"} {f.label}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {selected && (
        <button
          className="btn-primary"
          style={{ marginTop: 24 }}
          onClick={onRun}
        >
          ▶ Executar "{selected.name}"
        </button>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Step 2 – Running (read-only output)
// ═══════════════════════════════════════════════════════════════════════════════
function StepRunning({ lines, isRunning }) {
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current)
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  return (
    <div className="anim-step-in">
      <div className="output-wrap">
        <div className="output-bar">
          <div className="output-dots">
            <div className="output-dot" style={{ background: "#ef4444" }} />
            <div className="output-dot" style={{ background: "#fbbf24" }} />
            <div className="output-dot" style={{ background: "#22c55e" }} />
          </div>
          <div className="output-title">bash — a executar script</div>
          {isRunning && (
            <div className="running-badge">
              <div className="running-dot" />
              em execução
            </div>
          )}
        </div>

        <div className="output-body" ref={bodyRef}>
          {lines.map((line, i) => (
            <span key={i}>{stripAnsi(line)}</span>
          ))}
          {isRunning && (
            <span style={{ display: "inline-block", animation: "dotBlink 1s infinite", marginLeft: 2 }}>▌</span>
          )}
        </div>
      </div>

      {isRunning && (
        <div style={{ textAlign: "center", marginTop: 16, color: "var(--text-muted)", fontSize: 13 }}>
          <div className="spinner" style={{ margin: "0 auto 8px" }} />
          A aguardar conclusão…
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Step 3 – Result
// ═══════════════════════════════════════════════════════════════════════════════
function StepResult({ exitCode, downloadUrl, file, outputName, onRunAnother, onReset }) {
  const success = exitCode === 0;

  return (
    <div className="result-card">
      <span className={`result-icon ${success ? "" : "error"}`}>
        {success ? "✅" : "❌"}
      </span>

      <div className="result-title">
        {success ? "Script concluído!" : "Ocorreu um erro"}
      </div>
      <div className="result-sub">
        {success
          ? downloadUrl
            ? `Ficheiro processado com sucesso`
            : "Script executado. Nenhum ficheiro de saída gerado."
          : `O script terminou com código de erro ${exitCode}.`
        }
      </div>

      <div className="result-actions">
        {success && downloadUrl && (
          <a
            href={`http://localhost:3001${downloadUrl}`}
            download={outputName || file?.name}
            style={{ textDecoration: "none" }}
          >
            <button
              className="btn-primary btn-amber"
              style={{ marginTop: 0 }}
            >
              📥 Descarregar resultado
            </button>
          </a>
        )}

        <button
          className="btn-primary"
          style={{ marginTop: 0, background: "var(--surface-3)", color: "var(--cyan)", border: "1px solid var(--cyan)" }}
          onClick={onRunAnother}
        >
          ▶ Executar outro script
        </button>

        <button className="btn-secondary" onClick={onReset}>
          ↺ Começar do início
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Home — main orchestrator
// ═══════════════════════════════════════════════════════════════════════════════
export default function Home() {
  const [step, setStep] = useState(0);

  // Upload state
  const [file, setFile]               = useState(null);
  const [fileToken, setFileToken]     = useState(null);
  const [uploading, setUploading]     = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Script selection state
  const [buttons, setButtons]           = useState([]);
  const [selected, setSelected]         = useState(null);
  const [params, setParams]             = useState({});
  const [flags, setFlags]               = useState([]);

  // Execution state
  const [outputLines, setOutputLines]   = useState([]);
  const [isRunning, setIsRunning]       = useState(false);
  const [exitCode, setExitCode]         = useState(null);
  const [downloadUrl, setDownloadUrl]   = useState(null);
  const [outputName, setOutputName]     = useState(null);

  const socketRef = useRef(null);

  useEffect(() => {
    axios.get(`${API_BASE}/buttons`).then(r => setButtons(r.data)).catch(() => {});

    const socket = io("http://localhost:3001");
    socketRef.current = socket;

    socket.on("output", (data) => {
      setOutputLines(prev => [...prev, data]);
    });

    socket.on("script-done", ({ exitCode, downloadUrl, outputName }) => {
      setExitCode(exitCode);
      setDownloadUrl(downloadUrl || null);
      setOutputName(outputName || null);
      setIsRunning(false);
      // Short delay so user sees final output, then advance
      setTimeout(() => setStep(3), 1200);
    });

    return () => socket.disconnect();
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await axios.post(`${API_BASE}/upload`, form, {
        onUploadProgress: (e) =>
          setUploadProgress(Math.round((e.loaded * 100) / e.total)),
      });
      setFileToken(res.data.token);
      setStep(1);
    } catch {
      alert("Erro ao enviar o ficheiro. Verifica que o servidor está a correr.");
    } finally {
      setUploading(false);
    }
  };

  const handleSelectScript = (btn) => {
    setSelected(btn);
    const defaults = {};
    (btn.params || []).forEach(p => { defaults[p.id] = p.default || ""; });
    setParams(defaults);
    setFlags([]);
  };

  const handleRun = () => {
    if (!selected || !fileToken) return;
    setOutputLines([]);
    setExitCode(null);
    setDownloadUrl(null);
    setOutputName(null);
    setIsRunning(true);
    setStep(2);

    socketRef.current?.emit("run-script", {
      fileToken,
      originalName: file?.name || "ficheiro",
      buttonId: selected.id,
      params,
      flags,
    });
  };

  const handleRunAnother = () => {
    setSelected(null);
    setParams({});
    setFlags([]);
    setStep(1);
  };

  const handleReset = () => {
    setFile(null);
    setFileToken(null);
    setSelected(null);
    setOutputLines([]);
    setStep(0);
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="home-wrap">
      <div className="home-header">
        <h1 className="home-title">ScriptFlow</h1>
        <p className="home-subtitle">Executa scripts Linux de forma visual, sem linha de comandos</p>
      </div>

      <StepIndicator current={step} />

      <div key={step} className="step-content">
        {step === 0 && (
          <StepUpload
            file={file}
            setFile={setFile}
            onContinue={handleUpload}
            uploading={uploading}
            progress={uploadProgress}
          />
        )}
        {step === 1 && (
          <StepScript
            buttons={buttons}
            selected={selected}
            onSelect={handleSelectScript}
            params={params}
            setParams={setParams}
            flags={flags}
            setFlags={setFlags}
            file={file}
            onRun={handleRun}
            onBack={() => setStep(0)}
          />
        )}
        {step === 2 && (
          <StepRunning
            lines={outputLines}
            isRunning={isRunning}
          />
        )}
        {step === 3 && (
          <StepResult
            exitCode={exitCode}
            downloadUrl={downloadUrl}
            outputName={outputName}
            file={file}
            onRunAnother={handleRunAnother}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}