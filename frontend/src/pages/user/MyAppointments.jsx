import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, getStatusBadge } from '../../utils/helpers';

const tabs = ['all', 'pending', 'approved', 'completed', 'cancelled', 'rescheduled'];

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = tab !== 'all' ? { status: tab } : {};
      const { data } = await api.get('/appointments/my', { params });
      setAppointments(data.data.appointments);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [tab]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`, { reason: 'Cancelled by user' });
      toast.success('Appointment cancelled');
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Appointments</h1>
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${tab === t ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="card h-24" />)}</div> :
        appointments.length === 0 ? <div className="card text-center py-12 text-gray-500">No appointments found.</div> :
        <div className="space-y-4">
          {appointments.map((a) => (
            <div key={a._id} className="card">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-sm text-primary-600">{a.bookingId}</span>
                    <span className={`badge ${getStatusBadge(a.status)} capitalize`}>{a.status}</span>
                  </div>
                  <p className="font-semibold">{a.provider?.user?.name} - {a.provider?.specialization}</p>
                  <p className="text-sm text-gray-500">{formatDate(a.date)} &middot; {a.startTime} - {a.endTime}</p>
                  <p className="text-sm text-gray-500 mt-1">Reason: {a.reason}</p>
                </div>
                <div className="flex gap-2">
                  {['pending', 'approved'].includes(a.status) && (
                    <button onClick={() => handleCancel(a._id)} className="btn-danger text-sm">Cancel</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      }
    </div>
  );
};

export default MyAppointments;
