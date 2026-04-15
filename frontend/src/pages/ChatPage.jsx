import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    socket.emit('join_room', 'support_ADMIN');

    socket.on('receive_message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off('receive_message');
    };
  }, []);

  const sendMessage = (e) => {
    e.preventDefault();
    if (input.trim()) {
      const msgData = {
        room: 'support_ADMIN',
        text: input,
        senderName: 'You (Guest)',
        time: new Date().toLocaleTimeString(),
      };
      
      socket.emit('send_message', msgData);
      setMessages((prev) => [...prev, msgData]);
      setInput('');
    }
  };

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}>
      <h2 className="mb-2">Admin Live Support</h2>
      
      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', color: 'var(--text-secondary)' }}>No messages yet. Say hello!</div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} style={{ 
                alignSelf: msg.senderName.includes('You') ? 'flex-end' : 'flex-start',
                backgroundColor: msg.senderName.includes('You') ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                padding: '0.75rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                maxWidth: '70%'
              }}>
                <div style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '0.25rem' }}>{msg.senderName}</div>
                <div>{msg.text}</div>
              </div>
            ))
          )}
        </div>
        
        <form onSubmit={sendMessage} style={{ padding: '1.5rem', borderTop: '1px solid #e0e0e0', display: 'flex', gap: '1rem' }}>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="form-control" 
            style={{ marginBottom: 0 }}
            placeholder="Type your message..." 
          />
          <button type="submit" className="btn-primary">Send</button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
