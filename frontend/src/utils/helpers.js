export const getStatusBadge = (status) => {
  const map = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
    rescheduled: 'badge-rescheduled',
    rejected: 'badge-cancelled',
  };
  return map[status] || 'badge-pending';
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
};

export const formatTime = (time) => time || '';

export const getDashboardPath = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'provider') return '/provider/dashboard';
  return '/dashboard';
};

export const categories = [
  { value: 'doctor', label: 'Doctors' },
];
