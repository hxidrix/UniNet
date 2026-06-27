import { Link } from 'react-router-dom';
import { ASSET_BASE } from '../api/client.js';

export default function Avatar({ user, size }) {
  const cls = 'avatar' + (size === 'lg' ? ' lg' : '');
  const initials = (user?.full_name || user?.username || '?').slice(0, 1).toUpperCase();
  const src = user?.avatar ? (user.avatar.startsWith('http') ? user.avatar : ASSET_BASE + user.avatar) : null;
  const inner = src ? <img src={src} alt="" /> : initials;
  if (user?.username) {
    return <Link to={`/u/${user.username}`} className={cls}>{inner}</Link>;
  }
  return <span className={cls}>{inner}</span>;
}
