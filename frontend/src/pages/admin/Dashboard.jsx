import { useEffect, useState } from 'react';
import api from '../../services/api';
import { StatCard, LineChart, DoughnutChart, BarChart } from '../../components/Charts';
import { Users, Stethoscope, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setData(data.data));
  }, []);

  if (!data) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  const { stats, bookingTrend, statusBreakdown, topProviders } = data;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard title="Providers" value={stats.totalProviders} icon={Stethoscope} color="green" />
        <StatCard title="Today's Bookings" value={stats.todayAppointments} icon={Calendar} color="yellow" />
        <StatCard title="Weekly Bookings" value={stats.weeklyBookings} icon={Calendar} color="purple" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Monthly" value={stats.monthlyBookings} icon={Calendar} />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="green" />
        <StatCard title="Cancelled" value={stats.cancelled} icon={XCircle} color="red" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="yellow" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h2 className="font-semibold mb-4">Booking Trend (30 days)</h2>
          <LineChart labels={bookingTrend.map((t) => t._id)} data={bookingTrend.map((t) => t.count)} />
        </div>
        <div className="card">
          <h2 className="font-semibold mb-4">Status Breakdown</h2>
          <DoughnutChart labels={statusBreakdown.map((s) => s._id)} data={statusBreakdown.map((s) => s.count)} />
        </div>
        <div className="card lg:col-span-3">
          <h2 className="font-semibold mb-4">Top Providers</h2>
          <BarChart labels={topProviders.map((p) => p.name)} data={topProviders.map((p) => p.count)} label="Completed" />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
