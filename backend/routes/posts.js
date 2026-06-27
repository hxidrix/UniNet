const router = require('express').Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');
const { auth } = require('../middleware/auth');

// Image upload via multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname)),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/upload', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Helper: extract hashtags & mentions
async function processTagsAndMentions(postId, content, authorId) {
  const tags = (content.match(/#(\w+)/g) || []).map(t => t.slice(1).toLowerCase());
  for (const tag of [...new Set(tags)]) {
    await db.query('INSERT IGNORE INTO hashtags (tag) VALUES (?)', [tag]);
    const [[h]] = await db.query('SELECT id FROM hashtags WHERE tag=?', [tag]);
    await db.query('INSERT IGNORE INTO post_hashtags (post_id, hashtag_id) VALUES (?,?)', [postId, h.id]);
  }
  const mentions = (content.match(/@(\w+)/g) || []).map(m => m.slice(1));
  for (const uname of [...new Set(mentions)]) {
    const [[u]] = await db.query('SELECT id FROM users WHERE username=?', [uname]);
    if (u && u.id !== authorId) {
      await db.query(
        'INSERT INTO notifications (user_id, actor_id, type, related_post_id) VALUES (?,?,?,?)',
        [u.id, authorId, 'mention', postId]
      );
    }
  }
}

// Create post
router.post('/', auth, async (req, res) => {
  const { content, image_url } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });
  const [r] = await db.query(
    'INSERT INTO posts (user_id, content, image_url) VALUES (?,?,?)',
    [req.user.id, content, image_url || null]
  );
  await processTagsAndMentions(r.insertId, content, req.user.id);
  res.json({ id: r.insertId });
});

// Feed: explore (all)
router.get('/explore', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, u.username, u.avatar, u.full_name,
       (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
       EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.post_id=p.id AND b.user_id=?) AS bookmarked
     FROM posts p JOIN users u ON u.id=p.user_id
     ORDER BY p.created_at DESC LIMIT 100`, [req.user.id, req.user.id]);
  res.json(rows);
});

// Feed: following
router.get('/following', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, u.username, u.avatar, u.full_name,
       (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
       EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.post_id=p.id AND b.user_id=?) AS bookmarked
     FROM posts p JOIN users u ON u.id=p.user_id
     WHERE p.user_id IN (SELECT following_id FROM follows WHERE follower_id=?)
        OR p.user_id=?
     ORDER BY p.created_at DESC LIMIT 100`,
    [req.user.id, req.user.id, req.user.id, req.user.id]);
  res.json(rows);
});

// Single post
router.get('/:id', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, u.username, u.avatar, u.full_name,
       (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
       EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.post_id=p.id AND b.user_id=?) AS bookmarked
     FROM posts p
     JOIN users u ON u.id=p.user_id WHERE p.id=?`, [req.user.id, req.user.id, req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

// Like/unlike
router.post('/:id/like', auth, async (req, res) => {
  const postId = parseInt(req.params.id);
  await db.query('INSERT IGNORE INTO likes (user_id, post_id) VALUES (?,?)', [req.user.id, postId]);
  const [[p]] = await db.query('SELECT user_id FROM posts WHERE id=?', [postId]);
  if (p && p.user_id !== req.user.id) {
    await db.query(
      'INSERT INTO notifications (user_id, actor_id, type, related_post_id) VALUES (?,?,?,?)',
      [p.user_id, req.user.id, 'like', postId]);
  }
  res.json({ ok: true });
});
router.delete('/:id/like', auth, async (req, res) => {
  await db.query('DELETE FROM likes WHERE user_id=? AND post_id=?', [req.user.id, req.params.id]);
  res.json({ ok: true });
});

// Bookmark
router.post('/:id/bookmark', auth, async (req, res) => {
  await db.query('INSERT IGNORE INTO bookmarks (user_id, post_id) VALUES (?,?)',
    [req.user.id, req.params.id]);
  res.json({ ok: true });
});
router.delete('/:id/bookmark', auth, async (req, res) => {
  await db.query('DELETE FROM bookmarks WHERE user_id=? AND post_id=?',
    [req.user.id, req.params.id]);
  res.json({ ok: true });
});
router.get('/me/bookmarks', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, u.username, u.avatar, u.full_name,
       (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
       EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.post_id=p.id AND b.user_id=?) AS bookmarked
     FROM bookmarks b
     JOIN posts p ON p.id=b.post_id
     JOIN users u ON u.id=p.user_id
     WHERE b.user_id=? ORDER BY b.created_at DESC`, [req.user.id, req.user.id, req.user.id]);
  res.json(rows);
});

// Hashtag feed
router.get('/tag/:tag', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*, u.username, u.avatar, u.full_name,
       (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
       EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.post_id=p.id AND b.user_id=?) AS bookmarked
     FROM posts p
     JOIN users u ON u.id=p.user_id
     JOIN post_hashtags ph ON ph.post_id=p.id
     JOIN hashtags h ON h.id=ph.hashtag_id
     WHERE h.tag=? ORDER BY p.created_at DESC`, [req.user.id, req.user.id, req.params.tag.toLowerCase()]);
  res.json(rows);
});

// Delete (author or admin)
router.delete('/:id', auth, async (req, res) => {
  const [[p]] = await db.query('SELECT user_id FROM posts WHERE id=?', [req.params.id]);
  if (!p) return res.status(404).json({ error: 'Not found' });
  if (p.user_id !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ error: 'Forbidden' });
  await db.query('DELETE FROM posts WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
