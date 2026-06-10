import React, { useState, useRef, useEffect } from 'react';

export default function ChatPanel({ selectedEmail }) {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I am your AI Email Assistant. Select an email from the inbox, or ask me something.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSummarize = async () => {
    if (!selectedEmail) return;
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: `Summarize this email: ${selectedEmail.subject}` }]);
    
    try {
      const res = await fetch('http://localhost:5000/api/emails/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: selectedEmail.body })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.summary || data.error }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Failed to summarize email.' }]);
    }
    setLoading(false);
  };

  const handleDraftReply = async () => {
    if (!selectedEmail) return;
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', content: `Draft a reply to: ${selectedEmail.subject}` }]);
    
    try {
      const res = await fetch('http://localhost:5000/api/emails/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: selectedEmail.body, instructions: "Draft a polite reply." })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: `Draft Reply:\n\n${data.draft || data.error}` }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Failed to draft reply.' }]);
    }
    setLoading(false);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMsg })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.response || data.error }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Failed to connect to AI server.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel center-panel">
      <div className="panel-header">
        <span>AI Assistant</span>
        {selectedEmail && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="refresh-btn" onClick={handleSummarize} disabled={loading}>Summarize</button>
            <button className="refresh-btn" onClick={handleDraftReply} disabled={loading}>Draft Reply</button>
          </div>
        )}
      </div>

      <div className="chat-history">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="chat-message ai">
            Thinking...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <input 
          type="text" 
          className="chat-input" 
          placeholder="Ask the AI anything..." 
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
        />
        <button className="send-btn" onClick={handleSend} disabled={loading}>
          ➤
        </button>
      </div>
    </div>
  );
}
