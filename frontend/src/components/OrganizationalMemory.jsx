import React, { useState } from 'react';
import { searchMemory } from '../api';

const SUGGESTED_QUESTIONS = [
  "Why was Project Nova postponed, what is the current risk, and who is responsible for unresolved work?",
  "What decisions were made about the product launch?",
  "Who owns unresolved action items?",
  "What risks have been discussed?"
];

export default function OrganizationalMemory() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [showSources, setShowSources] = useState(true);

  const handleSearch = async (searchQuery) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    setQuery(q);
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const data = await searchMemory(q);
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Failed to search organizational memory.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Ask your organization's memory</h1>
        <p className="page-desc">Grounded Groq RAG synthesis powered by cross-meeting Qdrant vector memory</p>
      </div>

      <div className="glass-panel" style={{ padding: '28px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <input 
            type="text" 
            className="input-field"
            placeholder="Ask anything across all processed company meetings..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            id="input-memory-query"
          />
          <button 
            className="btn-primary" 
            onClick={() => handleSearch()} 
            disabled={loading}
            id="btn-search-memory"
            style={{ whiteSpace: 'nowrap' }}
          >
            {loading ? 'Searching Qdrant...' : '🔍 Search Memory'}
          </button>
        </div>

        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Suggested Queries:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button 
                key={idx} 
                className="btn-secondary" 
                onClick={() => handleSearch(q)}
                id={`btn-suggested-query-${idx}`}
                style={{ textAlign: 'left', fontSize: '0.82rem' }}
              >
                💡 {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '16px', borderRadius: '12px', color: 'var(--accent-rose)', marginBottom: '24px' }}>
          ⚠️ {error}
        </div>
      )}

      {response && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Grounded Answer Card */}
          <div className="glass-panel" style={{ padding: '28px', borderLeft: '4px solid var(--primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem' }}>🤖</span>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Grounded Executive Answer</h2>
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>
                    Synthesized from {response.retrieval_count} Qdrant memory vectors
                  </span>
                </div>
              </div>

              <span className="badge badge-low" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)' }}>
                Groq / Llama Grounded RAG
              </span>
            </div>

            <div style={{ color: '#f3f4f6', fontSize: '0.98rem', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>
              {response.grounded_answer}
            </div>
          </div>

          {/* Qdrant Vector Context Sources */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <div 
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => setShowSources(!showSources)}
              id="toggle-qdrant-sources"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.2rem' }}>💾</span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ffffff' }}>
                  Retrieved Qdrant Sources ({response.sources?.length || 0})
                </h3>
              </div>
              <button className="btn-secondary" style={{ fontSize: '0.8rem' }}>
                {showSources ? 'Hide Sources' : 'Show Sources'}
              </button>
            </div>

            {showSources && (
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {response.sources.map((src, idx) => (
                  <div key={idx} className="source-card">
                    <div className="source-header">
                      <span>📄 {src.meeting_title}</span>
                      <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)' }}>
                        Cosine Score: {src.similarity_score}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      "{src.snippet}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
