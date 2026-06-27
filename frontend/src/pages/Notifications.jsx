import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function Notifications() {
  const [list, setList] = useState([]);
  useEffect(() => {
    api.get('/notifications').then(r => setList(r.data));
    api.put('/notifications/read');
  }, []);

  const label = (n) => {
    switch (n.type) {
      case 'like': return 'liked your post';
      case 'comment': return 'commented on your post';
      case 'follow': return 'started following you';
      case 'mention': return 'mentioned you';
      default: return n.type;
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Activity</p>
          <h1>Notifications</h1>
        </div>
      </div>
      {list.length === 0 && <p className="muted">No notifications yet.</p>}
      {list.map(n => (
        <div key={n.id} className="card">
          <div className="row" style={{ gap: 10, alignItems: 'center' }}>
            {!n.is_read && <span className="notif-dot" />}
            <strong>@{n.actor_username || 'someone'}</strong>
            <span>{label(n)}</span>
          </div>
          <div className="muted small">{new Date(n.created_at).toLocaleString()}</div>
        </div>
      ))}
    </>
  );
}
