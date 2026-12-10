import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import Alert from '../components/Alert';
import Button from '../components/Button';
import FormField from '../components/FormField';
import PhotoUploader from '../components/PhotoUploader';
import { fotoUrl, formatJam, formatTanggal } from '../utils/format';

export default function AbsenPage() {
  const [status, setStatus] = useState(null); // { tanggal, absen }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [now, setNow] = useState(new Date());

  const [foto, setFoto] = useState(null);
  const [keterangan, setKeterangan] = useState('');
  const [lokasi, setLokasi] = useState(null);
  const [lokasiError, setLokasiError] = useState('');
  const [lokasiLoading, setLokasiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const muatStatus = useCallback(async () => {
    try {
      const { data } = await api.get('/absen/hari-ini');
      setStatus(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muatStatus();
  }, [muatStatus]);

  // Jam berjalan (hanya tampilan; waktu resmi dicatat oleh server)
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  function ambilLokasi() {
    if (!navigator.geolocation) {
      setLokasiError('Browser tidak mendukung geolokasi');
      return;
    }
    setLokasiLoading(true);
    setLokasiError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLokasi({
          latitude: pos.coords.latitude.toFixed(8),
          longitude: pos.coords.longitude.toFixed(8),
        });
        setLokasiLoading(false);
      },
      (err) => {
        setLokasiError(err.code === 1 ? 'Izin lokasi ditolak' : 'Gagal mengambil lokasi');
        setLokasiLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function handleCheckIn(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('foto', foto);
      if (lokasi) {
        fd.append('latitude', lokasi.latitude);
        fd.append('longitude', lokasi.longitude);
      }
      if (keterangan.trim()) fd.append('keterangan', keterangan.trim());

      // Jangan set Content-Type manual: axios mengisinya beserta boundary-nya
      await api.post('/absen/check-in', fd);
      setSuccess('Absen masuk berhasil dicatat');
      await muatStatus();
    } catch (err) {
      setError(getErrorMessage(err));
      await muatStatus(); // sinkronkan, misalnya kalau ternyata sudah absen
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckOut() {
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/absen/check-out');
      setSuccess('Absen keluar berhasil dicatat');
      await muatStatus();
    } catch (err) {
      setError(getErrorMessage(err));
      await muatStatus();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="center">Memuat...</p>;

  const absen = status?.absen;
  const sudahMasuk = Boolean(absen?.waktu_in);
  const sudahKeluar = Boolean(absen?.waktu_out);

  return (
    <div className="stack">
      <h2 style={{ margin: 0 }}>Absen</h2>
      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>

      <div className="card status-card">
        <div className="clock">{now.toLocaleTimeString('id-ID')}</div>
        <div className="muted">{formatTanggal(status?.tanggal)}</div>
        <dl className="info">
          <div>
            <dt>Masuk</dt>
            <dd>{formatJam(absen?.waktu_in)}</dd>
          </div>
          <div>
            <dt>Keluar</dt>
            <dd>{formatJam(absen?.waktu_out)}</dd>
          </div>
        </dl>
        {absen?.foto_bukti && (
          <img className="thumb" src={fotoUrl(absen.foto_bukti)} alt="Foto bukti hari ini" />
        )}
      </div>

      {!sudahMasuk && (
        <form className="card" onSubmit={handleCheckIn}>
          <h3 style={{ marginTop: 0 }}>Absen Masuk</h3>

          <PhotoUploader onChange={setFoto} />

          <div className="field">
            <label>Lokasi (opsional)</label>
            <div>
              <Button type="button" variant="secondary" loading={lokasiLoading} onClick={ambilLokasi}>
                {lokasi ? 'Ambil ulang lokasi' : 'Ambil lokasi saya'}
              </Button>
            </div>
            {lokasi && (
              <span className="muted">
                {lokasi.latitude}, {lokasi.longitude}
              </span>
            )}
            {lokasiError && <span className="field-error">{lokasiError}</span>}
          </div>

          <FormField
            id="keterangan"
            as="textarea"
            label="Keterangan (opsional)"
            rows={3}
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />

          <Button type="submit" block loading={submitting} disabled={!foto}>
            Absen Masuk
          </Button>
        </form>
      )}

      {sudahMasuk && !sudahKeluar && (
        <Button variant="danger" block loading={submitting} onClick={handleCheckOut}>
          Absen Keluar
        </Button>
      )}

      {sudahKeluar && <Alert type="success">Absensi hari ini sudah selesai. Terima kasih!</Alert>}
    </div>
  );
}