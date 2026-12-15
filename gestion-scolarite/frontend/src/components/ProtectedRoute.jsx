import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, allowedRole, allowMustChange = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Vérification de votre session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword && !allowMustChange) {
    return <Navigate to="/changer-mot-de-passe" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin' : '/etudiant'}
        replace
      />
    );
  }

  return children;
}
