import React from 'react';
import StatsCard from './StatsCard';

export default function CommandCenter({ meetings, onSelectMeeting, onNavigateToProcess, onNavigateToMemory }) {
  const totalMeetings = meetings.length;
  
  let totalDecisions = 0;
  let totalActionItems = 0;
  let totalRisks = 0;

  meetings.forEach(m => {
    totalDecisions += (m.decisions || []).length;
    totalActionItems += (m.action_items || []).length;
    totalRisks += (m.risks || []).length;
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Meeting Command Center</h1>
        <p className="page-desc">Real-time AI Chief of Staff executive overview and organization intelligence</p>
      </div>

      <div className="stats-grid">
        <StatsCard 
          title="Meetings Processed" 
          value={totalMeetings} 
          icon="📊" 
          color="99, 102, 241"
          subtitle="Indexed in Qdrant Vector DB"
        />
        <StatsCard 
          title="Decisions Captured" 
          value={totalDecisions} 
          icon="⚡" 
          color="16, 185, 129" 
          subtitle="Validated & Executed"
        />
        <StatsCard 
          title="Open Action Items" 
          value={totalActionItems} 
          icon="🎯" 
          color="245, 158, 11" 
          subtitle="Tracked Across Teams"
        />
        <StatsCard 
          title="Risks Identified" 
          value={totalRisks} 
          icon="🛡️" 
          color="244, 63, 94" 
          subtitle="Blockers & Dependencies"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff' }}>Recent Processed Meetings</h2>
            <button className="btn-primary" onClick={onNavigateToProcess} id="cmd-btn-process-new">
              + Process New Meeting
            </button>
          </div>

          {meetings.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📋</div>
              <h3 style={{ fontSize: '1.1rem', color: '#ffffff', marginBottom: '6px' }}>No meetings processed yet</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '20px' }}>
                Paste a meeting transcript to run the Lyzr Chief of Staff Agent & store vector memory.
              </p>
              <button className="btn-primary" onClick={onNavigateToProcess} id="empty-state-process">
                Process First Meeting
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {meetings.map((m) => (
                <div 
                  key={m.meeting_id} 
                  className="glass-panel" 
                  style={{ 
                    padding: '18px', 
                    cursor: 'pointer',
                    background: 'rgba(255, 255, 255, 0.02)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                  onClick={() => onSelectMeeting(m)}
                >
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#ffffff', marginBottom: '4px' }}>
                      {m.title}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWdith: '600px' }}>
                      {(m.executive_summary || '').substring(0, 110)}...
                    </p>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                      <span className="badge badge-low">Decisions: {m.decisions?.length || 0}</span>
                      <span className="badge badge-medium">Action Items: {m.action_items?.length || 0}</span>
                      <span className="badge badge-high">Risks: {m.risks?.length || 0}</span>
                    </div>
                  </div>
                  <button className="btn-secondary" style={{ whiteSpace: 'nowrap' }}>
                    View Intelligence →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>Organizational Intelligence</h2>
          
          <div style={{ background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '16px', borderRadius: '12px' }}>
            <h3 style={{ fontSize: '0.92rem', color: '#a5b4fc', fontWeight: '700', marginBottom: '6px' }}>
              🧠 Qdrant Vector Memory Active
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              All extracted decisions, action items, and transcripts are indexed into Qdrant for fast semantic retrieval.
            </p>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Ask cross-meeting executive questions using grounded Groq RAG.
            </p>
            <button className="btn-primary" style={{ width: '100%' }} onClick={onNavigateToMemory} id="cmd-btn-ask-memory">
              Ask Organizational Memory →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
