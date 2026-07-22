import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CommandCenter from './components/CommandCenter';
import ProcessMeeting from './components/ProcessMeeting';
import OrganizationalMemory from './components/OrganizationalMemory';
import { listMeetings } from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState('command-center');
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);

  const fetchMeetingsList = async () => {
    try {
      const data = await listMeetings();
      setMeetings(data.meetings || []);
      setBackendOnline(true);
    } catch (err) {
      console.warn('Backend API connection check failed:', err);
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    fetchMeetingsList();
  }, [activeTab]);

  const handleSelectMeeting = (mtg) => {
    setSelectedMeeting(mtg);
    setActiveTab('process-meeting');
  };

  const handleMeetingProcessed = (newRecord) => {
    setMeetings((prev) => [newRecord, ...prev]);
    setSelectedMeeting(newRecord);
  };

  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="main-content">
        {!backendOnline && (
          <div style={{ background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', color: 'var(--accent-amber)', padding: '12px 20px', borderRadius: '12px', marginBottom: '20px', fontSize: '0.88rem' }}>
            ⚠️ Backend server not detected at http://localhost:8000. Make sure to run the FastAPI backend command.
          </div>
        )}

        {activeTab === 'command-center' && (
          <CommandCenter 
            meetings={meetings} 
            onSelectMeeting={handleSelectMeeting}
            onNavigateToProcess={() => { setSelectedMeeting(null); setActiveTab('process-meeting'); }}
            onNavigateToMemory={() => setActiveTab('org-memory')}
          />
        )}

        {activeTab === 'process-meeting' && (
          <ProcessMeeting 
            selectedMeeting={selectedMeeting} 
            onMeetingProcessed={handleMeetingProcessed}
          />
        )}

        {activeTab === 'org-memory' && (
          <OrganizationalMemory />
        )}
      </main>
    </div>
  );
}
