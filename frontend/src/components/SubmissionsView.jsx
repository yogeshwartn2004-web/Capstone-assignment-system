// src/components/SubmissionsView.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function SubmissionsView() {
  const [subs, setSubs] = useState([]);

  useEffect(() => {
    axios.get("/api/submissions/teacher", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    }).then(res => setSubs(res.data));
  }, []);

  return (
    <div>
      <h2 className="text-4xl font-bold text-orange-700 text-center mb-10">All Student Submissions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {subs.map(s => (
          <div key={s._id} className="bg-white p-8 rounded-2xl shadow-2xl border-2 border-orange-300">
            <h3 className="text-2xl font-bold">{s.assignment.title}</h3>
            <p><strong>Student:</strong> {s.student.name}</p>
            <p><strong>Type:</strong> {s.assignment.type}</p>
            {s.assignment.type === "normal" && s.fileUrl && (
              <a href={`http://localhost:5000${s.fileUrl}`} target="_blank" className="block mt-4 px-6 py-3 bg-blue-600 text-white rounded text-center">Download File</a>
            )}
            {s.assignment.type === "quiz" && <p className="text-2xl font-bold text-green-600 mt-4">Score: {s.score}/{s.assignment.marks}</p>}
            {s.assignment.type === "coding" && s.result && (
              <div className="mt-4">
                <p className="text-2xl font-bold text-green-600">Score: {s.result.score}/{s.assignment.marks}</p>
                <p>Passed: {s.result.passedTests}/{s.result.totalTests}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}