import { Link } from 'react-router-dom';
import { Calendar, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300">
    <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
      <div>
        <div className="flex items-center gap-2 text-white font-bold text-xl mb-4">
          <Calendar className="w-6 h-6 text-primary-400" />
          QuickBook
        </div>
        <p className="text-sm text-gray-400">Modern appointment scheduling for doctors and patients, built for healthcare.</p>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-4">Quick Links</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/" className="hover:text-primary-400">Home</Link></li>
          <li><Link to="/providers" className="hover:text-primary-400">Doctors</Link></li>
          <li><Link to="/about" className="hover:text-primary-400">About</Link></li>
          <li><Link to="/contact" className="hover:text-primary-400">Contact</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-4">Legal</h4>
        <ul className="space-y-2 text-sm">
          <li><a href="#" className="hover:text-primary-400">Privacy Policy</a></li>
          <li><a href="#" className="hover:text-primary-400">Terms of Service</a></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-4">Contact</h4>
        <p className="text-sm text-gray-400">support@quickbook.com</p>
        <p className="text-sm text-gray-400 mt-1">+91 98765 43210</p>
        <div className="flex gap-3 mt-4">
          {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
            <a key={i} href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-primary-600 transition"><Icon className="w-4 h-4" /></a>
          ))}
        </div>
      </div>
    </div>
    <div className="border-t border-gray-800 text-center py-4 text-sm text-gray-500">
      &copy; {new Date().getFullYear()} QuickBook. All rights reserved.
    </div>
  </footer>
);

export default Footer;
