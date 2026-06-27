import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';

export default function CreatePost() {
  const nav = useNavigate();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const fd = new FormData();
    fd.append('image', f);
    setBusy(true);
    try {
      const { data } = await api.post('/posts/upload', fd,
        { headers: { 'Content-Type': 'multipart/form-data' } });
      setImageUrl(data.url);
    } catch (e) {
      setErr('Upload failed');
    }
    setBusy(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    await api.post('/posts', { content, image_url: imageUrl || null });
    nav('/');
  };

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Compose</p>
          <h1>New post</h1>
        </div>
      </div>

      <div className="card">
        <form onSubmit={submit} className="col" style={{ gap: 16 }}>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write something..."
            rows={5}
            required
          />
          <div className="form-group">
            <label>Image (optional)</label>
            <input type="file" accept="image/*" onChange={upload} />
            {imageUrl && <p className="muted small">Uploaded</p>}
          </div>
          {err && <div className="error">{err}</div>}
          <button className="primary" type="submit" disabled={busy}>Post</button>
        </form>
      </div>
    </>
  );
}
