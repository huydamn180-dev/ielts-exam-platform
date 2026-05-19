const { v4: uuidv4 } = require('uuid');
const sgMail = require('@sendgrid/mail');
const { getDb } = require('../config/database');
const { gradeSubmission } = require('../utils/grading');
const { READING_ANSWERS, LISTENING_ANSWERS } = require('../utils/answerKeys');

// API key is set inside sendResultEmail so it's always read fresh from env

function getAdminEmails() {
  return (process.env.ADMIN_EMAILS || 'teacherjohn.dam@gmail.com,huydamn200@gmail.com')
    .split(',').map(e => e.trim());
}

function register(req, res) {
  try {
    const { name, email, dob } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email required' });
    const sessionId = uuidv4();
    res.json({ sessionId, message: 'Registration successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function submit(req, res) {
  try {
    const { name, email, dob, answers, timeUsed } = req.body;
    if (!name || !email || !answers) return res.status(400).json({ error: 'Missing required fields' });

    const graded = gradeSubmission(answers);
    const uuid = uuidv4();
    const db = getDb();

    db.prepare(`
      INSERT INTO submissions (uuid, name, email, dob, readingScore, listeningScore, totalScore, timeUsed, answers_json, show_answers)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(uuid, name, email, dob || null, graded.readingScore, graded.listeningScore, graded.totalScore, timeUsed || '', JSON.stringify({ answers, graded }));

    const row = db.prepare('SELECT id FROM submissions WHERE uuid = ?').get(uuid);

    sendResultEmail({ name, email, dob, timeUsed, graded, showAnswers: true })
      .catch(err => console.error('Email send failed:', err.message));

    res.json({
      success: true,
      studentId: row.id,
      message: 'Submission received. Results have been sent to your teacher.',
    });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: err.message });
  }
}

async function sendResultEmail({ name, email, dob, timeUsed, graded, showAnswers }) {
  const date = new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' });
  const pct = Math.round(((graded.totalScore || 0) / 80) * 100);

  function buildRows(results) {
    return Object.entries(results).map(([q, { student, correct, isCorrect }]) => {
      const num = q.replace('q', '');
      const color = isCorrect ? '#16a34a' : '#dc2626';
      const mark = isCorrect ? '✓' : '✗';
      let wrongNote = '';
      if (!isCorrect && showAnswers) {
        wrongNote = `<span style="color:#6b7280"> → Correct: <strong>${correct}</strong></span>`;
      }
      return `<tr>
        <td style="padding:3px 8px;color:#6b7280;font-size:13px;">Q${num}</td>
        <td style="padding:3px 8px;font-size:13px;">${student || '<em style="color:#9ca3af">blank</em>'}${wrongNote}</td>
        <td style="padding:3px 8px;color:${color};font-weight:bold;">${mark}</td>
      </tr>`;
    }).join('');
  }

  const readingRows = buildRows(graded.readingResults || {});
  const listeningRows = buildRows(graded.listeningResults || {});

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;background:#f5f7fa;margin:0;padding:20px;">
  <div style="max-width:680px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
    <div style="background:linear-gradient(135deg,#1a3c6e,#2563b0);padding:24px;color:white;">
      <h1 style="margin:0;font-size:22px;">IELTS Test Results</h1>
      <p style="margin:6px 0 0;color:#bfdbfe;font-size:14px;">${date}</p>
    </div>
    <div style="padding:24px;">
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr><td style="padding:4px 0;color:#6b7280;font-size:13px;width:120px;">Student</td><td style="font-weight:600;">${name}</td></tr>
        <tr><td style="padding:4px 0;color:#6b7280;font-size:13px;">Email</td><td>${email}</td></tr>
        <tr><td style="padding:4px 0;color:#6b7280;font-size:13px;">DOB</td><td>${dob || 'N/A'}</td></tr>
        <tr><td style="padding:4px 0;color:#6b7280;font-size:13px;">Time Used</td><td>${timeUsed || 'N/A'}</td></tr>
      </table>

      <div style="display:flex;gap:12px;margin-bottom:24px;">
        <div style="flex:1;background:#eff6ff;border-radius:8px;padding:16px;text-align:center;">
          <div style="font-size:28px;font-weight:bold;color:#2563b0;">${graded.totalScore ?? '—'}/80</div>
          <div style="color:#6b7280;font-size:13px;">Total Score (${pct}%)</div>
        </div>
        <div style="flex:1;background:#f0fdf4;border-radius:8px;padding:16px;text-align:center;">
          <div style="font-size:24px;font-weight:bold;color:#16a34a;">${graded.readingScore ?? '—'}/40</div>
          <div style="color:#6b7280;font-size:13px;">Reading</div>
        </div>
        <div style="flex:1;background:#fefce8;border-radius:8px;padding:16px;text-align:center;">
          <div style="font-size:24px;font-weight:bold;color:#d97706;">${graded.listeningScore ?? '—'}/40</div>
          <div style="color:#6b7280;font-size:13px;">Listening</div>
        </div>
      </div>

      <h3 style="margin:0 0 8px;color:#1e3a5f;font-size:15px;">Reading — ${graded.readingScore ?? '—'}/40</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;">
        ${readingRows}
      </table>

      <h3 style="margin:0 0 8px;color:#1e3a5f;font-size:15px;">Listening — ${graded.listeningScore ?? '—'}/40</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        ${listeningRows}
      </table>
    </div>
  </div>
</body>
</html>`;

  const apiKey = process.env.SENDGRID_API_KEY || '';
  console.log('SENDGRID_API_KEY present:', !!apiKey);
  console.log('SENDGRID_API_KEY starts with SG.:', apiKey.startsWith('SG.'));
  console.log('SENDGRID_API_KEY length:', apiKey.length);
  sgMail.setApiKey(apiKey);

  const adminEmails = ['huydamn180@gmail.com']; // TEMP: testing single verified address
  console.log('About to send email to:', adminEmails);

  try {
    const response = await sgMail.sendMultiple({
      to: adminEmails,
      from: 'huydamn180@gmail.com',
      subject: `IELTS Results - ${name} - ${graded.totalScore ?? 0}/80`,
      html,
    });
    console.log('Email sent successfully. Status:', response[0].statusCode);
  } catch (err) {
    console.error('Email failed:', err.message);
    console.error('SendGrid error:', err);
    console.error('Error code:', err.code);
    console.error('Response:', err.response?.body);
    throw err;
  }
}

module.exports = { register, submit, sendResultEmail };
