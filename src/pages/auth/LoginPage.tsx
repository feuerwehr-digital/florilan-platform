import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, LogIn, Sun, Moon } from 'lucide-react';
import { useAuthStore, useConfigStore, useModuleStore } from '../../store';
import { authApi, adminApi } from '../../api/client';
import toast from 'react-hot-toast';

export function LoginPage() {
  const { setUser, setTokens, isAuthenticated } = useAuthStore();
  const { setModules } = useModuleStore();
  const { isDarkMode, toggleDarkMode } = useConfigStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/intern', { replace: true });
  }, [isAuthenticated, navigate]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isDemoInstance, setIsDemoInstance] = useState(false);

  // Fetch demo status once on mount (no auth required)
  useEffect(() => {
    authApi.demoStatus()
      .then(r => setIsDemoInstance(r.isDemoInstance))
      .catch(() => setIsDemoInstance(false));
  }, []);

  const afterLogin = async (result: { accessToken: string; refreshToken: string; user: any }) => {
    setTokens(result.accessToken, result.refreshToken);
    setUser(result.user);
    try { const m = await adminApi.getModules(); setModules(m); } catch { /* ok */ }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const result = await authApi.login(email, password);
      await afterLogin(result);
      toast.success(`Willkommen, ${result.user.displayName}!`);
    } catch (err: any) {
      setError(err.message || 'Anmeldung fehlgeschlagen');
    } finally { setLoading(false); }
  };

  const handleDemoLogin = async () => {
    setLoading(true); setError('');
    try {
      const result = await authApi.demoLogin();
      await afterLogin(result);
      toast.success(`Willkommen im Demo-Modus, ${result.user.displayName}!`);
    } catch (err: any) {
      setError(err.message || 'Demo-Anmeldung fehlgeschlagen');
    } finally { setLoading(false); }
  };

  const handleMicrosoftLogin = async () => {
    setLoading(true);
    toast('Microsoft 365 SSO wird konfiguriert.', { icon: '🔐' });
    setLoading(false);
  };

  // Adaptive colors based on dark/light mode
  const bg = isDarkMode
    ? 'radial-gradient(ellipse at 30% 20%, rgba(204,0,0,0.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(100,0,0,0.12) 0%, transparent 60%), #0a0a0a'
    : 'radial-gradient(ellipse at 30% 20%, rgba(204,0,0,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(180,0,0,0.08) 0%, transparent 60%), #f0f0f0';

  const cardBg = isDarkMode
    ? 'rgba(255,255,255,0.05)'
    : 'rgba(255,255,255,0.75)';

  const cardBorder = isDarkMode
    ? '1px solid rgba(255,255,255,0.10)'
    : '1px solid rgba(0,0,0,0.08)';

  const cardShadow = isDarkMode
    ? '0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)'
    : '0 32px 80px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.9)';

  const textPrimary = isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)';
  const textMuted = isDarkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)';
  const dividerColor = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const ssoButtonBg = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const ssoButtonBgHover = isDarkMode ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)';
  const ssoButtonBorder = isDarkMode ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.10)';
  const ssoButtonColor = isDarkMode ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.75)';

  const inputBg = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const inputBorder = isDarkMode ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.12)';
  const inputColor = isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)';

  const gridColor = isDarkMode
    ? 'rgba(255,255,255,0.025)'
    : 'rgba(0,0,0,0.04)';

  const logoSrc = isDarkMode
    ? '/logos/florilan-logo-white-text.png'
    : '/logos/florilan-logo-red-text.png';

  return (
    <div style={{
      minHeight: '100vh',
      background: bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      transition: 'background var(--transition-slow)',
      flexDirection: 'column',
    }}>
      {/* Grid overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px),
                          linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
        backgroundSize: '60px 60px',
        pointerEvents: 'none',
      }} />

      {/* Dark/Light mode toggle — top right */}
      <button
        type="button"
        onClick={toggleDarkMode}
        title={isDarkMode ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln'}
        style={{
          position: 'fixed',
          top: 'var(--space-5)',
          right: 'var(--space-5)',
          width: 40,
          height: 40,
          borderRadius: 'var(--border-radius-full)',
          background: ssoButtonBg,
          border: ssoButtonBorder,
          color: textMuted,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all var(--transition-fast)',
          backdropFilter: 'blur(8px)',
          zIndex: 100,
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.color = textPrimary;
          (e.currentTarget as HTMLButtonElement).style.background = ssoButtonBgHover;
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.color = textMuted;
          (e.currentTarget as HTMLButtonElement).style.background = ssoButtonBg;
        }}
      >
        {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      {/* Spacer to push card up slightly so footer has room */}
      <div style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: 'var(--space-8) 0 var(--space-4)' }}>
      {/* ── Glass Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 400,
          margin: '0 var(--space-4)',
          background: cardBg,
          backdropFilter: 'blur(32px)',
          WebkitBackdropFilter: 'blur(32px)',
          border: cardBorder,
          borderRadius: 'var(--border-radius-xl)',
          padding: 'var(--space-10) var(--space-8)',
          boxShadow: cardShadow,
        }}
      >
        {/* Logo — centered */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <img
            src={logoSrc}
            alt="FloriLAN"
            style={{ height: 44, width: 'auto', display: 'inline-block' }}
          />
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 'var(--space-4)' }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              style={{
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: 'var(--border-radius)',
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--font-size-xs)',
                color: '#ef4444',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Demo Login SSO button — only shown on demo instances ── */}
        {isDemoInstance && (
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            style={{
              width: '100%',
              padding: 'var(--space-3) var(--space-4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 'var(--space-2)',
              background: ssoButtonBg,
              color: ssoButtonColor,
              border: ssoButtonBorder,
              borderRadius: 'var(--border-radius)',
              fontWeight: 600,
              fontSize: 'var(--font-size-sm)',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              marginBottom: 'var(--space-3)',
              transition: 'all var(--transition-fast)',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = ssoButtonBgHover)}
            onMouseLeave={e => (e.currentTarget.style.background = ssoButtonBg)}
          >
            {loading ? (
              <span style={{ width: 16, height: 16, border: `2px solid ${isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'}`, borderTopColor: isDarkMode ? 'white' : '#333', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block', flexShrink: 0 }} />
            ) : (
              /* FloriLAN flame icon */
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
              </svg>
            )}
            Demo starten
          </button>
        )}

        {/* ── Microsoft SSO ── */}
        <button
          type="button"
          onClick={handleMicrosoftLogin}
          disabled={loading}
          style={{
            width: '100%',
            padding: 'var(--space-3) var(--space-4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 'var(--space-2)',
            background: ssoButtonBg,
            color: ssoButtonColor,
            border: ssoButtonBorder,
            borderRadius: 'var(--border-radius)',
            fontWeight: 600,
            fontSize: 'var(--font-size-sm)',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            marginBottom: 'var(--space-4)',
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = ssoButtonBgHover)}
          onMouseLeave={e => (e.currentTarget.style.background = ssoButtonBg)}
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
          marginBottom: 'var(--space-4)',
        }}>
          <div style={{ flex: 1, height: 1, background: dividerColor }} />
          <span style={{ fontSize: 'var(--font-size-xs)', color: textMuted, fontWeight: 500 }}>
            oder
          </span>
          <div style={{ flex: 1, height: 1, background: dividerColor }} />
        </div>

        {/* Toggle email form */}
        <AnimatePresence mode="wait">
          {!showEmailForm ? (
            <motion.button
              key="toggle"
              type="button"
              onClick={() => setShowEmailForm(true)}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                width: '100%',
                padding: 'var(--space-3)',
                background: 'transparent',
                color: textMuted,
                border: `1px solid ${dividerColor}`,
                borderRadius: 'var(--border-radius)',
                fontSize: 'var(--font-size-xs)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                fontWeight: 500,
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color = textPrimary;
                (e.currentTarget as HTMLButtonElement).style.borderColor = isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color = textMuted;
                (e.currentTarget as HTMLButtonElement).style.borderColor = dividerColor;
              }}
            >
              Lokaler Login
            </motion.button>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleLogin}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ marginBottom: 'var(--space-3)' }}>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="E-Mail-Adresse"
                  autoComplete="email"
                  required
                  style={{
                    width: '100%',
                    padding: 'var(--space-3) var(--space-4)',
                    background: inputBg,
                    border: inputBorder,
                    borderRadius: 'var(--border-radius)',
                    color: inputColor,
                    fontSize: 'var(--font-size-sm)',
                    outline: 'none',
                    boxSizing: 'border-box' as const,
                    transition: 'border-color var(--transition-fast)',
                  }}
                />
              </div>
              <div style={{ marginBottom: 'var(--space-4)', position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Passwort"
                  autoComplete="current-password"
                  required
                  style={{
                    width: '100%',
                    padding: `var(--space-3) 44px var(--space-3) var(--space-4)`,
                    background: inputBg,
                    border: inputBorder,
                    borderRadius: 'var(--border-radius)',
                    color: inputColor,
                    fontSize: 'var(--font-size-sm)',
                    outline: 'none',
                    boxSizing: 'border-box' as const,
                    transition: 'border-color var(--transition-fast)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{
                    position: 'absolute', right: 12, top: '50%',
                    transform: 'translateY(-50%)',
                    color: textMuted, background: 'none', border: 'none', cursor: 'pointer',
                    padding: 0, display: 'flex',
                  }}
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: 'var(--space-3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: 'var(--space-2)',
                  background: ssoButtonBg,
                  color: ssoButtonColor,
                  border: ssoButtonBorder,
                  borderRadius: 'var(--border-radius)',
                  fontWeight: 600,
                  fontSize: 'var(--font-size-sm)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = ssoButtonBgHover)}
                onMouseLeave={e => (e.currentTarget.style.background = ssoButtonBg)}
              >
                <LogIn size={15} />
                Anmelden
              </button>
            </motion.form>
          )}
        </AnimatePresence>

      </motion.div>
      </div>{/* end card wrapper */}

      {/* ── Footer links — outside card, bottom of window ── */}
      <div style={{
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-5)',
        padding: 'var(--space-4) var(--space-4) var(--space-5)',
        position: 'relative',
        zIndex: 10,
      }}>
        <a
          href="/impressum"
          style={{
            fontSize: 'var(--font-size-xs)',
            color: isDarkMode ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)',
            textDecoration: 'none',
            transition: 'color var(--transition-fast)',
            letterSpacing: '0.02em',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = isDarkMode ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)')}
          onMouseLeave={e => (e.currentTarget.style.color = isDarkMode ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)')}
        >
          Impressum
        </a>
        <div style={{ width: 2, height: 2, borderRadius: '50%', background: isDarkMode ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)' }} />
        <a
          href="/datenschutz"
          style={{
            fontSize: 'var(--font-size-xs)',
            color: isDarkMode ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)',
            textDecoration: 'none',
            transition: 'color var(--transition-fast)',
            letterSpacing: '0.02em',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = isDarkMode ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)')}
          onMouseLeave={e => (e.currentTarget.style.color = isDarkMode ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)')}
        >
          Datenschutzerklärung
        </a>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: ${textMuted} !important; }
        input:focus {
          border-color: rgba(204,0,0,0.4) !important;
          box-shadow: 0 0 0 3px rgba(204,0,0,0.10) !important;
        }
      `}</style>
    </div>
  );
}
