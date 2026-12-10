import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import Alert from '../components/Alert';
import Button from '../components/Button';
import FormField from '../components/FormField';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.username, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Masuk</h2>
        <Alert>{error}</Alert>
        <form onSubmit={handleSubmit}>
          <FormField
            id="username"
            name="username"
            label="Username"
            value={form.username}
            onChange={handleChange}
            autoComplete="username"
            required
          />
          <FormField
            id="password"
            name="password"
            type="password"
            label="Password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />
          <Button type="submit" block loading={submitting}>
            Masuk
          </Button>
        </form>
      </div>
    </div>
  );
}