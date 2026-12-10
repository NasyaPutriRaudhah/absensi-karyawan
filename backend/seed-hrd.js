require('dotenv').config({ path: 'apps/auth-service/.env' });
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

(async () => {
  const [username, password, idKaryawan] = process.argv.slice(2);
  if (!username || !password || !idKaryawan) {
    console.log('Pemakaian: node seed-hrd.js <username> <password> <id_karyawan>');
    process.exit(1);
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

  console.log('database yang dibaca:', process.env.DB_NAME);

  const [semua] = await conn.execute(
    'SELECT id_pengguna, id_karyawan, username FROM pengguna',
  );
  console.log('isi tabel pengguna saat ini:', semua);

  const [roles] = await conn.execute(
    "SELECT id_role FROM role WHERE nama_role = 'HRD'",
  );
  if (!roles.length) {
    console.log("Role 'HRD' belum ada di tabel role. Isi dulu tabel role-nya.");
    await conn.end();
    process.exit(1);
  }

  const hash = bcrypt.hashSync(password, 10);

  try {
    const [ada] = await conn.execute(
      'SELECT id_pengguna FROM pengguna WHERE username = ?',
      [username],
    );
    if (ada.length) {
      await conn.execute(
        'UPDATE pengguna SET password_akun = ?, id_karyawan = ?, id_role = ? WHERE username = ?',
        [hash, Number(idKaryawan), roles[0].id_role, username],
      );
      console.log('akun sudah ada: password, id_karyawan, dan role diperbarui');
    } else {
      await conn.execute(
        'INSERT INTO pengguna (id_karyawan, username, password_akun, id_role) VALUES (?, ?, ?, ?)',
        [Number(idKaryawan), username, hash, roles[0].id_role],
      );
      console.log('akun baru dibuat');
    }
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      console.log('Gagal: id_karyawan ini sudah dipakai akun lain (lihat daftar di atas).');
    } else {
      console.log('Gagal:', e.message);
    }
    await conn.end();
    process.exit(1);
  }

  const [cek] = await conn.execute(
    'SELECT password_akun FROM pengguna WHERE username = ?',
    [username],
  );
  console.log('cocok dengan data di DB:', bcrypt.compareSync(password, cek[0].password_akun));
  await conn.end();
})();