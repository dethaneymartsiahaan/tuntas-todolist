import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Icon } from '../components/ui/Icon.jsx';
import { useAuth } from '../hooks/useAuth.js';

export function Login() {
  const { session, loading, signIn } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) {
    const to = location.state?.from?.pathname || '/';
    return <Navigate to={to} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setSubmitting(true);
    const { error: signInError } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (signInError) {
      setError('Gagal masuk. Periksa email dan kata sandi Anda.');
    }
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
        <h1 className="auth-title">Masuk</h1>
        <p className="auth-subtitle">Kelola tugasmu dengan tenang, satu langkah setiap hari.</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="login-password">
              Kata sandi
            </label>
            <input
              id="login-password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
            />
          </div>
          {error ? (
            <p className="auth-error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="auth-footer-text">
          Belum punya akun?{' '}
          <Link className="auth-link" to="/register">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
