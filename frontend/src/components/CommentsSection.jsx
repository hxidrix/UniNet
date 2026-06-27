import { useEffect, useState } from 'react';
import api from '../api/client.js';
import Avatar from './Avatar.jsx';
import RichText from './RichText.jsx';

export default function CommentsSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  const load = () =>
    api.get(`/comments/post/${postId}`).then(r => setComments(r.data));

  useEffect(() => { load(); }, [postId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.post('/comments', { post_id: postId, content: text, parent_comment_id: replyTo });
    setText('');
    setReplyTo(null);
    load();
  };

  const byParent = {};
  comments.forEach(c => {
    const k = c.parent_comment_id || 0;
    (byParent[k] = byParent[k] || []).push(c);
  });

  const renderTree = (parentId, depth = 0) =>
    (byParent[parentId] || []).map(c => (
      <div key={c.id} style={{ marginLeft: depth * 18, marginTop: 8 }}>
        <div className="row">
          <Avatar user={c} />
          <div>
            <strong>@{c.username}</strong>{' '}
            <span className="muted small">{new Date(c.created_at).toLocaleString()}</span>
            <div><RichText text={c.content} /></div>
            <button className="ghost small" onClick={() => setReplyTo(c.id)}>Reply</button>
          </div>
        </div>
        {renderTree(c.id, depth + 1)}
      </div>
    ));

  return (
    <div style={{ borderTop: '1px solid var(--border)', marginTop: 12, paddingTop: 12 }}>
      {renderTree(0)}
      <form onSubmit={submit} style={{ marginTop: 10 }}>
        {replyTo && (
          <div className="muted small">
            Replying to comment #{replyTo}{' '}
            <button type="button" className="ghost small" onClick={() => setReplyTo(null)}>Cancel</button>
          </div>
        )}
        <div className="row" style={{ marginTop: 6 }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Write a comment" />
          <button className="primary" type="submit">Send</button>
        </div>
      </form>
    </div>
  );
}
