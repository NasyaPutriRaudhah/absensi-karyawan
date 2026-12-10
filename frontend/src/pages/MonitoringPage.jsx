import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import Alert from '../components/Alert';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import Modal from '../components/Modal';
import { awalBulanIni, formatJam, formatTanggal, fotoUrl, tanggalLokal, urlPeta } from '../utils/format';

export default function MonitoringPage() {
  const awal = {
    tanggal_mulai: awalBulanIni(),
    tanggal_selesai: tanggalLokal(),
    id_departemen: '',
    id_karyawan: '',
  };
  const [form, setForm] = useState(awal);      // isi input
  const [applied, setApplied] = useState(awal); // filter yang dipakai memanggil API
  const [data, setData] = useState([]);
  const [karyawan, setKaryawan] = useState([]);
  const [departemen, setDepartemen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);

  // Isi dropdown filter (sekali saja)
  useEffect(() => {
    Promise.all([api.get('/karyawan'), api.get('/departemen')])
      .then(([k, d]) => {
        setKaryawan(k.data);
        setDepartemen(d.data);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  // Ambil data absensi setiap filter diterapkan
  useEffect(() => {
    let batal = false;
    async function muat() {
      setLoading(true);
      setError('');
      try {
        const params = {};
        Object.entries(applied).forEach(([k, v]) => {
          if (v !== '') params[k] = v;
        });
        const res = await api.get('/absen', { params });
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
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      // ganti departemen -> pilihan karyawan direset
      ...(name === 'id_departemen' ? { id_karyawan: '' } : {}),
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (form.tanggal_mulai > form.tanggal_selesai) {
      setError('Tanggal mulai tidak boleh setelah tanggal selesai');
      return;
    }
    setApplied(form);
  }

  const karyawanTersaring = karyawan.filter(
    (k) => !form.id_departemen || k.id_departemen === Number(form.id_departemen),
  );

  const columns = [
    { header: 'Tanggal', render: (r) => formatTanggal(r.tanggal) },
    { header: 'Nama', render: (r) => r.karyawan?.nama ?? `ID ${r.id_karyawan}` },
    { header: 'Departemen', render: (r) => r.karyawan?.departemen?.nama_departemen ?? '-' },
    { header: 'Masuk', render: (r) => formatJam(r.waktu_in) },
    { header: 'Keluar', render: (r) => formatJam(r.waktu_out) },
    { header: 'Status', render: (r) => r.status_kerja || '-' },
    {
      header: 'Detail',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => setDetail(r)}>
          Lihat
        </Button>
      ),
    },
  ];

  return (
    <div className="stack">
      <h2 style={{ margin: 0 }}>Monitoring Absensi</h2>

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
        <FormField
          id="id_departemen"
          name="id_departemen"
          as="select"
          label="Departemen"
          value={form.id_departemen}
          onChange={handleChange}
        >
          <option value="">Semua</option>
          {departemen.map((d) => (
            <option key={d.id_departemen} value={d.id_departemen}>
              {d.nama_departemen}
            </option>
          ))}
        </FormField>
        <FormField
          id="id_karyawan"
          name="id_karyawan"
          as="select"
          label="Karyawan"
          value={form.id_karyawan}
          onChange={handleChange}
        >
          <option value="">Semua</option>
          {karyawanTersaring.map((k) => (
            <option key={k.id_karyawan} value={k.id_karyawan}>
              {k.nama}
            </option>
          ))}
        </FormField>
        <Button type="submit">Terapkan</Button>
      </form>

      <Alert>{error}</Alert>

      {loading ? (
        <p className="center">Memuat...</p>
      ) : (
        <>
          <p className="muted" style={{ margin: 0 }}>
            Menampilkan {data.length} data
          </p>
          <DataTable columns={columns} data={data} rowKey="id_absen" emptyText="Tidak ada data absensi" />
        </>
      )}

      {detail && (
        <Modal title={`Detail absensi: ${detail.karyawan?.nama ?? `ID ${detail.id_karyawan}`}`} onClose={() => setDetail(null)} wide>
          <dl className="detail-grid">
            <div>
              <dt>Tanggal</dt>
              <dd>{formatTanggal(detail.tanggal)}</dd>
            </div>
            <div>
              <dt>Status kerja</dt>
              <dd>{detail.status_kerja || '-'}</dd>
            </div>
            <div>
              <dt>Masuk</dt>
              <dd>{formatJam(detail.waktu_in)}</dd>
            </div>
            <div>
              <dt>Keluar</dt>
              <dd>{formatJam(detail.waktu_out)}</dd>
            </div>
            <div>
              <dt>Lokasi</dt>
              <dd>
                {detail.latitude != null && detail.longitude != null ? (
                  <a href={urlPeta(detail.latitude, detail.longitude)} target="_blank" rel="noreferrer">
                    {detail.latitude}, {detail.longitude}
                  </a>
                ) : (
                  '-'
                )}
              </dd>
            </div>
            <div>
              <dt>Keterangan</dt>
              <dd>{detail.keterangan || '-'}</dd>
            </div>
          </dl>

          {detail.foto_bukti ? (
            <img className="detail-photo" src={fotoUrl(detail.foto_bukti)} alt="Foto bukti kerja" />
          ) : (
            <p className="muted">Tidak ada foto bukti</p>
          )}
        </Modal>
      )}
    </div>
  );
}