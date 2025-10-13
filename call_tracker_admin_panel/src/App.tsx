import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import LeadsManagement from './pages/LeadsManagement';
import TasksManagement from './pages/TasksManagement';
import CallTracking from './pages/CallTracking';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Layout from './components/layout/Layout';
import { useAuth } from './hooks/useAuth';

export function App() {
  const { isAuthenticated, loading } = useAuth();


  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/*" element={isAuthenticated ? <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/leads" element={<LeadsManagement />} />
          <Route path="/tasks" element={<TasksManagement />} />
          <Route path="/calls" element={<CallTracking />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout> : <Navigate to="/login" />} />
    </Routes>
  </Router>;
}