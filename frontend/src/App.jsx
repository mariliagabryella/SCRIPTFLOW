import React, { useState } from "react";
import Home from "./pages/Home";
import Admin from "./pages/Admin";

export default function App() {
  const [tab, setTab] = useState("user");

  return (
    <div className="app-shell">
      <nav className="app-nav">
        <div className="app-logo">Script<span>Flow</span></div>

        <div className="nav-tabs">
          <button
            className={`nav-tab ${tab === "user" ? "active" : ""}`}
            onClick={() => setTab("user")}
          >
            ⬡ Início
          </button>
          <button
            className={`nav-tab admin ${tab === "admin" ? "active" : ""}`}
            onClick={() => setTab("admin")}
          >
            ⚙ Admin
          </button>
        </div>

        <div style={{ width: 120 }} />
      </nav>

      {tab === "user"  && <Home />}
      {tab === "admin" && <Admin />}
    </div>
  );
}