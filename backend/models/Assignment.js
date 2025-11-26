// models/Assignment.js
const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  marks: { type: Number, required: true },
  deadline: { type: Date, required: true },
  type: { type: String, enum: ["normal", "quiz", "coding"], default: "normal" },
  testCases: [{
    input: String,
    output: String,
    hidden: { type: Boolean, default: true }
  }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

module.exports = mongoose.model("Assignment", assignmentSchema);