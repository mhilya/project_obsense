import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import ProtectedRoute from './ProtectedRoute';
import SuperAdminRoute from './SuperAdminRoute';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import Login from '../pages/auth/Login';

// Route-based Code Splitting untuk memperkecil ukuran bundle awal
const Dashboard = lazy(() => import('../pages/Dashboard'));
const UserList = lazy(() => import('../pages/users/UserList'));
const DataManagement = lazy(() => import('../pages/data/DataManagement'));
const ReportsAnalytics = lazy(() => import('../pages/analytics/ReportsAnalytics'));
const AdminEvaluations = lazy(() => import('../pages/evaluations/AdminEvaluations'));
const SystemConfig = lazy(() => import('../pages/configurations/SystemConfig'));
const AuditLogs = lazy(() => import('../pages/audit/AuditLogs'));
const AdminManagement = lazy(() => import('../pages/admins/AdminManagement'));
const NotFound = lazy(() => import('../pages/NotFound'));

const PageLoader = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <Loader2 size={16} className="animate-spin text-blue-600 dark:text-blue-400" />
      <span>Memuat halaman...</span>
    </div>
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Route Publik (Auth Layout) */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Route Terproteksi (Main Layout dengan Navbar & Sidebar) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Modul Manajemen User */}
            <Route path="/users" element={<UserList />} />

            {/* Modul Manajemen Data */}
            <Route path="/data-management" element={<DataManagement />} />

            {/* Modul Laporan & Analitik */}
            <Route path="/analytics" element={<ReportsAnalytics />} />

            {/* Modul Evaluasi Manual Admin */}
            <Route path="/evaluations" element={<AdminEvaluations />} />

            {/* Modul Konfigurasi Sistem */}
            <Route path="/configurations" element={<SystemConfig />} />

            {/* Modul Audit Logs */}
            <Route path="/audit-logs" element={<AuditLogs />} />

            {/* Modul Manajemen Admin (Khusus Super Admin) */}
            <Route
              path="/admins"
              element={
                <SuperAdminRoute>
                  <AdminManagement />
                </SuperAdminRoute>
              }
            />
          </Route>
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
