// src/components/AdminDashboard.js
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function AdminDashboard() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTeacher, setNewTeacher] = useState({ name: "", email: "", password: "" });

  // Load all teachers when page opens
  const loadTeachers = async () => {
    try {
      const res = await axios.get("/api/admin/teachers", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setTeachers(res.data);
      setLoading(false);
    } catch (err) {
      alert("Failed to load teachers");
      setLoading(false);
    }
  };

  // Add this line to fix the ESLint warning
  useEffect(() => {
    loadTeachers();
  }, []); // Empty array = run once on mount → safe & correct

  // Alternative (even better): define loadTeachers inside useEffect
  // Uncomment below and delete the function above if you prefer
  /*
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await axios.get("/api/admin/teachers", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setTeachers(res.data);
        setLoading(false);
      } catch (err) {
        alert("Failed to load teachers");
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);
  */

  const addTeacher = async (e) => {
    if (!newTeacher.name || !newTeacher.email || !newTeacher.password) {
      alert("All fields required");
      return;
    }
    try {
      await axios.post("/api/admin/add-teacher", newTeacher, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert("Teacher added successfully!");
      setNewTeacher({ name: "", email: "", password: "" });
      loadTeachers(); // Refresh list
    } catch (err) {
      alert("Error adding teacher");
    }
  };

  const deleteTeacher = async (id) => {
    if (!window.confirm("Delete this teacher?")) return;
    try {
      await axios.delete(`/api/admin/teacher/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      loadTeachers();
    } catch (err) {
      alert("Delete failed");
    }
  };

  return (
    <div className="p-10 min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      <h1 className="text-5xl font-bold text-center mb-12">Admin Panel</h1>

      {/* Add New Teacher */}
      <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-2xl shadow-2xl mb-12">
        <h2 className="text-3xl font-bold mb-6">Add New Teacher</h2>
        <div className="grid grid-cols-1 gap-6">
          <input
            type="text"
            placeholder="Name"
            value={newTeacher.name}
            onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
            className="p-4 rounded-lg bg-gray-700 text-white"
          />
          <input
            type="email"
            placeholder="Email"
            value={newTeacher.email}
            onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
            className="p-4 rounded-lg bg-gray-700 text-white"
          />
          <input
            type="password"
            placeholder="Password"
            value={newTeacher.password}
            onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })}
            className="p-4 rounded-lg bg-gray-700 text-white"
          />
          <button
            onClick={addTeacher}
            className="py-4 bg-green-600 hover:bg-green-700 text-xl font-bold rounded-lg transition"
          >
            Add Teacher
          </button>
        </div>
      </div>

      {/* Teachers List */}
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl font-bold mb-8 text-center">All Teachers</h2>
        {loading ? (
          <p className="text-center text-2xl">Loading...</p>
        ) : teachers.length === 0 ? (
          <p className="text-center text-2xl text-gray-400">No teachers found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teachers.map((teacher) => (
              <div
                key={teacher._id}
                className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700"
              >
                <h3 className="text-2xl font-bold">{teacher.name}</h3>
                <p className="text-gray-400 mt-2">{teacher.email}</p>
                <p className="text-sm text-gray-500 mt-4">
                  Joined: {new Date(teacher.createdAt).toLocaleDateString()}
                </p>
                <button
                  onClick={() => deleteTeacher(teacher._id)}
                  className="mt-6 w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-bold transition"
                >
                  Delete Teacher
                </button>
              </div>
            ))}
          </div>
        )}
        Planning frontend and Judge0 integration...
        Added 2 todos
        
        Good — I’ll implement everything sequentially. First I need one quick choice from you so I can continue without interruption:
        
        Choice A (recommended): I add a Docker Compose setup to run Judge0 CE locally (reproducible demo, no external API keys). I will:
        
        Add docker-compose.yml that runs Judge0 CE and Mongo (optional) and the backend (or provide instructions to run backend separately).
        Update codeController to point to the local Judge0 URL by default.
        Add frontend pages for problem creation, code editor/submission, and plagiarism report UI.
        Choice B: Use a hosted Judge0 (RapidAPI or other). I will:
        
        Add frontend UIs and instructions, and show how to configure JUDGE0_BASE_URL/JUDGE0_KEY in .env.
        You must supply the API key or accept rate limits.
        Which do you want? Reply with A or B. If A, I’ll start by adding a docker-compose.yml and smal
      </div>
    </div>
  );
}