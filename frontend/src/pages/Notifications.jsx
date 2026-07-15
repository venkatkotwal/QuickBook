import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Bell, Trash2 } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const fetch = async () => {
    const { data } = await api.get('/notifications');
    setNotifications(data.data.notifications);
    setUnread(data.data.unreadCount);
  };

  useEffect(() => { fetch(); }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    fetch();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    toast.success('All marked as read');
    fetch();
  };

  const clearOld = async () => {
    await api.delete('/notifications/clear-old');
    toast.success('Old notifications cleared');
    fetch();
  };

  const deleteNotif = async (id) => {
    await api.delete(`/notifications/${id}`);
    fetch();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notifications {unread > 0 && <span className="text-sm bg-red-500 text-white px-2 py-0.5 rounded-full ml-2">{unread}</span>}</h1>
        <div className="flex gap-2">
          <button onClick={markAllRead} className="btn-secondary text-sm">Mark All Read</button>
          <button onClick={clearOld} className="btn-secondary text-sm">Clear Old</button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">
          <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No notifications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n._id} className={`card flex justify-between items-start ${!n.isRead ? 'border-l-4 border-l-primary-500' : ''}`}>
              <div className="flex-1 cursor-pointer" onClick={() => !n.isRead && markRead(n._id)}>
                <p className="font-medium text-sm">{n.title}</p>
                <p className="text-gray-500 text-sm mt-1">{n.message}</p>
                <p className="text-xs text-gray-400 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => deleteNotif(n._id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
