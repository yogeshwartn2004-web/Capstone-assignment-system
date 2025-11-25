import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard({ token }) {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [editing, setEditing] = useState(null);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/admin/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(res.data);
    } catch (err) {
      alert('Failed to load teachers');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadTeachers(); }, [token]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/admin/teachers', form, { headers: { Authorization: `Bearer ${token}` } });
      setForm({ name: '', email: '', password: '' });
      loadTeachers();
    } catch (err) {
      alert(err.response?.data?.message || 'Create failed');
    }
  };

  const startEdit = (t) => {
    setEditing(t);
    setForm({ name: t.name, email: t.email, password: '' });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/admin/teachers/${editing._id}`, form, { headers: { Authorization: `Bearer ${token}` } });
      setEditing(null);
      setForm({ name: '', email: '', password: '' });
      loadTeachers();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/teachers/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      loadTeachers();
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h2 className="text-4xl font-bold text-center mb-6">Admin — Teacher Management</h2>

      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h3 className="text-2xl font-semibold mb-4">{editing ? 'Edit Teacher' : 'Add Teacher'}</h3>
        <form onSubmit={editing ? handleUpdate : handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input name="name" placeholder="Name" value={form.name} onChange={handleChange} className="p-3 border rounded" required />
          <input name="email" placeholder="Email" value={form.email} onChange={handleChange} className="p-3 border rounded" type="email" required />
          <input name="password" placeholder="Password" value={form.password} onChange={handleChange} className="p-3 border rounded" type="password" required={!editing} />
          <div className="md:col-span-3 flex gap-4 mt-2">
            <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded">{editing ? 'Update' : 'Create'}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm({ name: '', email: '', password: '' }); }} className="px-6 py-3 border rounded">Cancel</button>}
          </div>
        </form>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-2xl font-semibold mb-4">Teachers</h3>
        {loading ? <p>Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Created</th>
                  <th className="px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map(t => (
                  <tr key={t._id} className="border-b">
                    <td className="px-4 py-2">{t.name}</td>
                    <td className="px-4 py-2">{t.email}</td>
                    <td className="px-4 py-2">{new Date(t.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-2 text-center">
                      <button onClick={() => startEdit(t)} className="mr-2 px-4 py-2 bg-yellow-400 rounded">Edit</button>
                      <button onClick={() => handleDelete(t._id)} className="px-4 py-2 bg-red-500 text-white rounded">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
