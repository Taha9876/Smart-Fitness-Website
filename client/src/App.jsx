import { lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ToastNotification';
import { ConfirmProvider } from './components/ConfirmDialog';
import Sidebar from './components/Sidebar';
import NotificationListener from './components/NotificationListener';
import './App.css';

// Lazy load pages
const Login = lazy(() => import('./pages/auth/Login'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const Dashboard = lazy(() => import('./pages/user/Dashboard'));
const WeightTracker = lazy(() => import('./pages/user/WeightTracker'));
const ExerciseTracker = lazy(() => import('./pages/user/ExerciseTracker'));
const WaterIntake = lazy(() => import('./pages/user/WaterIntake'));
const MealPlan = lazy(() => import('./pages/user/MealPlan'));
const Consultation = lazy(() => import('./pages/user/Consultation'));
const Recommendations = lazy(() => import('./pages/user/Recommendations'));
const Settings = lazy(() => import('./pages/user/Settings'));
const DoctorDashboard = lazy(() => import('./pages/doctor/DoctorDashboard'));
const DoctorPatients = lazy(() => import('./pages/doctor/DoctorPatients'));
const DoctorChat = lazy(() => import('./pages/doctor/DoctorChat'));
const DoctorRecommendations = lazy(() => import('./pages/doctor/DoctorRecommendations'));
const DoctorAppointments = lazy(() => import('./pages/doctor/DoctorAppointments'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

function LoadingFallback() {
  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'var(--bg-primary)', 
      color: 'var(--text-primary)',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div className="loader"></div>
      <p style={{ fontSize: '1.2rem', fontWeight: 600, letterSpacing: '0.05em' }}>Loading HealthTrack...</p>
    </div>
  );
}

function getHomeRoute(role) {
  if (role === 'admin') return '/admin';
  if (role === 'doctor') return '/doctor';
  return '/dashboard';
}

// Get role from JWT user metadata (always available, no DB fetch needed) or profile fallback
function getUserRole(user, profile) {
  return profile?.role || user?.user_metadata?.role || null;
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <LoadingFallback />;
  if (!user) return <Navigate to="/login" replace />;
  const role = getUserRole(user, profile);
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getHomeRoute(role)} replace />;
  }
  return children;
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}

function RoleRedirect() {
  const { user, profile, loading } = useAuth();
  if (loading) return <LoadingFallback />;
  if (!user) return <Navigate to="/login" replace />;
  const role = getUserRole(user, profile);
  return <Navigate to={getHomeRoute(role)} replace />;
}

function AppRoutes() {
  const { user, profile } = useAuth();

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={user ? <Navigate to={getHomeRoute(getUserRole(user, profile))} replace /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to={getHomeRoute(getUserRole(user, profile))} replace /> : <Signup />} />

        {/* User Routes */}
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/weight" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><WeightTracker /></AppLayout></ProtectedRoute>} />
        <Route path="/exercise" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><ExerciseTracker /></AppLayout></ProtectedRoute>} />
        <Route path="/water" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><WaterIntake /></AppLayout></ProtectedRoute>} />
        <Route path="/meals" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><MealPlan /></AppLayout></ProtectedRoute>} />
        <Route path="/consultation" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><Consultation /></AppLayout></ProtectedRoute>} />
        <Route path="/recommendations" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><Recommendations /></AppLayout></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute allowedRoles={['user']}><AppLayout><Settings /></AppLayout></ProtectedRoute>} />

        {/* Doctor Routes */}
        <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><AppLayout><DoctorDashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><AppLayout><DoctorPatients /></AppLayout></ProtectedRoute>} />
        <Route path="/doctor/chat" element={<ProtectedRoute allowedRoles={['doctor']}><AppLayout><DoctorChat /></AppLayout></ProtectedRoute>} />
        <Route path="/doctor/recommendations" element={<ProtectedRoute allowedRoles={['doctor']}><AppLayout><DoctorRecommendations /></AppLayout></ProtectedRoute>} />
        <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><AppLayout><DoctorAppointments /></AppLayout></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AppLayout><AdminUsers /></AppLayout></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AppLayout><AdminReports /></AppLayout></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AppLayout><AdminSettings /></AppLayout></ProtectedRoute>} />

        {/* Default — redirect to role-based home */}
        <Route path="*" element={<RoleRedirect />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <ConfirmProvider>
            <NotificationListener />
            <AppRoutes />
          </ConfirmProvider>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}
