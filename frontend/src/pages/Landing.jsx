import { Link } from 'react-router-dom';
import { Calendar, Shield, Clock, Bell, CheckCircle, Star, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const features = [
  { icon: Shield, title: 'Secure Booking', desc: 'JWT authentication and encrypted data keep your appointments safe.' },
  { icon: Bell, title: 'Smart Reminders', desc: 'Get email notifications and reminders before your appointments.' },
  { icon: Clock, title: 'Flexible Scheduling', desc: 'Choose from available time slots that fit your schedule.' },
  { icon: CheckCircle, title: 'Easy Management', desc: 'Book, reschedule, or cancel appointments with a few clicks.' },
];

const steps = [
  { num: '01', title: 'Register', desc: 'Create your free account in seconds.' },
  { num: '02', title: 'Find Doctors', desc: 'Browse and filter doctors.' },
  { num: '03', title: 'Book Slot', desc: 'Select date, time, and confirm booking.' },
  { num: '04', title: 'Get Confirmed', desc: 'Receive confirmation with booking ID and QR code.' },
];

const testimonials = [
  { name: 'Alice Johnson', role: 'Patient', text: 'Booking doctor appointments has never been easier. The interface is clean and intuitive!', rating: 5 },
  { name: 'Robert Kim', role: 'Student', text: 'I use it to schedule sessions with faculty members. Saves so much time!', rating: 5 },
  { name: 'Maria Garcia', role: 'Client', text: 'Professional, reliable, and the reminder emails are a lifesaver.', rating: 4 },
];

const faqs = [
  { q: 'How do I book an appointment?', a: 'Register an account, browse providers, select an available time slot, and confirm your booking.' },
  { q: 'Can I cancel or reschedule?', a: 'Yes, you can cancel or reschedule appointments from your dashboard, subject to provider policies.' },
  { q: 'Is my data secure?', a: 'Absolutely. We use industry-standard encryption, JWT authentication, and secure password hashing.' },
  { q: 'How do providers join?', a: 'Providers can register and submit their profile for admin approval before becoming visible to users.' },
];

const Landing = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary-300 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-32 relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Schedule Appointments <span className="text-primary-200">Effortlessly</span>
              </h1>
              <p className="mt-6 text-lg text-primary-100 max-w-lg">
                Connect with doctors and medical professionals. Book, manage, and track appointments from anywhere.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/providers" className="bg-white text-primary-700 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition shadow-lg">
                  Book Appointment
                </Link>
                <Link to="/register" className="border-2 border-white/30 hover:bg-white/10 font-semibold py-3 px-8 rounded-lg transition">
                  Get Started Free
                </Link>
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
                <Calendar className="w-48 h-48 text-white/80" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Why Choose QuickBook?</h2>
          <p className="text-gray-500 text-center mb-12 max-w-2xl mx-auto">Everything you need for seamless doctor appointment booking.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:shadow-md transition text-center">
                <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map(({ num, title, desc }) => (
              <div key={num} className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-4">{num}</div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">What Our Users Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-gray-600 dark:text-gray-300 mb-4">&ldquo;{t.text}&rdquo;</p>
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="card cursor-pointer" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">{faq.q}</h3>
                  <ChevronDown className={`w-5 h-5 transition ${openFaq === i ? 'rotate-180' : ''}`} />
                </div>
                {openFaq === i && <p className="mt-3 text-gray-500 dark:text-gray-400">{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-600 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-100 mb-8">Join thousands of users who trust QuickBook for their doctor appointment needs.</p>
          <Link to="/register" className="bg-white text-primary-700 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition inline-block">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
