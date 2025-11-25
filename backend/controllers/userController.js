const User = require('../models/User');

// Return list of teachers for authenticated users (used by students to pick a teacher)
exports.listTeachersForAll = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('name email');
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
