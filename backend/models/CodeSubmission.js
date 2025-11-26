// src/components/student/CodingSubmission.jsx  ← REPLACE ENTIRE FILE
import React, { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";

const CodingSubmission = ({ assignment }) => {
  const [code, setCode] = useState("// Write your code here\n");
  const [language, setLanguage] = useState("71");
  const [languages, setLanguages] = useState([]);
  const [result, setResult] = useState(null);
  const [runResult, setRunResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get("/api/code/languages").then((res) => setLanguages(res.data));
  }, []);

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    try {
      const res = await axios.post("/api/code/run", { code, language_id: Number(language) }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setRunResult(res.data);
    } catch (err) {
      setRunResult({ stderr: "Run failed" });
    }
    setLoading(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post("/api/code/submit", {
        assignmentId: assignment._id,
        code,
        language_id: Number(language),
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setResult(res.data);
    } catch (err) {
      setResult({ success: false, message: "Submit failed" });
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">{assignment.title}</h1>
      <p className="bg-gray-100 p-4 rounded mb-6 whitespace-pre-wrap">{assignment.description}</p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="mb-4 p-3 border w-full rounded">
            {languages.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>

          <Editor height="65vh" language={language === "71" ? "python" : "javascript"} theme="vs-dark" value={code} onChange={setCode} />

          <div className="flex gap-4 mt-4">
            <button onClick={handleRun} disabled={loading} className="px-8 py-3 bg-blue-600 text-white rounded hover:bg-blue-700">
              {loading ? "Running..." : "Run Code"}
            </button>
            <button onClick={handleSubmit} disabled={loading} className="px-8 py-3 bg-green-600 text-white font-bold rounded hover:bg-green-700">
              Submit for Grading
            </button>
          </div>
        </div>

        <div>
          {runResult && (
            <div className="bg-black text-green-400 p-6 rounded font-mono mb-6">
              <h3 className="text-xl mb-3">Output:</h3>
              <pre>{runResult.stdout || <span className="text-red-400">{runResult.stderr}</span>}</pre>
            </div>
          )}

          {result && (
            <div className={`p-6 rounded-lg border-4 ${result.success ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}>
              <h2 className="text-3xl font-bold">Score: {result.score} / {assignment.marks}</h2>
              <p className="text-xl mt-2">Passed: {result.passedTests} / {result.totalTests}</p>
              <div className="mt-4 space-y-3">
                {result.testResults?.map((t, i) => (
                  <div key={i} className={`p-3 rounded ${t.passed ? "bg-green-200" : "bg-red-200"}`}>
                    <strong>Test {i + 1}:</strong> {t.passed ? "PASSED" : "FAILED"}
                    {!t.hidden && (
                      <>
                        <br />Expected: <code>{t.expected}</code>
                        <br />Got: <code>{t.got}</code>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodingSubmission;