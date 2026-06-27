const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  const { post_id, comment_id, reason, explanation } = req.body;
  if (!reason || (!post_id && !comment_id))
    return res.status(400).json({ error: 'Missing fields' });
  const [r] = await db.query(
    `INSERT INTO reports (reporter_id, post_id, comment_id, reason, explanation)
     VALUES (?,?,?,?,?)`,
    [req.user.id, post_id || null, comment_id || null, reason, explanation || null]);
  res.json({ id: r.insertId });
});

router.get('/', auth, adminOnly, async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.*, u.username AS reporter_username
     FROM reports r JOIN users u ON u.id=r.reporter_id
     ORDER BY r.created_at DESC`);
  res.json(rows);
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  const { status } = req.body;
  await db.query('UPDATE reports SET status=? WHERE id=?', [status, req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
