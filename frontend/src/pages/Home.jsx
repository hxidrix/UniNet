import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import PostCard from '../components/PostCard.jsx';

export default function Home() {
  const [tab, setTab] = useState('explore');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api.get(tab === 'explore' ? '/posts/explore' : '/posts/following')
      .then(r => setPosts(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tab]);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Feed</p>
          <h1>Campus feed</h1>
          <p className="muted">
            {tab === 'explore' ? 'Open posts from the network.' : 'Posts from people you follow.'}
          </p>
        </div>
        <Link className="button-link primary" to="/create">New post</Link>
      </div>

      <div className="tabs">
        <button className={tab === 'explore' ? 'active' : ''} onClick={() => setTab('explore')}>Explore</button>
        <button className={tab === 'following' ? 'active' : ''} onClick={() => setTab('following')}>Following</button>
      </div>

      <div className="section-header">
        <h3>{tab === 'explore' ? 'Explore' : 'Following'}</h3>
        <span className="muted">{loading ? 'Loading' : `${posts.length} posts`}</span>
      </div>

      {loading && <p className="muted">Loading feed...</p>}
      {!loading && posts.length === 0 && <p className="muted">No posts yet.</p>}
      {posts.map(p => <PostCard key={p.id} post={p} onChange={load} />)}
    </>
  );
}
