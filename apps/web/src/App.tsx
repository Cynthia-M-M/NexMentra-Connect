import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { accessTokenStorageKey } from './api';
import type { Role } from './types';

const Admin = lazy(() => import('./pages/Admin'));
const Auth = lazy(() => import('./pages/Auth'));
const Catalogue = lazy(() => import('./pages/Catalogue'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Landing = lazy(() => import('./pages/Landing'));
const MentorDiscovery = lazy(() => import('./pages/MentorDiscovery'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Profile = lazy(() => import('./pages/Profile'));
const Recovery = lazy(() => import('./pages/Recovery'));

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
  return (
    <Suspense fallback={<div className="page" role="status">Loading page...</div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/password-recovery" element={<Recovery />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/mentors" element={<MentorDiscovery />} />
        <Route path="/resources" element={<Catalogue type="resources" />} />
        <Route path="/opportunities" element={<Catalogue type="opportunities" />} />
        <Route path="/admin" element={<ProtectedRoute role="ADMIN"><Admin /></ProtectedRoute>} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}
