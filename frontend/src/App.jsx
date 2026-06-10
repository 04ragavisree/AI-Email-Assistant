import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatPanel from './components/ChatPanel';
import InboxPanel from './components/InboxPanel';
import './index.css';

function App() {
  const [emails, setEmails] = useState([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);

  const fetchEmails = async () => {
    setLoadingEmails(true);
    try {
      const res = await fetch('http://localhost:5000/api/emails');
      const data = await res.json();
      setEmails(data.emails || []);
    } catch (err) {
      console.error("Failed to fetch emails:", err);
    }
    setLoadingEmails(false);
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  return (
    <div className="app-container">
      <Sidebar />
      <ChatPanel selectedEmail={selectedEmail} />
      <InboxPanel 
        emails={emails} 
        loading={loadingEmails} 
        onRefresh={fetchEmails} 
        onSelectEmail={setSelectedEmail}
        selectedEmailId={selectedEmail?.id}
      />
    </div>
  );
}

export default App;
