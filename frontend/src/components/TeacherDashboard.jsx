// src/components/TeacherDashboard.jsx  ← REPLACE FULL FILE
import React, { useState, useEffect } from "react";
import axios from "axios";
import CodingAssignmentCreate from "./CodingAssignmentCreate";
import QuizCreate from "./QuizCreate";
import SubmissionsView from "./SubmissionsView";

axios.defaults.baseURL = "http://localhost:5000";

export default function TeacherDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [activeTab, setActiveTab] = useState("list");

  // Normal Assignment Form
  const [normalTitle, setNormalTitle] = useState("");
  const [normalDesc, setNormalDesc] = useState("");
  const [normalMarks, setNormalMarks] = useState(100);
  const [normalDeadline, setNormalDeadline] = useState("");
  const [normalFile, setNormalFile] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await axios.get("/api/assignments/teacher", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setAssignments(res.data);
    } catch (err) { console.log(err); }
  };

  const createNormal = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", normalTitle);
    formData.append("description", normalDesc);
    formData.append("marks", normalMarks);
    formData.append("deadline", normalDeadline);
    formData.append("type", "normal");
    if (normalFile) formData.append("file", normalFile);

    await axios.post("/api/assignments", formData, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    alert("Normal Assignment Created!");
    fetchAssignments();
    setNormalTitle(""); setNormalDesc(""); setNormalMarks(100); setNormalDeadline(""); setNormalFile(null);
  };

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <h1 className="text-5xl font-bold text-center mb-12 text-indigo-800">Teacher Dashboard</h1>

      {/* TABS */}
      <div className="flex justify-center gap-6 mb-12 flex-wrap">
        <button onClick={() => setActiveTab("list")}       className={`px-10 py-5 text-2xl font-bold rounded-xl ${activeTab === "list" ? "bg-indigo-600 text-white" : "bg-gray-300"}`}>All Assignments</button>
        <button onClick={() => setActiveTab("normal")}     className={`px-10 py-5 text-2xl font-bold rounded-xl ${activeTab === "normal" ? "bg-blue-600 text-white" : "bg-gray-300"}`}>Normal</button>
        <button onClick={() => setActiveTab("quiz")}       className={`px-10 py-5 text-2xl font-bold rounded-xl ${activeTab === "quiz" ? "bg-purple-600 text-white" : "bg-gray-300"}`}>Quiz</button>
        <button onClick={() => setActiveTab("coding")}     className={`px-10 py-5 text-2xl font-bold rounded-xl ${activeTab === "coding" ? "bg-green-600 text-white" : "bg-gray-300"}`}>Coding</button>
        <button onClick={() => setActiveTab("submissions")}className={`px-10 py-5 text-2xl font-bold rounded-xl ${activeTab === "submissions" ? "bg-orange-600 text-white" : "bg-gray-300"}`}>Submissions</button>
      </div>

      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-2xl p-12">
        {activeTab === "list" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {assignments.map(a => (
              <div key={a._id} className={`p-8 rounded-2xl border-l-8 shadow-xl ${a.type==="coding"?"border-green-600 bg-green-50":a.type==="quiz"?"border-purple-600 bg-purple-50":"border-blue-600 bg-blue-50"}`}>
                <h3 className="text-3xl font-bold">{a.title}</h3>
                <p className="text-xl font-bold text-gray-700 mt-2">{a.type.toUpperCase()}</p>
                <p className="text-lg mt-3">Marks: {a.marks}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "normal" && (
          <form onSubmit={createNormal} className="space-y-8 max-w-3xl mx-auto">
            <input className="w-full p-5 text-xl border-2 rounded-xl" placeholder="Title" value={normalTitle} onChange={e=>setNormalTitle(e.target.value)} required />
            <textarea className="w-full p-5 text-xl border-2 rounded-xl h-40" placeholder="Description" value={normalDesc} onChange={e=>setNormalDesc(e.target.value)} required />
            <input type="number" className="w-full p-5 text-xl border-2 rounded-xl" placeholder="Marks" value={normalMarks} onChange={e=>setNormalMarks(e.target.value)} />
            <input type="datetime-local" className="w-full p-5 text-xl border-2 rounded-xl" value={normalDeadline} onChange={e=>setNormalDeadline(e.target.value)} required />
            <input type="file" className="w-full p-5 text-xl border-2 rounded-xl" onChange={e=>setNormalFile(e.target.files[0])} />
            <button type="submit" className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white text-2xl font-bold rounded-xl">CREATE NORMAL ASSIGNMENT</button>
          </form>
        )}

        {activeTab === "quiz" && <QuizCreate onQuizCreated={fetchAssignments} />}
        {activeTab === "coding" && <CodingAssignmentCreate onCodingCreated={fetchAssignments} />}
        {activeTab === "submissions" && <SubmissionsView />}
      </div>
    </div>
  );
}