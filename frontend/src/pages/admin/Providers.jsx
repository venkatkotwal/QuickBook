import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminProviders = () => {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState('');

  const fetch = async () => {
    const { data } = await api.get('/providers/admin/all', { params: { search } });
    setProviders(data.data.providers);
  };

  useEffect(() => { const t = setTimeout(fetch, 300); return () => clearTimeout(t); }, [search]);

  const approve = async (id, approved) => {
    await api.put(`/providers/${id}/approve`, { approved });
    toast.success(approved ? 'Provider approved' : 'Provider rejected');
    fetch();
  };

  const remove = async (id) => {
    if (!confirm('Remove this provider?')) return;
    await api.delete(`/providers/${id}`);
    toast.success('Provider removed');
    fetch();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Provider Management</h1>
      <input className="input-field max-w-md mb-6" placeholder="Search providers..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="space-y-4">
        {providers.map((p) => (
          <div key={p._id} className="card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{p.user?.name}</p>
              <p className="text-sm text-primary-600">{p.specialization} &middot; {p.category}</p>
              <p className="text-sm text-gray-500">{p.location} &middot; ₹{p.consultationFee} &middot; {p.yearsOfExperience}y exp</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`badge ${p.isApproved ? 'badge-approved' : 'badge-pending'}`}>{p.isApproved ? 'Approved' : 'Pending'}</span>
              {!p.isApproved && <button onClick={() => approve(p._id, true)} className="btn-primary text-xs">Approve</button>}
              {p.isApproved && <button onClick={() => approve(p._id, false)} className="btn-secondary text-xs">Revoke</button>}
              <button onClick={() => remove(p._id)} className="btn-danger text-xs">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminProviders;
