const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const sign = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { full_name, username, email, password, role, department, batch, roll_number } = req.body;
    if (!full_name || !username || !email || !password)
      return res.status(400).json({ error: 'Missing fields' });

    const rollNumber = String(roll_number || '').trim();
    if (rollNumber && !/^[0-9]{1,3}$/.test(rollNumber)) {
      return res.status(400).json({ error: 'Roll number must be 1 to 3 digits' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [r] = await db.query(
      `INSERT INTO users (full_name, username, email, password, role, department, batch, roll_number)
       VALUES (?,?,?,?,?,?,?,?)`,
      [full_name, username, email, hash, role || 'student', department || null, batch || null, rollNumber || null]
    );
    const user = { id: r.insertId, username, role: role || 'student' };
    res.json({ token: sign(user), user });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY')
      return res.status(400).json({ error: 'Username or email already exists' });
    res.status(500).json({ error: e.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  if (!rows.length) return res.status(400).json({ error: 'Invalid credentials' });
  const u = rows[0];
  if (u.is_suspended) return res.status(403).json({ error: 'Account suspended' });
  const ok = await bcrypt.compare(password, u.password);
  if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
  const user = { id: u.id, username: u.username, role: u.role };
  res.json({ token: sign(user), user });
});

// Admin login (password only)
router.post('/admin-login', async (req, res) => {
  const { password } = req.body;
  if (password !== (process.env.ADMIN_PASSWORD || 'admin123'))
    return res.status(401).json({ error: 'Wrong admin password' });

  // Ensure an admin user exists
  let [rows] = await db.query("SELECT * FROM users WHERE role='admin' LIMIT 1");
  let admin = rows[0];
  if (!admin) {
    const hash = await bcrypt.hash('admin', 10);
    const [r] = await db.query(
      `INSERT INTO users (full_name, username, email, password, role)
       VALUES ('Administrator','admin','admin@uni.edu',?, 'admin')`,
      [hash]
    );
    admin = { id: r.insertId, username: 'admin', role: 'admin' };
  }
  const user = { id: admin.id, username: admin.username, role: 'admin' };
  res.json({ token: sign(user), user });
});

module.exports = router;
