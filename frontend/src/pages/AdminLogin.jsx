import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await adminLogin(password);
      nav('/admin');
    } catch (e) {
      setErr(e.response?.data?.error || 'Failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand">UniNet</div>
        <div className="auth-hero">
          <h1>Admin login</h1>
          <p>Moderation and system access.</p>
        </div>

        <form onSubmit={submit} className="col">
          <div className="form-group">
            <label>Admin password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {err && <div className="error">{err}</div>}
          <button className="primary" type="submit">Log in</button>
        </form>

        <p className="muted small" style={{ marginTop: 18, marginBottom: 0 }}>
          <Link to="/login">User login</Link>
        </p>
      </div>
    </div>
  );
}
