import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <strong>Absensi WFH</strong>
        <NavLink to="/absen">Absen</NavLink>
        <NavLink to="/riwayat">Riwayat</NavLink>
        {user.role === 'HRD' && (
          <>
            <NavLink to="/hrd/monitoring">Monitoring</NavLink>
            <NavLink to="/hrd/karyawan">Karyawan</NavLink>
          </>
        )}
        <span className="spacer" />
        <span className="who">
          {user.nama} ({user.role})
        </span>
        <Button variant="secondary" onClick={handleLogout}>
          Keluar
        </Button>
      </div>
    </header>
  );
}