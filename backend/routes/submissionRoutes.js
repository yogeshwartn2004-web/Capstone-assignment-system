// backend/routes/submissionRoutes.js  ← REPLACE FULL FILE
const express = require("express");
const router = express.Router();
const Submission = require("../models/Submission");
const { protect } = require("../middleware/auth");
const { teacher } = require("../middleware/auth"); // this is correct import

// GET ALL SUBMISSIONS FOR THIS TEACHER ONLY
router.get("/teacher", protect, teacher, async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate({
        path: "assignment",
        match: { createdBy: req.user._id },
        populate: { path: "createdBy", select: "name" }
      })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    const filteredSubmissions = submissions.filter(sub => sub.assignment !== null);
    
    res.json(filteredSubmissions);
  } catch (err) {
    console.error("Error fetching teacher submissions:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;