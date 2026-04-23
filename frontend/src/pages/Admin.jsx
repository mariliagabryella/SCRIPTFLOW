import React, { useState, useEffect, useRef } from "react";
import TerminalComponent from "../components/TerminalComponent";
import { API_BASE_URL, SOCKET_URL, apiFetch } from "../config";
import "./admin.css";

const API_BASE = API_BASE_URL;

const PARAM_TYPES = ["text", "number", "password", "color", "select"];

const DEFAULT_CODE = `#!/bin/bash
# Argumentos: $1 = ficheiro de entrada, $2 = ficheiro de saída
# Parâmetros: acede via PARAM_<NOME> (ex: $PARAM_QUALITY)
INPUT="$1"
OUTPUT="$2"
 
echo "A processar: $ORIGINAL_NAME"
 
if [ ! -f "$INPUT" ]; then
  echo "Erro: ficheiro de entrada não encontrado!"
  exit 1
fi
 
# O teu script aqui...
cp "$INPUT" "$OUTPUT"
 
echo "Concluído com sucesso!"
`;

/*
// Dentro do Admin.jsx
useEffect(() => {
 
}, []);

*/
// ── Small reusable components ─────────────────────────────────────────────────

function Badge({ children, color = "var(--cyan)" }) {
  return (
    <span
      style={{
        fontSize: 10,
        padding: "2px 8px",
        borderRadius: 99,
        background: `${color}18`,
        color,
        border: `1px solid ${color}30`,
        fontFamily: "JetBrains Mono, monospace",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ScriptList
// ═══════════════════════════════════════════════════════════════════════════════
function ScriptList({ scripts, buttons, onLoad, onDelete }) {
  return (
    <div className="card">
      <div className="card-title">Scripts em /scripts ({scripts.length})</div>

      {scripts.length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: 28, marginBottom: 6 }}>📂</div>
          Nenhum script ainda. Cria o primeiro no editor.
        </div>
      )}

      {scripts.map((filename) => {
        const linked = buttons.filter((b) => b.script === filename);
        return (
          <div key={filename} className="script-item">
            <span className="script-item-name">{filename}</span>
            {linked.map((b) => (
              <Badge key={b.id}>{b.name}</Badge>
            ))}
            <button className="btn-ghost" onClick={() => onLoad(filename)}>
              Editar
            </button>
            <button className="btn-danger" onClick={() => onDelete(filename)}>
              Apagar
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ParamDefEditor
// ═══════════════════════════════════════════════════════════════════════════════
function ParamDefEditor({ params, onChange }) {
  const addParam = () =>
    onChange([
      ...params,
      {
        id: "",
        label: "",
        type: "text",
        default: "",
        required: false,
        placeholder: "",
      },
    ]);
  const removeParam = (i) => onChange(params.filter((_, idx) => idx !== i));
  const update = (i, key, val) =>
    onChange(params.map((p, idx) => (idx === i ? { ...p, [key]: val } : p)));

  return (
    <div>
      {params.map((p, i) => (
        <div key={i} className="param-def-item">
          <div className="param-def-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">ID (bash: PARAM_ID)</label>
              <input
                className="form-input"
                value={p.id}
                placeholder="ex: quality"
                onChange={(e) => update(i, "id", e.target.value)}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Etiqueta</label>
              <input
                className="form-input"
                value={p.label}
                placeholder="ex: Qualidade"
                onChange={(e) => update(i, "label", e.target.value)}
              />
            </div>
            <button
              className="btn-danger"
              onClick={() => removeParam(i)}
              style={{ height: 40, alignSelf: "flex-end" }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 8,
              marginTop: 8,
            }}
          >
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Tipo</label>
              <select
                className="form-select"
                value={p.type}
                onChange={(e) => update(i, "type", e.target.value)}
              >
                {PARAM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Valor padrão</label>
              <input
                className="form-input"
                value={p.default || ""}
                placeholder="—"
                onChange={(e) => update(i, "default", e.target.value)}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Placeholder</label>
              <input
                className="form-input"
                value={p.placeholder || ""}
                placeholder="—"
                onChange={(e) => update(i, "placeholder", e.target.value)}
              />
            </div>
          </div>

          {p.type === "select" && (
            <div
              className="form-field"
              style={{ marginTop: 8, marginBottom: 0 }}
            >
              <label className="form-label">
                Opções (separadas por vírgula)
              </label>
              <input
                className="form-input"
                value={(p.options || []).join(",")}
                placeholder="ex: alta,média,baixa"
                onChange={(e) =>
                  update(
                    i,
                    "options",
                    e.target.value.split(",").map((s) => s.trim()),
                  )
                }
              />
            </div>
          )}

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginTop: 8,
              cursor: "pointer",
              fontSize: 12,
              color: "var(--text-muted)",
            }}
          >
            <input
              type="checkbox"
              checked={!!p.required}
              onChange={(e) => update(i, "required", e.target.checked)}
            />
            Obrigatório
          </label>
        </div>
      ))}

      <button
        onClick={addParam}
        style={{
          width: "100%",
          padding: "9px",
          border: "1px dashed var(--border-2)",
          borderRadius: "var(--radius-sm)",
          background: "transparent",
          color: "var(--text-muted)",
          cursor: "pointer",
          fontSize: 13,
          fontFamily: "Outfit, sans-serif",
          transition: "all 0.2s",
          marginTop: 4,
        }}
        onMouseEnter={(e) => {
          e.target.style.borderColor = "var(--cyan)";
          e.target.style.color = "var(--cyan)";
        }}
        onMouseLeave={(e) => {
          e.target.style.borderColor = "var(--border-2)";
          e.target.style.color = "var(--text-muted)";
        }}
      >
        + Adicionar parâmetro
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  FlagDefEditor
// ═══════════════════════════════════════════════════════════════════════════════
function FlagDefEditor({ flags, onChange }) {
  const add = () =>
    onChange([...flags, { id: "", label: "--flag", description: "" }]);
  const remove = (i) => onChange(flags.filter((_, idx) => idx !== i));
  const update = (i, k, v) =>
    onChange(flags.map((f, idx) => (idx === i ? { ...f, [k]: v } : f)));

  return (
    <div>
      {flags.map((f, i) => (
        <div key={i} className="param-def-item">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "100px 1fr 1fr auto",
              gap: 8,
              alignItems: "end",
            }}
          >
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">ID</label>
              <input
                className="form-input"
                value={f.id}
                placeholder="debug"
                onChange={(e) => update(i, "id", e.target.value)}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Label (arg passado)</label>
              <input
                className="form-input"
                value={f.label}
                placeholder="--debug"
                onChange={(e) => update(i, "label", e.target.value)}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Descrição</label>
              <input
                className="form-input"
                value={f.description || ""}
                placeholder="Modo debug"
                onChange={(e) => update(i, "description", e.target.value)}
              />
            </div>
            <button
              className="btn-danger"
              onClick={() => remove(i)}
              style={{ height: 40 }}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
      <button
        onClick={add}
        style={{
          width: "100%",
          padding: "9px",
          border: "1px dashed var(--border-2)",
          borderRadius: "var(--radius-sm)",
          background: "transparent",
          color: "var(--text-muted)",
          cursor: "pointer",
          fontSize: 13,
          fontFamily: "Outfit, sans-serif",
          transition: "all 0.2s",
          marginTop: 4,
        }}
        onMouseEnter={(e) => {
          e.target.style.borderColor = "var(--amber)";
          e.target.style.color = "var(--amber)";
        }}
        onMouseLeave={(e) => {
          e.target.style.borderColor = "var(--border-2)";
          e.target.style.color = "var(--text-muted)";
        }}
      >
        + Adicionar flag
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ButtonManager
// ═══════════════════════════════════════════════════════════════════════════════
function ButtonManager({ scripts, buttons, onRefresh }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    script: "",
    description: "",
    params: [],
    flags: [],
  });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const openNew = () => {
    setEditing(null);
    setForm({
      name: "",
      script: scripts[0] || "",
      description: "",
      params: [],
      flags: [],
    });
    setShowForm(true);
  };

  const openEdit = (btn) => {
    setEditing(btn.id);
    setForm({
      name: btn.name,
      script: btn.script,
      description: btn.description || "",
      params: btn.params || [],
      flags: btn.flags || [],
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.script) return;
    setSaving(true);
    try {
      await apiFetch(`${API_BASE}/buttons`, {
        method: "POST",
        body: JSON.stringify({ id: editing || Date.now().toString(), ...form }),
      });
      setShowForm(false);
      onRefresh();
    } catch {
      /* ignore */
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Apagar este botão?")) return;
    await apiFetch(`${API_BASE}/buttons/${id}`, { method: "DELETE" });
    onRefresh();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="card">
        <div className="section-header">
          <div className="card-title" style={{ marginBottom: 0 }}>
            Botões activos ({buttons.length})
          </div>
          <button
            className="btn-save"
            style={{ padding: "7px 14px", fontSize: 12 }}
            onClick={openNew}
          >
            + Novo botão
          </button>
        </div>

        {buttons.length === 0 && (
          <div className="empty-state">Sem botões. Cria o primeiro.</div>
        )}

        {buttons.map((btn) => (
          <div key={btn.id} className="button-item">
            <div style={{ flex: 1 }}>
              <div className="button-item-name">{btn.name}</div>
              <div
                style={{
                  display: "flex",
                  gap: 6,
                  marginTop: 3,
                  flexWrap: "wrap",
                }}
              >
                <span className="button-item-script">{btn.script}</span>
                {(btn.params || []).length > 0 && (
                  <Badge color="var(--amber)">{btn.params.length} params</Badge>
                )}
                {(btn.flags || []).length > 0 && (
                  <Badge color="var(--text-muted)">
                    {btn.flags.length} flags
                  </Badge>
                )}
              </div>
              {btn.description && (
                <div className="button-item-params" style={{ marginTop: 3 }}>
                  {btn.description}
                </div>
              )}
            </div>
            <button
              className="btn-ghost"
              onClick={() => openEdit(btn)}
              style={{ fontSize: 12 }}
            >
              Editar
            </button>
            <button className="btn-danger" onClick={() => handleDelete(btn.id)}>
              ✕
            </button>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="card anim-slide-up">
          <div className="section-header">
            <div className="section-title" style={{ fontSize: 14 }}>
              {editing ? "Editar botão" : "Novo botão"}
            </div>
            <button className="btn-ghost" onClick={() => setShowForm(false)}>
              ✕ Fechar
            </button>
          </div>

          <div className="form-field">
            <label className="form-label">Nome do botão</label>
            <input
              className="form-input"
              placeholder="ex: Comprimir Imagem"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label className="form-label">Script</label>
            <select
              className="form-select"
              value={form.script}
              onChange={(e) =>
                setForm((p) => ({ ...p, script: e.target.value }))
              }
            >
              <option value="">— escolhe um script —</option>
              {scripts.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Descrição (opcional)</label>
            <input
              className="form-input"
              placeholder="O que faz este script?"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div className="card-title" style={{ marginBottom: 10 }}>
              Parâmetros de configuração
            </div>
            <ParamDefEditor
              params={form.params}
              onChange={(p) => setForm((prev) => ({ ...prev, params: p }))}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div className="card-title" style={{ marginBottom: 10 }}>
              Flags opcionais
            </div>
            <FlagDefEditor
              flags={form.flags}
              onChange={(f) => setForm((prev) => ({ ...prev, flags: f }))}
            />
          </div>

          <button
            className="btn-save"
            onClick={handleSave}
            disabled={saving || !form.name.trim() || !form.script}
            style={{ width: "100%" }}
          >
            {saving ? "A guardar…" : "💾 Guardar botão"}
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  Admin – main page
// ═══════════════════════════════════════════════════════════════════════════════

export default function Admin() {
  const [adminTab, setAdminTab] = useState("editor");
  const [scripts, setScripts] = useState([]);
  const [buttons, setButtons] = useState([]);
  const [filename, setFilename] = useState("meu_script.sh");
  const [code, setCode] = useState(DEFAULT_CODE);
  const [saveStatus, setSaveStatus] = useState(""); // "" | "saved" | "error"

  // Download state — set when test-done arrives with a file
  const [testResult, setTestResult] = useState(null); // { downloadUrl, outputName } | null

  const termRef = useRef(null);

  useEffect(() => {
    fetchScripts();
    fetchButtons();
  }, []);

  const fetchScripts = async () => {
    try {
      const r = await apiFetch(`${API_BASE}/scripts`);
      if (r.ok) setScripts(await r.json());
    } catch {
      /* ignore */
    }
  };
  const fetchButtons = async () => {
    try {
      const r = await apiFetch(`${API_BASE}/buttons`);
      if (r.ok) setButtons(await r.json());
    } catch {
      /* ignore */
    }
  };

  const handleSave = async () => {
    try {
      const safe = filename.endsWith(".sh") ? filename : filename + ".sh";
      const r = await apiFetch(`${API_BASE}/scripts`, {
        method: "POST",
        body: JSON.stringify({ filename: safe, code }),
      });
      if (r.ok) {
        setSaveStatus("saved");
        fetchScripts();
      } else setSaveStatus("error");
    } catch {
      setSaveStatus("error");
    }
    setTimeout(() => setSaveStatus(""), 3000);
  };

  const handleTest = async () => {
    setTestResult(null);
    try {
      const safe = filename.endsWith(".sh") ? filename : filename + ".sh";
      await apiFetch(`${API_BASE}/scripts`, {
        method: "POST",
        body: JSON.stringify({ filename: safe, code }),
      });
      fetchScripts();
      termRef.current?.runTest(safe);
    } catch {
      /* ignore */
    }
  };

  // Called by TerminalComponent when socket emits "test-done"
  const handleTestDone = (payload) => {
    if (payload.exitCode === 0 && payload.downloadUrl) {
      setTestResult({
        downloadUrl: payload.downloadUrl,
        outputName: payload.outputName,
      });
    }
  };

  const handleLoad = async (fname) => {
    try {
      const r = await apiFetch(`${API_BASE}/scripts/${fname}`);
      if (r.ok) {
        const data = await r.json();
        setFilename(data.filename);
        setCode(data.code);
        setAdminTab("editor");
      }
    } catch {
      /* ignore */
    }
  };

  const handleDeleteScript = async (fname) => {
    if (!window.confirm(`Apagar ${fname}?`)) return;
    await apiFetch(`${API_BASE}/scripts/${fname}`, { method: "DELETE" });
    fetchScripts();
  };

  return (
    <div className="admin-wrap">
      <div className="admin-tabs">
        <button
          className={`admin-tab ${adminTab === "editor" ? "active" : ""}`}
          onClick={() => setAdminTab("editor")}
        >
          ✏ Editor de scripts
        </button>
        <button
          className={`admin-tab ${adminTab === "scripts" ? "active" : ""}`}
          onClick={() => setAdminTab("scripts")}
        >
          📁 Ficheiros ({scripts.length})
        </button>
        <button
          className={`admin-tab ${adminTab === "buttons" ? "active" : ""}`}
          onClick={() => setAdminTab("buttons")}
        >
          ⬡ Botões ({buttons.length})
        </button>
      </div>

      {/* EDITOR TAB */}
      {adminTab === "editor" && (
        <div className="admin-layout">
          {/* Left: editor + terminal */}
          <div className="admin-layout-left">
            {/* Editor */}
            <div className="card">
              <div className="editor-topbar">
                <div className="editor-dot" style={{ background: "#ef4444" }} />
                <div className="editor-dot" style={{ background: "#fbbf24" }} />
                <div className="editor-dot" style={{ background: "#22c55e" }} />
                <input
                  className="editor-filename"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  spellCheck={false}
                />
              </div>

              <textarea
                className="code-editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
              />

              <div className="editor-actions">
                <button className="btn-save" onClick={handleSave}>
                  💾 Guardar
                </button>
                <button className="btn-test" onClick={handleTest}>
                  ▶ Testar
                </button>
                {saveStatus === "saved" && (
                  <span className="badge-ok">✓ Guardado</span>
                )}
                {saveStatus === "error" && (
                  <span className="badge-err">✗ Erro</span>
                )}
              </div>
            </div>

            {/* Terminal */}
            <div className="terminal-wrap">
              <div className="terminal-bar">
                <div className="terminal-bar-dots">
                  <div
                    className="editor-dot"
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#ef4444",
                    }}
                  />
                  <div
                    className="editor-dot"
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#fbbf24",
                    }}
                  />
                  <div
                    className="editor-dot"
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#22c55e",
                    }}
                  />
                </div>
                <span className="terminal-bar-title">
                  bash — teste de script
                </span>

                {/* Download button — appears only after a successful test */}
                {testResult && (
                  <a
                    href={`${SOCKET_URL}${testResult.downloadUrl}`}
                    download={testResult.outputName}
                    style={{
                      marginLeft: "auto",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 12px",
                      borderRadius: 6,
                      background: "#15803d",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      textDecoration: "none",
                      fontFamily: "Outfit, sans-serif",
                      whiteSpace: "nowrap",
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#166534")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "#15803d")
                    }
                  >
                    ⬇ Descarregar output
                  </a>
                )}
              </div>
              <TerminalComponent ref={termRef} onTestDone={handleTestDone} />
            </div>
          </div>

          {/* Right: quick script list */}
          <div className="admin-layout-right">
            <ScriptList
              scripts={scripts}
              buttons={buttons}
              onLoad={handleLoad}
              onDelete={handleDeleteScript}
            />
          </div>
        </div>
      )}

      {/* SCRIPTS TAB */}
      {adminTab === "scripts" && (
        <div className="admin-content">
          <ScriptList
            scripts={scripts}
            buttons={buttons}
            onLoad={handleLoad}
            onDelete={handleDeleteScript}
          />
        </div>
      )}

      {/* BUTTONS TAB */}
      {adminTab === "buttons" && (
        <div className="admin-content">
          <ButtonManager
            scripts={scripts}
            buttons={buttons}
            onRefresh={() => {
              fetchButtons();
              fetchScripts();
            }}
          />
        </div>
      )}
    </div>
  );
}
