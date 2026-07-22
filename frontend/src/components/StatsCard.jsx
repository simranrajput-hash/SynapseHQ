import React from 'react';

export default function StatsCard({ title, value, icon, color, subtitle }) {
  return (
    <div className="glass-panel stat-card">
      <div 
        className="stat-icon" 
        style={{ 
          background: `rgba(${color}, 0.12)`, 
          color: `rgb(${color})`,
          border: `1px solid rgba(${color}, 0.25)` 
        }}
      >
        {icon}
      </div>
      <div>
        <div className="stat-number">{value}</div>
        <div className="stat-label">{title}</div>
        {subtitle && <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '2px' }}>{subtitle}</div>}
      </div>
    </div>
  );
}
