const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input: { type: String },
  expectedOutput: { type: String },
  points: { type: Number, default: 1 },
  visible: { type: Boolean, default: false }
});

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  languageHints: [String],
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testCases: [testCaseSchema],
  published: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Problem', problemSchema);
