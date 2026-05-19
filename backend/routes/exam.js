const express = require('express');
const router = express.Router();
const { register, submit } = require('../controllers/examController');

router.post('/register', register);
router.post('/submit', submit);

module.exports = router;
