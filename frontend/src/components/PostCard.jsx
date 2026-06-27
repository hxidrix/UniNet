import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { ASSET_BASE } from '../api/client.js';
import Avatar from './Avatar.jsx';
import RichText from './RichText.jsx';
import ReportModal from './ReportModal.jsx';
import CommentsSection from './CommentsSection.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function PostCard({ post, onChange }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(!!post.liked);
  const [bookmarked, setBookmarked] = useState(!!post.bookmarked);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [showComments, setShowComments] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const createdAt = new Date(post.created_at).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const toggleLike = async () => {
    if (liked) {
      await api.delete(`/posts/${post.id}/like`);
      setLikeCount(c => Math.max(0, c - 1));
    } else {
      await api.post(`/posts/${post.id}/like`);
      setLikeCount(c => c + 1);
    }
    setLiked(!liked);
  };

  const toggleBookmark = async () => {
    if (bookmarked) await api.delete(`/posts/${post.id}/bookmark`);
    else await api.post(`/posts/${post.id}/bookmark`);
    setBookmarked(!bookmarked);
  };

  const remove = async () => {
    if (!confirm('Delete this post?')) return;
    await api.delete(`/posts/${post.id}`);
    onChange?.();
  };

  return (
    <article className="card post-card">
      <div className="post-header between">
        <div className="row">
          <Avatar user={post} />
          <div className="post-meta">
            <Link to={`/u/${post.username}`}><strong>{post.full_name}</strong></Link>
            <div className="muted small">@{post.username} - {createdAt}</div>
          </div>
        </div>
        {(user?.id === post.user_id || user?.role === 'admin') && (
          <button className="ghost" onClick={remove}>Delete</button>
        )}
      </div>

      <div className="post-body">
        <RichText text={post.content} />
      </div>

      {post.image_url && (
        <img
          className="post-image"
          src={post.image_url.startsWith('http') ? post.image_url : ASSET_BASE + post.image_url}
          alt="Post attachment"
        />
      )}

      <div className="post-actions row">
        <button className={liked ? 'primary' : 'ghost'} onClick={toggleLike}>
          {liked ? 'Liked' : 'Like'} {likeCount}
        </button>
        <button className="ghost" onClick={() => setShowComments(s => !s)}>
          Comment {post.comment_count || 0}
        </button>
        <button className="ghost" onClick={toggleBookmark}>
          {bookmarked ? 'Saved' : 'Save'}
        </button>
        <button className="ghost" onClick={() => setShowReport(true)}>Report</button>
      </div>

      {showComments && <CommentsSection postId={post.id} />}
      {showReport && (
        <ReportModal targetType="post" targetId={post.id} onClose={() => setShowReport(false)} />
      )}
    </article>
  );
}
