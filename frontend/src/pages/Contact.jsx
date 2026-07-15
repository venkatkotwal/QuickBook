import { useForm } from 'react-hook-form';
import { Mail, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = () => {
    toast.success('Message sent! We will get back to you soon.');
    reset();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-2 text-center">Contact Us</h1>
      <p className="text-gray-500 text-center mb-12">We&apos;d love to hear from you</p>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {[
            { icon: Mail, label: 'Email', value: 'support@quickbook.com' },
            { icon: Phone, label: 'Phone', value: '+91 98765 43210' },
            { icon: MapPin, label: 'Address', value: '123 MG Road, Bengaluru, Karnataka 560001' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 card">
              <div className="p-3 bg-primary-50 dark:bg-primary-900/30 rounded-xl">
                <Icon className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="font-medium">{value}</p>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input className="input-field" {...register('name', { required: true })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="input-field" {...register('email', { required: true })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Message</label>
            <textarea rows={5} className="input-field" {...register('message', { required: true })} />
          </div>
          <button type="submit" className="btn-primary w-full">Send Message</button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
