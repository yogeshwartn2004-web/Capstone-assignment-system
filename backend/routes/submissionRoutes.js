const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const controller = require('../controllers/submissionController');

// Get current student's submissions
router.get('/mine', protect, controller.getMySubmissions);

module.exports = router;
