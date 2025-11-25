const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  dueDate: Date,
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  submissions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Submission' }]
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);