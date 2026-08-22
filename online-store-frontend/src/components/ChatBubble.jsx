import React, { useState, useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import { MessageSquare, X, Send, User } from 'lucide-react';
import { useAuth, api } from '../context/AuthContext';

export default function ChatBubble() {
  const { user, token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  
  const connectionRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Connect to SignalR Hub
  useEffect(() => {
    if (!isOpen || !session) return;

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl("http://localhost:5265/hubs/chat", {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    newConnection.start()
      .then(() => {
        setConnected(true);
        connectionRef.current = newConnection;
        // Join the SignalR broadcast group for this session
        newConnection.invoke("JoinSession", session.chatSessionId);
      })
      .catch(err => {
        console.error("SignalR Connection Error: ", err);
      });

    newConnection.on("ReceiveMessage", (message) => {
      // Add incoming message to list if not already present
      setMessages(prev => {
        if (prev.some(m => m.chatMessageId === message.chatMessageId)) return prev;
        return [...prev, message];
      });
    });

    return () => {
      if (newConnection) {
        newConnection.off("ReceiveMessage");
        newConnection.stop();
      }
      setConnected(false);
    };
  }, [isOpen, session]);

  const handleOpenChat = async () => {
    setIsOpen(true);
    if (session) return;

    setLoading(true);
    try {
      // Find or create session (cached session ID in localStorage if guest)
      let storedSessId = localStorage.getItem('chatSessionId');
      const response = await api.post(`/Chat/session${storedSessId ? `?sessionId=${storedSessId}` : ''}`);
      const activeSession = response.data;
      setSession(activeSession);
      localStorage.setItem('chatSessionId', activeSession.chatSessionId);

      // Load previous message history
      const historyRes = await api.get(`/Chat/sessions/${activeSession.chatSessionId}/messages`);
      setMessages(historyRes.data);
    } catch (err) {
      console.error("Error opening chat session: ", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !session) return;

    const payload = {
      senderUserId: user ? user.id : null,
      message: inputText.trim()
    };

    setInputText('');

    try {
      // POST message to API (saves to DB and broadcasts via SignalR internally)
      await api.post(`/Chat/sessions/${session.chatSessionId}/messages`, payload);
    } catch (err) {
      console.error("Error sending message: ", err);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999 }}>
      
      {/* 1. Toggle Button */}
      {!isOpen && (
        <button
          onClick={handleOpenChat}
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-xl)',
            cursor: 'pointer',
            border: 'none',
            transition: 'var(--transition-smooth)'
          }}
          className="card-hover"
          title="Live Customer Support Chat"
        >
          <MessageSquare size={26} />
        </button>
      )}

      {/* 2. Floating Chat Window Box */}
      {isOpen && (
        <div className="glass-panel" style={{
          width: '350px',
          height: '460px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-2xl)',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--bg-secondary)'
        }}>
          {/* Header */}
          <div style={{
            padding: '1rem 1.25rem',
            background: 'var(--accent)',
            color: '#ffffff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Live Customer Support</span>
              <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                {connected ? '● Connected' : 'Connecting to agent...'}
              </span>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ color: '#ffffff', cursor: 'pointer', background: 'transparent' }}>
              <X size={20} />
            </button>
          </div>

          {/* Messages Body */}
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: 'var(--bg-primary)' }}>
            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4rem' }}>Loading support session...</p>
            ) : messages.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4rem', padding: '1rem' }}>
                👋 Hello! Type below to start talking to one of our active support agents.
              </div>
            ) : (
              messages.map((m) => {
                // Determine if sender is customer or support agent
                // Message from customer has null sender (if guest) or current logged-in user.id
                const isMyMessage = user 
                  ? m.senderUserId === user.id 
                  : m.senderUserId === null || m.senderUserId === session.userId;
                  
                return (
                  <div
                    key={m.chatMessageId}
                    style={{
                      alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isMyMessage ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <div style={{
                      padding: '0.6rem 0.85rem',
                      borderRadius: isMyMessage ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                      backgroundColor: isMyMessage ? 'var(--accent)' : 'var(--bg-tertiary)',
                      color: isMyMessage ? '#ffffff' : 'var(--text-primary)',
                      fontSize: '0.85rem',
                      lineHeight: 1.4,
                      wordBreak: 'break-word',
                      boxShadow: 'var(--shadow-sm)'
                    }}>
                      {m.message}
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form Input Footer */}
          <form onSubmit={handleSendMessage} style={{ padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border)' }}>
            <input
              type="text"
              className="input-field"
              placeholder="Type your message..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading}
              style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                border: 'none'
              }}
            >
              <Send size={15} />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
