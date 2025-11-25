const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');

exports.getSubmissionsByAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const submissions = await Submission.find({ assignment: assignmentId })
      .populate('student', 'name email')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// get submissions for the authenticated student
exports.getMySubmissions = async (req, res) => {
  try {
    const subs = await Submission.find({ student: req.user._id })
      .populate('assignment', 'title teacher')
      .sort({ submittedAt: -1 });
    res.json(subs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};