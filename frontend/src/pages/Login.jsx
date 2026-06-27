import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await login(email, password);
      nav('/');
    } catch (e) {
      setErr(e.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand">UniNet</div>
        <div className="auth-hero">
          <h1>Log in</h1>
          <p>Use your campus account to continue.</p>
        </div>

        <form onSubmit={submit} className="col">
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {err && <div className="error">{err}</div>}
          <button className="primary" type="submit">Log in</button>
        </form>

        <p className="muted small" style={{ marginTop: 18, marginBottom: 0 }}>
          New here? <Link to="/signup">Create account</Link>
          <br />
          Admin? <Link to="/admin-login">Admin login</Link>
        </p>
      </div>
    </div>
  );
}
