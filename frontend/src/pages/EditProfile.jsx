import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function EditProfile() {
  const { user, refresh } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    username: user?.username || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append('image', f);
    const { data } = await api.post('/posts/upload', fd,
      { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm(s => ({ ...s, avatar: data.url }));
  };

  const submit = async (e) => {
    e.preventDefault();
    await api.put('/users/me', form);
    await refresh();
    nav('/profile');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Profile</p>
          <h1>Edit profile</h1>
        </div>
      </div>

      <div className="card">
        <form onSubmit={submit} className="col" style={{ gap: 16 }}>
          <div className="form-group">
            <label>Profile picture</label>
            <input type="file" accept="image/*" onChange={upload} />
            {form.avatar && <p className="muted small">Uploaded</p>}
          </div>
          <div className="form-group">
            <label>Full name</label>
            <input value={form.full_name} onChange={upd('full_name')} />
          </div>
          <div className="form-group">
            <label>Username</label>
            <input value={form.username} onChange={upd('username')} />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea value={form.bio} onChange={upd('bio')} />
          </div>
          <button className="primary" type="submit">Save</button>
        </form>
      </div>
    </>
  );
}
