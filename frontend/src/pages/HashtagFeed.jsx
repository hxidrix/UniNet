import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import PostCard from '../components/PostCard.jsx';

export default function HashtagFeed() {
  const { tag } = useParams();
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get(`/posts/tag/${tag}`).then(r => setPosts(r.data)); }, [tag]);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Tag</p>
          <h1>#{tag}</h1>
        </div>
      </div>
      {posts.length === 0 && <p className="muted">No posts found for this tag yet.</p>}
      {posts.map(p => <PostCard key={p.id} post={p} />)}
    </>
  );
}
