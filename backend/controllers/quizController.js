const Quiz = require('../models/Quiz');
const QuizSubmission = require('../models/QuizSubmission');

exports.createQuiz = async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ msg: 'Teacher only' });
    const { title, questions, timeLimitMinutes, published } = req.body;
    const quiz = new Quiz({ title, teacher: req.user._id, questions, timeLimitMinutes, published: !!published });
    await quiz.save();
    res.json(quiz);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'error' });
  }
};

exports.listQuizzes = async (req, res) => {
  try {
    // if teacher, list their quizzes; otherwise list published
    if (req.user.role === 'teacher') {
      const quizzes = await Quiz.find({ teacher: req.user._id }).sort({ createdAt: -1 });
      return res.json(quizzes);
    }
    const quizzes = await Quiz.find({ published: true }).sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'error' });
  }
};

exports.getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ msg: 'Quiz not found' });
    // students should only get published quizzes
    if (req.user.role !== 'teacher' && !quiz.published) return res.status(403).json({ msg: 'Not published' });
    res.json(quiz);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'error' });
  }
};

exports.submitQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ msg: 'Quiz not found' });
    const answers = req.body.answers || [];
    // compute score
    let score = 0;
    for (const a of answers) {
      const q = quiz.questions.id(a.questionId);
      if (!q) continue;
      if (typeof a.selectedIndex === 'number' && a.selectedIndex === q.correctIndex) {
        score += q.points || 1;
      }
    }
    const qs = new QuizSubmission({ quiz: quiz._id, student: req.user._id, answers, score, finishedAt: new Date() });
    await qs.save();
    res.json({ msg: 'Submitted', score });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'error' });
  }
};

exports.leaderboard = async (req, res) => {
  try {
    const quizId = req.params.id;
    const top = await QuizSubmission.find({ quiz: quizId }).populate('student', 'name').sort({ score: -1, finishedAt: 1 }).limit(10);
    res.json(top);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'error' });
  }
};

// Get current user's quiz submissions
exports.mySubmissions = async (req, res) => {
  try {
    const subs = await QuizSubmission.find({ student: req.user._id }).populate('quiz', 'title');
    res.json(subs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'error' });
  }
};
