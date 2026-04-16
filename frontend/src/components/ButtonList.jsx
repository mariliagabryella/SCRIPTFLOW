import React from "react";

export default function ButtonList({ buttons, onDelete }) {
  return (
    <div style={styles.card}>
      <p style={styles.sectionLabel}>Botões ativos ({buttons.length})</p>

      {buttons.length === 0 && (
        <p style={{ color: "#64748b", fontSize: "13px" }}>
          Nenhum botão ainda.
        </p>
      )}

      <div style={styles.list}>
        {buttons.map((btn) => (
          <div key={btn.id} style={styles.item}>
            <div style={{ flex: 1 }}>
              <p style={styles.name}>{btn.name}</p>
              <p style={styles.script}>{btn.script}</p>
            </div>

            <button
              onClick={() => onDelete(btn.id)}
              style={{ ...styles.btnSmall, color: "#f87171", borderColor: "#7f1d1d" }}
            >
              🗑
            </button>
          </div>
        ))}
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

  sectionLabel: {
    fontSize: "11px",
    color: "#64748b",
    letterSpacing: ".05em",
    marginBottom: "10px",
    textTransform: "uppercase",
  },

  list: {
    maxHeight: "260px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  item: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 10px",
    backgroundColor: "#0f172a",
    borderRadius: "8px",
    border: "1px solid #1e293b",
  },

  name: {
    fontSize: "13px",
    color: "#e2e8f0",
    margin: 0,
  },

  script: {
    fontSize: "11px",
    color: "#64748b",
    margin: 0,
    fontFamily: "monospace",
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
};
