import React, { useState } from 'react';
import Login from './components/Login';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  const logout = () => {
    localStorage.clear();
    setToken('');
    setUser(null);
  };

  if (!token) return <Login setToken={setToken} setUser={setUser} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <nav className="bg-gradient-to-r from-blue-700 to-purple-700 p-6 shadow-2xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-4xl font-bold text-white">Assignment System</h1>
          <div className="flex items-center gap-6">
            <span className="text-xl text-white font-semibold">Hello, {user?.name} ({user?.role.toUpperCase()})</span>
            {user?.role === 'admin' && (
              <button onClick={() => window.scrollTo(0,0)} className="bg-white text-purple-700 px-4 py-2 rounded-full font-bold">
                Admin Panel
              </button>
            )}
            <button onClick={logout} className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-full text-white font-bold transition transform hover:scale-110">
              Logout
            </button>
          </div>
        </div>
      </nav>
      {user?.role === 'admin' ? (
        <AdminDashboard token={token} />
      ) : user?.role === 'teacher' ? (
        <TeacherDashboard token={token} />
      ) : (
        <StudentDashboard token={token} />
      )}
    </div>
  );
}

export default App;