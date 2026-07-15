import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { getDashboardPath } from '../utils/helpers';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';

const Register = () => {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('user');

  const onSubmit = async (data) => {
    try {
      const user = await registerUser({ ...data, role, category: role === 'provider' ? 'doctor' : 'user' });
      toast.success('Account created successfully!');
      navigate(getDashboardPath(user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-7 h-7 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-gray-500 mt-1">Join QuickBook today</p>
        </div>

        <div className="flex gap-2 mb-6">
          {['user', 'provider'].map((r) => (
            <button key={r} type="button" onClick={() => setRole(r)}
              className={`flex-1 py-2 rounded-lg font-medium capitalize transition ${role === r ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
              {r === 'user' ? 'Patient' : 'Doctor'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input className="input-field" {...register('name', { required: 'Required' })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" className="input-field" {...register('email', { required: 'Required' })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input className="input-field" {...register('phone', { required: 'Required' })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Gender</label>
              <select className="input-field" {...register('gender')}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Address</label>
              <input className="input-field" {...register('address')} />
            </div>
            {role === 'provider' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Specialization</label>
                  <input className="input-field" {...register('specialization', { required: true })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Consultation Fee (₹)</label>
                  <input type="number" className="input-field" {...register('consultationFee', { required: true })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location</label>
                  <input className="input-field" {...register('location', { required: true })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Qualifications</label>
                  <input className="input-field" {...register('qualifications')} placeholder="MD, MBBS, etc." />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Biography</label>
                  <textarea className="input-field" {...register('biography')} rows={3} />
                </div>
              </>
            )}
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Password</label>
              <input type="password" className="input-field" {...register('password', {
                required: 'Required',
                minLength: { value: 8, message: 'Min 8 characters' },
                validate: (v) => /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(v) || 'Must include upper, lower, and number',
              })} />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account? <Link to="/login" className="text-primary-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
