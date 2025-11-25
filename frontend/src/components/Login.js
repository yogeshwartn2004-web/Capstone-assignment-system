import React, { useState } from 'react';
import axios from 'axios';

export default function Login({ setToken, setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isRegister ? 'http://localhost:5000/api/auth/register' : 'http://localhost:5000/api/auth/login';
      const payload = isRegister ? { name, email, password, role: email === 'teacher@gmail.com' ? 'teacher' : 'student' } : { email, password };
      const res = await axios.post(url, payload);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setToken(res.data.token);
      setUser(res.data.user);
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-96">
        <h2 className="text-4xl font-bold text-center mb-8 text-blue-600">{isRegister ? 'Register' : 'Login'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none" required />}
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none" required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none" required />
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold p-4 rounded-lg transition">{isRegister ? 'Register' : 'Login'}</button>
        </form>
        <button onClick={() => setIsRegister(!isRegister)} className="w-full mt-4 text-blue-600 underline">
          {isRegister ? 'Already have account? Login' : 'New user? Register'}
        </button>
        {/* helper credentials removed */}
      </div>
    </div>
  );
}