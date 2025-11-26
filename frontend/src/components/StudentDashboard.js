// src/components/StudentDashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import CodingSubmission from "./CodingSubmission";

export default function StudentDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await axios.get("/api/assignments", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setAssignments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <h1 className="text-4xl font-bold mb-10 text-center text-indigo-800">Student Dashboard</h1>

      {!selectedAssignment ? (
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Available Assignments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {assignments.map((ass) => (
              <div
                key={ass._id}
                onClick={() => setSelectedAssignment(ass)}
                className="bg-white p-8 rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition cursor-pointer border-l-8 border-indigo-600"
              >
                <h3 className="text-2xl font-bold text-indigo-700">{ass.title}</h3>
                <p className="text-gray-600 mt-3">Type: <span className="font-bold text-purple-600">{ass.type.toUpperCase()}</span></p>
                <p className="text-sm mt-2">Marks: {ass.marks}</p>
                <p className="text-sm text-gray-500">Deadline: {new Date(ass.deadline).toLocaleString()}</p>
                {ass.type === "coding" && (
                  <div className="mt-4 inline-block px-6 py-3 bg-green-600 text-white rounded-full font-bold">
                    CODING CHALLENGE
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => setSelectedAssignment(null)}
            className="mb-6 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            ← Back to Assignments
          </button>

          {/* Normal Assignment Submission */}
          {selectedAssignment.type !== "coding" && (
            <div className="bg-white p-10 rounded-xl shadow-2xl">
              <h2 className="text-3xl font-bold mb-6">{selectedAssignment.title}</h2>
              <p className="text-lg mb-8">{selectedAssignment.description}</p>
              {/* Your existing file/text submission form */}
            </div>
          )}

          {/* CODING ASSIGNMENT */}
          {selectedAssignment.type === "coding" && (
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-8 text-white">
                <h2 className="text-4xl font-bold">CODING CHALLENGE</h2>
                <p className="text-2xl mt-2">{selectedAssignment.title}</p>
              </div>
              <div className="p-8">
                <CodingSubmission assignment={selectedAssignment} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}