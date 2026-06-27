import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/search', label: 'Search' },
  { to: '/create', label: 'Post' },
  { to: '/messages', label: 'Messages' },
  { to: '/profile', label: 'Profile' },
];

function NavItems() {
  return NAV_ITEMS.map(item => (
    <NavLink key={item.to} to={item.to} end={item.end}>
      {item.label}
    </NavLink>
  ));
}

export default function Layout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const firstName = user?.full_name?.split(' ')[0] || user?.username || 'You';
  const showBack = location.pathname !== '/';

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };

  return (
    <div className="layout-shell">
      <aside className="sidebar">
        <div className="brand-lockup" onClick={() => navigate('/')}>
          <span className="brand">UniNet</span>
          <span className="brand-caption">Campus network</span>
        </div>

        <nav className="nav-list">
          <NavItems />
        </nav>

        <div className="sidebar-footer">
          <div className="mini-user">
            <strong>{firstName}</strong>
            <span>@{user?.username}</span>
          </div>
          <nav className="nav-list">
            <NavLink to="/notifications">Notifications</NavLink>
            <NavLink to="/settings">Settings</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          </nav>
        </div>
      </aside>

      <div className="content-shell">
        <header className="topbar">
          <div className="brand-lockup" onClick={() => navigate('/')}>
            <span className="brand">UniNet</span>
          </div>
          <nav className="topbar-actions">
            <NavLink to="/notifications">Alerts</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </nav>
        </header>

        <main className="app-shell">
          {showBack && (
            <div className="content-toolbar">
              <button className="back-button" type="button" onClick={goBack}>Back</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      <nav className="bottom-nav">
        <NavItems />
      </nav>
    </div>
  );
}
