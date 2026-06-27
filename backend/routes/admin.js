const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

router.use(auth, adminOnly);

router.get('/users', async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, full_name, username, email, role, department, batch, is_suspended, created_at
     FROM users ORDER BY created_at DESC`);
  res.json(rows);
});

router.put('/users/:id/suspend', async (req, res) => {
  const { suspend } = req.body;
  await db.query('UPDATE users SET is_suspended=? WHERE id=?', [suspend ? 1 : 0, req.params.id]);
  res.json({ ok: true });
});

router.get('/stats', async (req, res) => {
  const [[u]] = await db.query('SELECT COUNT(*) AS c FROM users');
  const [[p]] = await db.query('SELECT COUNT(*) AS c FROM posts');
  const [[r]] = await db.query("SELECT COUNT(*) AS c FROM reports WHERE status='pending'");
  const [[v]] = await db.query("SELECT COUNT(*) AS c FROM verification_requests WHERE status='pending'");
  res.json({ users: u.c, posts: p.c, pending_reports: r.c, pending_verifications: v.c });
});

module.exports = router;
