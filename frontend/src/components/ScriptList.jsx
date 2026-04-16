import React from "react";

export default function ScriptList({ scripts, buttons, onLoad, onDelete }) {
  return (
    <div style={styles.card}>
      <p style={styles.sectionLabel}>Scripts em /scripts</p>

      {scripts.length === 0 && (
        <p style={{ color: "#64748b", fontSize: "13px" }}>
          Nenhum script criado ainda.
        </p>
      )}

      {scripts.map((filename) => {
        const linked = buttons.find((b) => b.script === filename);

        return (
          <div key={filename} style={styles.scriptItem}>
            <span style={styles.scriptName}>{filename}</span>

            {linked && <span style={styles.badgeOk}>{linked.name}</span>}

            <button onClick={() => onLoad(filename)} style={styles.btnSmall}>
              Editar
            </button>

            <button
              onClick={() => onDelete(filename)}
              style={{ ...styles.btnSmall, color: "#f87171", borderColor: "#7f1d1d" }}
            >
              Apagar
            </button>
          </div>
        );
      })}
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

  sectionLabel: {
    fontSize: "11px",
    color: "#64748b",
    letterSpacing: ".05em",
    marginBottom: "10px",
    textTransform: "uppercase",
  },

  scriptItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 10px",
    backgroundColor: "#0f172a",
    borderRadius: "8px",
    marginBottom: "5px",
    border: "1px solid #1e293b",
  },

  scriptName: {
    fontFamily: "monospace",
    fontSize: "13px",
    color: "#e2e8f0",
    flex: 1,
  },

  btnSmall: {
    background: "transparent",
    border: "1px solid #334155",
    color: "#94a3b8",
    padding: "4px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
  },

  badgeOk: {
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "20px",
    background: "#064e3b",
    color: "#4ade80",
    whiteSpace: "nowrap",
  },
};
