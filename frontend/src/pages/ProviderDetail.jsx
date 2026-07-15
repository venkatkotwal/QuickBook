import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Star, MapPin, Clock, DollarSign, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/helpers';

const ProviderDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    api.get(`/providers/${id}`).then(({ data }) => {
      setProvider(data.data.provider);
      setReviews(data.data.reviews);
    });
  }, [id]);

  useEffect(() => {
    if (!selectedDate) return;
    api.get(`/providers/${id}/availability`, { params: { date: selectedDate } })
      .then(({ data }) => setSlots(data.data.slots || []));
  }, [selectedDate, id]);

  const handleBook = () => {
    if (!user) { navigate('/login'); return; }
    if (!selectedSlot) return;
    navigate(`/book/${id}?date=${selectedDate}&start=${selectedSlot.startTime}&end=${selectedSlot.endTime}`);
  };

  if (!provider) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  const p = provider;
  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="card mb-8">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-primary-600 font-bold text-3xl shrink-0">
            {p.user?.name?.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{p.user?.name}</h1>
            <p className="text-primary-600 font-medium">{p.specialization}</p>
            <p className="text-gray-500 mt-2">{p.biography}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /> {p.averageRating} ({p.totalReviews} reviews)</span>
              <span className="flex items-center gap-1"><Award className="w-4 h-4" /> {p.qualifications}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {p.yearsOfExperience} years</span>
              <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> ₹{p.consultationFee}</span>
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {p.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Select Date & Time</h2>
          <input type="date" min={minDate} className="input-field mb-4" value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null); }} />
          {selectedDate && (
            <div className="grid grid-cols-3 gap-2">
              {slots.length === 0 ? <p className="col-span-3 text-gray-500 text-sm">No slots available</p> :
                slots.map((slot) => (
                  <button key={slot.startTime} disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition ${
                      selectedSlot?.startTime === slot.startTime ? 'bg-primary-600 text-white' :
                      slot.available ? 'bg-gray-100 hover:bg-primary-50 dark:bg-gray-700 dark:hover:bg-primary-900/30' : 'bg-gray-50 text-gray-300 cursor-not-allowed dark:bg-gray-800'
                    }`}>
                    {slot.startTime}
                  </button>
                ))}
            </div>
          )}
          <button onClick={handleBook} disabled={!selectedSlot} className="btn-primary w-full mt-6">
            {user ? 'Book Appointment' : 'Login to Book'}
          </button>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Patient Reviews</h2>
          {reviews.length === 0 ? <p className="text-gray-500">No reviews yet.</p> :
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {reviews.map((r) => (
                <div key={r._id} className="border-b dark:border-gray-700 pb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{r.user?.name}</span>
                    <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}</div>
                  </div>
                  <p className="text-sm text-gray-500">{r.comment}</p>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
    </div>
  );
};

export default ProviderDetail;
