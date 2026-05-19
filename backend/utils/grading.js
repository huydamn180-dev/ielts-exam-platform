const { READING_ANSWERS, LISTENING_ANSWERS } = require('./answerKeys');

function normalizeAnswer(answer) {
  if (!answer) return '';
  return answer.toString().toLowerCase().trim();
}

function gradeSection(studentAnswers, correctAnswers, prefix) {
  let score = 0;
  const results = {};
  for (let i = 1; i <= 40; i++) {
    const key = `q${i}`;
    const studentRaw = studentAnswers[`${prefix}_${key}`] || studentAnswers[key] || '';
    const correct = correctAnswers[key];
    const studentNorm = normalizeAnswer(studentRaw);
    const correctNorm = normalizeAnswer(correct);
    const isCorrect = studentNorm === correctNorm;
    if (isCorrect) score++;
    results[key] = { student: studentRaw, correct, isCorrect };
  }
  return { score, results };
}

function gradeSubmission(answers) {
  const readingAnswers = {};
  const listeningAnswers = {};
  for (const [key, val] of Object.entries(answers)) {
    if (key.startsWith('reading_')) {
      readingAnswers[key.replace('reading_', '')] = val;
    } else if (key.startsWith('listening_')) {
      listeningAnswers[key.replace('listening_', '')] = val;
    }
  }
  const reading = gradeSection(readingAnswers, READING_ANSWERS, '');
  const listening = gradeSection(listeningAnswers, LISTENING_ANSWERS, '');
  return {
    readingScore: reading.score,
    listeningScore: listening.score,
    totalScore: reading.score + listening.score,
    readingResults: reading.results,
    listeningResults: listening.results,
  };
}

module.exports = { gradeSubmission };
