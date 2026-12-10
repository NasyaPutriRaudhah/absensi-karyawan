require('dotenv').config({ path: 'apps/auth-service/.env' });
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

(async () => {
  const [username, password] = process.argv.slice(2);
  const hash = bcrypt.hashSync(password, 10);

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

  const [res] = await conn.execute(
    'UPDATE pengguna SET password_akun = ? WHERE username = ?',
    [hash, username],
  );
  const [rows] = await conn.execute(
    'SELECT password_akun FROM pengguna WHERE username = ?',
    [username],
  );

  console.log('baris diubah:', res.affectedRows);
  console.log(
    'cocok dengan data di DB:',
    rows.length ? bcrypt.compareSync(password, rows[0].password_akun) : 'user tidak ada',
  );
  await conn.end();
})();