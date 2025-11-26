const express = require('express');
const router = express.Router();
const { protect, teacherOnly } = require('../middleware/auth');
const controller = require('../controllers/quizController');

router.post('/', protect, teacherOnly, controller.createQuiz);
router.get('/', protect, controller.listQuizzes);
router.get('/:id', protect, controller.getQuiz);
router.post('/:id/submit', protect, controller.submitQuiz);
router.get('/:id/leaderboard', protect, controller.leaderboard);
router.get('/mine', protect, controller.mySubmissions);

module.exports = router;
