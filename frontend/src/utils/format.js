const p = (n) => String(n).padStart(2, '0');

// Tanggal lokal (YYYY-MM-DD), bukan UTC
export function tanggalLokal(d = new Date()) {
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function awalBulanIni() {
  const d = new Date();
  return tanggalLokal(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function formatJam(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatTanggal(str) {
  if (!str) return '-';
  const tgl = String(str).slice(0, 10); // aman untuk 'YYYY-MM-DD' maupun ISO
  return new Date(`${tgl}T00:00:00`).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// foto_bukti dari API berbentuk 'absen/<uuid>.jpg'
export function fotoUrl(path) {
  return `${import.meta.env.VITE_API_URL}/uploads/${path}`;
}

export function urlPeta(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}