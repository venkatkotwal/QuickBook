import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const [step, setStep] = useState(1);

  const sendOTP = async (data) => {
    try {
      await api.post('/auth/forgot-password', data);
      toast.success('OTP sent to your email');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    }
  };

  const resetPassword = async (data) => {
    try {
      await api.post('/auth/reset-password', data);
      toast.success('Password reset successful!');
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">Reset Password</h1>
        {step === 1 && (
          <form onSubmit={handleSubmit(sendOTP)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input type="email" className="input-field" {...register('email', { required: true })} />
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Send OTP</button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={handleSubmit(resetPassword)} className="space-y-4">
            <input type="hidden" {...register('email')} />
            <div>
              <label className="block text-sm font-medium mb-1">OTP Code</label>
              <input className="input-field" {...register('otp', { required: true })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input type="password" className="input-field" {...register('newPassword', { required: true, minLength: 8 })} />
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Reset Password</button>
          </form>
        )}
        {step === 3 && (
          <div className="text-center">
            <p className="text-green-600 mb-4">Password reset successfully!</p>
            <Link to="/login" className="btn-primary inline-block">Go to Login</Link>
          </div>
        )}
        <p className="text-center text-sm text-gray-500 mt-6">
          <Link to="/login" className="text-primary-600 hover:underline">Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
