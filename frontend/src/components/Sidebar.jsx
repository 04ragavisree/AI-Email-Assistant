import React from 'react';

export default function Sidebar() {
  return (
    <div className="glass-panel sidebar">
      <h1>AI Email Assistant</h1>
      
      <div className="nav-links">
        <div className="nav-item active">
          Dashboard
        </div>
        <div className="nav-item">
          Compose
        </div>
        <div className="nav-item">
          Settings
        </div>
      </div>
      
      <div style={{ marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Powered by Qwen 2.5
      </div>
    </div>
  );
}
