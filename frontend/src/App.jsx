import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DashboardLayout from './layouts/DashboardLayout';

import Landing from './pages/Landing';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Providers from './pages/Providers';
import ProviderDetail from './pages/ProviderDetail';
import BookAppointment from './pages/BookAppointment';

import UserDashboard from './pages/user/Dashboard';
import MyAppointments from './pages/user/MyAppointments';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';

import ProviderDashboard from './pages/provider/Dashboard';
import ProviderAppointments from './pages/provider/Appointments';
import ProviderSchedule from './pages/provider/Schedule';

import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminProviders from './pages/admin/Providers';
import AdminAppointments from './pages/admin/Appointments';
import AdminReports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';

const PublicLayout = ({ children }) => (
  <>
    <Navbar />
    {children}
    <Footer />
  </>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Landing /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
      <Route path="/forgot-password" element={<PublicLayout><ForgotPassword /></PublicLayout>} />
      <Route path="/providers" element={<PublicLayout><Providers /></PublicLayout>} />
      <Route path="/providers/:id" element={<PublicLayout><ProviderDetail /></PublicLayout>} />

      <Route path="/book/:providerId" element={<ProtectedRoute roles={['user']}><DashboardLayout><BookAppointment /></DashboardLayout></ProtectedRoute>} />

      <Route path="/dashboard" element={<ProtectedRoute roles={['user']}><DashboardLayout><UserDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/appointments" element={<ProtectedRoute roles={['user']}><DashboardLayout><MyAppointments /></DashboardLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><DashboardLayout><Profile /></DashboardLayout></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><DashboardLayout><Notifications /></DashboardLayout></ProtectedRoute>} />

      <Route path="/provider/dashboard" element={<ProtectedRoute roles={['provider']}><DashboardLayout><ProviderDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/provider/appointments" element={<ProtectedRoute roles={['provider']}><DashboardLayout><ProviderAppointments /></DashboardLayout></ProtectedRoute>} />
      <Route path="/provider/schedule" element={<ProtectedRoute roles={['provider']}><DashboardLayout><ProviderSchedule /></DashboardLayout></ProtectedRoute>} />

      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminUsers /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/providers" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminProviders /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/appointments" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminAppointments /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminReports /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminSettings /></DashboardLayout></ProtectedRoute>} />
    </Routes>
  );
}

export default App;
