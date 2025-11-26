import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Analytics({ token }) {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const load = async () => {
      try {
        // simple analytics: fetch user's quiz submissions and compute average
        const res = await axios.get('http://localhost:5000/api/quizzes/mine', { headers: { Authorization: `Bearer ${token}` } });
        const subs = res.data || [];
        if (subs.length === 0) return setStats({ avg: 0, attempts: 0 });
        const avg = subs.reduce((s, x) => s + (x.score || 0), 0) / subs.length;
        setStats({ avg: Math.round(avg * 100) / 100, attempts: subs.length });
      } catch (err) { console.error(err); }
    };
    load();
  }, [token]);

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h3 className="text-2xl font-bold mb-4">Performance Analytics</h3>
      {!stats ? <p className="text-gray-500">No data yet</p> : (
        <div className="space-y-3">
          <div>Average Quiz Score: <strong>{stats.avg}</strong></div>
          <div>Total Attempts: <strong>{stats.attempts}</strong></div>
        </div>
      )}
    </div>
  );
}
