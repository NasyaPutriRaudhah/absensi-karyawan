import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user.role === 'HRD' ? '/hrd/monitoring' : '/absen'} replace />;
}