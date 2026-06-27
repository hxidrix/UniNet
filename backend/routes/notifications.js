const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT n.*, u.username AS actor_username, u.avatar AS actor_avatar
     FROM notifications n
     LEFT JOIN users u ON u.id=n.actor_id
     WHERE n.user_id=? ORDER BY n.created_at DESC LIMIT 50`, [req.user.id]);
  res.json(rows);
});

router.put('/read', auth, async (req, res) => {
  await db.query('UPDATE notifications SET is_read=1 WHERE user_id=?', [req.user.id]);
  res.json({ ok: true });
});

module.exports = router;
