import React, { useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL, SOCKET_URL, apiFetch } from "../config";

const API_BASE = API_BASE_URL;

const STEPS = ["Ficheiro", "Script", "Executar", "Resultado", "Download"];

function stripAnsi(str) {
  return str.replace(/\x1b\[[0-9;]*[mGKHFJK]/g, "");
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function fileIcon(name) {
  const ext = (name || "").split(".").pop().toLowerCase();
  const map = {
    pdf: "📄",
    png: "🖼",
    jpg: "🖼",
    jpeg: "🖼",
    gif: "🖼",
    svg: "🖼",
    webp: "🖼",
    mp4: "🎬",
    mov: "🎬",
    avi: "🎬",
    mp3: "🎵",
    wav: "🎵",
    zip: "📦",
    tar: "📦",
    gz: "📦",
    rar: "📦",
    sh: "⚙",
    py: "🐍",
    js: "📜",
    ts: "📜",
    csv: "📊",
    xlsx: "📊",
    xls: "📊",
    txt: "📝",
    md: "📝",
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
          <div
            className={`step-item ${i === current ? "active" : ""} ${i < current ? "done" : ""}`}
          >
            <div
              className={`step-dot ${i === current ? "active" : ""} ${i < current ? "done" : ""}`}
            >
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

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) setFile(f);
    },
    [setFile],
  );

  return (
    <div className="anim-step-in">
      <div
        className={`dropzone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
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
            <div className="dropzone-sub">
              ou usa o botão abaixo para procurar
            </div>
            <button
              className="dropzone-btn"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
            >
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
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {file && (
        <>
          {uploading && (
            <div className="progress-bar" style={{ marginTop: 16 }}>
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          <button
            className="btn-primary"
            onClick={onContinue}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <div className="spinner" />A enviar… {progress}%
              </>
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
function StepScript({
  buttons,
  selected,
  onSelect,
  params,
  setParams,
  flags,
  setFlags,
  file,
  onRun,
  onBack,
}) {
  return (
    <div className="anim-step-in">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 14px",
          background: "var(--surface-2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          marginBottom: 20,
          fontSize: 13,
        }}
      >
        <span>{fileIcon(file?.name)}</span>
        <span style={{ color: "var(--text)", fontWeight: 500 }}>
          {file?.name}
        </span>
        <span style={{ color: "var(--text-muted)", marginLeft: "auto" }}>
          {formatSize(file?.size)}
        </span>
        <button
          className="btn-ghost"
          onClick={onBack}
          style={{ marginLeft: 8, padding: "4px 12px" }}
        >
          Mudar ficheiro
        </button>
      </div>

      <div
        style={{ marginBottom: 12, fontSize: 13, color: "var(--text-muted)" }}
      >
        Escolhe o script a executar:
      </div>

      {buttons.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔧</div>
          Nenhum script disponível.
          <br />
          Cria scripts na página de Admin.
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
                  {btn.description && (
                    <div className="script-card-desc">{btn.description}</div>
                  )}
                  <div className="script-card-script">{btn.script}</div>
                </div>
                <div className="script-card-check">
                  {selected?.id === btn.id ? "✓" : ""}
                </div>
              </div>

              {selected?.id === btn.id && (
                <div
                  className="params-panel"
                  onClick={(e) => e.stopPropagation()}
                >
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
                              {p.required && (
                                <span style={{ color: "var(--red)" }}> *</span>
                              )}
                            </label>
                            {p.type === "select" ? (
                              <select
                                className="param-input"
                                value={params[p.id] || p.default || ""}
                                onChange={(e) =>
                                  setParams((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                              >
                                {(p.options || []).map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={p.type || "text"}
                                className="param-input"
                                placeholder={p.placeholder || p.default || ""}
                                value={params[p.id] ?? (p.default || "")}
                                onChange={(e) =>
                                  setParams((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {(btn.flags || []).length > 0 && (
                    <>
                      <div
                        className="card-title"
                        style={{ margin: "12px 0 8px" }}
                      >
                        Flags
                      </div>
                      <div className="flags-row">
                        {btn.flags.map((f) => (
                          <div
                            key={f.id}
                            className={`flag-chip ${flags.includes(f.id) ? "active" : ""}`}
                            onClick={() =>
                              setFlags((prev) =>
                                prev.includes(f.id)
                                  ? prev.filter((x) => x !== f.id)
                                  : [...prev, f.id],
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
//  Step 2 – Running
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
            <span
              style={{
                display: "inline-block",
                animation: "dotBlink 1s infinite",
                marginLeft: 2,
              }}
            >
              ▌
            </span>
          )}
        </div>
      </div>
      {isRunning && (
        <div
          style={{
            textAlign: "center",
            marginTop: 16,
            color: "var(--text-muted)",
            fontSize: 13,
          }}
        >
          <div className="spinner" style={{ margin: "0 auto 8px" }} />A aguardar
          conclusão…
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Step 3 – Result
// ═══════════════════════════════════════════════════════════════════════════════
function StepResult({
  exitCode,
  downloadUrl,
  file,
  outputName,
  originalName,
  outputLines,
  onContinue,
  onRunAnother,
  onReset,
}) {
  const success = exitCode === 0;
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current)
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [outputLines]);

  return (
    <div className="result-card anim-step-in">
      <span className={`result-icon ${success ? "" : "error"}`}>
        {success ? "✅" : "❌"}
      </span>

      <div className="result-title">
        {success ? "Script concluído!" : "Ocorreu um erro"}
      </div>
      <div className="result-sub">
        {success
          ? downloadUrl
            ? "Ficheiro gerado com sucesso. Clica em continuar para o descarregar."
            : "Script executado. Nenhum ficheiro de saída gerado."
          : `O script terminou com código de erro ${exitCode}. Consulta o output abaixo para perceber o que correu mal.`}
      </div>

      {/* ── Output do terminal — só aparece quando há erro ── */}
      {!success && outputLines && outputLines.length > 0 && (
        <div style={{ width: "100%", marginTop: 16 }}>
          <div className="output-wrap" style={{ maxHeight: 320 }}>
            <div className="output-bar">
              <div className="output-dots">
                <div className="output-dot" style={{ background: "#ef4444" }} />
                <div className="output-dot" style={{ background: "#fbbf24" }} />
                <div className="output-dot" style={{ background: "#22c55e" }} />
              </div>
              <div className="output-title">output do script</div>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 11,
                  color: "#ef4444",
                  fontFamily: "JetBrains Mono, monospace",
                  padding: "2px 8px",
                  borderRadius: 4,
                  background: "rgba(239,68,68,0.12)",
                  border: "1px solid rgba(239,68,68,0.25)",
                }}
              >
                exit {exitCode}
              </span>
            </div>
            <div
              className="output-body"
              ref={bodyRef}
              style={{ maxHeight: 260, overflowY: "auto" }}
            >
              {outputLines.map((line, i) => (
                <span key={i}>{stripAnsi(line)}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="result-actions">
        {success && downloadUrl && (
          <button
            className="btn-primary"
            style={{ marginTop: 0 }}
            onClick={onContinue}
          >
            Continuar para Download →
          </button>
        )}

        <button
          className="btn-primary"
          style={{
            marginTop: 0,
            background: "var(--surface-3)",
            color: "var(--cyan)",
            border: "1px solid var(--cyan)",
          }}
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
//  Step 4 – Download
// ═══════════════════════════════════════════════════════════════════════════════
function StepDownload({
  downloadUrl,
  outputName,
  originalName,
  file,
  onRunAnother,
  onReset,
}) {
  const friendlyName = originalName || file?.name || outputName || "resultado";
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div
      className="anim-step-in"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          background: "linear-gradient(135deg, #0f2a1a 0%, #0a1628 100%)",
          border: "1px solid rgba(34,197,94,0.3)",
          borderRadius: 20,
          padding: "40px 32px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          boxShadow: "0 0 40px rgba(34,197,94,0.08)",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            background: "linear-gradient(135deg, #16a34a22, #15803d44)",
            border: "1px solid rgba(34,197,94,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 36,
            boxShadow: downloaded ? "0 0 24px rgba(34,197,94,0.4)" : "none",
            transition: "box-shadow 0.4s",
          }}
        >
          {downloaded ? "✅" : fileIcon(friendlyName)}
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: "var(--text)",
              marginBottom: 6,
            }}
          >
            {downloaded ? "Download concluído!" : "O teu ficheiro está pronto"}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
            Ficheiro modificado pelo script
          </div>
        </div>

        <div
          style={{
            width: "100%",
            padding: "14px 18px",
            background: "rgba(15,23,42,0.8)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 24, flexShrink: 0 }}>
            {fileIcon(friendlyName)}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--text)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {friendlyName}
            </div>
            <div style={{ fontSize: 11, color: "#22c55e", marginTop: 3 }}>
              ✓ Pronto para descarregar
            </div>
          </div>
        </div>

        <a
          href={`${SOCKET_URL}${downloadUrl}`}
          download={friendlyName}
          style={{ textDecoration: "none", width: "100%" }}
          onClick={() => setDownloaded(true)}
        >
          <button
            style={{
              width: "100%",
              padding: "16px",
              background: downloaded
                ? "linear-gradient(135deg, #166534, #14532d)"
                : "linear-gradient(135deg, #16a34a, #15803d)",
              border: "none",
              borderRadius: 12,
              color: "#fff",
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              boxShadow: "0 4px 20px rgba(22,163,74,0.4)",
              transition: "all 0.2s",
              letterSpacing: "0.02em",
            }}
            onMouseEnter={(e) => {
              if (!downloaded)
                e.currentTarget.style.boxShadow =
                  "0 6px 28px rgba(22,163,74,0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 4px 20px rgba(22,163,74,0.4)";
            }}
          >
            <span style={{ fontSize: 20 }}>⬇</span>
            {downloaded ? "Descarregado!" : "Descarregar ficheiro"}
          </button>
        </a>

        <div
          style={{
            width: "100%",
            borderTop: "1px solid var(--border)",
            marginTop: 4,
          }}
        />

        <div
          style={{ display: "flex", gap: 10, width: "100%", flexWrap: "wrap" }}
        >
          <button
            onClick={onRunAnother}
            style={{
              flex: 1,
              padding: "10px",
              background: "transparent",
              border: "1px solid var(--cyan)",
              borderRadius: 10,
              color: "var(--cyan)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(6,182,212,0.08)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            ▶ Executar outro script
          </button>

          <button
            onClick={onReset}
            style={{
              flex: 1,
              padding: "10px",
              background: "transparent",
              border: "1px solid var(--border)",
              borderRadius: 10,
              color: "var(--text-muted)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(255,255,255,0.04)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            ↺ Começar do início
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Home — main orchestrator
// ═══════════════════════════════════════════════════════════════════════════════
export default function Home() {
  const [step, setStep] = useState(0);

  const [file, setFile] = useState(null);
  const [fileToken, setFileToken] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [buttons, setButtons] = useState([]);
  const [selected, setSelected] = useState(null);
  const [params, setParams] = useState({});
  const [flags, setFlags] = useState([]);

  const [outputLines, setOutputLines] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [exitCode, setExitCode] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [outputName, setOutputName] = useState(null);
  const [originalName, setOriginalName] = useState(null);

  const socketRef = useRef(null);
  const socketInit = useRef(false);

  useEffect(() => {
    apiFetch(`${API_BASE}/buttons`)
      .then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then((data) => setButtons(data))
      .catch((err) =>
        console.error("[ScriptFlow] Erro ao carregar scripts:", err),
      );

    if (socketInit.current) return;
    socketInit.current = true;

    const socket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("[ScriptFlow] Socket ligado:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("[ScriptFlow] Erro de ligação socket:", err.message);
    });

    socket.on("output", (data) => {
      setOutputLines((prev) => [...prev, data]);
    });

    socket.on(
      "script-done",
      ({
        exitCode: code,
        downloadUrl: dlUrl,
        outputName: outName,
        originalName: origName,
      }) => {
        setExitCode(code);
        setDownloadUrl(dlUrl || null);
        setOutputName(outName || null);
        setOriginalName(origName || null);
        setIsRunning(false);

        setTimeout(() => {
          if (code === 0 && dlUrl) {
            setStep(4);
          } else {
            setStep(3);
          }
        }, 1200);
      },
    );
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const form = new FormData();
      form.append("file", file);

      const uploadedToken = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/upload`);
        xhr.withCredentials = true;
        const authToken = sessionStorage.getItem("sf_token");
        if (authToken) xhr.setRequestHeader("x-auth-token", authToken);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable)
            setUploadProgress(Math.round((e.loaded * 100) / e.total));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText).token);
          } else {
            reject(new Error(`HTTP ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(form);
      });

      setFileToken(uploadedToken);
      setStep(1);
    } catch (err) {
      console.error("[ScriptFlow] Erro no upload:", err);
      alert(
        "Erro ao enviar o ficheiro. Verifica que o servidor está a correr.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSelectScript = (btn) => {
    setSelected(btn);
    const defaults = {};
    (btn.params || []).forEach((p) => {
      defaults[p.id] = p.default || "";
    });
    setParams(defaults);
    setFlags([]);
  };

  const handleRun = () => {
    if (!selected || !fileToken) return;

    if (!socketRef.current?.connected) {
      alert("Sem ligação ao servidor. Aguarda um momento e tenta novamente.");
      console.error("[ScriptFlow] Socket não está ligado.");
      return;
    }

    setOutputLines([]);
    setExitCode(null);
    setDownloadUrl(null);
    setOutputName(null);
    setOriginalName(null);
    setIsRunning(true);
    setStep(2);

    socketRef.current.emit("run-script", {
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
    setDownloadUrl(null);
    setOutputName(null);
    setOriginalName(null);
    setStep(0);
  };

  return (
    <div className="home-wrap">
      <div className="home-header">
        <svg
          width="72"
          height="72"
          viewBox="0 0 680 680"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="ScriptFlow"
        >
          <style>{`
            .sf-outer { fill: #0d1f35; }
            .sf-inner { fill: #0a1628; }
            .sf-lf { fill: #1a3a5c; }
            .sf-lc { fill: #06b6d4; }
            .sf-ld { fill: #0e4a6a; }
          `}</style>
          <g transform="translate(340,340)">
            <circle r="260" className="sf-outer" />
            <circle r="259" fill="none" stroke="#1a3352" strokeWidth="2" />
            <path
              d="M 0,-259 A 259,259 0 0,1 183,-183"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 0,259 A 259,259 0 0,1 -183,183"
              fill="none"
              stroke="#0e5a72"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="-175"
              y="-175"
              width="350"
              height="350"
              rx="40"
              className="sf-inner"
            />
            <rect
              x="-175"
              y="-175"
              width="350"
              height="350"
              rx="40"
              fill="none"
              stroke="#1a3352"
              strokeWidth="1.5"
            />
            <circle cx="-140" cy="-140" r="8" fill="#ef4444" opacity="0.9" />
            <circle cx="-115" cy="-140" r="8" fill="#fbbf24" opacity="0.9" />
            <circle cx="-90" cy="-140" r="8" fill="#22c55e" opacity="0.9" />
            <line
              x1="-175"
              y1="-115"
              x2="175"
              y2="-115"
              stroke="#1a3352"
              strokeWidth="1"
            />
            <text
              x="-135"
              y="-55"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="52"
              fontWeight="700"
              fill="#06b6d4"
            >
              {">"}
            </text>
            <rect
              x="-62"
              y="-93"
              width="28"
              height="44"
              rx="4"
              fill="#06b6d4"
              opacity="0.85"
            />
            <rect
              x="-135"
              y="-28"
              width="220"
              height="10"
              rx="5"
              className="sf-lf"
            />
            <rect
              x="-135"
              y="-28"
              width="110"
              height="10"
              rx="5"
              className="sf-lc"
            />
            <rect
              x="-135"
              y="2"
              width="190"
              height="10"
              rx="5"
              className="sf-lf"
            />
            <rect
              x="-135"
              y="2"
              width="60"
              height="10"
              rx="5"
              className="sf-ld"
            />
            <rect
              x="-105"
              y="32"
              width="150"
              height="10"
              rx="5"
              className="sf-lf"
            />
            <rect
              x="-105"
              y="32"
              width="90"
              height="10"
              rx="5"
              className="sf-lc"
              opacity="0.5"
            />
            <rect
              x="-135"
              y="62"
              width="200"
              height="10"
              rx="5"
              className="sf-lf"
            />
            <rect
              x="-135"
              y="92"
              width="120"
              height="10"
              rx="5"
              className="sf-lf"
            />
            <circle cx="130" cy="140" r="9" fill="#22c55e" />
          </g>
        </svg>
        <p className="home-subtitle">
          Executa scripts Linux de forma visual, sem linha de comandos
        </p>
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
          <StepRunning lines={outputLines} isRunning={isRunning} />
        )}
        {step === 3 && (
          <StepResult
            exitCode={exitCode}
            downloadUrl={downloadUrl}
            outputName={outputName}
            originalName={originalName}
            file={file}
            outputLines={outputLines}
            onContinue={() => setStep(4)}
            onRunAnother={handleRunAnother}
            onReset={handleReset}
          />
        )}
        {step === 4 && (
          <StepDownload
            downloadUrl={downloadUrl}
            outputName={outputName}
            originalName={originalName}
            file={file}
            onRunAnother={handleRunAnother}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}