// Pheonix Gym API server: webpage <-> Express <-> MySQL
require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Wraps async routes so errors return JSON instead of crashing the server
const wrap = fn => (req, res) =>
  fn(req, res).catch(err => {
    console.error(err);
    res.status(500).json({ error: 'Server error. Check the terminal for details.' });
  });

// ---------- Plans ----------
app.get('/api/plans', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM plans ORDER BY months');
  res.json(rows);
}));

// ---------- Members ----------
app.get('/api/members', wrap(async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, name, phone, plan_id, start_date, expiry_date FROM members ORDER BY name');
  res.json(rows);
}));

app.post('/api/members', wrap(async (req, res) => {
  const name = (req.body.name || '').trim();
  const phone = (req.body.phone || '').trim() || null;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[plan]] = await conn.query('SELECT * FROM plans WHERE id = ?', [req.body.plan_id]);
    if (!plan) { await conn.rollback(); return res.status(400).json({ error: 'Unknown plan' }); }

    const [r] = await conn.query(
      `INSERT INTO members (name, phone, plan_id, start_date, expiry_date)
       VALUES (?, ?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? MONTH))`,
      [name, phone, plan.id, plan.months]);
    await conn.query(
      `INSERT INTO payments (member_id, member_name, plan_id, amount, paid_on)
       VALUES (?, ?, ?, ?, CURDATE())`,
      [r.insertId, name, plan.id, plan.price]);

    await conn.commit();
    res.status(201).json({ id: r.insertId });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}));

// Renew: extends from today, or from the current expiry if it is still in the future
app.post('/api/members/:id/renew', wrap(async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[member]] = await conn.query('SELECT * FROM members WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!member) { await conn.rollback(); return res.status(404).json({ error: 'Member not found' }); }
    const [[plan]] = await conn.query('SELECT * FROM plans WHERE id = ?', [req.body.plan_id || member.plan_id]);
    if (!plan) { await conn.rollback(); return res.status(400).json({ error: 'Unknown plan' }); }

    await conn.query(
      `UPDATE members
       SET plan_id = ?, expiry_date = DATE_ADD(GREATEST(expiry_date, CURDATE()), INTERVAL ? MONTH)
       WHERE id = ?`,
      [plan.id, plan.months, member.id]);
    await conn.query(
      `INSERT INTO payments (member_id, member_name, plan_id, amount, paid_on)
       VALUES (?, ?, ?, ?, CURDATE())`,
      [member.id, member.name, plan.id, plan.price]);

    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}));

app.delete('/api/members/:id', wrap(async (req, res) => {
  await db.query('DELETE FROM members WHERE id = ?', [req.params.id]);
  res.sendStatus(204);
}));

// ---------- Attendance ----------
app.get('/api/attendance', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT member_id, DATE(check_in) AS date, TIME_FORMAT(check_in, '%H:%i') AS time
     FROM attendance
     WHERE check_in >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
     ORDER BY check_in`);
  res.json(rows);
}));

app.post('/api/attendance', wrap(async (req, res) => {
  const [[member]] = await db.query(
    'SELECT *, expiry_date < CURDATE() AS expired FROM members WHERE id = ?', [req.body.member_id]);
  if (!member) return res.status(404).json({ error: 'Member not found' });
  if (member.expired) {
    return res.status(400).json({ error: `${member.name}'s membership has expired` });
  }
  const [[dup]] = await db.query(
    'SELECT id FROM attendance WHERE member_id = ? AND DATE(check_in) = CURDATE() LIMIT 1', [member.id]);
  if (dup) return res.status(409).json({ error: `${member.name} is already checked in today` });

  await db.query('INSERT INTO attendance (member_id) VALUES (?)', [member.id]);
  res.status(201).json({ ok: true });
}));

// ---------- Payments ----------
app.get('/api/payments', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, member_id, member_name, plan_id, amount, paid_on
     FROM payments ORDER BY paid_on DESC, id DESC`);
  res.json(rows);
}));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Pheonix Gym running at http://localhost:${PORT}`));
