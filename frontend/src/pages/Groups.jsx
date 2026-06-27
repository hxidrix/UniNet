import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

function initials(name = 'Group') {
  return name.slice(0, 2).toUpperCase();
}

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const load = () => api.get('/groups').then(r => setGroups(r.data));
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!search.trim()) {
      setSearchResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      api.get('/users/search', { params: { q: search } })
        .then(r => setSearchResults(r.data.filter(u => !selectedMembers.some(m => m.id === u.id))))
        .catch(() => setSearchResults([]));
    }, 250);
    return () => clearTimeout(timeout);
  }, [search, selectedMembers]);

  const addMember = (user) => {
    if (selectedMembers.some(m => m.id === user.id)) return;
    setSelectedMembers(prev => [...prev, user]);
    setSearch('');
    setSearchResults([]);
  };

  const removeSelected = (id) => {
    setSelectedMembers(prev => prev.filter(user => user.id !== id));
  };

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setErr('');
    try {
      await api.post('/groups', {
        name,
        member_ids: selectedMembers.map(member => member.id),
      });
      setName('');
      setSelectedMembers([]);
      setSearch('');
      setSearchResults([]);
      await load();
    } catch (e) {
      setErr(e.response?.data?.error || 'Could not create group');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Conversations</p>
          <h1>Groups</h1>
          <p className="muted">Create spaces for classes, projects, and study circles.</p>
        </div>
      </div>

      <div className="groups-layout">
        <section className="card">
          <h3>Create group</h3>
          <p className="muted small" style={{ marginTop: 6 }}>
            Give the group a clear name. You can open it right after creating it.
          </p>
          <form onSubmit={create} className="col" style={{ marginTop: 16 }}>
            <div className="form-group">
              <label>Group name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Database study group" />
            </div>
            <div className="form-group">
              <label>Add people</label>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search classmates by username or name"
              />
              {selectedMembers.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {selectedMembers.map(member => (
                    <button
                      key={member.id}
                      type="button"
                      className="secondary small"
                      onClick={() => removeSelected(member.id)}
                      style={{ padding: '4px 10px' }}
                    >
                      @{member.username} ×
                    </button>
                  ))}
                </div>
              )}
              {searchResults.length > 0 && (
                <div className="card" style={{ marginTop: 10, padding: 8 }}>
                  {searchResults.map(user => (
                    <button
                      key={user.id}
                      type="button"
                      className="secondary"
                      style={{ width: '100%', textAlign: 'left', marginBottom: 6 }}
                      onClick={() => addMember(user)}
                    >
                      @{user.username} — {user.full_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {err && <div className="error">{err}</div>}
            <button className="primary" disabled={busy}>{busy ? 'Creating...' : 'Create group'}</button>
          </form>
        </section>

        <section>
          <div className="section-header">
            <h3>Your groups</h3>
            <span className="muted">{groups.length} total</span>
          </div>

          {groups.length === 0 && (
            <div className="empty-state">No groups yet. Create one to start a shared chat.</div>
          )}

          <div className="group-list">
            {groups.map(g => (
              <Link key={g.id} to={`/groups/${g.id}`} className="card group-card">
                <div className="group-card-title">
                  <div className="row" style={{ minWidth: 0 }}>
                    <span className="group-avatar">{initials(g.name)}</span>
                    <div style={{ minWidth: 0 }}>
                      <strong>{g.name}</strong>
                      <div className="group-meta">
                        <span>{g.member_count || 1} members</span>
                        <span>Created by @{g.creator_username}</span>
                      </div>
                    </div>
                  </div>
                  <span className="muted small">Open</span>
                </div>
                <div className="group-preview">
                  {g.last_message || 'No messages yet'}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
