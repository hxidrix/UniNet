const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

// List my conversations (latest message per peer)
router.get('/threads', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT u.id, u.username, u.full_name, u.avatar,
       (SELECT content FROM messages m
         WHERE (m.sender_id=u.id AND m.receiver_id=?)
            OR (m.sender_id=? AND m.receiver_id=u.id)
         ORDER BY m.created_at DESC LIMIT 1) AS last_message,
       (SELECT created_at FROM messages m
         WHERE (m.sender_id=u.id AND m.receiver_id=?)
            OR (m.sender_id=? AND m.receiver_id=u.id)
         ORDER BY m.created_at DESC LIMIT 1) AS last_at
     FROM users u
     WHERE u.id IN (
       SELECT DISTINCT IF(sender_id=?, receiver_id, sender_id) FROM messages
       WHERE sender_id=? OR receiver_id=?
     )
     ORDER BY last_at DESC`,
    [req.user.id, req.user.id, req.user.id, req.user.id, req.user.id, req.user.id, req.user.id]);
  res.json(rows);
});

// Conversation with a user
router.get('/with/:userId', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT * FROM messages
     WHERE (sender_id=? AND receiver_id=?)
        OR (sender_id=? AND receiver_id=?)
     ORDER BY created_at ASC`,
    [req.user.id, req.params.userId, req.params.userId, req.user.id]);
  res.json(rows);
});

// Send DM
router.post('/', auth, async (req, res) => {
  const { receiver_id, content } = req.body;
  if (!receiver_id || !content) return res.status(400).json({ error: 'Missing fields' });
  const [r] = await db.query(
    'INSERT INTO messages (sender_id, receiver_id, content) VALUES (?,?,?)',
    [req.user.id, receiver_id, content]);
  res.json({ id: r.insertId });
});

module.exports = router;
