import { useEffect, useState } from 'react';
import api from '../../services/api';
import { Download } from 'lucide-react';

const AdminReports = () => {
  const [report, setReport] = useState(null);
  const [period, setPeriod] = useState('monthly');

  useEffect(() => {
    api.get('/admin/reports', { params: { period } }).then(({ data }) => setReport(data.data));
  }, [period]);

  const exportCSV = () => {
    window.open(`${import.meta.env.VITE_API_URL || '/api'}/admin/reports/export`, '_blank');
  };

  if (!report) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Reports & Analytics</h1>
        <button onClick={exportCSV} className="btn-primary flex items-center gap-2 text-sm"><Download className="w-4 h-4" /> Export CSV</button>
      </div>

      <select className="input-field w-48 mb-6" value={period} onChange={(e) => setPeriod(e.target.value)}>
        {['daily', 'weekly', 'monthly', 'yearly'].map((p) => <option key={p} value={p} className="capitalize">{p}</option>)}
      </select>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Appointments', value: report.summary.total },
          { label: 'Completed', value: report.summary.completed },
          { label: 'Completion Rate', value: `${report.summary.completionRate}%` },
          { label: 'Cancellation Rate', value: `${report.summary.cancellationRate}%` },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <p className="text-2xl font-bold text-primary-600">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Provider Performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700 text-left">
                <th className="pb-3">Provider</th>
                <th className="pb-3">Total</th>
                <th className="pb-3">Completed</th>
              </tr>
            </thead>
            <tbody>
              {report.byProvider.map((p, i) => (
                <tr key={i} className="border-b dark:border-gray-700/50">
                  <td className="py-2">{p.name}</td>
                  <td className="py-2">{p.total}</td>
                  <td className="py-2">{p.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
