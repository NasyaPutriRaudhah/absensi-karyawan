import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import Alert from '../components/Alert';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import { awalBulanIni, formatJam, formatTanggal, fotoUrl, tanggalLokal, urlPeta } from '../utils/format';

export default function RiwayatPage() {
  const awal = { tanggal_mulai: awalBulanIni(), tanggal_selesai: tanggalLokal() };
  const [form, setForm] = useState(awal);      // isi input
  const [applied, setApplied] = useState(awal); // filter yang dipakai untuk memanggil API
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let batal = false;
    async function muat() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/absen/saya', { params: applied });
        if (!batal) setData(res.data);
      } catch (err) {
        if (!batal) setError(getErrorMessage(err));
      } finally {
        if (!batal) setLoading(false);
      }
    }
    muat();
    return () => {
      batal = true;
    };
  }, [applied]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (form.tanggal_mulai > form.tanggal_selesai) {
      setError('Tanggal mulai tidak boleh setelah tanggal selesai');
      return;
    }
    setApplied(form);
  }

  const columns = [
    { header: 'Tanggal', render: (r) => formatTanggal(r.tanggal) },
    { header: 'Masuk', render: (r) => formatJam(r.waktu_in) },
    { header: 'Keluar', render: (r) => formatJam(r.waktu_out) },
    { header: 'Status', render: (r) => r.status_kerja || '-' },
    {
      header: 'Lokasi',
      render: (r) =>
        r.latitude != null && r.longitude != null ? (
          <a href={urlPeta(r.latitude, r.longitude)} target="_blank" rel="noreferrer">
            Lihat peta
          </a>
        ) : (
          '-'
        ),
    },
    {
      header: 'Foto',
      render: (r) =>
        r.foto_bukti ? (
          <a href={fotoUrl(r.foto_bukti)} target="_blank" rel="noreferrer">
            Lihat foto
          </a>
        ) : (
          '-'
        ),
    },
    { header: 'Keterangan', render: (r) => r.keterangan || '-' },
  ];

  return (
    <div className="stack">
      <h2 style={{ margin: 0 }}>Riwayat Absensi</h2>

      <form className="card filters" onSubmit={handleSubmit}>
        <FormField
          id="tanggal_mulai"
          name="tanggal_mulai"
          type="date"
          label="Dari tanggal"
          value={form.tanggal_mulai}
          onChange={handleChange}
        />
        <FormField
          id="tanggal_selesai"
          name="tanggal_selesai"
          type="date"
          label="Sampai tanggal"
          value={form.tanggal_selesai}
          onChange={handleChange}
        />
        <Button type="submit">Terapkan</Button>
      </form>

      <Alert>{error}</Alert>
      {loading ? (
        <p className="center">Memuat...</p>
      ) : (
        <DataTable columns={columns} data={data} rowKey="id_absen" emptyText="Belum ada data absensi" />
      )}
    </div>
  );
}