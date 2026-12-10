# Absensi WFH Karyawan

Website absensi kerja dari rumah (WFH) dengan bukti foto, plus halaman monitoring untuk HRD.

## Fitur

- **Karyawan:** login, absen masuk (foto bukti + lokasi opsional), absen keluar, riwayat absensi.
- **HRD:** kelola data karyawan dan akun login, pantau absensi (view only) dengan filter dan foto bukti.

## Arsitektur

| Komponen | Port | Database | Tugas |
|---|---|---|---|
| api-gateway | 3000 (HTTP) | - | Pintu masuk API, validasi JWT, upload foto |
| auth-service | 3001 (TCP) | `autentikasi_db` | Login, akun pengguna, role |
| employee-service | 3002 (TCP) | database karyawan | Karyawan, jabatan, departemen |
| attendance-service | 3003 (TCP) | database absensi | Data absensi |
| frontend | 5173 | - | React (Vite) |

Setiap service memiliki database sendiri dan tidak ada foreign key lintas service.

Stack: NestJS (microservice TCP), MySQL + TypeORM, React.js, JWT.

## Dokumentasi Visual

### 1. Arsitektur Sistem

![Arsitektur Sistem](absensi-karyawan/Arsitektur Program.png)

### 2. ERD Autentikasi Database

![ERD Autentikasi Database](absensi-karyawan/autentikasi_db.png)

### 3. ERD Karyawan Database

![ERD Karyawan Database](absensi-karyawan/karyawan_db.png)

### 4. ERD Kehadiran Database

![ERD Kehadiran Database](absensi-karyawan/kehadiran_db.png)

## Prasyarat

Node.js LTS dan MySQL.

## Instalasi

1. Buat tiga database MySQL dan user untuk masing-masing, lalu buat tabelnya (lihat file SQL proyek).
2. Salin setiap `.env.example` menjadi `.env`, lalu isi nilainya:
   - `apps/api-gateway`
   - `apps/auth-service`
   - `apps/employee-service`
   - `apps/attendance-service`
   - `frontend`

   `JWT_SECRET` harus sama di gateway dan auth-service.

3. Pasang dependency:

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

## Menjalankan

```bash
# terminal 1: semua service backend
cd backend
npm run start:all

# terminal 2: frontend
cd frontend
npm run dev
```

Frontend: http://localhost:5173

Dokumentasi API (Swagger): http://localhost:3000/docs

## Akun HRD Pertama

1. Tambahkan satu baris di tabel `karyawan` untuk HRD, catat `id_karyawan`-nya.
2. Jalankan:

   ```bash
   cd backend
   node scripts/seed-hrd.js <username> <password> <id_karyawan>
   ```

3. Login dengan akun tersebut, lalu tambahkan karyawan lain dari halaman **Karyawan**.

## Catatan Keamanan

- Password disimpan sebagai hash bcrypt; JWT berlaku 8 jam dan status akun dicek di setiap request.
- Foto bukti hanya bisa dibuka HRD atau pemilik absen.
- Karyawan yang dinonaktifkan tidak bisa login. Pengaktifan kembali dilakukan lewat database.
- Geolokasi dan kamera di browser memerlukan HTTPS saat dipublikasikan (localhost dikecualikan).