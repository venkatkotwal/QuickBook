import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusBadge } from '../../utils/helpers';

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState('');
  const [bookingId, setBookingId] = useState('');

  const fetch = async () => {
    const params = {};
    if (status) params.status = status;
    if (bookingId) params.bookingId = bookingId;
    const { data } = await api.get('/appointments/admin/all', { params });
    setAppointments(data.data.appointments);
  };

  useEffect(() => { fetch(); }, [status, bookingId]);

  const updateStatus = async (id, newStatus) => {
    await api.put(`/appointments/${id}/status`, { status: newStatus });
    toast.success('Updated');
    fetch();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Appointment Administration</h1>
      <div className="flex flex-wrap gap-4 mb-6">
        <input className="input-field max-w-xs" placeholder="Search by Booking ID..." value={bookingId} onChange={(e) => setBookingId(e.target.value)} />
        <select className="input-field w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Status</option>
          {['pending', 'approved', 'completed', 'cancelled', 'rescheduled'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="space-y-4">
        {appointments.map((a) => (
          <div key={a._id} className="card">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm text-primary-600">{a.bookingId}</span>
                  <span className={`badge ${getStatusBadge(a.status)} capitalize`}>{a.status}</span>
                </div>
                <p className="font-medium">{a.user?.name} → {a.provider?.user?.name}</p>
                <p className="text-sm text-gray-500">{formatDate(a.date)} &middot; {a.startTime} - {a.endTime}</p>
                <p className="text-sm text-gray-500">Reason: {a.reason}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {a.status === 'pending' && <button onClick={() => updateStatus(a._id, 'approved')} className="btn-primary text-xs">Approve</button>}
                {!['cancelled', 'completed'].includes(a.status) && (
                  <>
                    <button onClick={() => updateStatus(a._id, 'completed')} className="btn-secondary text-xs">Complete</button>
                    <button onClick={() => updateStatus(a._id, 'cancelled')} className="btn-danger text-xs">Cancel</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminAppointments;
