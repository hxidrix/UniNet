import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [vers, setVers] = useState([]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    api.get('/admin/stats').then(r => setStats(r.data));
    api.get('/admin/users').then(r => setUsers(r.data));
    api.get('/reports').then(r => setReports(r.data));
    api.get('/verifications').then(r => setVers(r.data));
  }, [user]);

  if (user?.role !== 'admin') return <p>Admin only.</p>;

  const suspend = async (id, s) => {
    await api.put(`/admin/users/${id}/suspend`, { suspend: s });
    setUsers(us => us.map(u => u.id === id ? { ...u, is_suspended: s ? 1 : 0 } : u));
  };

  const deletePost = async (postId) => {
    if (!confirm('Delete reported post?')) return;
    await api.delete(`/posts/${postId}`);
    alert('Deleted');
  };

  const setReport = async (id, status) => {
    await api.put(`/reports/${id}`, { status });
    setReports(rs => rs.map(r => r.id === id ? { ...r, status } : r));
  };

  const setVer = async (id, status) => {
    await api.put(`/verifications/${id}`, { status });
    setVers(vs => vs.map(v => v.id === id ? { ...v, status } : v));
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Dashboard</h1>
        </div>
      </div>

      <div className="tabs">
        {['stats', 'users', 'reports', 'verifications'].map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'stats' && stats && (
        <div className="card">
          <p>Users: <strong>{stats.users}</strong></p>
          <p>Posts: <strong>{stats.posts}</strong></p>
          <p>Pending reports: <strong>{stats.pending_reports}</strong></p>
          <p style={{ marginBottom: 0 }}>Pending verifications: <strong>{stats.pending_verifications}</strong></p>
        </div>
      )}

      {tab === 'users' && users.map(u => (
        <div key={u.id} className="card between">
          <div>
            <strong>{u.full_name}</strong> <span className="muted small">@{u.username} - {u.role}</span>
            <div className="muted small">{u.email}</div>
          </div>
          <button className={u.is_suspended ? 'primary' : 'danger'}
                  onClick={() => suspend(u.id, !u.is_suspended)}>
            {u.is_suspended ? 'Unsuspend' : 'Suspend'}
          </button>
        </div>
      ))}

      {tab === 'reports' && reports.map(r => (
        <div key={r.id} className="card">
          <div className="muted small">By @{r.reporter_username} - {r.reason} - {r.status}</div>
          <div>{r.explanation}</div>
          <div className="row" style={{ marginTop: 10 }}>
            {r.post_id && <button className="danger" onClick={() => deletePost(r.post_id)}>Delete post</button>}
            {r.status === 'pending' && (
              <>
                <button onClick={() => setReport(r.id, 'reviewed')}>Mark reviewed</button>
                <button onClick={() => setReport(r.id, 'dismissed')}>Dismiss</button>
              </>
            )}
          </div>
        </div>
      ))}

      {tab === 'verifications' && vers.map(v => (
        <div key={v.id} className="card">
          <div><strong>@{v.username}</strong> requests {v.requested_department || '-'} / {v.requested_batch || '-'}</div>
          <div className="muted small">{v.reason} - status: {v.status}</div>
          {v.status === 'pending' && (
            <div className="row" style={{ marginTop: 10 }}>
              <button className="primary" onClick={() => setVer(v.id, 'approved')}>Approve</button>
              <button className="danger" onClick={() => setVer(v.id, 'rejected')}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
