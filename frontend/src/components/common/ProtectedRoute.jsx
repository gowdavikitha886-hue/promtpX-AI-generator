import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from './LoadingSpinner';
import { hasTrialRemaining } from '../../utils/freeTrial';

export default function ProtectedRoute({ children, requireAuth = true }) {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) {
    if (!requireAuth) return children;
    if (hasTrialRemaining()) return children;
    return <Navigate to="/login" replace />;
  }
  return children;
}
