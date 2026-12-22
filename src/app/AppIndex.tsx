import { Navigate } from 'react-router-dom';
import DashboardPage from '@/features/dashboard/DashboardPage';
import { useAuth } from '@/features/auth/useAuth';

/** Owners and managers see the dashboard; clerks land on entries. */
export default function AppIndex() {
  const { can } = useAuth();
  if (!can('dashboard.view')) return <Navigate to="/app/entries" replace />;
  return <DashboardPage />;
}
