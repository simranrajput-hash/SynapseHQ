import React, { useState } from 'react';

export default function ExecutionTrace({ traceData }) {
  const [isOpen, setIsOpen] = useState(true);

  if (!traceData || !traceData.steps) return null;

  return (
    <div className="glass-panel" style={{ padding: '20px', marginTop: '24px' }}>
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          cursor: 'pointer' 
        }}
        onClick={() => setIsOpen(!isOpen)}
        id="toggle-execution-trace"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
          </svg>
          <span style={{ fontWeight: '700', fontSize: '1rem', color: '#ffffff' }}>
            AI Agent Execution Trace
          </span>
          <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc' }}>
            ID: {traceData.trace_id || 'trace_active'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Total Latency: <strong>{traceData.total_latency_ms || 0} ms</strong>
          </span>
          <svg 
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className="trace-log-container" style={{ marginTop: '16px' }}>
          {traceData.steps.map((step, idx) => (
            <div key={idx} className="trace-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: step.status === 'completed' ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
                  {step.status === 'completed' ? '✓' : '●'}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', width: '75px' }}>
                  Step {step.step_id}
                </span>
                <span style={{ 
                  background: 'rgba(255, 255, 255, 0.06)', 
                  padding: '2px 8px', 
                  borderRadius: '4px', 
                  fontSize: '0.75rem',
                  color: 'var(--accent-cyan)',
                  fontWeight: '600'
                }}>
                  {step.component}
                </span>
                <span style={{ color: '#e5e7eb', fontSize: '0.85rem' }}>
                  {step.message}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                <span>+{step.latency_ms} ms</span>
                <span style={{ 
                  color: step.status === 'completed' ? 'var(--accent-emerald)' : 'var(--accent-amber)',
                  fontWeight: '600',
                  textTransform: 'uppercase'
                }}>
                  {step.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
