import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import Avatar from '../components/Avatar.jsx';
import PostCard from '../components/PostCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { username } = useParams();
  const { user: me } = useAuth();
  const nav = useNavigate();
  const target = username || me?.username;
  const [u, setU] = useState(null);
  const [posts, setPosts] = useState([]);
  const [followBusy, setFollowBusy] = useState(false);

  useEffect(() => {
    if (!target) return;
    api.get(`/users/u/${target}`).then(r => {
      setU(r.data);
      api.get(`/users/${r.data.id}/posts`).then(p => setPosts(p.data));
    });
  }, [target]);

  if (!u) return <p className="muted">Loading profile...</p>;

  const isMe = me?.username === u.username;

  const toggleFollow = async () => {
    if (followBusy) return;
    setFollowBusy(true);
    const next = !u.is_following;
    setU(current => ({
      ...current,
      is_following: next,
      followers: Math.max(0, Number(current.followers || 0) + (next ? 1 : -1)),
    }));
    try {
      if (next) await api.post(`/users/${u.id}/follow`);
      else await api.delete(`/users/${u.id}/follow`);
    } catch (e) {
      setU(current => ({
        ...current,
        is_following: !next,
        followers: Math.max(0, Number(current.followers || 0) + (next ? -1 : 1)),
      }));
    } finally {
      setFollowBusy(false);
    }
  };

  return (
    <>
      <section className="card profile-card">
        <div className="profile-banner" aria-hidden="true" />
        <div className="profile-summary">
          <div className="profile-avatar-wrap">
            <Avatar user={u} size="lg" />
          </div>
          <div className="profile-details">
            <div className="profile-heading">
              <div className="profile-title">
                <h2>{u.full_name}</h2>
                <div className="muted profile-handle">
                  <span>@{u.username}</span>
                  <span>{u.role}</span>
                </div>
              </div>
              <div className="profile-actions">
                {isMe ? (
                  <Link to="/edit-profile" className="button-link primary">Edit profile</Link>
                ) : (
                  <>
                    <button
                      className={u.is_following ? '' : 'primary'}
                      onClick={toggleFollow}
                      disabled={followBusy}
                    >
                      {u.is_following ? 'Following' : 'Follow'}
                    </button>
                    <button onClick={() => nav(`/messages/${u.id}`)}>Message</button>
                  </>
                )}
              </div>
            </div>
            {u.bio && <p className="profile-bio">{u.bio}</p>}
            <div className="muted small profile-meta">
              <span>{u.department || '-'}</span>
              <span>Batch {u.batch || '-'}</span>
            </div>
            <div className="profile-stats">
              <span><strong>{u.posts_count}</strong> posts</span>
              <span><strong>{u.followers}</strong> followers</span>
              <span><strong>{u.following}</strong> following</span>
            </div>
          </div>
        </div>
      </section>

      <div className="section-header">
        <h3>{isMe ? 'Your posts' : `${u.full_name}'s posts`}</h3>
        <span className="muted">{posts.length} posts</span>
      </div>
      {posts.length === 0 && <p className="muted">No posts yet.</p>}
      {posts.map(p => <PostCard key={p.id} post={p} />)}
    </>
  );
}
