import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const ProviderSchedule = () => {
  const [profile, setProfile] = useState(null);
  const [workingHours, setWorkingHours] = useState([]);
  const [slotDuration, setSlotDuration] = useState(30);

  useEffect(() => {
    api.get('/providers/me/profile').then(({ data }) => {
      setProfile(data.data);
      setWorkingHours(data.data.workingHours || []);
      setSlotDuration(data.data.slotDuration || 30);
    });
  }, []);

  const updateDay = (index, field, value) => {
    const updated = [...workingHours];
    updated[index] = { ...updated[index], [field]: value };
    setWorkingHours(updated);
  };

  const save = async () => {
    try {
      await api.put('/providers/me/profile', { workingHours, slotDuration });
      toast.success('Schedule updated');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (!profile) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manage Schedule</h1>
      <div className="card mb-6">
        <label className="block text-sm font-medium mb-2">Slot Duration (minutes)</label>
        <select className="input-field w-48" value={slotDuration} onChange={(e) => setSlotDuration(Number(e.target.value))}>
          {[15, 30, 45, 60].map((d) => <option key={d} value={d}>{d} min</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {days.map((day, i) => {
          const wh = workingHours[i] || { day, isWorking: false };
          return (
            <div key={day} className="card">
              <div className="flex items-center gap-4 mb-3">
                <label className="flex items-center gap-2 capitalize font-medium w-32">
                  <input type="checkbox" checked={wh.isWorking} onChange={(e) => updateDay(i, 'isWorking', e.target.checked)} />
                  {day}
                </label>
              </div>
              {wh.isWorking && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['startTime', 'endTime', 'breakStart', 'breakEnd'].map((field) => (
                    <div key={field}>
                      <label className="block text-xs text-gray-500 mb-1 capitalize">{field.replace(/([A-Z])/g, ' $1')}</label>
                      <input type="time" className="input-field" value={wh[field] || ''} onChange={(e) => updateDay(i, field, e.target.value)} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button onClick={save} className="btn-primary mt-6">Save Schedule</button>
    </div>
  );
};

export default ProviderSchedule;
