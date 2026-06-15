import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Home from './pages/Home';
import About from './pages/About';
import Simulation from './pages/Simulation';
import Login from './pages/Login';
import Register from './pages/Register';
import History from './pages/History';
import Admin from './pages/Admin';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ textAlign: 'center', padding: '100px', color: '#666' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ textAlign: 'center', padding: '100px', color: '#666' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!user.is_admin) return <Navigate to="/detect" />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/detect" element={<><Navbar /><Home /></>} />
      <Route path="/about" element={<><Navbar /><About /></>} />
      <Route path="/simulation" element={<><Navbar /><Simulation /></>} />
      <Route path="/history" element={<ProtectedRoute><Navbar /><History /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><Navbar /><Admin /></AdminRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}