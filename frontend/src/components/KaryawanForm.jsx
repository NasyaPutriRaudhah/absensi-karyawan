import { useState } from 'react';
import Alert from './Alert';
import Button from './Button';
import FormField from './FormField';

export default function KaryawanForm({
  mode,
  initial,
  jabatan,
  departemen,
  roles,
  submitting,
  error,
  onSubmit,
  onCancel,
}) {
  const tambah = mode === 'tambah';
  const [form, setForm] = useState({
    nama: initial?.nama ?? '',
    id_jabatan: initial?.id_jabatan ?? '',
    id_departemen: initial?.id_departemen ?? '',
    alamat: initial?.alamat ?? '',
    username: '',
    password: '',
    id_role: '',
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const values = {
      nama: form.nama.trim(),
      id_jabatan: Number(form.id_jabatan),
      id_departemen: Number(form.id_departemen),
      alamat: form.alamat.trim(),
    };
    if (tambah) {
      values.username = form.username.trim();
      values.password = form.password;
      values.id_role = Number(form.id_role);
    }
    onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit}>
      <Alert>{error}</Alert>

      <FormField id="nama" name="nama" label="Nama" value={form.nama} onChange={handleChange} required />

      <FormField
        id="id_jabatan"
        name="id_jabatan"
        as="select"
        label="Jabatan"
        value={form.id_jabatan}
        onChange={handleChange}
        required
      >
        <option value="">Pilih jabatan</option>
        {jabatan.map((j) => (
          <option key={j.id_jabatan} value={j.id_jabatan}>
            {j.nama_jabatan}
          </option>
        ))}
      </FormField>

      <FormField
        id="id_departemen"
        name="id_departemen"
        as="select"
        label="Departemen"
        value={form.id_departemen}
        onChange={handleChange}
        required
      >
        <option value="">Pilih departemen</option>
        {departemen.map((d) => (
          <option key={d.id_departemen} value={d.id_departemen}>
            {d.nama_departemen}
          </option>
        ))}
      </FormField>

      <FormField
        id="alamat"
        name="alamat"
        as="textarea"
        rows={2}
        label="Alamat"
        value={form.alamat}
        onChange={handleChange}
      />

      {tambah && (
        <>
          <FormField
            id="username"
            name="username"
            label="Username login"
            value={form.username}
            onChange={handleChange}
            autoComplete="off"
            required
          />
          <FormField
            id="password"
            name="password"
            type="password"
            label="Password (minimal 8 karakter)"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            autoComplete="new-password"
            required
          />
          <FormField
            id="id_role"
            name="id_role"
            as="select"
            label="Role"
            value={form.id_role}
            onChange={handleChange}
            required
          >
            <option value="">Pilih role</option>
            {roles.map((r) => (
              <option key={r.id_role} value={r.id_role}>
                {r.nama_role}
              </option>
            ))}
          </FormField>
        </>
      )}

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" loading={submitting}>
          Simpan
        </Button>
      </div>
    </form>
  );
}