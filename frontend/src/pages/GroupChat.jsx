import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function initials(name = 'Group') {
  return name.slice(0, 2).toUpperCase();
}

export default function GroupChat() {
  const { id } = useParams();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [inviteQuery, setInviteQuery] = useState('');
  const [inviteResults, setInviteResults] = useState([]);
  const [inviteErr, setInviteErr] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const listRef = useRef(null);

  const loadMessages = () => api.get(`/groups/${id}/messages`).then(r => setMsgs(r.data));

  useEffect(() => {
    if (!inviteQuery.trim()) {
      setInviteResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      api.get('/users/search', { params: { q: inviteQuery } })
        .then(r => {
          const existing = group?.members?.map(m => m.id) || [];
          setInviteResults(r.data.filter(u => !existing.includes(u.id)));
        })
        .catch(() => setInviteResults([]));
    }, 250);
    return () => clearTimeout(timeout);
  }, [inviteQuery, group]);

  const inviteUser = async (user) => {
    setInviteBusy(true);
    setInviteErr('');
    try {
      await api.post(`/groups/${id}/members`, { member_ids: [user.id] });
      setInviteQuery('');
      setInviteResults([]);
      const r = await api.get(`/groups/${id}`);
      setGroup(r.data);
    } catch (e) {
      setInviteErr(e.response?.data?.error || 'Could not add member');
    } finally {
      setInviteBusy(false);
    }
  };

  useEffect(() => {
    setErr('');
    api.get(`/groups/${id}`)
      .then(r => setGroup(r.data))
      .catch(e => setErr(e.response?.data?.error || 'Could not open group'));
    loadMessages().catch(e => setErr(e.response?.data?.error || 'Could not load messages'));
    const t = setInterval(() => {
      loadMessages().catch(() => {});
    }, 4000);
    return () => clearInterval(t);
  }, [id]);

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
    await api.post(`/groups/${id}/messages`, { content });
    await loadMessages();
  };

  if (err) return <div className="empty-state">{err}</div>;

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Group chat</p>
          <h1>{group?.name || 'Loading group...'}</h1>
          {group && (
            <p className="muted">
              {group.member_count} members - created by @{group.creator_username}
            </p>
          )}
        </div>
      </div>

      <section className="card group-room group-chat-room">
        <header className="group-room-header">
          <div className="row" style={{ minWidth: 0 }}>
            <span className="group-avatar">{initials(group?.name)}</span>
            <div style={{ minWidth: 0 }}>
              <strong>{group?.name || 'Group'}</strong>
              <div className="muted small">{msgs.length} messages</div>
            </div>
          </div>
          <div className="member-strip" aria-label="Members">
            {(group?.members || []).slice(0, 5).map(member => (
              <Avatar key={member.id} user={member} />
            ))}
          </div>
        </header>

        <section style={{ margin: '10px 0 14px', padding: 12, border: '1px solid var(--border)', borderRadius: 10, background: 'var(--panel)' }}>
          <div className="row" style={{ alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 14 }}>Add people</strong>
            <span className="muted small">Invite classmates by username or name</span>
          </div>
          <input
            value={inviteQuery}
            onChange={e => setInviteQuery(e.target.value)}
            placeholder="Search classmates to invite"
          />
          {inviteErr && <div className="error" style={{ marginTop: 8 }}>{inviteErr}</div>}
          {inviteResults.length > 0 && (
            <div style={{ marginTop: 10 }}>
              {inviteResults.map(user => (
                <div key={user.id} className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <strong>@{user.username}</strong>
                    <div className="muted small">{user.full_name}</div>
                  </div>
                  <button
                    type="button"
                    className="primary"
                    disabled={inviteBusy}
                    onClick={() => inviteUser(user)}
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="message-list" ref={listRef}>
          {msgs.length === 0 && (
            <div className="empty-state">No messages yet. Start the conversation.</div>
          )}
          {msgs.map(m => {
            const mine = m.sender_id === user.id;
            return (
              <div key={m.id} className={'message-row' + (mine ? ' me' : '')}>
                <Avatar user={m} />
                <div className="message-card">
                  <div className="muted small">
                    {mine ? 'You' : `@${m.username}`} - {new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </div>
                  <div>{m.content}</div>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={send} className="message-composer">
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Message this group" />
          <button className="primary">Send</button>
        </form>
      </section>
    </>
  );
}
