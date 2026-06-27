const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  const { requested_department, requested_batch, reason } = req.body;
  const [r] = await db.query(
    `INSERT INTO verification_requests (user_id, requested_department, requested_batch, reason)
     VALUES (?,?,?,?)`,
    [req.user.id, requested_department || null, requested_batch || null, reason || null]);
  res.json({ id: r.insertId });
});

router.get('/mine', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM verification_requests WHERE user_id=? ORDER BY created_at DESC',
    [req.user.id]);
  res.json(rows);
});

router.get('/', auth, adminOnly, async (req, res) => {
  const [rows] = await db.query(
    `SELECT v.*, u.username, u.full_name FROM verification_requests v
     JOIN users u ON u.id=v.user_id ORDER BY v.created_at DESC`);
  res.json(rows);
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  const { status } = req.body; // 'approved' or 'rejected'
  const [[v]] = await db.query('SELECT * FROM verification_requests WHERE id=?', [req.params.id]);
  if (!v) return res.status(404).json({ error: 'Not found' });
  await db.query('UPDATE verification_requests SET status=? WHERE id=?', [status, req.params.id]);
  if (status === 'approved') {
    await db.query(
      `UPDATE users SET department=COALESCE(?,department), batch=COALESCE(?,batch) WHERE id=?`,
      [v.requested_department, v.requested_batch, v.user_id]);
  }
  res.json({ ok: true });
});

module.exports = router;
