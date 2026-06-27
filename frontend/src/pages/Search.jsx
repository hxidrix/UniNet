import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import Avatar from '../components/Avatar.jsx';

export default function Search() {
  const [q, setQ] = useState('');
  const [r, setR] = useState({ users: [], hashtags: [], posts: [] });

  const run = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    const { data } = await api.get(`/search?q=${encodeURIComponent(q)}`);
    setR(data);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Discover</p>
          <h1>Search</h1>
        </div>
      </div>

      <div className="search-panel card">
        <form onSubmit={run} className="row" style={{ gap: 12 }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Users, tags, posts" />
          <button className="primary" type="submit">Search</button>
        </form>
      </div>

      <div className="search-grid">
        {r.users.length > 0 && (
          <div className="card">
            <h4>Users</h4>
            {r.users.map(u => (
              <div key={u.id} className="row" style={{ padding: '10px 0' }}>
                <Avatar user={u} />
                <div>
                  <Link to={`/u/${u.username}`}><strong>{u.full_name}</strong></Link>
                  <div className="muted small">@{u.username}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {r.hashtags.length > 0 && (
          <div className="card">
            <h4>Hashtags</h4>
            <div className="col" style={{ gap: 10 }}>
              {r.hashtags.map(h => (
                <Link key={h.id} to={`/tag/${h.tag}`} className="tag">#{h.tag}</Link>
              ))}
            </div>
          </div>
        )}

        {r.posts.length > 0 && (
          <div className="card">
            <h4>Posts</h4>
            {r.posts.map(p => (
              <div key={p.id} className="col" style={{ gap: 6, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div className="muted small">@{p.username}</div>
                <div>{p.content.slice(0, 160)}{p.content.length > 160 ? '...' : ''}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
