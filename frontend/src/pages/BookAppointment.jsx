import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';
import { CheckCircle } from 'lucide-react';

const BookAppointment = () => {
  const { providerId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const [provider, setProvider] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  const date = searchParams.get('date');
  const startTime = searchParams.get('start');
  const endTime = searchParams.get('end');

  useEffect(() => {
    api.get(`/providers/${providerId}`).then(({ data }) => setProvider(data.data.provider));
  }, [providerId]);

  const onSubmit = async (data) => {
    try {
      const { data: res } = await api.post('/appointments', {
        providerId,
        date,
        startTime,
        endTime,
        reason: data.reason,
      });
      setConfirmed(res.data);
      toast.success('Appointment booked!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
  };

  if (!provider) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  if (confirmed) {
    return (
      <div className="max-w-lg mx-auto card text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
        <div className="text-left space-y-2 mt-6 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
          <p><strong>Booking ID:</strong> {confirmed.bookingId}</p>
          <p><strong>Provider:</strong> {confirmed.provider?.user?.name}</p>
          <p><strong>Date:</strong> {formatDate(confirmed.date)}</p>
          <p><strong>Time:</strong> {confirmed.startTime} - {confirmed.endTime}</p>
          <p><strong>Status:</strong> <span className="badge badge-pending capitalize">{confirmed.status}</span></p>
          <p><strong>Fee:</strong> ₹{confirmed.consultationFee}</p>
        </div>
        {confirmed.qrCode && <img src={confirmed.qrCode} alt="QR" className="mx-auto mt-4 w-32 h-32" />}
        <button onClick={() => navigate('/appointments')} className="btn-primary mt-6">View My Appointments</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Confirm Booking</h1>
      <div className="card mb-6">
        <h3 className="font-semibold">{provider.user?.name}</h3>
        <p className="text-primary-600 text-sm">{provider.specialization}</p>
        <div className="mt-3 text-sm space-y-1 text-gray-500">
          <p>Date: {formatDate(date)}</p>
          <p>Time: {startTime} - {endTime}</p>
          <p>Fee: ₹{provider.consultationFee}</p>
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Reason for Appointment</label>
          <textarea rows={4} className="input-field" placeholder="Describe your reason for visit..."
            {...register('reason', { required: 'Please provide a reason' })} />
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
};

export default BookAppointment;
