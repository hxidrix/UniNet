const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ users: [], hashtags: [], posts: [] });
  const like = `%${q}%`;

  const [users] = await db.query(
    `SELECT id, username, full_name, avatar, department FROM users
     WHERE username LIKE ? OR full_name LIKE ? LIMIT 20`, [like, like]);
  const [hashtags] = await db.query(
    `SELECT id, tag FROM hashtags WHERE tag LIKE ? LIMIT 20`, [like.replace('#','')]);
  const [posts] = await db.query(
    `SELECT p.*, u.username, u.avatar FROM posts p JOIN users u ON u.id=p.user_id
     WHERE p.content LIKE ? ORDER BY p.created_at DESC LIMIT 20`, [like]);
  res.json({ users, hashtags, posts });
});

module.exports = router;
