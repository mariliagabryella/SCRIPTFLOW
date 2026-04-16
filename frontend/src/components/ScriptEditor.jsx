import React from "react";

export default function ScriptEditor({
  filename,
  code,
  setFilename,
  setCode,
  saveStatus,
  onSave,
  onTest
}) {
  return (
    <div style={styles.card}>
      {/* Barra superior estilo editor */}
      <div style={styles.editorTopBar}>
        <div style={{ ...styles.dot, background: "#ef4444" }} />
        <div style={{ ...styles.dot, background: "#fbbf24" }} />
        <div style={{ ...styles.dot, background: "#22c55e" }} />

        <input
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
          style={styles.filenameInput}
          spellCheck={false}
        />
      </div>

      {/* Editor de código */}
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={styles.codeEditor}
        spellCheck={false}
      />

      {/* Botões */}
      <div style={styles.actions}>
        <button onClick={onSave} style={styles.btnSave}>
          💾 Guardar ficheiro
        </button>

        <button onClick={onTest} style={styles.btnTest}>
          ▶ Testar no terminal
        </button>

        {saveStatus === "saved" && <span style={styles.badgeOk}>✓ Guardado</span>}
        {saveStatus === "error" && <span style={styles.badgeErr}>✗ Erro</span>}
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "16px",
    padding: "16px",
  },

  editorTopBar: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "10px",
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
  },

  filenameInput: {
    flex: 1,
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #334155",
    color: "#94a3b8",
    fontFamily: "monospace",
    fontSize: "13px",
    padding: "2px 6px",
    outline: "none",
  },

  codeEditor: {
    width: "100%",
    minHeight: "260px",
    fontFamily: '"Fira Code", monospace',
    fontSize: "13px",
    background: "#0f172a",
    color: "#e2e8f0",
    border: "1px solid #334155",
    borderRadius: "10px",
    padding: "12px",
    resize: "vertical",
    outline: "none",
    lineHeight: "1.65",
    boxSizing: "border-box",
  },

  actions: {
    display: "flex",
    gap: "8px",
    marginTop: "10px",
    alignItems: "center",
  },

  btnSave: {
    background: "#1d4ed8",
    border: "none",
    color: "white",
    padding: "9px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },

  btnTest: {
    background: "#15803d",
    border: "none",
    color: "white",
    padding: "9px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },

  badgeOk: {
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "20px",
    background: "#064e3b",
    color: "#4ade80",
    whiteSpace: "nowrap",
  },

  badgeErr: {
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "20px",
    background: "#450a0a",
    color: "#f87171",
    whiteSpace: "nowrap",
  },
};
