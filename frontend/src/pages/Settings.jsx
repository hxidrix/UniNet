import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { logout } = useAuth();
  const nav = useNavigate();
  const [dark, setDark] = useState(localStorage.getItem('theme') !== 'light');
  const [privateAcc, setPrivateAcc] = useState(localStorage.getItem('privacy') === 'private');

  const toggleDark = () => {
    const d = !dark;
    setDark(d);
    document.documentElement.classList.toggle('light', !d);
    localStorage.setItem('theme', d ? 'dark' : 'light');
  };

  const togglePrivacy = () => {
    const p = !privateAcc;
    setPrivateAcc(p);
    localStorage.setItem('privacy', p ? 'private' : 'public');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Account</p>
          <h1>Settings</h1>
        </div>
      </div>

      <div className="settings-list">
        <label className="card setting-row">
          <div>
            <strong>Dark mode</strong>
            <div className="muted small">Use the dark interface.</div>
          </div>
          <input type="checkbox" checked={dark} onChange={toggleDark} />
          <span className="switch" aria-hidden="true" />
        </label>

        <label className="card setting-row">
          <div>
            <strong>Private account</strong>
            <div className="muted small">Hide your profile from search.</div>
          </div>
          <input type="checkbox" checked={privateAcc} onChange={togglePrivacy} />
          <span className="switch" aria-hidden="true" />
        </label>

        <Link to="/edit-profile" className="card card-link">
          <span>Edit profile</span>
          <span className="muted">Open</span>
        </Link>
        <Link to="/bookmarks" className="card card-link">
          <span>Bookmarks</span>
          <span className="muted">Open</span>
        </Link>
        <Link to="/verification" className="card card-link">
          <span>Department or batch request</span>
          <span className="muted">Open</span>
        </Link>
      </div>

      <button className="danger" style={{ width: '100%', marginTop: 14 }} onClick={() => { logout(); nav('/login'); }}>
        Log out
      </button>
    </>
  );
}
