import React, { useState, useEffect } from 'react';
import { FileText, List, Code, Loader2, ChevronDown, ChevronUp, AlertCircle, Clock, CheckCircle2, RefreshCw } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api';

function App() {
  const [input, setInput] = useState('');
  const [outputType, setOutputType] = useState('tasks');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const response = await fetch(`${API_BASE_URL}/history?limit=10`);
      const data = await response.json();
      
      if (data.success) {
        setHistory(data.data);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const analyzeInput = async () => {
    if (!input.trim()) {
      setError('Proszę wprowadzić opis zadania');
      return;
    }

    if (input.length < 10) {
      setError('Opis musi mieć minimum 10 znaków');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          input: input,
          output_type: outputType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Błąd podczas analizy');
      }

      if (data.success) {
        setResult(data.data.result);
        await loadHistory();
      } else {
        throw new Error(data.message || 'Nieoczekiwany błąd');
      }
      
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Wystąpił błąd podczas analizy. Sprawdź czy backend działa na localhost:8080');
    } finally {
      setLoading(false);
    }
  };

  const loadAnalysisDetails = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/analysis/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setInput(data.data.input);
        setOutputType(data.data.output_type);
        setResult(data.data.result);
        setShowHistory(false);
      }
    } catch (err) {
      console.error('Failed to load analysis:', err);
      setError('Nie udało się załadować szczegółów analizy');
    }
  };

  const outputTypes = [
    { value: 'tasks', label: 'Lista zadań', icon: List },
    { value: 'stories', label: 'User Stories', icon: FileText },
    { value: 'technical', label: 'Plan techniczny', icon: Code }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Smart Brief Generator</h1>
          <p className="text-slate-300">Przekształć chaotyczny opis w uporządkowany plan działania</p>
          <div className="mt-2 flex items-center justify-center gap-2 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-slate-400">Połączono z Laravel Backend</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
              <label className="block text-white font-semibold mb-3">
                Wklej opis zadania, mail od klienta lub pomysł
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Np. Klient chce system do zarządzania zamówieniami, ma 3 sklepy, potrzebuje integracji z magazynem, musi być gotowe na Q2..."
                className="w-full h-48 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
              <div className="mt-2 text-right text-sm text-slate-400">
                {input.length} / 5000 znaków
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20">
              <label className="block text-white font-semibold mb-3">Typ wyjścia</label>
              <div className="grid grid-cols-3 gap-3">
                {outputTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      onClick={() => setOutputType(type.value)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        outputType === type.value
                          ? 'bg-purple-600 border-purple-400 text-white'
                          : 'bg-white/5 border-white/20 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-6 h-6 mx-auto mb-2" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={analyzeInput}
              disabled={loading || !input.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-4 rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analizuję przez Laravel Backend...
                </>
              ) : (
                'Analizuj i generuj plan'
              )}
            </button>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-200 font-semibold">Błąd</p>
                  <p className="text-red-300 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20 space-y-6">
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle2 className="w-5 h-5" />
                  <h2 className="text-xl font-bold text-white">Wyniki analizy</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-purple-300 mb-2">📋 Podsumowanie</h3>
                    <p className="text-slate-200 bg-white/5 p-4 rounded-lg">{result.summary}</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-purple-300 mb-2">✅ Zadania</h3>
                    <ul className="space-y-2">
                      {result.tasks.map((task, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-white/5 p-3 rounded-lg">
                          <span className="text-purple-400 font-bold">{idx + 1}.</span>
                          <span className="text-slate-200">{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-purple-300 mb-2">❓ Pytania</h3>
                    <ul className="space-y-2">
                      {result.questions.map((q, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-white/5 p-3 rounded-lg">
                          <span className="text-yellow-400">•</span>
                          <span className="text-slate-200">{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-purple-300 mb-2">⚠️ Ryzyka</h3>
                    <ul className="space-y-2">
                      {result.risks.map((risk, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-white/5 p-3 rounded-lg">
                          <span className="text-red-400">!</span>
                          <span className="text-slate-200">{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* History Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-white/20 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-300" />
                  <h2 className="text-lg font-bold text-white">Historia</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={loadHistory}
                    disabled={loadingHistory}
                    className="text-slate-300 hover:text-white disabled:opacity-50"
                    title="Odśwież historię"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingHistory ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="text-slate-300 hover:text-white"
                  >
                    {showHistory ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {showHistory && (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {loadingHistory ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-purple-400" />
                      <p className="text-slate-400 text-sm mt-2">Ładowanie historii...</p>
                    </div>
                  ) : history.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-slate-400 text-sm">Brak historii</p>
                      <p className="text-slate-500 text-xs mt-1">Wykonaj pierwszą analizę</p>
                    </div>
                  ) : (
                    <>
                      {history.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => loadAnalysisDetails(item.id)}
                          className="w-full text-left bg-white/5 hover:bg-white/10 p-3 rounded-lg border border-white/10 transition-all"
                        >
                          <p className="text-slate-200 text-sm mb-1 line-clamp-2">{item.input}</p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-purple-300">
                              {outputTypes.find(t => t.value === item.output_type)?.label}
                            </span>
                            <span className="text-xs text-slate-400">
                              {new Date(item.created_at).toLocaleDateString('pl-PL', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </button>
                      ))}
                      <div className="pt-2 text-center">
                        <p className="text-xs text-slate-500">
                          Historia przechowywana w Laravel + SQLite
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Backend Status */}
            <div className="mt-4 bg-white/5 backdrop-blur-lg rounded-lg p-4 border border-white/10">
              <h3 className="text-sm font-semibold text-white mb-2">Status Backend</h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">API URL:</span>
                  <span className="text-purple-300">localhost:8080</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Framework:</span>
                  <span className="text-purple-300">Laravel</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Database:</span>
                  <span className="text-purple-300">SQLite</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">AI Model:</span>
                  <span className="text-purple-300">OpenAI GPT-4</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;