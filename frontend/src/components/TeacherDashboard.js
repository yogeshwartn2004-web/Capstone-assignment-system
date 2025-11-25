import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function TeacherDashboard({ token }) {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Fetch all assignments
  useEffect(() => {
    axios.get('http://localhost:5000/api/assignments', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setAssignments(res.data));
  }, [token]);

  // View submissions
  const viewSubmissions = async (assignmentId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/assignments/${assignmentId}/submissions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubmissions(res.data);
      setSelectedAssignment(assignments.find(a => a._id === assignmentId));
    } catch (err) {
      alert('No submissions yet or error');
    }
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/assignments/create', { title, description, dueDate }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Assignment Created!');
      setTitle(''); setDescription(''); setDueDate('');
      window.location.reload();
    } catch (err) { alert('Error'); }
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h2 className="text-5xl font-bold text-center mb-10 text-green-700">Teacher Dashboard</h2>

      {/* Create Assignment */}
      <div className="bg-white rounded-2xl shadow-2xl p-10 mb-10">
        <h3 className="text-3xl font-bold mb-6">Create New Assignment</h3>
        <form onSubmit={createAssignment} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} className="p-4 border-2 rounded-xl" required />
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="p-4 border-2 rounded-xl" required />
          <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl text-xl">
            CREATE ASSIGNMENT
          </button>
        </form>
        <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} className="w-full p-4 mt-6 border-2 rounded-xl h-32" required />
      </div>

      {/* Assignments List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {assignments.map(ass => (
          <div key={ass._id} className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-8 rounded-2xl shadow-xl transform hover:scale-105 transition">
            <h3 className="text-2xl font-bold mb-3">{ass.title}</h3>
            <p className="mb-4 opacity-90">{ass.description}</p>
            <p className="text-sm">Due: {new Date(ass.dueDate).toLocaleDateString()}</p>
            <button 
              onClick={() => viewSubmissions(ass._id)}
              className="mt-6 bg-white text-purple-600 font-bold px-8 py-3 rounded-full hover:bg-gray-100"
            >
              VIEW SUBMISSIONS
            </button>
          </div>
        ))}
      </div>

      {/* Submissions Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-screen overflow-y-auto p-10">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-bold text-purple-700">
                Submissions for: {selectedAssignment.title}
              </h3>
              <button onClick={() => { setSelectedAssignment(null); setSubmissions([]); }} className="text-4xl">&times;</button>
            </div>

            {submissions.length === 0 ? (
              <p className="text-center text-gray-500 text-xl">No submissions yet</p>
            ) : (
              <div className="space-y-6">
                {submissions.map(sub => (
                  <div key={sub._id} className="bg-gray-50 p-6 rounded-2xl border-2 border-purple-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xl font-bold text-purple-700">{sub.student.name}</p>
                        <p className="text-gray-600">{sub.student.email}</p>
                        <p className="text-sm text-gray-500">Submitted: {new Date(sub.submittedAt).toLocaleString()}</p>
                      </div>
                      <a
                        href={sub.fileUrl && (sub.fileUrl.startsWith('http') ? sub.fileUrl : `http://localhost:5000/uploads/${sub.fileUrl}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full font-bold text-lg"
                      >
                        VIEW / DOWNLOAD
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}