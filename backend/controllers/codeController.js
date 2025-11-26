// controllers/codeController.js   ← JUST REPLACE EVERYTHING INSIDE THIS FILE
const axios = require("axios");
const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");
require("dotenv").config();

const JUDGE0_URL = "https://judge0-ce.p.rapidapi.com";
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

// Helper: Run one test case
const runTestCase = async (source_code, language_id, stdin, expected_output) => {
  try {
    const response = await axios.post(
      `${JUDGE0_URL}/submissions?wait=true`,
      {
        source_code,
        language_id,
        stdin,
        expected_output,
        wait: true,
      },
      {
        headers: {
          "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
          "x-rapidapi-key": RAPIDAPI_KEY,
          "content-type": "application/json",
        },
        timeout: 10000,
      }
    );

    const result = response.data;
    const passed = (result.stdout || "").trim() === expected_output.trim();

    return {
      passed,
      stdout: result.stdout,
      stderr: result.stderr || null,
      time: result.time,
      memory: result.memory,
      status: result.status.description,
    };
  } catch (err) {
    return {
      passed: false,
      stderr: err.response?.data?.stderr || err.message,
      status: "Execution Error",
    };
  }
};

// MAIN: Student submits coding assignment
const submitCodingAssignment = async (req, res) => {
  const { assignmentId, code, language_id } = req.body;
  const studentId = req.user._id;           // from your protect middleware

  try {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || assignment.type !== "coding") {
      return res.status(404).json({ message: "Coding assignment not found" });
    }

    if (!code || !language_id) {
      return res.status(400).json({ message: "Code and language are required" });
    }

    let passedCount = 0;
    const testResults = [];

    for (const test of assignment.testCases) {
      const result = await runTestCase(code, language_id, test.input, test.output);
      if (result.passed) passedCount++;

      testResults.push({
        input: test.input,
        expected: test.output,
        got: result.stdout ? result.stdout.trim() : "",
        passed: result.passed,
        hidden: test.hidden || true,
      });
    }

    const percentage = (passedCount / assignment.testCases.length) * 100;
    const score = Math.round((percentage / 100) * assignment.marks);

    // Save submission
    await Submission.create({
      assignmentId,
      studentId,
      code,
      language_id,
      score,
      totalMarks: assignment.marks,
      testResults,
      passedTests: passedCount,
      totalTests: assignment.testCases.length,
      submittedAt: new Date(),
    });

    res.json({
      success: true,
      score,
      percentage: Math.round(percentage),
      passedTests: passedCount,
      totalTests: assignment.testCases.length,
      testResults: testResults.map(t => ({
        passed: t.passed,
        expected: t.expected,
        got: t.got,
        hidden: t.hidden,
      })),
    });
  } catch (error) {
    console.error("Coding submission error:", error);
    res.status(500).json({ message: "Submission failed", error: error.message });
  }
};

// Get all supported languages (for dropdown)
const getLanguages = async (req, res) => {
  try {
    const response = await axios.get(`${JUDGE0_URL}/languages`, {
      headers: {
        "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
        "x-rapidapi-key": RAPIDAPI_KEY,
      },
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch languages" });
  }
};

module.exports = {
  submitCodingAssignment,
  getLanguages,
};