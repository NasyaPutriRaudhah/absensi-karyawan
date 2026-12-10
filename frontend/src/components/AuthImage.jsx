// src/components/AuthImage.jsx
import { useEffect, useState } from 'react';
import api from '../api/client';

export default function AuthImage({ idAbsen, alt, className }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let url = null;
    let batal = false;
    api
      .get(`/absen/${idAbsen}/foto`, { responseType: 'blob' })
      .then((res) => {
        if (batal) return;
        url = URL.createObjectURL(res.data);
        setSrc(url);
      })
      .catch(() => {
        if (!batal) setError(true);
      });
    return () => {
      batal = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [idAbsen]);

  if (error) return <p className="muted">Foto tidak dapat dimuat</p>;
  if (!src) return <p className="muted">Memuat foto...</p>;
  return <img className={className} src={src} alt={alt} />;
}