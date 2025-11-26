// controllers/assignmentController.js (wrap your existing logic with this pattern)

const Assignment = require('../models/Assignment'); // adjust path if needed

exports.getAllAssignments = async (req, res) => {
  try {
    console.log('getAllAssignments called, query:', req.query);
    const assignments = await Assignment.find({}).lean();
    return res.json(assignments);
  } catch (err) {
    console.error('ERROR getAllAssignments:', err);
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
};

exports.getTeacherAssignments = async (req, res) => {
  try {
    console.log('getTeacherAssignments called, user:', req.user?.id || req.query);
    // example: if you filter by teacher id from req.user
    const teacherId = req.user?.id || req.query.teacherId;
    const assignments = await Assignment.find({ teacher: teacherId }).lean();
    return res.json(assignments);
  } catch (err) {
    console.error('ERROR getTeacherAssignments:', err);
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
};

exports.createAssignment = async (req, res) => {
  try {
    console.log('createAssignment body:', req.body, 'files:', req.file || req.files);
    // validate required fields quickly
    if (!req.body.title) return res.status(400).json({ error: 'title is required' });

    // create - adapt to your schema
    const payload = {
      title: req.body.title,
      description: req.body.description || '',
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
      teacher: req.user?.id || req.body.teacherId,
      attachment: req.file ? req.file.filename : undefined
    };
    const assignment = await Assignment.create(payload);
    return res.status(201).json({ success: true, assignment });
  } catch (err) {
    console.error('ERROR createAssignment:', err);
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
};
