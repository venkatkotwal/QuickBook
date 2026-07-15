import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Users, User, Bell, Settings, BarChart3,
  ClipboardList, Sun, Moon, LogOut, Stethoscope, Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const userLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/providers', icon: Stethoscope, label: 'Find Doctors' },
  { to: '/appointments', icon: Calendar, label: 'My Appointments' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const providerLinks = [
  { to: '/provider/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/provider/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/provider/schedule', icon: ClipboardList, label: 'Schedule' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/providers', icon: Stethoscope, label: 'Providers' },
  { to: '/admin/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/admin/reports', icon: BarChart3, label: 'Reports' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const location = useLocation();

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'provider' ? providerLinks : userLinks;

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden lg:flex flex-col">
        <div className="p-6 border-b dark:border-gray-700">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-primary-600">
            <Shield className="w-6 h-6" />
            QuickBook
          </Link>
          <p className="text-xs text-gray-500 mt-1 capitalize">{user?.role} Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                location.pathname === to
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t dark:border-gray-700 space-y-2">
          <button onClick={toggleDarkMode} className="flex items-center gap-3 w-full px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button onClick={logout} className="flex items-center gap-3 w-full px-4 py-2 rounded-lg hover:bg-red-50 text-red-600 dark:hover:bg-red-900/20">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white dark:bg-gray-800 border-b dark:border-gray-700 p-4 flex justify-between items-center">
          <span className="font-semibold capitalize">{user?.role} Dashboard</span>
          <button onClick={logout} className="text-red-600 text-sm">Logout</button>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
