// src/components/CodingAssignmentCreate.jsx
import React, { useState } from "react";
import axios from "axios";

export default function CodingAssignmentCreate() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [marks, setMarks] = useState(100);
  const [deadline, setDeadline] = useState("");
  const [testCases, setTestCases] = useState([{ input: "", output: "", hidden: true }]);

  const addTestCase = () => setTestCases([...testCases, { input: "", output: "", hidden: true }]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/assignments", {
        title, description, marks, deadline, type: "coding", testCases
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      alert("Coding Assignment Created!");
      setTitle(""); setDescription(""); setDeadline(""); setTestCases([{ input: "", output: "", hidden: true }]);
    } catch (err) {
      alert("Failed! Check console");
      console.error(err);
    }
  };

  return (
    <div className="p-8 bg-white rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold mb-6">Create Coding Assignment</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <input className="w-full p-4 border rounded" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} required />
        <textarea className="w-full p-4 border rounded h-40" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <input type="number" className="p-4 border rounded" placeholder="Marks" value={marks} onChange={e=>setMarks(e.target.value)} />
          <input type="datetime-local" className="p-4 border rounded" value={deadline} onChange={e=>setDeadline(e.target.value)} required />
        </div>

        <h3 className="text-xl font-bold">Hidden Test Cases</h3>
        {testCases.map((tc, i) => (
          <div key={i} className="p-4 bg-gray-50 rounded border">
            <div className="grid grid-cols-2 gap-4">
              <textarea placeholder="Input" className="p-3 border rounded" rows="3" value={tc.input} onChange={e => {
                const updated = [...testCases]; updated[i].input = e.target.value; setTestCases(updated);
              }} />
              <textarea placeholder="Expected Output" className="p-3 border rounded" rows="3" value={tc.output} onChange={e => {
                const updated = [...testCases]; updated[i].output = e.target.value; setTestCases(updated);
              }} />
            </div>
          </div>
        ))}
        <button type="button" onClick={addTestCase} className="px-6 py-3 bg-blue-600 text-white rounded">+ Add Test Case</button>
        <button type="submit" className="w-full py-4 bg-green-600 text-white text-xl font-bold rounded">CREATE CODING ASSIGNMENT</button>
      </form>
    </div>
  );
}