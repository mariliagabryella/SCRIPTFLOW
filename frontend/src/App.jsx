import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = "http://localhost:3001/api";

function App() {
  const [file, setFile] = useState(null);
  const [buttons, setButtons] = useState([]);
  const [status, setStatus] = useState('idle');
  const [resultUrl, setResultUrl] = useState(null);
  const [activeTab, setActiveTab] = useState('user');
 

  // Estados para o Admin (Incluindo o novo campo de código)
  const [newName, setNewName] = useState('');
  const [newScript, setNewScript] = useState('');
  const [newCode, setNewCode] = useState('cat "$1" > "$2"'); // Código base padrão
 const [terminalOutput, setTerminalOutput] = useState("");
  useEffect(() => {
    fetchButtons();
  }, []);

  const fetchButtons = async () => {
    try {
      const res = await axios.get(`${API_BASE}/buttons`);
      setButtons(res.data);
    } catch (err) {
      console.error("Erro ao carregar botões", err);
    }
  };



// O segredo está neste "async" antes de (buttonId)
const handleProcess = async (buttonId) => { 
    if (!file) return alert("Seleciona um ficheiro primeiro!");
    
    setStatus('processing');
    setResultUrl(null);
    setTerminalOutput(""); // Limpa a consola para o novo processo

    const formData = new FormData();
    formData.append('file', file);

    try {
        // Agora o await já funciona aqui dentro!
        const res = await axios.post(`${API_BASE}/process/${buttonId}`, formData);
        
        setResultUrl(`http://localhost:3001${res.data.downloadUrl}`);
        setTerminalOutput(res.data.consoleLogs); // Mostra os logs da "consola linux"
        setStatus('success');
    } catch (err) {
        setStatus('error');
        // Se o backend enviar logs mesmo com erro, mostra-os
        if (err.response && err.response.data.consoleLogs) {
            setTerminalOutput(err.response.data.consoleLogs);
        }
    }
};

  const addBtn = async () => { 
    if(!newName || !newScript || !newCode) return alert("Preenche todos os campos!");
    
    try {
      await axios.post(`${API_BASE}/buttons`, { 
        name: newName, 
        script: newScript, 
        code: newCode, // Enviando o código do terminal
        id: Date.now().toString() 
      });
      setNewName(''); 
      setNewScript(''); 
      setNewCode('cat "$1" > "$2"');
      fetchButtons();
    } catch (err) {
      alert("Erro ao criar botão!");
    }
  };

  const deleteBtn = async (id) => {
    if(window.confirm("Apagar este comando?")) {
      await axios.delete(`${API_BASE}/buttons/${id}`);
      fetchButtons();
    }
  };

  return (
    <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', color: 'white', padding: '40px', fontFamily: 'sans-serif' }}>
      <nav style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '40px' }}>
        <button onClick={() => setActiveTab('user')} style={tabStyle(activeTab === 'user')}>Utilizador</button>
        <button onClick={() => setActiveTab('admin')} style={tabStyle(activeTab === 'admin', true)}>Admin</button>
      </nav>

      {activeTab === 'user' ? (
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '10px', background: 'linear-gradient(to right, #60a5fa, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ScriptFlow</h1>
          <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Processamento instantâneo de ficheiros</p>
          
          <div style={{ border: '2px dashed #334155', padding: '40px', borderRadius: '24px', marginBottom: '30px', backgroundColor: '#1e293b' }}>
            <input type="file" onChange={(e) => { setFile(e.target.files[0]); setStatus('idle'); }} />
            {file && <p style={{ marginTop: '15px', color: '#60a5fa', fontWeight: 'bold' }}>📄 {file.name}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            {buttons.map(btn => (
              <button key={btn.id} onClick={() => handleProcess(btn.id)} disabled={status === 'processing'} style={btnStyle}>
                {status === 'processing' ? '⚙️ A processar...' : btn.name}
              </button>
            ))}
          </div>

          {status === 'success' && resultUrl && (
            <div style={{ marginTop: '40px', padding: '20px', backgroundColor: '#064e3b', borderRadius: '15px', border: '1px solid #10b981' }}>
              <p style={{ marginBottom: '15px' }}>✨ Processamento concluído!</p>
              <a href={resultUrl} download style={downloadBtnStyle}>📥 DESCARREGAR RESULTADO</a>
            </div>
          )}
        </div>
      ) : (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '20px' }}>⚙️ Gestão de Comandos (Admin)</h2>
          
          <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '20px', marginBottom: '30px' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <input placeholder="Nome do Botão" value={newName} onChange={e => setNewName(e.target.value)} style={inputStyle} />
              <input placeholder="nome_ficheiro.sh" value={newScript} onChange={e => setNewScript(e.target.value)} style={inputStyle} />
            </div>
            
            <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '8px', fontWeight: 'bold' }}>EDITOR DE CÓDIGO BASH:</label>
            <textarea 
              value={newCode} 
              onChange={e => setNewCode(e.target.value)} 
              style={terminalStyle}
              spellCheck="false"
            />
            
            <button onClick={addBtn} style={{ width: '100%', marginTop: '15px', background: '#22c55e', border: 'none', color: 'white', padding: '15px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>
              CRIAR COMANDO
            </button>
          </div>

          <div style={{ display: 'grid', gap: '10px' }}>
            {buttons.map(btn => (
              <div key={btn.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: '#1e293b', borderRadius: '12px' }}>
                <span><strong>{btn.name}</strong> <code style={{ color: '#60a5fa', marginLeft: '10px' }}>{btn.script}</code></span>
                <button onClick={() => deleteBtn(btn.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Apagar</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Estilos
const tabStyle = (active, isAdmin) => ({
  padding: '12px 35px', borderRadius: '50px', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: '0.3s',
  backgroundColor: active ? (isAdmin ? '#ef4444' : '#2563eb') : '#1e293b', color: 'white'
});
const btnStyle = { padding: '20px', borderRadius: '15px', border: '1px solid #334155', backgroundColor: '#1e293b', color: 'white', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', transition: '0.2s' };
const inputStyle = { flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white', outline: 'none' };
const terminalStyle = { width: '100%', height: '150px', backgroundColor: '#000', color: '#00ff00', fontFamily: 'monospace', padding: '15px', borderRadius: '10px', border: '1px solid #334155', outline: 'none', boxSizing: 'border-box', fontSize: '14px' };
const downloadBtnStyle = { display: 'inline-block', backgroundColor: '#10b981', color: 'white', padding: '15px 40px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', transition: '0.3s' };

export default App;