// backend/routes/codeRoutes.js  ← REPLACE ENTIRE FILE
const express = require("express");
const {
  submitCodingAssignment,
  getLanguages,
} = require("../controllers/codeController");
const { checkPlagiarism } = require("../controllers/plagiarismController");
const { protect } = require("../middleware/auth");
const Submission = require("../models/Submission");

const router = express.Router();

// 1. Submit for grading (auto-score)
router.post("/submit", protect, submitCodingAssignment);

// 2. Run code only (no submission)
router.post("/run", protect, async (req, res) => {
  const { code, language_id, stdin = "" } = req.body;
  const axios = require("axios");
  const JUDGE0_URL = "https://judge0-ce.p.rapidapi.com";
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

  try {
    const response = await axios.post(
      `${JUDGE0_URL}/submissions?wait=true`,
      { source_code: code, language_id, stdin, wait: true },
      {
        headers: {
          "x-rapidapi-key": RAPIDAPI_KEY,
          "content-type": "application/json",
        },
      }
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ stderr: "Execution failed" });
  }
});

// 3. Get languages
router.get("/languages", getLanguages);

// 4. Plagiarism check (Teacher only - you can add teacher middleware later)
router.get("/plagiarism/:assignmentId", protect, checkPlagiarism);

// 5. Leaderboard (Top 10)
router.get("/leaderboard/:assignmentId", async (req, res) => {
  const { assignmentId } = req.params;
  try {
    const leaderboard = await Submission.find({ assignmentId })
      .populate("studentId", "name email")
      .sort({ score: -1, submittedAt: 1 })
      .limit(10);

    const formatted = leaderboard.map((s, i) => ({
      rank: i + 1,
      name: s.studentId?.name || "Unknown",
      email: s.studentId?.email,
      score: s.score,
      total: s.totalMarks,
      time: s.submittedAt,
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: "Leaderboard failed" });
  }
});

module.exports = router;