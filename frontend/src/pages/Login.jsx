import React, { useState } from "react";
import { API_BASE_URL } from "../config";
import "./login.css";

export default function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        onLogin();
      } else {
        setError("Senha incorreta.");
        setPassword("");
      }
    } catch {
      setError("Erro de ligação ao servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">
          <svg
            width="56"
            height="56"
            viewBox="0 0 680 680"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g transform="translate(340,340)">
              <circle r="260" fill="#0d1f35" />
              <circle r="259" fill="none" stroke="#1a3352" strokeWidth="2" />
              <path
                d="M 0,-259 A 259,259 0 0,1 183,-183"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 0,259 A 259,259 0 0,1 -183,183"
                fill="none"
                stroke="#0e5a72"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect
                x="-175"
                y="-175"
                width="350"
                height="350"
                rx="40"
                fill="#0a1628"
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
                fontFamily="monospace"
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
                width="110"
                height="10"
                rx="5"
                fill="#06b6d4"
              />
              <circle cx="130" cy="140" r="9" fill="#22c55e" />
            </g>
          </svg>
        </div>

        <div className="login-title">ScriptFlow</div>
        <div className="login-sub">Introduz a senha para continuar</div>

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="username"
            style={{ display: "none" }}
            autoComplete="username"
            readOnly
            defaultValue="scriptflow"
          />
          <div className="login-field">
            <input
              type="password"
              className={`login-input ${error ? "login-input-error" : ""}`}
              placeholder="Senha de acesso"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoFocus
              autoComplete="current-password"
            />
            {error && <div className="login-error">{error}</div>}
          </div>
          <button
            className="login-btn"
            type="submit"
            disabled={loading || !password.trim()}
          >
            {loading ? (
              <>
                <span className="login-spinner" /> A verificar…
              </>
            ) : (
              "Entrar →"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
