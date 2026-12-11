# Absensi WFH Karyawan

Aplikasi berbasis web untuk mengelola absensi karyawan yang bekerja dari rumah (*Work From Home* / WFH). Aplikasi ini dilengkapi dengan fitur unggah foto sebagai bukti kehadiran serta halaman monitoring bagi HRD untuk memantau aktivitas absensi karyawan.

## Fitur Utama

### Karyawan
- Login menggunakan akun yang telah terdaftar.
- Melakukan absensi masuk dengan mengunggah foto sebagai bukti kehadiran.
- Menyertakan lokasi saat melakukan absensi.
- Melakukan absensi keluar.
- Melihat riwayat absensi pribadi.

### HRD
- Mengelola data karyawan.
- Mengelola akun pengguna dan hak akses.
- Memantau data absensi seluruh karyawan.
- Melihat foto bukti kehadiran.
- Melakukan pencarian dan filtering data absensi berdasarkan kriteria tertentu.

## Arsitektur Sistem

Aplikasi ini menggunakan pendekatan **Microservices Architecture**, dengan pemisahan layanan berdasarkan tanggung jawab masing-masing.

| Komponen | Port | Database | Tanggung Jawab |
|---|---|---|---|
| API Gateway | 3000 (HTTP) | - | Menjadi pintu masuk API, melakukan validasi JWT, dan menangani upload foto. |
| Auth Service | 3001 (TCP) | `autentikasi_db` | Mengelola autentikasi, akun pengguna, dan role. |
| Employee Service | 3002 (TCP) | `karyawan_db` | Mengelola data karyawan, jabatan, dan departemen. |
| Attendance Service | 3003 (TCP) | `kehadiran_db` | Mengelola data absensi karyawan. |
| Frontend | 5173 | - | Menyediakan antarmuka pengguna menggunakan React.js dan Vite. |

Setiap microservice memiliki database masing-masing (*database per service*). Tidak terdapat foreign key yang menghubungkan tabel antar-database maupun antar-service. Komunikasi antar-service dilakukan melalui TCP.

**Technology Stack:**
- Backend: NestJS
- Architecture: Microservices (TCP)
- Database: MySQL
- ORM: TypeORM
- Frontend: React.js + Vite
- Authentication: JWT
- Password Hashing: bcrypt

## Dokumentasi Visual

### 1. Arsitektur Sistem

![Arsitektur Sistem](./arsitektur.png)

### 2. ERD Database Autentikasi

![ERD Autentikasi Database](./autentikasi_db.png)

### 3. ERD Database Karyawan

![ERD Karyawan Database](./karyawan_db.png)

### 4. ERD Database Kehadiran

![ERD Kehadiran Database](./kehadiran_db.png)

## Prasyarat

Pastikan perangkat telah memiliki:
- Node.js (versi LTS)
- MySQL
- npm

## Instalasi dan Konfigurasi

### 1. Clone Repository

Clone repository dan masuk ke direktori proyek.

### 2. Konfigurasi Database

Seluruh skema database sudah disediakan dalam folder `database`.

Untuk membuat database dan seluruh tabel yang diperlukan, cukup jalankan file SQL yang tersedia di folder tersebut melalui MySQL Workbench, phpMyAdmin, atau MySQL CLI.

File SQL tersebut akan membuat tiga database berikut beserta tabel dan relasinya:
- `karyawan_db`
- `autentikasi_db`
- `kehadiran_db`

**Tidak perlu membuat database dan tabel secara manual.**

### 3. Konfigurasi Environment Variables

Salin masing-masing file `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi koneksi database dan environment lainnya.

Konfigurasi tersedia pada direktori:
- `apps/api-gateway`
- `apps/auth-service`
- `apps/employee-service`
- `apps/attendance-service`
- `frontend`

Pastikan nilai `JWT_SECRET` pada API Gateway dan Auth Service sama agar proses validasi token dapat berjalan dengan baik.

### 4. Install Dependencies

Jalankan perintah berikut:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Menjalankan Aplikasi

Jalankan backend dan frontend melalui terminal yang berbeda.

**Terminal 1 – Backend**

```bash
cd backend
npm run start:all
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

Aplikasi dapat diakses melalui:

Frontend: http://localhost:5173

## Data Awal Database

Setelah menjalankan file SQL untuk membuat database dan tabel, masukkan data awal berupa jabatan, departemen, role, dan data karyawan.

Contoh pengisian data awal dapat dilakukan melalui query SQL berikut.

**1. Mengisi Data Jabatan dan Departemen**

```sql
USE karyawan_db;

INSERT INTO jabatan (nama_jabatan) VALUES
('HRD'),
('Staff'),
('Manager');

INSERT INTO departemen (nama_departemen) VALUES
('Human Resources'),
('IT'),
('Finance');
```

**2. Mengisi Data Role**

```sql
USE autentikasi_db;

INSERT INTO role (nama_role) VALUES
('HRD'),
('Karyawan');
```

**3. Mengisi Data Karyawan**

Contoh menambahkan satu karyawan dengan jabatan HRD dan departemen Human Resources:

```sql
USE karyawan_db;

INSERT INTO karyawan
(nama, id_jabatan, id_departemen, alamat)
VALUES
('Admin HRD', 1, 1, 'Yogyakarta');
```

Catatan: Pastikan nilai `id_jabatan` dan `id_departemen` sesuai dengan ID yang tersedia di database.

## Membuat Akun HRD Pertama

Setelah data karyawan HRD berhasil ditambahkan, buat akun login menggunakan script seed yang tersedia.

Jalankan perintah berikut dari direktori backend:

```bash
node scripts/seed-hrd.js <username> <password> <id_karyawan>
```

Contoh:

```bash
node scripts/seed-hrd.js admin admin123 1
```

Perintah tersebut akan membuat akun HRD dengan menghubungkan akun pengguna ke data karyawan berdasarkan `id_karyawan`.

Setelah akun berhasil dibuat:
1. Login menggunakan akun HRD.
2. Buka halaman **Karyawan**.
3. Tambahkan data karyawan lainnya.
4. Kelola akun login karyawan sesuai kebutuhan.

## API Testing

Seluruh endpoint API telah diuji menggunakan **Postman** untuk memastikan setiap layanan berjalan sesuai dengan fungsinya.

Pengujian mencakup:
- Autentikasi dan login pengguna.
- Validasi JWT dan hak akses berdasarkan role.
- Pengelolaan data karyawan.
- Proses absensi masuk dan keluar.
- Upload dan akses foto bukti absensi.
- Pengambilan riwayat dan monitoring data absensi.
- Validasi request dan penanganan error.

## Catatan Keamanan

- Password pengguna disimpan dalam bentuk hash menggunakan bcrypt.
- JWT memiliki masa berlaku selama 8 jam.
- Status keaktifan akun diperiksa pada setiap request.
- Foto bukti absensi hanya dapat diakses oleh HRD dan karyawan yang bersangkutan.
- Karyawan yang dinonaktifkan tidak dapat melakukan login. Pengaktifan kembali akun dilakukan melalui database.
- Akses kamera dan geolokasi pada browser memerlukan koneksi HTTPS ketika aplikasi dipublikasikan. Pengecualian berlaku untuk lingkungan localhost.
