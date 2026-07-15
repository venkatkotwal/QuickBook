import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const [settings, setSettings] = useState({});
  const [holidays, setHolidays] = useState([]);
  const [newHoliday, setNewHoliday] = useState({ title: '', date: '', isGlobal: true });

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => setSettings(data.data));
    api.get('/admin/holidays').then(({ data }) => setHolidays(data.data));
  }, []);

  const saveSettings = async () => {
    await api.put('/admin/settings', settings);
    toast.success('Settings saved');
  };

  const addHoliday = async (e) => {
    e.preventDefault();
    await api.post('/admin/holidays', newHoliday);
    toast.success('Holiday added');
    setNewHoliday({ title: '', date: '', isGlobal: true });
    const { data } = await api.get('/admin/holidays');
    setHolidays(data.data);
  };

  const deleteHoliday = async (id) => {
    await api.delete(`/admin/holidays/${id}`);
    setHolidays(holidays.filter((h) => h._id !== id));
    toast.success('Holiday removed');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">System Settings</h1>

      <div className="card mb-8">
        <h2 className="font-semibold mb-4">General Settings</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">App Name</label>
            <input className="input-field" value={settings.appName || ''} onChange={(e) => setSettings({ ...settings, appName: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slot Duration (min)</label>
            <input type="number" className="input-field" value={settings.slotDuration || 30} onChange={(e) => setSettings({ ...settings, slotDuration: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Max Advance Booking (days)</label>
            <input type="number" className="input-field" value={settings.maxAdvanceBookingDays || 30} onChange={(e) => setSettings({ ...settings, maxAdvanceBookingDays: Number(e.target.value) })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Cancellation Hours</label>
            <input type="number" className="input-field" value={settings.cancellationHours || 24} onChange={(e) => setSettings({ ...settings, cancellationHours: Number(e.target.value) })} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!settings.enableEmailNotifications} onChange={(e) => setSettings({ ...settings, enableEmailNotifications: e.target.checked })} />
            Enable Email Notifications
          </label>
        </div>
        <button onClick={saveSettings} className="btn-primary mt-4">Save Settings</button>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4">Holiday Management</h2>
        <form onSubmit={addHoliday} className="flex flex-wrap gap-3 mb-4">
          <input className="input-field flex-1 min-w-[200px]" placeholder="Holiday title" value={newHoliday.title} onChange={(e) => setNewHoliday({ ...newHoliday, title: e.target.value })} required />
          <input type="date" className="input-field w-40" value={newHoliday.date} onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })} required />
          <button type="submit" className="btn-primary">Add Holiday</button>
        </form>
        <div className="space-y-2">
          {holidays.map((h) => (
            <div key={h._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium text-sm">{h.title}</p>
                <p className="text-xs text-gray-500">{new Date(h.date).toDateString()} {h.isGlobal ? '(Global)' : ''}</p>
              </div>
              <button onClick={() => deleteHoliday(h._id)} className="btn-danger text-xs">Delete</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
