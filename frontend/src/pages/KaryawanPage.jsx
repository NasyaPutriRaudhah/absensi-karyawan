import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';
import Alert from '../components/Alert';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import KaryawanForm from '../components/KaryawanForm';
import Modal from '../components/Modal';

export default function KaryawanPage() {
  const [karyawan, setKaryawan] = useState([]);
  const [jabatan, setJabatan] = useState([]);
  const [departemen, setDepartemen] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // modal: null | { type: 'tambah' } | { type: 'edit', row } | { type: 'nonaktif', row }
  const [modal, setModal] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const muat = useCallback(async () => {
    try {
      const [k, j, d, r] = await Promise.all([
        api.get('/karyawan'),
        api.get('/jabatan'),
        api.get('/departemen'),
        api.get('/role'),
      ]);
      setKaryawan(k.data);
      setJabatan(j.data);
      setDepartemen(d.data);
      setRoles(r.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  const tutupModal = useCallback(() => {
    setModal(null);
    setFormError('');
  }, []);

  async function simpan(values) {
    setSubmitting(true);
    setFormError('');
    setSuccess('');
    try {
      if (modal.type === 'tambah') {
        await api.post('/karyawan', values);
        setSuccess('Karyawan dan akun login berhasil ditambahkan');
      } else {
        await api.patch(`/karyawan/${modal.row.id_karyawan}`, values);
        setSuccess('Data karyawan berhasil diperbarui');
      }
      tutupModal();
      await muat();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function nonaktifkan() {
    setSubmitting(true);
    setFormError('');
    setSuccess('');
    try {
      await api.delete(`/karyawan/${modal.row.id_karyawan}`);
      setSuccess(`${modal.row.nama} dinonaktifkan`);
      tutupModal();
      await muat();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    { header: 'Nama', key: 'nama' },
    { header: 'Jabatan', render: (r) => r.jabatan?.nama_jabatan ?? '-' },
    { header: 'Departemen', render: (r) => r.departemen?.nama_departemen ?? '-' },
    { header: 'Alamat', render: (r) => r.alamat || '-' },
    {
      header: 'Aksi',
      render: (r) => (
        <div className="row-actions">
          <Button size="sm" variant="secondary" onClick={() => setModal({ type: 'edit', row: r })}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => setModal({ type: 'nonaktif', row: r })}>
            Nonaktifkan
          </Button>
        </div>
      ),
    },
  ];

  if (loading) return <p className="center">Memuat...</p>;

  return (
    <div className="stack">
      <div className="page-header">
        <h2 style={{ margin: 0 }}>Data Karyawan</h2>
        <Button onClick={() => setModal({ type: 'tambah' })}>+ Tambah Karyawan</Button>
      </div>

      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>

      <DataTable columns={columns} data={karyawan} rowKey="id_karyawan" emptyText="Belum ada karyawan" />

      {modal && modal.type !== 'nonaktif' && (
        <Modal title={modal.type === 'tambah' ? 'Tambah Karyawan' : 'Edit Karyawan'} onClose={tutupModal}>
          <KaryawanForm
            mode={modal.type}
            initial={modal.row}
            jabatan={jabatan}
            departemen={departemen}
            roles={roles}
            submitting={submitting}
            error={formError}
            onSubmit={simpan}
            onCancel={tutupModal}
          />
        </Modal>
      )}

      {modal?.type === 'nonaktif' && (
        <Modal title="Nonaktifkan Karyawan" onClose={tutupModal}>
          <Alert>{formError}</Alert>
          <p style={{ marginTop: 0 }}>
            Nonaktifkan <strong>{modal.row.nama}</strong>? Karyawan akan disembunyikan dari daftar, dan
            riwayat absensinya tetap tersimpan.
          </p>
          <div className="form-actions">
            <Button variant="secondary" onClick={tutupModal}>
              Batal
            </Button>
            <Button variant="danger" loading={submitting} onClick={nonaktifkan}>
              Nonaktifkan
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}