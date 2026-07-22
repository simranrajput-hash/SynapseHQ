import React from 'react';

export default function Navbar({ activeTab, setActiveTab }) {
  return (
    <aside className="sidebar">
      <div className="brand-header">
        <div className="brand-logo">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div>
          <div className="brand-title">SynapseHQ</div>
          <div className="brand-subtitle">AI Chief of Staff</div>
        </div>
      </div>

      <nav>
        <ul className="nav-menu">
          <li 
            className={`nav-item ${activeTab === 'command-center' ? 'active' : ''}`}
            onClick={() => setActiveTab('command-center')}
            id="nav-command-center"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            Command Center
          </li>

          <li 
            className={`nav-item ${activeTab === 'process-meeting' ? 'active' : ''}`}
            onClick={() => setActiveTab('process-meeting')}
            id="nav-process-meeting"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
              <polyline points="2 17 12 22 22 17"></polyline>
              <polyline points="2 12 12 17 22 12"></polyline>
            </svg>
            Process Meeting
          </li>

          <li 
            className={`nav-item ${activeTab === 'org-memory' ? 'active' : ''}`}
            onClick={() => setActiveTab('org-memory')}
            id="nav-org-memory"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Organizational Memory
          </li>
        </ul>
      </nav>

      <div className="agent-status-badge">
        <div className="status-dot"></div>
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#ffffff' }}>Lyzr Agent Active</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Qdrant Memory Synced</div>
        </div>
      </div>
    </aside>
  );
}
