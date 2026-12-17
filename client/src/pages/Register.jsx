import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icon.jsx';
import { useAuth } from '../hooks/useAuth.js';

export function Register() {
  const { session, loading, signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError('Nama wajib diisi dan kata sandi minimal 6 karakter.');
      return;
    }
    setSubmitting(true);
    const { error: signUpError } = await signUp(email.trim(), password, fullName.trim());
    setSubmitting(false);
    if (signUpError) {
      setError('Gagal mendaftar. Coba gunakan email lain atau periksa data Anda.');
      return;
    }
    setSuccess('Pendaftaran berhasil. Silakan masuk dengan akun Anda.');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="check" size={20} />
          </span>
          <span className="brand-text">Tuntas</span>
        </div>
        <h1 className="auth-title">Daftar</h1>
        <p className="auth-subtitle">Buat akun untuk mulai merapikan tugas harianmu.</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="register-name">
              Nama lengkap
            </label>
            <input
              id="register-name"
              className="input"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama kamu"
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="register-password">
              Kata sandi
            </label>
            <input
              id="register-password"
              className="input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
            />
          </div>
          {error ? (
            <p className="auth-error" role="alert">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="auth-success" role="status">
              {success}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting ? 'Memproses...' : 'Daftar'}
          </button>
        </form>

        <p className="auth-footer-text">
          Sudah punya akun?{' '}
          <Link className="auth-link" to="/login">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
