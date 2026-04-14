import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = "http://localhost:3001/api";

function App() {
  const [file, setFile] = useState(null);
  const [buttons, setButtons] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, processing, success, error
  const [resultUrl, setResultUrl] = useState(null);

  // Carregar botões do backend ao iniciar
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

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResultUrl(null);
    setStatus('idle');
  };

  const processFile = async (buttonId) => {
    if (!file) return alert("Por favor, seleciona um ficheiro primeiro!");

    setStatus('processing');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_BASE}/process/${buttonId}`, formData);
      setResultUrl(`http://localhost:3001${res.data.downloadUrl}`);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
      alert("Ocorreu um erro no processamento.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">
            ScriptFlow
          </h1>
          <p className="text-slate-400 text-lg">Processamento seguro de ficheiros via scripts Linux</p>
        </header>

        <main className="grid gap-8">
          
          {/* 1. Área de Upload */}
          <section className="bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-2xl p-10 text-center transition-all hover:border-blue-500/50">
            <input 
              type="file" 
              id="fileInput" 
              className="hidden" 
              onChange={handleFileChange} 
            />
            <label htmlFor="fileInput" className="cursor-pointer group">
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📁</div>
              <p className="text-xl font-medium">
                {file ? file.name : "Arrasta o ficheiro ou clica aqui"}
              </p>
              {file && <p className="text-sm text-blue-400 mt-2">Ficheiro pronto para processar</p>}
            </label>
          </section>

          {/* 2. Botões Dinâmicos */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
              Ações Disponíveis
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {buttons.map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => processFile(btn.id)}
                  disabled={status === 'processing' || !file}
                  className="bg-slate-800 border border-slate-700 p-4 rounded-xl hover:bg-blue-600 hover:border-blue-400 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group text-left"
                >
                  <span className="block font-bold text-lg">{btn.name}</span>
                  <span className="text-xs text-slate-400 group-hover:text-blue-100 uppercase tracking-widest">Executar Script</span>
                </button>
              ))}
            </div>
          </section>

          {/* 3. Status e Download */}
          {status !== 'idle' && (
            <section className="mt-4 p-6 rounded-2xl bg-slate-800/80 backdrop-blur-sm border border-slate-700 animate-in fade-in slide-in-from-bottom-4">
              {status === 'processing' && (
                <div className="flex items-center gap-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                  <p className="text-lg">A enviar para a VM e a processar... Aguarda.</p>
                </div>
              )}

              {status === 'success' && resultUrl && (
                <div className="flex flex-col items-center">
                  <p className="text-emerald-400 font-bold text-xl mb-4 text-center">✨ Processamento Concluído!</p>
                  <a 
                    href={resultUrl} 
                    className="w-full md:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black py-4 px-10 rounded-full transition-all transform hover:scale-105 text-center"
                    download
                  >
                    DESCARREGAR RESULTADO
                  </a>
                </div>
              )}
            </section>
          )}
        </main>

        <footer className="mt-20 text-center text-slate-500 text-sm">
          ScriptFlow Engine v1.0 • Execução Segura em VM Isolada
        </footer>
      </div>
    </div>
  );
}

export default App;