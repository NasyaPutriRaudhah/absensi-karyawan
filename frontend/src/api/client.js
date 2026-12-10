import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLogin) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

// Mengubah error axios menjadi satu teks yang ramah dibaca
export function getErrorMessage(err) {
  if (!err.response) return 'Tidak dapat terhubung ke server';
  const msg = err.response.data?.message;
  if (Array.isArray(msg)) return msg.join(', ');
  return msg || 'Terjadi kesalahan';
}

export default api;