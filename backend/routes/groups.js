const router = require('express').Router();
const db = require('../config/db');
const { auth } = require('../middleware/auth');

async function isMember(groupId, userId) {
  const [[row]] = await db.query(
    'SELECT 1 FROM group_members WHERE group_id=? AND user_id=? LIMIT 1',
    [groupId, userId]
  );
  return !!row;
}

// My groups
router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT g.*,
       u.username AS creator_username,
       u.full_name AS creator_name,
       (SELECT COUNT(*) FROM group_members gm2 WHERE gm2.group_id=g.id) AS member_count,
       (SELECT content FROM group_messages msg WHERE msg.group_id=g.id ORDER BY msg.created_at DESC LIMIT 1) AS last_message,
       (SELECT created_at FROM group_messages msg WHERE msg.group_id=g.id ORDER BY msg.created_at DESC LIMIT 1) AS last_at
     FROM \`groups\` g
     JOIN group_members gm ON gm.group_id=g.id
     JOIN users u ON u.id=g.created_by
     WHERE gm.user_id=?
     ORDER BY COALESCE(
       (SELECT created_at FROM group_messages msg WHERE msg.group_id=g.id ORDER BY msg.created_at DESC LIMIT 1),
       g.created_at
     ) DESC`, [req.user.id]);
  res.json(rows);
});

// Create
router.post('/', auth, async (req, res) => {
  const { name, member_ids } = req.body;
  const cleanName = String(name || '').trim();
  if (!cleanName) return res.status(400).json({ error: 'Name required' });
  const [r] = await db.query('INSERT INTO `groups` (name, created_by) VALUES (?,?)', [cleanName, req.user.id]);
  await db.query('INSERT INTO group_members (group_id, user_id) VALUES (?,?)', [r.insertId, req.user.id]);
  if (Array.isArray(member_ids)) {
    for (const uid of member_ids) {
      await db.query('INSERT IGNORE INTO group_members (group_id, user_id) VALUES (?,?)', [r.insertId, uid]);
    }
  }
  res.json({ id: r.insertId });
});

// Details
router.get('/:id', auth, async (req, res) => {
  if (!(await isMember(req.params.id, req.user.id))) {
    return res.status(403).json({ error: 'Join this group first' });
  }
  const [[group]] = await db.query(
    `SELECT g.*,
       u.username AS creator_username,
       u.full_name AS creator_name,
       (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id=g.id) AS member_count
     FROM \`groups\` g
     JOIN users u ON u.id=g.created_by
     WHERE g.id=?`,
    [req.params.id]
  );
  if (!group) return res.status(404).json({ error: 'Not found' });

  const [members] = await db.query(
    `SELECT u.id, u.username, u.full_name, u.avatar, gm.joined_at
     FROM group_members gm
     JOIN users u ON u.id=gm.user_id
     WHERE gm.group_id=?
     ORDER BY gm.joined_at ASC`,
    [req.params.id]
  );
  res.json({ ...group, members });
});

// Messages
router.get('/:id/messages', auth, async (req, res) => {
  if (!(await isMember(req.params.id, req.user.id))) {
    return res.status(403).json({ error: 'Join this group first' });
  }
  const [rows] = await db.query(
    `SELECT gm.*, u.username, u.full_name, u.avatar FROM group_messages gm
     JOIN users u ON u.id=gm.sender_id
     WHERE gm.group_id=? ORDER BY gm.created_at ASC`, [req.params.id]);
  res.json(rows);
});

router.post('/:id/messages', auth, async (req, res) => {
  const { content } = req.body;
  if (!(await isMember(req.params.id, req.user.id))) {
    return res.status(403).json({ error: 'Join this group first' });
  }
  const cleanContent = String(content || '').trim();
  if (!cleanContent) return res.status(400).json({ error: 'Content required' });
  const [r] = await db.query(
    'INSERT INTO group_messages (group_id, sender_id, content) VALUES (?,?,?)',
    [req.params.id, req.user.id, cleanContent]);
  res.json({ id: r.insertId });
});

router.post('/:id/members', auth, async (req, res) => {
  if (!(await isMember(req.params.id, req.user.id))) {
    return res.status(403).json({ error: 'Join this group first' });
  }
  const { member_ids } = req.body;
  if (!Array.isArray(member_ids) || member_ids.length === 0) {
    return res.status(400).json({ error: 'member_ids required' });
  }
  const ids = [...new Set(member_ids.map(id => Number(id)).filter(id => id > 0 && id !== req.user.id))];
  if (ids.length === 0) {
    return res.status(400).json({ error: 'No valid members to add' });
  }

  const [existing] = await db.query(
    `SELECT id FROM users WHERE id IN (${ids.map(() => '?').join(',')})`,
    ids
  );
  if (existing.length === 0) {
    return res.status(400).json({ error: 'No valid members to add' });
  }
  for (const user of existing) {
    await db.query('INSERT IGNORE INTO group_members (group_id, user_id) VALUES (?,?)', [req.params.id, user.id]);
  }
  res.json({ ok: true });
});

router.post('/:id/join', auth, async (req, res) => {
  await db.query('INSERT IGNORE INTO group_members (group_id, user_id) VALUES (?,?)',
    [req.params.id, req.user.id]);
  res.json({ ok: true });
});

module.exports = router;
