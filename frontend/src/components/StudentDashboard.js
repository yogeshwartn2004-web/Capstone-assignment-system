import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function StudentDashboard({ token }) {
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [file, setFile] = useState(null);
  const [mySubmissions, setMySubmissions] = useState([]);

  // Fetch teachers and student's submissions on load
  useEffect(() => {
    const fetch = async () => {
      try {
        // teachers endpoint is public now; don't require Authorization header
        const tReq = axios.get('http://localhost:5000/api/users/teachers');
        const sReq = axios.get('http://localhost:5000/api/submissions/mine', { headers: { Authorization: `Bearer ${token}` } });
        const [tRes, sRes] = await Promise.all([tReq, sReq]);
        setTeachers(tRes.data);
        setMySubmissions(sRes.data);
      } catch (err) {
        console.error('Error loading teachers or submissions:', err);
        alert('Failed to load teachers or your submissions. Make sure you are logged in.');
      }
    };
    fetch();
  }, [token]);

  // When a teacher is selected, fetch that teacher's assignments
  useEffect(() => {
    if (!selectedTeacher) {
      setAssignments([]);
      return;
    }
    const fetchAssignments = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/assignments?teacherId=${selectedTeacher}`, { headers: { Authorization: `Bearer ${token}` } });
        setAssignments(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchAssignments();
  }, [selectedTeacher, token]);

  // Submit file function – 100% FIXED
  const refreshData = async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        axios.get('http://localhost:5000/api/submissions/mine', { headers: { Authorization: `Bearer ${token}` } }),
        selectedTeacher ? axios.get(`http://localhost:5000/api/assignments?teacherId=${selectedTeacher}`, { headers: { Authorization: `Bearer ${token}` } }) : Promise.resolve({ data: [] })
      ]);
      setMySubmissions(sRes.data);
      setAssignments(aRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const submitFile = async () => {
    if (!selectedId) return alert('Please select an assignment!');
    if (!file) return alert('Please choose a file to submit!');

    const formData = new FormData();
    formData.append('assignmentId', selectedId);
    formData.append('file', file);

    try {
      await axios.post('http://localhost:5000/api/assignments/submit', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Important: Let browser set Content-Type automatically for file upload
        }
      });
      alert('FILE SUBMITTED SUCCESSFULLY!');
      setFile(null);
      setSelectedId('');
      document.getElementById('fileInput').value = '';
      await refreshData();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Submission failed. Try again!';
      alert(errorMsg);
    }
  };

  // Helper maps for displaying submitted vs pending
  const submittedMap = {};
  mySubmissions.forEach(s => {
    const aid = s.assignment && s.assignment._id ? s.assignment._id : s.assignment;
    submittedMap[aid] = s;
  });
  const submittedIds = new Set(Object.keys(submittedMap));

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h2 className="text-4xl font-bold text-center mb-10 text-purple-700">Student Dashboard</h2>
      <div className="bg-white rounded-2xl shadow-2xl p-10">
        <h3 className="text-2xl font-semibold mb-6 text-gray-800">Submit Your Assignment</h3>

        {/* Teacher Dropdown */}
        <select value={selectedTeacher} onChange={e => setSelectedTeacher(e.target.value)} className="w-full p-4 mb-4 border rounded">
          <option value="">-- Select Teacher --</option>
          {teachers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}
        </select>

        {/* Assignment Dropdown */}
        {assignments.length === 0 ? (
          <p className="text-center text-gray-500 mb-4">Select a teacher to view assignments</p>
        ) : (
        <select 
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)} 
          className="w-full p-5 text-lg border-2 border-gray-300 rounded-xl mb-6 focus:border-purple-500 outline-none"
        >
          <option value="">-- Select Assignment --</option>
          {assignments.map(a => (
            <option key={a._id} value={a._id}>
              {a.title} - Due: {new Date(a.dueDate).toLocaleDateString()}
            </option>
          ))}
        </select>
        )}

        {/* File Input */}
        <input 
          id="fileInput"
          type="file" 
          onChange={(e) => setFile(e.target.files[0])} 
          className="w-full p-5 text-lg border-2 border-dashed border-purple-400 rounded-xl mb-6 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700"
        />

        {/* Submit Button */}
        <button 
          onClick={submitFile} 
          className="w-full bg-purple-600 hover:bg-purple-700 text-white text-2xl font-bold py-6 rounded-xl transition transform hover:scale-105"
        >
          SUBMIT ASSIGNMENT
        </button>
      </div>
      {/* List assignments split into Pending and Submitted */}
      <div className="max-w-4xl mx-auto mt-8 space-y-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="text-2xl font-bold mb-4">Pending Assignments</h3>
          {assignments.filter(a => !submittedIds.has(a._id)).length === 0 ? (
            <p className="text-gray-500">No pending assignments for the selected teacher.</p>
          ) : (
            <ul className="space-y-3">
              {assignments.filter(a => !submittedIds.has(a._id)).map(a => (
                <li key={a._id} className="p-4 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{a.title}</div>
                    <div className="text-sm text-gray-500">Due: {new Date(a.dueDate).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <button onClick={() => { setSelectedId(a._id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="bg-purple-600 text-white px-4 py-2 rounded">Select</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="text-2xl font-bold mb-4">Submitted Assignments</h3>
          {mySubmissions.length === 0 ? (
            <p className="text-gray-500">You haven't submitted any assignments yet.</p>
          ) : (
            <ul className="space-y-3">
              {mySubmissions.map(s => (
                <li key={s._id} className="p-4 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{s.assignment?.title || 'Assignment'}</div>
                    <div className="text-sm text-gray-500">Submitted: {new Date(s.submittedAt).toLocaleString()}</div>
                  </div>
                  <div>
                    <a href={s.fileUrl && (s.fileUrl.startsWith('http') ? s.fileUrl : `http://localhost:5000/uploads/${s.fileUrl}`)} target="_blank" rel="noopener noreferrer" className="bg-green-600 text-white px-4 py-2 rounded">View</a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}