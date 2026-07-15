import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusBadge } from '../../utils/helpers';

const ProviderAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('');

  const fetch = async () => {
    const params = filter ? { status: filter } : {};
    const { data } = await api.get('/appointments/provider', { params });
    setAppointments(data.data);
  };

  useEffect(() => { fetch(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast.success(`Appointment ${status}`);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manage Appointments</h1>
      <select className="input-field w-48 mb-6" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">All Status</option>
        {['pending', 'approved', 'completed', 'cancelled'].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
      </select>

      <div className="space-y-4">
        {appointments.map((a) => (
          <div key={a._id} className="card">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm text-primary-600">{a.bookingId}</span>
                  <span className={`badge ${getStatusBadge(a.status)} capitalize`}>{a.status}</span>
                </div>
                <p className="font-semibold">{a.user?.name}</p>
                <p className="text-sm text-gray-500">{formatDate(a.date)} &middot; {a.startTime} - {a.endTime}</p>
                <p className="text-sm text-gray-500">Reason: {a.reason}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {a.status === 'pending' && (
                  <>
                    <button onClick={() => updateStatus(a._id, 'approved')} className="btn-primary text-sm">Approve</button>
                    <button onClick={() => updateStatus(a._id, 'rejected')} className="btn-danger text-sm">Reject</button>
                  </>
                )}
                {a.status === 'approved' && (
                  <button onClick={() => updateStatus(a._id, 'completed')} className="btn-primary text-sm">Mark Completed</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {appointments.length === 0 && <div className="card text-center py-12 text-gray-500">No appointments found.</div>}
      </div>
    </div>
  );
};

export default ProviderAppointments;
