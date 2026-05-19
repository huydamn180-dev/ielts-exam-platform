const jwt = require('jsonwebtoken');
const { getDb } = require('../config/database');
const { sendResultEmail } = require('./examController');

const ADMIN_EMAILS = ['teacherjohn.dam@gmail.com', 'huydamn200@gmail.com'];
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123456';
const JWT_SECRET = process.env.JWT_SECRET || 'ielts-secret-key';

function login(req, res) {
  const { email, password } = req.body;
  if (!email || !ADMIN_EMAILS.includes(email.toLowerCase())) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, email });
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(auth.slice(7), JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function getResults(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT id, uuid, name, email, dob, timestamp, readingScore, listeningScore, totalScore, timeUsed, show_answers
      FROM submissions ORDER BY timestamp DESC
    `).all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function getStudent(req, res) {
  try {
    const { id } = req.params;
    const db = getDb();
    const row = db.prepare('SELECT * FROM submissions WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    const parsed = JSON.parse(row.answers_json || '{}');
    res.json({ ...row, answers: parsed.answers || {}, graded: parsed.graded || {} });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function toggleAnswers(req, res) {
  try {
    const { id } = req.params;
    const db = getDb();
    const row = db.prepare('SELECT * FROM submissions WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Not found' });

    const newVal = row.show_answers ? 0 : 1;
    db.prepare('UPDATE submissions SET show_answers = ? WHERE id = ?').run(newVal, id);

    const parsed = JSON.parse(row.answers_json || '{}');
    sendResultEmail({
      name: row.name,
      email: row.email,
      dob: row.dob,
      timeUsed: row.timeUsed,
      graded: parsed.graded || {},
      showAnswers: newVal === 1,
    }).catch(err => console.error('Email send failed:', err.message));

    res.json({ show_answers: newVal, message: 'Email re-sent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { login, requireAdmin, getResults, getStudent, toggleAnswers };
