// backend/controllers/plagiarismController.js  ← CREATE THIS NEW FILE
const Submission = require("../models/Submission");
const stringSimilarity = require("string-similarity");

const checkPlagiarism = async (req, res) => {
  const { assignmentId } = req.params;

  try {
    const submissions = await Submission.find({ assignmentId }).populate("studentId", "name email");

    const suspicious = [];

    for (let i = 0; i < submissions.length; i++) {
      for (let j = i + 1; j < submissions.length; j++) {
        const sim = stringSimilarity.compareTwoStrings(
          submissions[i].code || "",
          submissions[j].code || ""
        );

        if (sim > 0.75) {
          suspicious.push({
            student1: submissions[i].studentId?.name || "Unknown",
            student2: submissions[j].studentId?.name || "Unknown",
            similarity: (sim * 100).toFixed(2) + "%",
            code1: submissions[i].code,
            code2: submissions[j].code,
          });
        }
      }
    }

    res.json({
      totalSubmissions: submissions.length,
      suspiciousPairs: suspicious,
    });
  } catch (err) {
    res.status(500).json({ error: "Plagiarism check failed" });
  }
};

module.exports = { checkPlagiarism };