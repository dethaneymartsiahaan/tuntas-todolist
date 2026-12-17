import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icon.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { cn } from '../lib/cn.js';

function mapAuthError(err) {
  const raw = (err?.message || '').toLowerCase();
  if (!raw) return 'Terjadi kesalahan. Coba lagi.';
  if (raw.includes('email not confirmed')) {
    return 'Email belum diverifikasi. Cek inbox Anda atau kirim ulang link verifikasi.';
  }
  if (raw.includes('invalid login credentials')) {
    return 'Email atau kata sandi tidak sesuai.';
  }
  if (raw.includes('rate') || raw.includes('429') || raw.includes('too many')) {
    return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.';
  }
  if (raw.includes('password should be at least')) {
    return 'Kata sandi terlalu pendek. Minimal 8 karakter.';
  }
  return 'Terjadi kesalahan. Periksa data lalu coba lagi.';
}

function getStrength(password) {
  if (!password) return { label: '', score: 0 };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 1) return { label: 'Lemah', score };
  if (score <= 2) return { label: 'Sedang', score };
  return { label: 'Kuat', score };
}

export function AuthPage() {
  const { session, loading, signIn, signUp, signInWithGoogle, resetPassword, resendConfirmation } =
    useAuth();
  const [mode, setMode] = useState('login');
  const isRegister = mode === 'register';

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => getStrength(registerPassword), [registerPassword]);

  if (!loading && session) {
    return <Navigate to="/" replace />;
  }

  const resetMessages = () => {
    setError('');
    setInfo('');
  };

  const handleSwitch = (nextMode) => {
    if (nextMode === mode) return;
    resetMessages();
    setMode(nextMode);
  };

  const handleGoogle = async () => {
    resetMessages();
    const { error: oauthError } = await signInWithGoogle();
    if (oauthError) {
      setError('Gagal masuk dengan Google. Coba lagi.');
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    resetMessages();
    const email = loginEmail.trim().toLowerCase();
    const password = loginPassword;
    if (!email || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setSubmitting(true);
    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);
    if (signInError) {
      const msg = mapAuthError(signInError);
      setError(msg);
      if ((signInError?.message || '').toLowerCase().includes('email not confirmed')) {
        setPendingVerificationEmail(email);
      } else {
        setPendingVerificationEmail('');
      }
      return;
    }
    setPendingVerificationEmail('');
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    resetMessages();
    const fullName = registerName.trim();
    const email = registerEmail.trim().toLowerCase();
    const password = registerPassword;
    if (!fullName || !email) {
      setError('Nama lengkap dan email wajib diisi.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    setSubmitting(true);
    const { data, error: signUpError } = await signUp(email, password, fullName);
    setSubmitting(false);
    if (signUpError) {
      setError(mapAuthError(signUpError));
      return;
    }
    if (!data?.session) {
      setPendingVerificationEmail(email);
      setInfo('Cek email kamu untuk verifikasi akun sebelum masuk.');
    } else {
      setInfo('Pendaftaran berhasil. Kamu akan diarahkan ke beranda.');
    }
  };

  const handleResend = async () => {
    resetMessages();
    const email =
      (isRegister ? registerEmail : loginEmail).trim().toLowerCase() || pendingVerificationEmail;
    if (!email) {
      setError('Masukkan email terlebih dahulu untuk mengirim ulang verifikasi.');
      return;
    }
    setSubmitting(true);
    const { error: resendError } = await resendConfirmation(email);
    setSubmitting(false);
    if (resendError) {
      setError('Gagal mengirim ulang email verifikasi. Coba lagi.');
      return;
    }
    setInfo('Email verifikasi sudah dikirim ulang. Cek inbox atau folder spam.');
  };

  const handleResetPassword = async () => {
    resetMessages();
    const email = loginEmail.trim().toLowerCase();
    if (!email) {
      setError('Isi email terlebih dahulu untuk mengatur ulang kata sandi.');
      return;
    }
    setSubmitting(true);
    const { error: resetError } = await resetPassword(email);
    setSubmitting(false);
    if (resetError) {
      setError('Gagal mengirim link lupa kata sandi. Coba lagi.');
      return;
    }
    setInfo('Link lupa kata sandi sudah dikirim ke email kamu.');
  };

  return (
    <div className="auth-page">
      <div className={cn('auth-shell', isRegister && 'is-register')}>
        <div className="auth-panel form-panel">
          <div className="auth-brand">
            <span className="brand-mark" aria-hidden="true">
              <Icon name="check" size={20} />
            </span>
            <span className="brand-text">Tuntas</span>
          </div>

          <div className="auth-mode-tabs" role="tablist" aria-label="Mode autentikasi">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={cn('auth-mode-tab', !isRegister && 'active')}
              onClick={() => handleSwitch('login')}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={cn('auth-mode-tab', isRegister && 'active')}
              onClick={() => handleSwitch('register')}
            >
              Daftar
            </button>
          </div>

          {pendingVerificationEmail || info.includes('verifikasi') ? (
            <div className="auth-inline-note" role="status">
              <p className="auth-success">
                {info || 'Cek email kamu untuk verifikasi akun sebelum masuk.'}
              </p>
              <button
                type="button"
                className="btn btn-secondary auth-submit"
                onClick={handleResend}
                disabled={submitting}
              >
                Kirim ulang email verifikasi
              </button>
            </div>
          ) : null}

          {!isRegister ? (
            <form className="auth-form" onSubmit={handleLogin} noValidate>
              <h2 className="auth-title">Masuk</h2>
              <p className="auth-subtitle">
                Kelola tugasmu dengan tenang, satu langkah setiap hari.
              </p>

              <div className="field">
                <label className="field-label" htmlFor="login-email">
                  Email
                </label>
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@contoh.com"
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="login-password">
                  Kata sandi
                </label>
                <div className="password-wrap">
                  <input
                    id="login-password"
                    className="input"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    aria-label={showLoginPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  >
                    {showLoginPassword ? 'Sembunyikan' : 'Lihat'}
                  </button>
                </div>
              </div>
              <div className="auth-row-right">
                <button
                  type="button"
                  className="auth-text-btn"
                  onClick={handleResetPassword}
                  disabled={submitting}
                >
                  Lupa kata sandi?
                </button>
              </div>

              {error ? (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              ) : null}
              {info && !info.includes('verifikasi') ? (
                <p className="auth-success" role="status">
                  {info}
                </p>
              ) : null}

              <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
                {submitting ? 'Memproses...' : 'Masuk'}
              </button>

              <div className="auth-divider">
                <span>atau gunakan email</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary auth-submit auth-google-btn"
                onClick={handleGoogle}
              >
                <span className="google-icon" aria-hidden="true">
                  G
                </span>
                <span>Masuk dengan Google</span>
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleRegister} noValidate>
              <h2 className="auth-title">Daftar</h2>
              <p className="auth-subtitle">Buat akun untuk mulai merapikan tugas harianmu.</p>

              <div className="field">
                <label className="field-label" htmlFor="register-name">
                  Nama lengkap
                </label>
                <input
                  id="register-name"
                  className="input"
                  type="text"
                  autoComplete="name"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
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
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  placeholder="nama@contoh.com"
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="register-password">
                  Kata sandi
                </label>
                <div className="password-wrap">
                  <input
                    id="register-password"
                    className="input"
                    type={showRegisterPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowRegisterPassword((v) => !v)}
                    aria-label={
                      showRegisterPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'
                    }
                  >
                    {showRegisterPassword ? 'Sembunyikan' : 'Lihat'}
                  </button>
                </div>
                {registerPassword ? (
                  <div className="password-strength" aria-live="polite">
                    <div className="password-strength-bars">
                      <span className={cn('bar', strength.score >= 1 && 'on weak')} />
                      <span className={cn('bar', strength.score >= 2 && 'on medium')} />
                      <span className={cn('bar', strength.score >= 3 && 'on strong')} />
                    </div>
                    <span className="password-strength-label">Kekuatan: {strength.label}</span>
                  </div>
                ) : null}
              </div>

              {error ? (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              ) : null}
              {info && !info.includes('verifikasi') ? (
                <p className="auth-success" role="status">
                  {info}
                </p>
              ) : null}

              <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
                {submitting ? 'Memproses...' : 'Daftar'}
              </button>

              <div className="auth-divider">
                <span>atau gunakan email</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary auth-submit auth-google-btn"
                onClick={handleGoogle}
              >
                <span className="google-icon" aria-hidden="true">
                  G
                </span>
                <span>Daftar dengan Google</span>
              </button>
            </form>
          )}
        </div>

        <div className="auth-panel accent-panel" aria-hidden="true">
          <div className="accent-orbit accent-orbit-a" />
          <div className="accent-orbit accent-orbit-b" />
          <p className="accent-kicker">Tuntas</p>
          <h3 className="accent-title">
            {isRegister ? 'Halo, teman baru!' : 'Selamat datang kembali!'}
          </h3>
          <p className="accent-desc">
            {isRegister
              ? 'Buat akun dan mulai rapikan tugas harianmu dengan langkah kecil yang konsisten.'
              : 'Lanjutkan ritme produktifmu. Satu tugas selesai hari ini sudah berarti besar.'}
          </p>
          <button
            type="button"
            className="accent-switch-btn"
            onClick={() => handleSwitch(isRegister ? 'login' : 'register')}
          >
            {isRegister ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
          </button>
        </div>
      </div>
    </div>
  );
}
