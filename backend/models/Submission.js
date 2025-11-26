// backend/models/Submission.js
const mongoose = require("mongoose");

const submissionSchema = mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  code: { type: String, required: true },
  language_id: { type: Number, required: true },
  score: { type: Number },
  totalMarks: { type: Number },
  testResults: [
    {
      input: String,
      expected: String,
      got: String,
      passed: Boolean,
      hidden: Boolean
    }
  ],
  passedTests: Number,
  totalTests: Number,
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Submission", submissionSchema);