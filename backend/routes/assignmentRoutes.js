const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

const controller = require("../controllers/assignmentController");

router.post("/create", protect, controller.createAssignment);
router.get("/", protect, controller.getAssignments);
router.post("/submit", protect, upload.single("file"), controller.submitAssignment);

router.get("/:id/submissions", protect, async (req, res) => {
  const Submission = require("../models/Submission");
  try {
    const subs = await Submission.find({ assignment: req.params.id })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });
    res.json(subs);
  } catch (err) {
    res.status(500).json({ msg: "error" });
  }
});

module.exports = router;
