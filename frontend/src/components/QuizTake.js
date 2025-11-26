import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function QuizTake({ quizId, token, onDone }) {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/quizzes/${quizId}`, { headers: { Authorization: `Bearer ${token}` } });
        setQuiz(res.data);
      } catch (err) { console.error(err); }
    };
    load();
  }, [quizId, token]);

  const select = (qId, idx) => setAnswers(prev => ({ ...prev, [qId]: idx }));

  const submit = async () => {
    const payload = { answers: Object.keys(answers).map(k => ({ questionId: k, selectedIndex: answers[k] })) };
    try {
      const res = await axios.post(`http://localhost:5000/api/quizzes/${quizId}/submit`, payload, { headers: { Authorization: `Bearer ${token}` } });
      alert('Submitted. Score: ' + res.data.score);
      if (onDone) onDone();
    } catch (err) { console.error(err); alert('Submit failed'); }
  };

  if (!quiz) return <div className="p-4">Loading...</div>;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-3xl w-full max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold">{quiz.title}</h3>
          <button onClick={() => onDone && onDone()} className="text-3xl">&times;</button>
        </div>
        <div className="space-y-6">
          {quiz.questions.map(q => (
            <div key={q._id} className="p-4 border rounded">
              <div className="font-semibold mb-2">{q.text}</div>
              <div className="space-y-2">
                {q.options.map((opt, i) => (
                  <div key={i}>
                    <label className="inline-flex items-center gap-3">
                      <input type="radio" name={q._id} checked={answers[q._id] === i} onChange={() => select(q._id, i)} />
                      <span>{opt}</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={() => onDone && onDone()} className="px-4 py-2">Cancel</button>
          <button onClick={submit} className="bg-green-600 text-white px-6 py-2 rounded">Submit</button>
        </div>
      </div>
    </div>
  );
}
