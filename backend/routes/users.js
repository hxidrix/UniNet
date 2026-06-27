const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const jwt = require('jsonwebtoken');

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return next();
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
  } catch (e) {
    req.user = null;
  }
  next();
}

// Get current user
router.get('/me', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, full_name, username, email, role, bio, avatar, department, batch, roll_number, created_at
     FROM users WHERE id = ?`, [req.user.id]);
  res.json(rows[0]);
});

// Search users by username or name
router.get('/search', auth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json([]);
  const term = `%${q}%`;
  const [rows] = await db.query(
    `SELECT id, username, full_name, avatar
     FROM users
     WHERE id <> ? AND (username LIKE ? OR full_name LIKE ?)
     ORDER BY username ASC
     LIMIT 10`,
    [req.user.id, term, term]
  );
  res.json(rows);
});

// Get user by username
router.get('/u/:username', optionalAuth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, full_name, username, bio, avatar, department, batch, role, created_at
     FROM users WHERE username = ?`, [req.params.username]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  const user = rows[0];
  const [[{ posts_count }]] = await db.query('SELECT COUNT(*) AS posts_count FROM posts WHERE user_id=?', [user.id]);
  const [[{ followers }]] = await db.query('SELECT COUNT(*) AS followers FROM follows WHERE following_id=?', [user.id]);
  const [[{ following }]] = await db.query('SELECT COUNT(*) AS following FROM follows WHERE follower_id=?', [user.id]);
  let is_following = false;
  if (req.user?.id && req.user.id !== user.id) {
    const [[follow]] = await db.query(
      'SELECT 1 AS is_following FROM follows WHERE follower_id=? AND following_id=? LIMIT 1',
      [req.user.id, user.id]
    );
    is_following = !!follow;
  }
  res.json({ ...user, posts_count, followers, following, is_following });
});

// Update profile
router.put('/me', auth, async (req, res) => {
  const { full_name, username, bio, avatar } = req.body;
  await db.query(
    `UPDATE users SET full_name=COALESCE(?,full_name), username=COALESCE(?,username),
       bio=COALESCE(?,bio), avatar=COALESCE(?,avatar) WHERE id=?`,
    [full_name, username, bio, avatar, req.user.id]
  );
  res.json({ ok: true });
});

// Follow / unfollow
router.post('/:id/follow', auth, async (req, res) => {
  const target = parseInt(req.params.id);
  if (target === req.user.id) return res.status(400).json({ error: "Can't follow yourself" });
  const [r] = await db.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?,?)',
    [req.user.id, target]);
  if (r.affectedRows) {
    await db.query(
      'INSERT INTO notifications (user_id, actor_id, type) VALUES (?,?,?)',
      [target, req.user.id, 'follow']
    );
  }
  res.json({ ok: true });
});
router.delete('/:id/follow', auth, async (req, res) => {
  await db.query('DELETE FROM follows WHERE follower_id=? AND following_id=?',
    [req.user.id, parseInt(req.params.id)]);
  res.json({ ok: true });
});

// User's posts
router.get('/:id/posts', optionalAuth, async (req, res) => {
  const viewerId = req.user?.id || 0;
  const [rows] = await db.query(
    `SELECT p.*, u.username, u.avatar, u.full_name,
       (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
       EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.post_id=p.id AND b.user_id=?) AS bookmarked
     FROM posts p JOIN users u ON u.id=p.user_id
     WHERE p.user_id=? ORDER BY p.created_at DESC`, [viewerId, viewerId, req.params.id]);
  res.json(rows);
});

module.exports = router;
