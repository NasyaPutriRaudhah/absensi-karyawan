import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './routes/ProtectedRoute';
import HomeRedirect from './routes/HomeRedirect';
import Login from './pages/Login';
import AbsenPage from './pages/AbsenPage';
import RiwayatPage from './pages/RiwayatPage';
import MonitoringPage from './pages/MonitoringPage';
import KaryawanPage from './pages/KaryawanPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/absen" element={<AbsenPage />} />
          <Route path="/riwayat" element={<RiwayatPage />} />

          <Route element={<ProtectedRoute roles={['HRD']} />}>
            <Route path="/hrd/monitoring" element={<MonitoringPage />} />
            <Route path="/hrd/karyawan" element={<KaryawanPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}