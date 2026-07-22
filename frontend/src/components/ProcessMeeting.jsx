import React, { useState, useEffect } from 'react';
import ExecutionTrace from './ExecutionTrace';
import { processMeeting } from '../api';

const SAMPLE_1 = `Project Nova Launch Meeting - July 15

Arjun: We have decided to postpone the Project Nova launch from August 1 to August 15 because payment integration is incomplete.

Meera: I will complete the Razorpay integration by July 28.

Arjun: Rahul should finish security testing by August 2.

Meera: Our main risk is that payment gateway approval may be delayed.`;

const SAMPLE_2 = `Project Nova Follow-up - July 20

Arjun: The payment integration is progressing as planned.

Meera: Razorpay integration is approximately 80 percent complete.

Rahul: Security testing has started but we found an authentication vulnerability.

Arjun: Security must be resolved before the August 15 launch.

Rahul: I will fix the authentication vulnerability by August 5.`;

export default function ProcessMeeting({ selectedMeeting, onMeetingProcessed }) {
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0); // 1: Lyzr, 2: Intelligence, 3: Qdrant
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (selectedMeeting) {
      setTitle(selectedMeeting.title || '');
      setResult(selectedMeeting);
    }
  }, [selectedMeeting]);

  const handleLoadSample = (num) => {
    if (num === 1) {
      setTitle('Project Nova Launch Meeting - July 15');
      setTranscript(SAMPLE_1);
    } else {
      setTitle('Project Nova Follow-up - July 20');
      setTranscript(SAMPLE_2);
    }
    setResult(null);
    setError(null);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
      const reader = new FileReader();
      reader.onload = (event) => {
        setTranscript(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !transcript.trim()) {
      setError('Please provide both a meeting title and transcript.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    // Visible pipeline step updates
    setActiveStep(1); // Chief of Staff & Lyzr
    const stepTimer1 = setTimeout(() => setActiveStep(2), 1200); // Intelligence
    const stepTimer2 = setTimeout(() => setActiveStep(3), 2400); // Qdrant Memory

    try {
      const data = await processMeeting({ title, transcript });
      setResult(data);
      if (onMeetingProcessed) {
        onMeetingProcessed(data);
      }
    } catch (err) {
      setError(err.message || 'Error processing meeting transcript.');
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setLoading(false);
      setActiveStep(0);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Process Meeting Transcript</h1>
        <p className="page-desc">Orchestrate Lyzr Chief of Staff Agent analysis and persist vectors in Qdrant memory</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1.2fr' : '1fr', gap: '28px' }}>
        
        {/* Input Form Column */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Meeting Input</h2>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-secondary" onClick={() => handleLoadSample(1)} id="btn-sample-1">
                Load Sample 1
              </button>
              <button className="btn-secondary" onClick={() => handleLoadSample(2)} id="btn-sample-2">
                Load Sample 2
              </button>
              <label className="btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                📁 Upload .txt
                <input type="file" accept=".txt" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Meeting Title
              </label>
              <input 
                type="text" 
                className="input-field"
                placeholder="e.g. Project Nova Launch Meeting - July 15"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                id="input-meeting-title"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Meeting Transcript
              </label>
              <textarea 
                className="textarea-field"
                placeholder="Paste raw meeting transcript, notes, or conversation log..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                id="input-meeting-transcript"
              />
            </div>

            {error && (
              <div style={{ background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '12px', borderRadius: '8px', color: 'var(--accent-rose)', fontSize: '0.88rem' }}>
                ⚠️ {error}
              </div>
            )}

            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading}
              id="btn-process-chief-of-staff"
              style={{ width: '100%', marginTop: '8px' }}
            >
              {loading ? (
                <>
                  <span className="status-dot" style={{ background: '#ffffff', width: '6px', height: '6px' }}></span>
                  Processing with AI Chief of Staff...
                </>
              ) : (
                <>
                  ✨ Process with AI Chief of Staff
                </>
              )}
            </button>
          </form>
        </div>

        {/* Processing Pipeline & Results View */}
        <div>
          {loading && (
            <div className="pipeline-bar">
              <div className={`pipeline-step ${activeStep >= 1 ? 'active' : ''}`}>
                <span>🤖</span> Chief of Staff
              </div>
              <span className="pipeline-arrow">→</span>
              <div className={`pipeline-step ${activeStep >= 1 ? 'active' : ''}`}>
                <span>⚡</span> Lyzr Agent
              </div>
              <span className="pipeline-arrow">→</span>
              <div className={`pipeline-step ${activeStep >= 2 ? 'active' : ''}`}>
                <span>🧠</span> Intelligence
              </div>
              <span className="pipeline-arrow">→</span>
              <div className={`pipeline-step ${activeStep >= 3 ? 'completed' : ''}`}>
                <span>💾</span> Qdrant Memory
              </div>
            </div>
          )}

          {result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {result.orchestration_provider && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: result.lyzr_used ? 'rgba(99, 102, 241, 0.12)' : 'rgba(245, 158, 11, 0.12)', border: result.lyzr_used ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)', padding: '10px 16px', borderRadius: '10px', fontSize: '0.85rem' }}>
                  <span style={{ color: result.lyzr_used ? '#a5b4fc' : 'var(--accent-amber)', fontWeight: '600' }}>
                    Orchestration Provider: {result.orchestration_provider}
                  </span>
                  <span className="badge" style={{ background: result.lyzr_used ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)', color: result.lyzr_used ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
                    {result.lyzr_used ? '✓ Deployed Lyzr Agent' : '⚠️ Fallback Activated'}
                  </span>
                </div>
              )}

              {/* Executive Summary */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '1.2rem' }}>📝</span>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Executive Summary</h2>
                </div>
                <p style={{ color: '#e5e7eb', fontSize: '0.95rem', lineHeight: '1.6' }}>
                  {result.executive_summary}
                </p>
              </div>

              {/* Key Decisions */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '1.2rem' }}>⚡</span>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Key Decisions</h2>
                </div>
                <ul style={{ paddingLeft: '20px', color: '#e5e7eb', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(result.decisions || []).map((dec, idx) => (
                    <li key={idx} style={{ fontSize: '0.92rem' }}>{dec}</li>
                  ))}
                </ul>
              </div>

              {/* Action Items */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '1.2rem' }}>🎯</span>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Action Items</h2>
                </div>
                
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Owner</th>
                      <th>Deadline</th>
                      <th>Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(result.action_items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: '500' }}>{item.task}</td>
                        <td>
                          <span className="badge" style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#ffffff' }}>
                            👤 {item.owner}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{item.deadline}</td>
                        <td>
                          <span className={`badge badge-${(item.priority || 'medium').toLowerCase()}`}>
                            {item.priority || 'Medium'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Risks & Blockers */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '1.2rem' }}>🛡️</span>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Risks & Blockers</h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(result.risks || []).map((risk, idx) => (
                    <div key={idx} style={{ background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '10px 14px', borderRadius: '8px', color: '#fca5a5', fontSize: '0.9rem' }}>
                      ⚠️ {risk}
                    </div>
                  ))}
                </div>
              </div>

              {/* Execution Trace */}
              <ExecutionTrace traceData={result.trace} />

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
