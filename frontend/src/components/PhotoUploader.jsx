import { useEffect, useRef, useState } from 'react';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, sama dengan batas di backend
const TIPE_BOLEH = ['image/jpeg', 'image/png'];

export default function PhotoUploader({ label = 'Foto bukti', onChange }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // Bebaskan memori preview lama saat berganti atau saat komponen dilepas
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function kosongkan(pesan = '') {
    setError(pesan);
    setPreview(null);
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return kosongkan();
    if (!TIPE_BOLEH.includes(file.type)) return kosongkan('Foto harus berformat JPG atau PNG');
    if (file.size > MAX_SIZE) return kosongkan('Ukuran foto maksimal 2 MB');

    setError('');
    setPreview(URL.createObjectURL(file));
    onChange(file);
  }

  return (
    <div className="field">
      <label htmlFor="foto">{label}</label>
      <input
        id="foto"
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg"
        capture="user"
        onChange={handleFile}
      />
      <span className="muted">JPG atau PNG, maksimal 2 MB</span>
      {error && <span className="field-error">{error}</span>}
      {preview && <img className="photo-preview" src={preview} alt="Preview foto" />}
    </div>
  );
}