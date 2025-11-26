import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function StudentHistory({ token }) {
  const [subs, setSubs] = useState([]);
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/quizzes/mine', { headers: { Authorization: `Bearer ${token}` } });
        setSubs(res.data);
      } catch (err) { console.error(err); }
    };
    load();
  }, [token]);

  return (
    <div className="bg-white rounded-2xl shadow p-6 mb-6">
      <h3 className="text-2xl font-bold mb-4">Your Quiz History</h3>
      {subs.length === 0 ? <p className="text-gray-500">No quiz attempts yet.</p> : (
        <ul className="space-y-3">
          {subs.map(s => (
            <li key={s._id} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{s.quiz?.title}</div>
                <div className="text-sm text-gray-500">Score: {s.score}</div>
              </div>
              <div className="text-sm text-gray-500">{new Date(s.finishedAt || s.createdAt).toLocaleString()}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
