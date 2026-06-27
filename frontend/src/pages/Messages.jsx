import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import Avatar from '../components/Avatar.jsx';

export default function Messages() {
  const [threads, setThreads] = useState([]);
  useEffect(() => { api.get('/messages/threads').then(r => setThreads(r.data)); }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1>Messages</h1>
          <p className="muted">Direct conversations and group rooms.</p>
        </div>
        <Link to="/groups" className="button-link primary">Groups</Link>
      </div>

      <div className="section-header">
        <h3>Direct messages</h3>
        <span className="muted">{threads.length} threads</span>
      </div>

      {threads.length === 0 && (
        <div className="empty-state">No conversations yet. Open a profile and send a message.</div>
      )}

      <div className="group-list">
        {threads.map(t => (
          <Link key={t.id} to={`/messages/${t.id}`} className="card group-card">
            <div className="group-card-title">
              <div className="row" style={{ minWidth: 0 }}>
                <Avatar user={t} />
                <div style={{ minWidth: 0 }}>
                  <strong>{t.full_name}</strong>
                  <div className="muted small">@{t.username}</div>
                </div>
              </div>
              <span className="muted small">Open</span>
            </div>
            <div className="group-preview">{t.last_message || 'No messages yet'}</div>
          </Link>
        ))}
      </div>
    </>
  );
}
