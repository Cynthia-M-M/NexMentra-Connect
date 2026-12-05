import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { accessTokenStorageKey } from './api';
import Admin from './pages/Admin';
import Auth from './pages/Auth';
import Catalogue from './pages/Catalogue';
import Dashboard from './pages/Dashboard';
import Landing from './pages/Landing';
import MentorDiscovery from './pages/MentorDiscovery';
import NotFound from './pages/NotFound';
import Recovery from './pages/Recovery';
import type { Role } from './types';

function roleFromToken(token: string): Role | undefined {
  try {
    const encodedPayload = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/');
    if (!encodedPayload) return undefined;
    const payload = JSON.parse(atob(encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, '='))) as { role?: string };
    if (payload.role === 'LEARNER' || payload.role === 'MENTOR' || payload.role === 'ADMIN') {
      return payload.role;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function ProtectedRoute({ children, role }: { children: ReactNode; role?: Role }) {
  const token = localStorage.getItem(accessTokenStorageKey);
  if (!token) return <Navigate to="/login" replace />;
  const tokenRole = role ? roleFromToken(token) : undefined;
  if (role && !tokenRole) {
    localStorage.removeItem(accessTokenStorageKey);
    return <Navigate to="/login" replace />;
  }
  if (role && tokenRole !== role) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Auth mode="login" />} />
    <Route path="/register" element={<Auth mode="register" />} />
    <Route path="/password-recovery" element={<Recovery />} />
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    <Route path="/mentors" element={<MentorDiscovery />} />
    <Route path="/resources" element={<Catalogue type="resources" />} />
    <Route path="/opportunities" element={<Catalogue type="opportunities" />} />
    <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Admin /></ProtectedRoute>} />
    <Route path="/404" element={<NotFound />} />
    <Route path="*" element={<Navigate to="/404" replace />} />
  </Routes>;
}
