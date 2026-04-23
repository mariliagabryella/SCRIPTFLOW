import React, { useState } from "react";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import { API_BASE_URL } from "./config";

export default function App() {
  // Verifica se já estava autenticado (cookie existe no browser)
  // Usa localStorage apenas para saber se mostrar o login ou não
  const [authed, setAuthed] = useState(
    () => !!localStorage.getItem("sf_authed"),
  );
  const [page, setPage] = useState("home");

  const handleLogin = () => {
    localStorage.setItem("sf_authed", "1");
    setAuthed(true);
  };

  const handleLogout = async () => {
    await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
    localStorage.removeItem("sf_authed");
    setAuthed(false);
  };

  if (!authed) return <Login onLogin={handleLogin} />;

  return (
    <>
      <nav style={styles.nav}>
        <div style={styles.brand}>
          <svg
            width="28"
            height="28"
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
          <span>ScriptFlow</span>
        </div>
        <div style={styles.links}>
          <button
            style={{
              ...styles.navBtn,
              ...(page === "home" ? styles.active : {}),
            }}
            onClick={() => setPage("home")}
          >
            🏠 Home
          </button>
          <button
            style={{
              ...styles.navBtn,
              ...(page === "admin" ? styles.active : {}),
            }}
            onClick={() => setPage("admin")}
          >
            ⚙️ Admin
          </button>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Sair
        </button>
      </nav>
      {page === "home" && <Home />}
      {page === "admin" && <Admin />}
    </>
  );
}

const styles = {
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    height: "52px",
    background: "#0d1525",
    borderBottom: "1px solid #1e2d45",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontFamily: "'Outfit',system-ui,sans-serif",
    fontWeight: 700,
    fontSize: "15px",
    color: "#dce8f5",
  },
  links: { display: "flex", gap: "4px" },
  navBtn: {
    background: "transparent",
    border: "none",
    color: "#5a7a99",
    padding: "6px 14px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 500,
    fontFamily: "'Outfit',system-ui,sans-serif",
  },
  active: { background: "rgba(6,182,212,0.1)", color: "#06b6d4" },
  logoutBtn: {
    background: "transparent",
    border: "1px solid #1e2d45",
    color: "#5a7a99",
    padding: "5px 12px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontFamily: "'Outfit',system-ui,sans-serif",
  },
};
