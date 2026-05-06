import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn, Flame, Shield, Users, Wrench, Play } from 'lucide-react';
import { useAuthStore, useConfigStore, useModuleStore } from '../../store';
import { authApi, adminApi } from '../../api/client';
import toast from 'react-hot-toast';

export function LoginPage() {
  const { setUser, setTokens, isAuthenticated } = useAuthStore();
  const { setModules } = useModuleStore();
  const { config } = useConfigStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/intern', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLocalLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalLoading(true);
    setError('');
    try {
      const result = await authApi.login(email, password);
      setTokens(result.accessToken, result.refreshToken);
      setUser(result.user);
      try {
        const modules = await adminApi.getModules();
        setModules(modules);
      } catch { /* non-critical */ }
      toast.success(`Willkommen, ${result.user.displayName}!`);
    } catch (err: any) {
      setError(err.message || 'Anmeldung fehlgeschlagen');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleMicrosoftLogin = async () => {
    setLocalLoading(true);
    toast('Microsoft 365 SSO wird konfiguriert. Bitte lokalen Login nutzen.', { icon: '🔐' });
    setLocalLoading(false);
  };

  const handleDemoLogin = async () => {
    setLocalLoading(true);
    setError('');
    try {
      const result = await authApi.demoLogin();
      setTokens(result.accessToken, result.refreshToken);
      setUser(result.user);
      try {
        const modules = await adminApi.getModules();
        setModules(modules);
      } catch { /* non-critical */ }
      toast.success(`Demo-Anmeldung erfolgreich! Willkommen, ${result.user.displayName}!`);
    } catch (err: any) {
      setError(err.message || 'Demo-Anmeldung fehlgeschlagen');
    } finally {
      setLocalLoading(false);
    }
  };

  const features = [
    { icon: <Shield size={18} />, label: 'Mitgliederverwaltung' },
    { icon: <Wrench size={18} />, label: 'Gerätewartung' },
    { icon: <Users size={18} />, label: 'Einsatzplanung' },
    { icon: <Flame size={18} />, label: 'Atemschutz' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-base)',
      display: 'flex',
    }}>
      {/* ── Left: FloriLAN Branding ── */}
      <div style={{
        flex: 1,
        background: `linear-gradient(150deg, #CC0000 0%, #880000 50%, #440000 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-12)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: -120, right: -120,
          width: 400, height: 400, borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -80, left: -80,
          width: 300, height: 300, borderRadius: '50%',
          background: 'rgba(255,255,255,0.04)',
          pointerEvents: 'none',
        }} />
        {/* Grid pattern */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: `repeating-linear-gradient(0deg, white 0, white 1px, transparent 0, transparent 40px),
                            repeating-linear-gradient(90deg, white 0, white 1px, transparent 0, transparent 40px)`,
          pointerEvents: 'none',
        }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          style={{ textAlign: 'center', position: 'relative', maxWidth: 480 }}
        >
          {/* Logo */}
          <div style={{
            width: 100, height: 100,
            borderRadius: 'var(--border-radius-xl)',
            background: config.logoUrl ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(12px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto var(--space-6)',
            border: '2px solid rgba(255,255,255,0.3)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
            padding: config.logoUrl ? 14 : 0,
          }}>
            {config.logoUrl ? (
              <img src={config.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <Flame size={48} color="white" />
            )}
          </div>

          {/* App name */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)',
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 'var(--border-radius-full)',
            padding: 'var(--space-1) var(--space-4)',
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-4)',
          }}>
            <Flame size={12} />
            FloriLAN Platform
          </div>

          <h1 style={{
            fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
            fontWeight: 900,
            marginBottom: 'var(--space-3)',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
          }}>
            {config.organizationName}
          </h1>

          <p style={{
            opacity: 0.8,
            fontSize: 'var(--font-size-sm)',
            fontWeight: 500,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-10)',
          }}>
            Retten · Löschen · Bergen · Schützen
          </p>

          {/* Feature pills */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)',
            justifyContent: 'center',
          }}>
            {features.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 'var(--border-radius-full)',
                  padding: 'var(--space-2) var(--space-3)',
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 500,
                  backdropFilter: 'blur(4px)',
                }}
              >
                {f.icon}
                {f.label}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom version badge */}
        <div style={{
          position: 'absolute', bottom: 'var(--space-6)',
          fontSize: 'var(--font-size-xs)',
          opacity: 0.4,
          fontWeight: 500,
        }}>
          FloriLAN v1.0 · Digitale Feuerwehr
        </div>
      </div>

      {/* ── Right: Login Form ── */}
      <div style={{
        width: 480,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-12) var(--space-10)',
        background: 'var(--bg-surface)',
        overflowY: 'auto',
      }}>
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          style={{ width: '100%', maxWidth: 380 }}
        >
          <h2 style={{
            fontSize: 'var(--font-size-2xl)',
            fontWeight: 800,
            marginBottom: 'var(--space-2)',
            color: 'var(--text-primary)',
          }}>
            Willkommen zurück
          </h2>
          <p style={{
            color: 'var(--text-muted)',
            fontSize: 'var(--font-size-sm)',
            marginBottom: 'var(--space-8)',
          }}>
            Bitte melde dich mit deinem Konto an.
          </p>

          {/* ── Demo Login Button (prominent) ── */}
          <motion.button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
              width: '100%',
              padding: 'var(--space-4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-3)',
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))',
              color: 'white',
              borderRadius: 'var(--border-radius)',
              fontWeight: 700,
              fontSize: 'var(--font-size-base)',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              marginBottom: 'var(--space-3)',
              boxShadow: 'var(--shadow-primary)',
              transition: 'all var(--transition-fast)',
              letterSpacing: '0.01em',
            }}
          >
            <Play size={18} fill="white" />
            Demo-Anmeldung starten
          </motion.button>

          {/* ── Microsoft SSO Button ── */}
          <button
            type="button"
            onClick={handleMicrosoftLogin}
            disabled={loading}
            style={{
              width: '100%',
              padding: 'var(--space-3) var(--space-4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-2)',
              background: 'var(--bg-surface-2)',
              color: 'var(--text-primary)',
              borderRadius: 'var(--border-radius)',
              fontWeight: 600,
              fontSize: 'var(--font-size-sm)',
              border: '1px solid var(--border-color)',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              marginBottom: 'var(--space-6)',
              transition: 'all var(--transition-fast)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 21 21" fill="none">
              <rect x="0" y="0" width="10" height="10" fill="#f25022"/>
              <rect x="11" y="0" width="10" height="10" fill="#7fba00"/>
              <rect x="0" y="11" width="10" height="10" fill="#00a4ef"/>
              <rect x="11" y="11" width="10" height="10" fill="#ffb900"/>
            </svg>
            Mit Microsoft 365 anmelden
          </button>

          {/* Divider */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
            marginBottom: 'var(--space-6)',
            color: 'var(--text-muted)',
            fontSize: 'var(--font-size-xs)',
          }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-color)' }} />
            oder mit E-Mail anmelden
            <div style={{ flex: 1, height: 1, background: 'var(--border-color)' }} />
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleLogin}>
            {error && (
              <div className="alert alert-danger" style={{ padding: 'var(--space-3) var(--space-4)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-4)' }}>
                {error}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
              <label className="form-label" htmlFor="login-email">E-Mail-Adresse</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="max@ffe-s.de"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 'var(--space-6)', position: 'relative' }}>
              <label className="form-label" htmlFor="login-password">Passwort</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  className="form-input"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer',
                  }}
                  aria-label={showPw ? 'Passwort verbergen' : 'Passwort anzeigen'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-secondary"
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: 'var(--space-3)',
                fontSize: 'var(--font-size-sm)',
              }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Anmelden...
                </span>
              ) : (
                <>
                  <LogIn size={16} />
                  Anmelden
                </>
              )}
            </button>
          </form>

          <div style={{
            marginTop: 'var(--space-6)',
            textAlign: 'center',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--text-muted)',
          }}>
            Probleme beim Anmelden?{' '}
            <a href="mailto:admin@ffe-s.de" style={{ color: 'var(--color-primary)' }}>
              Administrator kontaktieren
            </a>
          </div>

          {/* Demo info box */}
          <div style={{
            marginTop: 'var(--space-6)',
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--color-primary-muted)',
            borderRadius: 'var(--border-radius)',
            border: '1px solid var(--color-primary-border)',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 'var(--space-2)',
          }}>
            <Play size={14} style={{ color: 'var(--color-primary)', marginTop: 1, flexShrink: 0 }} />
            <span>
              <strong style={{ color: 'var(--color-primary)' }}>Demo-Modus:</strong>{' '}
              Klicke auf "Demo-Anmeldung starten" für sofortigen Zugriff mit allen Funktionen — kein Konto erforderlich.
            </span>
          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .login-left { display: none !important; }
        }
      `}</style>
    </div>
  );
}
