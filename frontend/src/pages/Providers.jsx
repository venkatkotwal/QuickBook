import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, Star, MapPin, Filter } from 'lucide-react';

const Providers = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = { category: 'doctor' };
        if (search) params.search = search;
        if (sort) params.sort = sort;
        const { data } = await api.get('/providers', { params });
        setProviders(data.data.providers);
      } catch {} finally { setLoading(false); }
    };
    const timer = setTimeout(fetch, 300);
    return () => clearTimeout(timer);
  }, [search, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Find Doctors</h1>
      <p className="text-gray-500 mb-8">Browse and book appointments with trusted doctors.</p>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input className="input-field pl-10" placeholder="Search by doctor name, specialization, location..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input-field md:w-48" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort By</option>
          <option value="rating">Highest Rating</option>
          <option value="experience">Most Experience</option>
          <option value="fee_low">Lowest Fee</option>
          <option value="fee_high">Highest Fee</option>
        </select>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="card animate-pulse h-64" />)}
        </div>
      ) : providers.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No providers found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((p) => (
            <Link key={p._id} to={`/providers/${p._id}`} className="card hover:shadow-lg transition group">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-primary-600 font-bold text-xl shrink-0">
                  {p.user?.name?.charAt(0) || 'P'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg group-hover:text-primary-600 transition truncate">{p.user?.name}</h3>
                  <p className="text-primary-600 text-sm">{p.specialization}</p>
                  <p className="text-gray-500 text-sm capitalize">{p.category} &middot; {p.yearsOfExperience}y exp</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t dark:border-gray-700">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{p.averageRating}</span>
                  <span className="text-gray-400 text-sm">({p.totalReviews})</span>
                </div>
                <span className="font-semibold text-primary-600">₹{p.consultationFee}</span>
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm text-gray-500">
                <MapPin className="w-3.5 h-3.5" /> {p.location || 'N/A'}
                <span className={`ml-auto badge ${p.isAvailable ? 'badge-approved' : 'badge-cancelled'}`}>
                  {p.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Providers;
