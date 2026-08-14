import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireOwner = false }) {
  const { isAuthenticated, isHotelOwner } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (requireOwner && !isHotelOwner) {
    return <Navigate to="/" replace />;
  }
  return children;
}
