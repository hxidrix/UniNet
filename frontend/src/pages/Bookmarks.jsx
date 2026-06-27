import { useEffect, useState } from 'react';
import api from '../api/client.js';
import PostCard from '../components/PostCard.jsx';

export default function Bookmarks() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get('/posts/me/bookmarks').then(r => setPosts(r.data)); }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Saved</p>
          <h1>Bookmarks</h1>
        </div>
      </div>
      {posts.length === 0 && <p className="muted">No bookmarks yet.</p>}
      {posts.map(p => <PostCard key={p.id} post={p} />)}
    </>
  );
}
