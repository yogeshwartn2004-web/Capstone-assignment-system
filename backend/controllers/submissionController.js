// controllers/submissionController.js
const Submission = require('../models/Submission');

exports.createSubmission = async (req, res) => {
  try {
    console.log('createSubmission body:', req.body, 'file:', req.file);
    if (!req.body.assignmentId) return res.status(400).json({ error: 'assignmentId required' });

    const payload = {
      assignment: req.body.assignmentId,
      student: req.user?.id || req.body.studentId,
      file: req.file ? req.file.filename : undefined,
      submittedAt: new Date()
    };

    const s = await Submission.create(payload);
    return res.status(201).json({ success: true, submission: s });
  } catch (err) {
    console.error('ERROR createSubmission:', err);
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
};
