import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Chat() {
  const { userId } = useParams();
  const { user } = useAuth();
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const listRef = useRef(null);

  const load = () => api.get(`/messages/with/${userId}`).then(r => setMsgs(r.data));
  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t); }, [userId]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [msgs.length]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const content = text.trim();
    setText('');
    await api.post('/messages', { receiver_id: parseInt(userId), content });
    load();
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Direct message</p>
          <h1>Chat</h1>
        </div>
      </div>

      <section className="card group-room">
        <header className="group-room-header">
          <div>
            <strong>Conversation</strong>
            <div className="muted small">{msgs.length} messages</div>
          </div>
        </header>

        <div className="message-list" ref={listRef}>
          {msgs.length === 0 && (
            <div className="empty-state">No messages yet.</div>
          )}
          {msgs.map(m => {
            const mine = m.sender_id === user.id;
            return (
              <div key={m.id} className={'message-row' + (mine ? ' me' : '')}>
                <div className="message-card">
                  <div className="muted small">
                    {mine ? 'You' : 'Them'} - {new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </div>
                  <div>{m.content}</div>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={send} className="message-composer">
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" />
          <button className="primary">Send</button>
        </form>
      </section>
    </>
  );
}
