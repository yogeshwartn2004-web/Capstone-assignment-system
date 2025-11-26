import React, { useEffect, useState } from 'react';
import axios from 'axios';
import QuizTake from './QuizTake';

export default function QuizList({ token, role }) {
  const [quizzes, setQuizzes] = useState([]);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/quizzes', { headers: { Authorization: `Bearer ${token}` } });
      setQuizzes(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { load(); }, [token]);

  return (
    <div className="bg-white rounded-2xl shadow p-6 mb-6">
      <h3 className="text-2xl font-bold mb-4">Quizzes</h3>
      {quizzes.length === 0 ? <p className="text-gray-500">No quizzes yet</p> : (
        <ul className="space-y-3">
          {quizzes.map(q => (
            <li key={q._id} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{q.title}</div>
                <div className="text-sm text-gray-500">Questions: {q.questions?.length || 0}</div>
              </div>
              <div>
                {role !== 'teacher' ? (
                  <button onClick={() => setSelected(q._id)} className="bg-purple-600 text-white px-4 py-2 rounded">Take</button>
                ) : (
                  <button onClick={() => alert('Teacher preview not implemented')} className="bg-gray-600 text-white px-4 py-2 rounded">Preview</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {selected && <QuizTake quizId={selected} token={token} onDone={() => { setSelected(null); load(); }} />}
    </div>
  );
}
