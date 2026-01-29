'use client';

import { useState } from 'react';

interface ComparisonStats {
  totalProduction: number;
  totalHomologation: number;
  missingCount: number;
  duplicateCount: number;
  matchedCount: number;
  onlyInHomologCount: number;
}

interface MissingUrl {
  slug: string;
  productionUrl: string;
}

interface DuplicateUrl {
  slug: string;
  homologUrl: string;
  productionUrl?: string;
  basePath?: string;
}

interface OnlyInHomologUrl {
  slug: string;
  homologUrl: string;
}

interface ComparisonResults {
  missing: MissingUrl[];
  duplicates: DuplicateUrl[];
  onlyInHomolog: OnlyInHomologUrl[];
}

export default function Home() {
  const [productionUrl, setProductionUrl] = useState('');
  const [homologationUrl, setHomologationUrl] = useState('');
  const [useMultipleProd, setUseMultipleProd] = useState(false);
  const [useMultipleHomolog, setUseMultipleHomolog] = useState(false);
  const [prodCount, setProdCount] = useState(1);
  const [homologCount, setHomologCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<ComparisonStats | null>(null);
  const [results, setResults] = useState<ComparisonResults | null>(null);
  const [excelData, setExcelData] = useState<string>('');
  const [filename, setFilename] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'missing' | 'onlyInHomolog' | 'duplicates'>('missing');
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const handleCompare = async () => {
    if (!productionUrl || !homologationUrl) {
      setError('Por favor, preencha ambas as URLs');
      return;
    }

    setLoading(true);
    setError('');
    setStats(null);
    setResults(null);

    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productionUrl,
          homologationUrl,
          useMultipleProd,
          useMultipleHomolog,
          prodCount,
          homologCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao comparar sitemaps');
      }

      setStats(data.stats);
      setResults(data.results);
      setExcelData(data.excel);
      setFilename(data.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!excelData) return;

    const binaryString = atob(excelData);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `comparacao-sitemaps-${Date.now()}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackLoading(true);
    setFeedbackSuccess(false);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: feedbackName,
          email: feedbackEmail,
          subject: feedbackSubject,
          message: feedbackMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao enviar mensagem');
      }

      setFeedbackSuccess(true);
      setFeedbackName('');
      setFeedbackEmail('');
      setFeedbackSubject('');
      setFeedbackMessage('');
      setTimeout(() => {
        setShowFeedback(false);
        setFeedbackSuccess(false);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar mensagem');
    } finally {
      setFeedbackLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-indigo-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-20"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold gradient-text mb-3 drop-shadow-lg">
            Comparador de Sitemaps
          </h1>
          <p className="text-lg text-gray-300">
            Compare sitemaps entre produção e homologação por slug
          </p>
          <p className="text-sm text-green-400 mt-2 font-medium">
            ✓ Funciona com qualquer tipo de sitemap (posts, páginas, produtos, qualquer CPT)
          </p>
        </div>

        <div className="glass-dark rounded-2xl p-8 shadow-glow-lg mb-6 border border-white/10">
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label
                  htmlFor="production-url"
                  className="block text-sm font-semibold text-gray-300"
                >
                  URL do Sitemap - Produção
                </label>
                <input
                  id="production-url"
                  type="url"
                  value={productionUrl}
                  onChange={(e) => setProductionUrl(e.target.value)}
                  placeholder="https://site-producao.com/post-sitemap.xml"
                  className="w-full px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition shadow-sm text-gray-100 placeholder:text-gray-500"
                  disabled={loading}
                />
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="multiple-prod"
                    checked={useMultipleProd}
                    onChange={(e) => setUseMultipleProd(e.target.checked)}
                    className="w-5 h-5 text-blue-500 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer bg-gray-800 border-gray-700"
                    disabled={loading}
                  />
                  <label htmlFor="multiple-prod" className="text-sm text-gray-300 cursor-pointer">
                    Múltiplos sitemaps
                  </label>
                  {useMultipleProd && (
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={prodCount}
                      onChange={(e) => setProdCount(parseInt(e.target.value) || 1)}
                      className="w-20 px-3 py-1.5 bg-gray-800/80 border border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-100"
                      disabled={loading}
                    />
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <label
                  htmlFor="homologation-url"
                  className="block text-sm font-semibold text-gray-300"
                >
                  URL do Sitemap - Homologação
                </label>
                <input
                  id="homologation-url"
                  type="url"
                  value={homologationUrl}
                  onChange={(e) => setHomologationUrl(e.target.value)}
                  placeholder="https://site-homologacao.com/post-sitemap.xml"
                  className="w-full px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition shadow-sm text-gray-100 placeholder:text-gray-500"
                  disabled={loading}
                />
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="multiple-homolog"
                    checked={useMultipleHomolog}
                    onChange={(e) => setUseMultipleHomolog(e.target.checked)}
                    className="w-5 h-5 text-blue-500 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer bg-gray-800 border-gray-700"
                    disabled={loading}
                  />
                  <label htmlFor="multiple-homolog" className="text-sm text-gray-300 cursor-pointer">
                    Múltiplos sitemaps
                  </label>
                  {useMultipleHomolog && (
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={homologCount}
                      onChange={(e) => setHomologCount(parseInt(e.target.value) || 1)}
                      className="w-20 px-3 py-1.5 bg-gray-800/80 border border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-100"
                      disabled={loading}
                    />
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/30 border-l-4 border-red-500 text-red-300 px-4 py-3 rounded-lg shadow-sm backdrop-blur-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleCompare}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-glow-purple transform hover:scale-[1.02] disabled:transform-none"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processando...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Comparar Sitemaps
                </>
              )}
            </button>
          </div>
        </div>

        {stats && (
          <>
            <div className="glass-dark rounded-2xl p-8 shadow-glow-lg mb-6 border border-white/10">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-100">
                  Resultados da Comparação
                </h2>
                <button
                  onClick={handleDownload}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white font-semibold py-3 px-6 rounded-xl transition duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Baixar Excel
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="glass-light bg-blue-900/30 p-6 rounded-xl text-center border border-blue-500/30 shadow-md">
                  <div className="text-3xl font-bold text-blue-400 mb-2">
                    {stats.totalProduction}
                  </div>
                  <div className="text-sm font-medium text-gray-300">Produção</div>
                </div>
                <div className="glass-light bg-purple-900/30 p-6 rounded-xl text-center border border-purple-500/30 shadow-md">
                  <div className="text-3xl font-bold text-purple-400 mb-2">
                    {stats.totalHomologation}
                  </div>
                  <div className="text-sm font-medium text-gray-300">Homologação</div>
                </div>
                <div className="glass-light bg-green-900/30 p-6 rounded-xl text-center border border-green-500/30 shadow-md">
                  <div className="text-3xl font-bold text-green-400 mb-2">
                    {stats.matchedCount}
                  </div>
                  <div className="text-sm font-medium text-gray-300">Correspondentes</div>
                </div>
                <div className="glass-light bg-red-900/30 p-6 rounded-xl text-center border border-red-500/30 shadow-md">
                  <div className="text-3xl font-bold text-red-400 mb-2">
                    {stats.missingCount}
                  </div>
                  <div className="text-sm font-medium text-gray-300">Faltando no Homolog</div>
                </div>
                <div className="glass-light bg-orange-900/30 p-6 rounded-xl text-center border border-orange-500/30 shadow-md">
                  <div className="text-3xl font-bold text-orange-400 mb-2">
                    {stats.onlyInHomologCount}
                  </div>
                  <div className="text-sm font-medium text-gray-300">Só no Homolog</div>
                </div>
                <div className="glass-light bg-yellow-900/30 p-6 rounded-xl text-center border border-yellow-500/30 shadow-md">
                  <div className="text-3xl font-bold text-yellow-400 mb-2">
                    {stats.duplicateCount}
                  </div>
                  <div className="text-sm font-medium text-gray-300">Duplicatas</div>
                </div>
              </div>
            </div>

            {results && (
              <div className="glass-dark rounded-2xl border border-white/10 shadow-glow-lg mb-6 overflow-hidden">
                <div className="flex border-b border-white/10 bg-gray-900/50">
                  <button
                    onClick={() => setActiveTab('missing')}
                    className={`flex-1 py-4 px-6 text-sm font-semibold transition ${
                      activeTab === 'missing'
                        ? 'bg-red-600 text-white shadow-md'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-300'
                    }`}
                  >
                    Faltando no Homolog ({results.missing.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('onlyInHomolog')}
                    className={`flex-1 py-4 px-6 text-sm font-semibold transition ${
                      activeTab === 'onlyInHomolog'
                        ? 'bg-orange-600 text-white shadow-md'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-300'
                    }`}
                  >
                    Apenas no Homolog ({results.onlyInHomolog.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('duplicates')}
                    className={`flex-1 py-4 px-6 text-sm font-semibold transition ${
                      activeTab === 'duplicates'
                        ? 'bg-yellow-600 text-white shadow-md'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-300'
                    }`}
                  >
                    Duplicatas (-2) ({results.duplicates.length})
                  </button>
                </div>

                <div className="p-6 max-h-96 overflow-y-auto bg-gray-900/30">
                  {activeTab === 'missing' && (
                    <div className="space-y-3">
                      {results.missing.length === 0 ? (
                        <p className="text-gray-400 text-center py-8">Nenhuma URL faltando</p>
                      ) : (
                        results.missing.map((item, index) => (
                          <div key={index} className="glass-light bg-red-900/20 p-4 rounded-xl border border-red-500/30 shadow-sm">
                            <div className="font-semibold text-red-300 mb-1">{item.slug}</div>
                            <div className="text-sm text-red-400 truncate">{item.productionUrl}</div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'onlyInHomolog' && (
                    <div className="space-y-3">
                      {results.onlyInHomolog.length === 0 ? (
                        <p className="text-gray-400 text-center py-8">Nenhuma URL exclusiva do homolog</p>
                      ) : (
                        results.onlyInHomolog.map((item, index) => (
                          <div key={index} className="glass-light bg-orange-900/20 p-4 rounded-xl border border-orange-500/30 shadow-sm">
                            <div className="font-semibold text-orange-300 mb-1">{item.slug}</div>
                            <div className="text-sm text-orange-400 truncate">{item.homologUrl}</div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'duplicates' && (
                    <div className="space-y-3">
                      {results.duplicates.length === 0 ? (
                        <p className="text-gray-400 text-center py-8">Nenhuma duplicata encontrada</p>
                      ) : (
                        results.duplicates.map((item, index) => (
                          <div key={index} className="glass-light bg-yellow-900/20 p-4 rounded-xl border border-yellow-500/30 shadow-sm">
                            <div className="font-semibold text-yellow-300 mb-1">{item.slug}</div>
                            <div className="text-sm text-yellow-400 mb-1">Base: {item.basePath}</div>
                            <div className="text-sm text-yellow-400 truncate mb-1">Homolog: {item.homologUrl}</div>
                            {item.productionUrl && (
                              <div className="text-sm text-yellow-400 truncate">Prod: {item.productionUrl}</div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex justify-between items-center gap-4">
          <div className="glass-dark rounded-xl p-6 shadow-glow flex-1 border border-white/10">
            <h3 className="text-lg font-semibold text-gray-100 mb-3">Como funciona</h3>
            <ul className="text-sm text-gray-300 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">✓</span>
                <span>Compara apenas o slug final de cada URL</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">✓</span>
                <span>Suporte para múltiplos sitemaps (post-sitemap1.xml, post-sitemap2.xml, etc.)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">✓</span>
                <span>Detecção inteligente de duplicatas (ignora anos e números grandes)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">✓</span>
                <span>Funciona com qualquer CPT (posts, páginas, produtos, etc.)</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => setShowFeedback(!showFeedback)}
            className="glass-dark rounded-xl p-6 shadow-glow hover:shadow-glow-lg transition-all transform hover:scale-105 border border-white/10"
          >
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <div className="text-sm font-semibold text-gray-300 mt-2">Feedback</div>
          </button>
        </div>

        {showFeedback && (
          <div className="glass-dark rounded-2xl p-8 shadow-glow-lg mt-6 border border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-100">Enviar Feedback</h3>
              <button
                onClick={() => setShowFeedback(false)}
                className="text-gray-400 hover:text-gray-200 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {feedbackSuccess ? (
              <div className="bg-green-900/30 border border-green-500/50 text-green-300 px-4 py-3 rounded-lg text-center backdrop-blur-sm">
                Mensagem enviada com sucesso! Obrigado pelo feedback.
              </div>
            ) : (
              <form onSubmit={handleFeedback} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={feedbackName}
                    onChange={(e) => setFeedbackName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-100 placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={feedbackEmail}
                    onChange={(e) => setFeedbackEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-100 placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Assunto
                  </label>
                  <input
                    type="text"
                    value={feedbackSubject}
                    onChange={(e) => setFeedbackSubject(e.target.value)}
                    required
                    placeholder="Ex: Bug encontrado / Sugestão de melhoria"
                    className="w-full px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-100 placeholder:text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Mensagem
                  </label>
                  <textarea
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    required
                    rows={5}
                    className="w-full px-4 py-3 bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none text-gray-100 placeholder:text-gray-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={feedbackLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition duration-200 shadow-lg hover:shadow-xl"
                >
                  {feedbackLoading ? 'Enviando...' : 'Enviar Mensagem'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
