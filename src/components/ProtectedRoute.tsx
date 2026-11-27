import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import ErrorBoundary from './ErrorBoundary';
import LoadingSkeleton from './LoadingSkeleton';

interface Props {
  children: React.ReactNode;
  roles?: string[];
}

export function ProtectedRoute({ children, roles }: Props) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();

  // Show spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" role="status" aria-label={t('loading.label')}>
        <LoadingSkeleton variant="dashboard" className="mx-auto max-w-5xl pt-12" />
      </div>
    );
  }

  // Not logged in → go to login, preserving where they wanted to go
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Wrong role → redirect to their correct dashboard
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  return <ErrorBoundary level="page">{children}</ErrorBoundary>;
}
