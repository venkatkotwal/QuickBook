import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const fetch = async () => {
    const { data } = await api.get('/admin/users', { params: { search } });
    setUsers(data.data.users);
  };

  useEffect(() => { const t = setTimeout(fetch, 300); return () => clearTimeout(t); }, [search]);

  const toggleStatus = async (id) => {
    await api.put(`/admin/users/${id}/toggle-status`);
    toast.success('Status updated');
    fetch();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return;
    await api.delete(`/admin/users/${id}`);
    toast.success('User deleted');
    fetch();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <input className="input-field max-w-md mb-6" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-gray-700 text-left">
              <th className="pb-3 pr-4">Name</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Phone</th>
              <th className="pb-3 pr-4">Role</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b dark:border-gray-700/50">
                <td className="py-3 pr-4 font-medium">{u.name}</td>
                <td className="py-3 pr-4">{u.email}</td>
                <td className="py-3 pr-4">{u.phone}</td>
                <td className="py-3 pr-4 capitalize">{u.role}</td>
                <td className="py-3 pr-4">
                  <span className={`badge ${u.isActive ? 'badge-approved' : 'badge-cancelled'}`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                </td>
                <td className="py-3 flex gap-2">
                  <button onClick={() => toggleStatus(u._id)} className="btn-secondary text-xs">{u.isActive ? 'Deactivate' : 'Activate'}</button>
                  {u.role !== 'admin' && <button onClick={() => deleteUser(u._id)} className="btn-danger text-xs">Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
