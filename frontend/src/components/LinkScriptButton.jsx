import React, { useState } from "react";
import { API_BASE_URL } from "../config";

const API_BASE = API_BASE_URL;

export default function LinkScriptButton({ filename, refreshButtons }) {
  const [newName, setNewName] = useState("");
  const [status, setStatus] = useState("");

  const handleLink = async () => {
    if (!newName.trim()) {
      setStatus("Dá um nome ao botão!");
      return;
    }

    const safeName = filename.endsWith(".sh") ? filename : `${filename}.sh`;

    try {
      await fetch(`${API_BASE}/buttons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: Date.now().toString(), name: newName, script: safeName }),
      });

      setStatus(`Botão "${newName}" criado!`);
      setNewName("");

      refreshButtons();
      setTimeout(() => setStatus(""), 3000);
    } catch (err) {
      setStatus("Erro ao criar botão.");
    }
  };

  return (
    <div style={styles.card}>
      <p style={styles.sectionLabel}>Vincular script a botão</p>

      <p style={styles.scriptInfo}>
        Script: <code style={{ color: "#38bdf8" }}>{filename}</code>
      </p>

      <input
        placeholder="Nome do botão..."
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleLink()}
        style={styles.input}
      />

      <button onClick={handleLink} style={styles.btnCreate}>
        Criar botão
      </button>

      {status && (
        <p
          style={{
            fontSize: "12px",
            marginTop: "6px",
            color: status.includes("Erro") || status.includes("nome")
              ? "#f87171"
              : "#4ade80",
          }}
        >
          {status}
        </p>
      )}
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

  scriptInfo: {
    fontSize: "12px",
    color: "#64748b",
    marginBottom: "10px",
  },

  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "white",
    outline: "none",
    fontSize: "13px",
    boxSizing: "border-box",
  },

  btnCreate: {
    background: "#1d4ed8",
    border: "none",
    color: "white",
    padding: "9px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    width: "100%",
    marginTop: "8px",
  },
};