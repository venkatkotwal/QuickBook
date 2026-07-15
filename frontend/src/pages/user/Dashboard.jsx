import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatCard, LineChart } from '../../components/Charts';
import { Calendar, CheckCircle, XCircle, Clock, Plus } from 'lucide-react';
import { formatDate, getStatusBadge } from '../../utils/helpers';

const UserDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/appointments/dashboard/user').then(({ data }) => setData(data.data));
  }, []);

  if (!data) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  const { stats, recent, monthlyTrend } = data;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">My Dashboard</h1>
        <Link to="/providers" className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Book New</Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Total" value={stats.total} icon={Calendar} />
        <StatCard title="Upcoming" value={stats.upcoming} icon={Clock} color="yellow" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="green" />
        <StatCard title="Cancelled" value={stats.cancelled} icon={XCircle} color="red" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="purple" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="font-semibold mb-4">Monthly Booking Trend</h2>
          <LineChart
            labels={monthlyTrend.map((t) => t._id)}
            data={monthlyTrend.map((t) => t.count)}
          />
        </div>
        <div className="card">
          <h2 className="font-semibold mb-4">Recent Appointments</h2>
          {recent.length === 0 ? <p className="text-gray-500">No appointments yet.</p> :
            <div className="space-y-3">
              {recent.map((a) => (
                <div key={a._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{a.provider?.user?.name}</p>
                    <p className="text-xs text-gray-500">{formatDate(a.date)} at {a.startTime}</p>
                  </div>
                  <span className={`badge ${getStatusBadge(a.status)} capitalize`}>{a.status}</span>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
