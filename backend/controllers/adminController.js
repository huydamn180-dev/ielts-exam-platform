const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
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

async function getResults(req, res) {
  try {
    const { rows } = await pool.query(`
      SELECT id, uuid, name, email, dob, timestamp,
             reading_score AS "readingScore",
             listening_score AS "listeningScore",
             total_score AS "totalScore",
             time_used AS "timeUsed",
             show_answers
      FROM submissions ORDER BY timestamp DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getStudent(req, res) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM submissions WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    const row = rows[0];
    const parsed = JSON.parse(row.answers_json || '{}');
    res.json({
      id: row.id,
      uuid: row.uuid,
      name: row.name,
      email: row.email,
      dob: row.dob,
      timestamp: row.timestamp,
      readingScore: row.reading_score,
      listeningScore: row.listening_score,
      totalScore: row.total_score,
      timeUsed: row.time_used,
      show_answers: row.show_answers,
      answers: parsed.answers || {},
      graded: parsed.graded || {},
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function toggleAnswers(req, res) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM submissions WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    const row = rows[0];

    const newVal = row.show_answers ? 0 : 1;
    await pool.query('UPDATE submissions SET show_answers = $1 WHERE id = $2', [newVal, id]);

    const parsed = JSON.parse(row.answers_json || '{}');
    sendResultEmail({
      name: row.name,
      email: row.email,
      dob: row.dob,
      timeUsed: row.time_used,
      graded: parsed.graded || {},
      showAnswers: newVal === 1,
    }).catch(err => console.error('Email send failed:', err.message));

    res.json({ show_answers: newVal, message: 'Email re-sent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { login, requireAdmin, getResults, getStudent, toggleAnswers };
