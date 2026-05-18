/**
 * App.jsx — Entrée principale GeoBus v2.0
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Notifications from './pages/Notifications';
import Chatbot from './pages/Chatbot';
import Payment from './pages/Payment';
import MainLayout from './components/MainLayout';
import TrackingMap from './components/TrackingMap';
import AdminManagement from './pages/AdminManagement';
import SuperAdminPanel from './pages/SuperAdminPanel';
import AccessManagement from './pages/AccessManagement';
import IoTManagement from './pages/IoTManagement';
import FleetManagement from './pages/FleetManagement';
import Planning from './pages/Planning';
import Reports from './pages/Reports';
import ActivityLog from './pages/ActivityLog';
import Profile from './pages/Profile';
import Help from './pages/Help';
import About from './pages/About';
import PlaceholderSection from './components/PlaceholderSection';
import Settings from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/payment" element={<Payment />} />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicOnlyRoute>
                <Signup />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicOnlyRoute>
                <ForgotPassword />
              </PublicOnlyRoute>
            }
          />

          {/* Protected Area (The Hub) */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<TrackingMap />} />
            
            {/* Super Admin Area (Protected individually for stability) */}
            <Route path="/admin-management" element={<ProtectedRoute authorizedRoles="super_admin"><AdminManagement /></ProtectedRoute>} />
            <Route path="/super-admin" element={<ProtectedRoute authorizedRoles="super_admin"><SuperAdminPanel /></ProtectedRoute>} />
            <Route path="/access-management" element={<ProtectedRoute authorizedRoles="super_admin"><AccessManagement /></ProtectedRoute>} />
            <Route path="/iot-management" element={<ProtectedRoute authorizedRoles="super_admin"><IoTManagement /></ProtectedRoute>} />

            {/* Admin/Ops Area */}
            <Route path="/fleet" element={<FleetManagement />} />
            <Route path="/planning" element={<Planning />} />
            <Route path="/history" element={<Reports />} />
            <Route path="/alerts" element={<Notifications />} />

            {/* Common Area */}
            <Route path="/favorites" element={<PlaceholderSection title="Mes Lignes Favorites" icon="History" />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/chatbot" element={<Chatbot />} />
            <Route path="/help" element={<Help />} />
            <Route path="/about" element={<About />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
