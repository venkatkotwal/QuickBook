import { useEffect, useState } from 'react';
import api from '../../services/api';
import { StatCard, LineChart } from '../../components/Charts';
import { Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { formatDate, getStatusBadge } from '../../utils/helpers';

const ProviderDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/appointments/dashboard/provider').then(({ data }) => setData(data.data));
  }, []);

  if (!data) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  const { stats, todayAppointments, monthlyTrend } = data;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Provider Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Today" value={stats.today} icon={Calendar} />
        <StatCard title="Upcoming" value={stats.upcoming} icon={Clock} color="yellow" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="green" />
        <StatCard title="Cancelled" value={stats.cancelled} icon={XCircle} color="red" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="purple" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Today&apos;s Appointments</h2>
          {todayAppointments.length === 0 ? <p className="text-gray-500">No appointments today.</p> :
            <div className="space-y-3">
              {todayAppointments.map((a) => (
                <div key={a._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{a.user?.name}</p>
                    <p className="text-xs text-gray-500">{a.startTime} - {a.endTime}</p>
                  </div>
                  <span className={`badge ${getStatusBadge(a.status)} capitalize`}>{a.status}</span>
                </div>
              ))}
            </div>
          }
        </div>
        <div className="card">
          <h2 className="font-semibold mb-4">Booking Trends</h2>
          <LineChart labels={monthlyTrend.map((t) => t._id)} data={monthlyTrend.map((t) => t.count)} color="#10b981" />
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
