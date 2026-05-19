const express = require('express');
const router = express.Router();
const { login, requireAdmin, getResults, getStudent, toggleAnswers } = require('../controllers/adminController');

router.post('/login', login);
router.get('/results', requireAdmin, getResults);
router.get('/student/:id', requireAdmin, getStudent);
router.put('/toggle-answers/:id', requireAdmin, toggleAnswers);

module.exports = router;
