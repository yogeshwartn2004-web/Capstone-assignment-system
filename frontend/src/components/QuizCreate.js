import React, { useState } from 'react';
import axios from 'axios';

export default function QuizCreate({ token, onCreated }) {
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([]);
  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qPoints, setQPoints] = useState(1);

  const addQuestion = () => {
    if (!qText) return alert('Question text required');
    const opts = qOptions.split(',').map(o => o.trim()).filter(Boolean);
    setQuestions(prev => [...prev, { text: qText, options: opts, correctIndex: Number(qCorrect), points: Number(qPoints) }]);
    setQText(''); setQOptions(''); setQCorrect(0); setQPoints(1);
  };

  const create = async () => {
    if (!title) return alert('Title required');
    try {
      await axios.post('http://localhost:5000/api/quizzes', { title, questions, published: true }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Quiz created');
      setTitle(''); setQuestions([]);
      if (onCreated) onCreated();
    } catch (err) { console.error(err); alert('Error creating quiz'); }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6 mb-6">
      <h3 className="text-2xl font-bold mb-4">Create Quiz</h3>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Quiz title" className="w-full p-3 border rounded mb-3" />

      <div className="mb-3">
        <input value={qText} onChange={e=>setQText(e.target.value)} placeholder="Question text" className="w-full p-3 border rounded mb-2" />
        <input value={qOptions} onChange={e=>setQOptions(e.target.value)} placeholder="Options (comma separated)" className="w-full p-3 border rounded mb-2" />
        <div className="flex gap-2">
          <input type="number" value={qCorrect} onChange={e=>setQCorrect(e.target.value)} className="p-3 border rounded w-32" />
          <input type="number" value={qPoints} onChange={e=>setQPoints(e.target.value)} className="p-3 border rounded w-32" />
          <button onClick={addQuestion} className="bg-blue-600 text-white px-4 py-2 rounded">Add Question</button>
        </div>
      </div>

      <div className="mb-4">
        <h4 className="font-semibold">Questions ({questions.length})</h4>
        <ul className="list-disc pl-6">
          {questions.map((q, i) => <li key={i}>{q.text} ({q.options.length} options, correct: {q.correctIndex})</li>)}
        </ul>
      </div>

      <button onClick={create} className="bg-green-600 text-white px-6 py-3 rounded font-bold">Create Quiz</button>
    </div>
  );
}
