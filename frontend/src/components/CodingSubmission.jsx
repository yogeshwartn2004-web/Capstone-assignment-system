// src/components/CodingSubmission.jsx
import React, { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";

export default function CodingSubmission({ assignment }) {
  const [code, setCode] = useState("print('Hello World')");
  const [language, setLanguage] = useState("71");
  const [languages, setLanguages] = useState([]);
  const [output, setOutput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get("/api/code/languages").then(res => setLanguages(res.data));
  }, []);

  const runCode = async () => {
    setLoading(true);
    const res = await axios.post("/api/code/run", { code, language_id: Number(language) }, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    setOutput(res.data.stdout || res.data.stderr || "No output");
    setLoading(false);
  };

  const submitCode = async () => {
    setLoading(true);
    const res = await axios.post("/api/code/submit", {
      assignmentId: assignment._id,
      code,
      language_id: Number(language)
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    setResult(res.data);
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">{assignment.title}</h1>
      <p className="mb-6 text-lg bg-gray-50 p-4 rounded">{assignment.description}</p>

      <select value={language} onChange={e => setLanguage(e.target.value)} className="mb-4 p-3 border w-full rounded">
        {languages.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
      </select>

      <Editor height="60vh" language="python" theme="vs-dark" value={code} onChange={setCode} />

      <div className="mt-6 flex gap-6">
        <button onClick={runCode} disabled={loading} className="px-10 py-4 bg-blue-600 text-white text-xl rounded hover:bg-blue-700">
          Run Code
        </button>
        <button onClick={submitCode} disabled={loading} className="px-10 py-4 bg-green-600 text-white text-xl font-bold rounded hover:bg-green-700">
          Submit & Grade
        </button>
      </div>

      {output && <pre className="mt-6 p-6 bg-black text-green-400 rounded font-mono text-lg">{output}</pre>}
      {result && (
        <div className="mt-8 p-8 bg-green-100 border-4 border-green-600 rounded-xl">
          <h2 className="text-4xl font-bold">Score: {result.score} / {assignment.marks}</h2>
          <p className="text-2xl mt-4">Passed {result.passedTests} / {result.totalTests} tests</p>
        </div>
      )}
    </div>
  );
}