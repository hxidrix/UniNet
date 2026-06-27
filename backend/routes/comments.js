const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

// List comments for a post (flat list; client can nest by parent_comment_id)
router.get('/post/:postId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.*, u.username, u.avatar FROM comments c
     JOIN users u ON u.id=c.user_id WHERE c.post_id=?
     ORDER BY c.created_at ASC`, [req.params.postId]);
  res.json(rows);
});

// Add comment / reply
router.post('/', auth, async (req, res) => {
  const { post_id, parent_comment_id, content } = req.body;
  if (!post_id || !content) return res.status(400).json({ error: 'Missing fields' });
  const [r] = await db.query(
    'INSERT INTO comments (post_id, user_id, parent_comment_id, content) VALUES (?,?,?,?)',
    [post_id, req.user.id, parent_comment_id || null, content]
  );
  const [[p]] = await db.query('SELECT user_id FROM posts WHERE id=?', [post_id]);
  if (p && p.user_id !== req.user.id) {
    await db.query(
      'INSERT INTO notifications (user_id, actor_id, type, related_post_id) VALUES (?,?,?,?)',
      [p.user_id, req.user.id, 'comment', post_id]);
  }
  res.json({ id: r.insertId });
});

router.delete('/:id', auth, async (req, res) => {
  const [[c]] = await db.query('SELECT user_id FROM comments WHERE id=?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Not found' });
  if (c.user_id !== req.user.id && req.user.role !== 'admin')
    return res.status(403).json({ error: 'Forbidden' });
  await db.query('DELETE FROM comments WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
