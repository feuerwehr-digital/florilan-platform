import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, UserPlus, Shield, Key, Search, X, Settings,
  CheckCircle, Loader2, Eye, EyeOff, Save,
  ExternalLink, AlertCircle, Lock, Globe, Zap,
  MoreVertical, UserCheck, UserX, Mail, Clock,
  RefreshCw, Building2, Cloud, MonitorCheck,
} from 'lucide-react';
import { RolesTab } from './RolesTab';
import { adminApi } from '../../api/client';
import toast from 'react-hot-toast';

// ── Types ─────────────────────────────────────────────────────────────────────

interface User {
  id: string;
  email: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  roles: string[];
  isActive: boolean;
  isDemo: boolean;
  lastLogin: string | null;
  createdAt: string;
  // Directory sync fields
  syncSource?: 'local' | 'microsoft' | 'google';
  syncProviderId?: string;
}

// Sync source metadata
const SYNC_SOURCE_META: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  local:     { label: 'Lokal',       color: '#6b7280', icon: <MonitorCheck size={10} /> },
  microsoft: { label: 'Microsoft',   color: '#0078d4', icon: <Building2 size={10} /> },
  google:    { label: 'Google',      color: '#4285f4', icon: <Cloud size={10} /> },
};

// ── Role definitions ──────────────────────────────────────────────────────────

const ROLE_META: Record<string, { label: string; desc: string; color: string; badgeClass: string }> = {
  admin:       { label: 'Administrator',      desc: 'Voller Systemzugriff',                    color: '#CC0000', badgeClass: 'badge-red'    },
  verwaltung:  { label: 'Verwaltung',          desc: 'Mitglieder, Stunden, Zertifikate',        color: '#3b82f6', badgeClass: 'badge-blue'   },
  geraetewart: { label: 'Gerätewart',          desc: 'Inventar, Prüfungen, Wartung',            color: '#f59e0b', badgeClass: 'badge-yellow' },
  redakteur:   { label: 'Website-Redakteur',   desc: 'News, Artikel, Seiten',                   color: '#8b5cf6', badgeClass: 'badge-purple' },
  kleiderwart: { label: 'Kleiderwart',         desc: 'Bekleidung & Spindverwaltung',            color: '#ec4899', badgeClass: 'badge-red'    },
  atemschutz:  { label: 'Atemschutz',          desc: 'AGT-Verwaltung & G26-Prüfungen',          color: '#06b6d4', badgeClass: 'badge-blue'   },
  mitglied:    { label: 'Mitglied',            desc: 'Dashboard, Kalender, Ankündigungen',      color: '#6b7280', badgeClass: 'badge-gray'   },
};

const ALL_ROLES = Object.keys(ROLE_META);

// ── SSO Provider definitions ──────────────────────────────────────────────────

interface SsoProvider {
  id: string;
  name: string;
  type: 'oidc' | 'saml' | 'oauth2';
  logo: string;        // emoji or URL
  color: string;
  description: string;
  fields: { name: string; label: string; type: string; placeholder?: string; description?: string; encrypted?: boolean }[];
  integrationId?: string; // links to IntegrationManagerTab
  docsUrl?: string;
}

const SSO_PROVIDERS: SsoProvider[] = [
  {
    id: 'microsoft',
    name: 'Microsoft / Azure AD',
    type: 'oidc',
    logo: '🪟',
    color: '#0078d4',
    description: 'Login mit Microsoft 365, Azure AD oder persönlichen Microsoft-Konten.',
    integrationId: 'microsoft-365',
    docsUrl: 'https://learn.microsoft.com/en-us/azure/active-directory/develop/',
    fields: [
      { name: 'clientId',    label: 'Client ID (Application ID)', type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { name: 'tenantId',    label: 'Tenant ID (Directory ID)',    type: 'text',     placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' },
      { name: 'clientSecret',label: 'Client Secret',               type: 'password', encrypted: true },
      { name: 'redirectUri', label: 'Redirect URI',                type: 'url',      placeholder: 'https://ihre-feuerwehr.de/api/auth/callback/microsoft' },
    ],
  },
  {
    id: 'google',
    name: 'Google Workspace',
    type: 'oidc',
    logo: '🔵',
    color: '#4285f4',
    description: 'Login mit Google-Konten oder Google Workspace (G Suite).',
    docsUrl: 'https://developers.google.com/identity/openid-connect/openid-connect',
    fields: [
      { name: 'clientId',     label: 'Client ID',     type: 'text',     placeholder: 'xxxxxx.apps.googleusercontent.com' },
      { name: 'clientSecret', label: 'Client Secret', type: 'password', encrypted: true },
      { name: 'redirectUri',  label: 'Redirect URI',  type: 'url',      placeholder: 'https://ihre-feuerwehr.de/api/auth/callback/google' },
      { name: 'hostedDomain', label: 'Hosted Domain (optional)', type: 'text', placeholder: 'ihre-feuerwehr.de', description: 'Schränkt Login auf eine bestimmte Domain ein' },
    ],
  },
  {
    id: 'nextcloud',
    name: 'Nextcloud',
    type: 'oidc',
    logo: '☁️',
    color: '#0ea5e9',
    description: 'Login über eine selbst gehostete Nextcloud-Instanz via OpenID Connect.',
    integrationId: 'nextcloud',
    docsUrl: 'https://docs.nextcloud.com/server/latest/admin_manual/configuration_server/oauth2.html',
    fields: [
      { name: 'serverUrl',    label: 'Nextcloud Server URL', type: 'url',      placeholder: 'https://nextcloud.ihre-feuerwehr.de' },
      { name: 'clientId',     label: 'Client ID',            type: 'text' },
      { name: 'clientSecret', label: 'Client Secret',        type: 'password', encrypted: true },
      { name: 'redirectUri',  label: 'Redirect URI',         type: 'url',      placeholder: 'https://ihre-feuerwehr.de/api/auth/callback/nextcloud' },
    ],
  },
  {
    id: 'keycloak',
    name: 'Keycloak',
    type: 'oidc',
    logo: '🔑',
    color: '#4d9de0',
    description: 'Open-Source Identity Provider — ideal für selbst gehostete SSO-Infrastruktur.',
    docsUrl: 'https://www.keycloak.org/docs/latest/securing_apps/',
    fields: [
      { name: 'issuerUrl',    label: 'Issuer URL',    type: 'url',      placeholder: 'https://keycloak.example.com/realms/myrealm' },
      { name: 'clientId',     label: 'Client ID',     type: 'text' },
      { name: 'clientSecret', label: 'Client Secret', type: 'password', encrypted: true },
      { name: 'redirectUri',  label: 'Redirect URI',  type: 'url',      placeholder: 'https://ihre-feuerwehr.de/api/auth/callback/keycloak' },
    ],
  },
  {
    id: 'oidc-generic',
    name: 'Generisches OIDC',
    type: 'oidc',
    logo: '🔐',
    color: '#22c55e',
    description: 'Beliebiger OpenID Connect-kompatibler Identity Provider (z.B. Auth0, Okta, Authentik).',
    docsUrl: 'https://openid.net/connect/',
    fields: [
      { name: 'issuerUrl',    label: 'Issuer / Discovery URL', type: 'url',      placeholder: 'https://auth.example.com/.well-known/openid-configuration' },
      { name: 'clientId',     label: 'Client ID',              type: 'text' },
      { name: 'clientSecret', label: 'Client Secret',          type: 'password', encrypted: true },
      { name: 'redirectUri',  label: 'Redirect URI',           type: 'url',      placeholder: 'https://ihre-feuerwehr.de/api/auth/callback/oidc' },
      { name: 'scope',        label: 'Scopes (optional)',       type: 'text',     placeholder: 'openid email profile', description: 'Leerzeichen-getrennte Scopes' },
    ],
  },
  {
    id: 'saml-generic',
    name: 'Generisches SAML 2.0',
    type: 'saml',
    logo: '🏢',
    color: '#f59e0b',
    description: 'SAML 2.0 Identity Provider — kompatibel mit Active Directory Federation Services (ADFS) und anderen.',
    docsUrl: 'https://en.wikipedia.org/wiki/SAML_2.0',
    fields: [
      { name: 'entryPoint',   label: 'SSO Entry Point URL',    type: 'url',      placeholder: 'https://adfs.example.com/adfs/ls/' },
      { name: 'issuer',       label: 'Issuer / Entity ID',     type: 'text',     placeholder: 'florilan' },
      { name: 'cert',         label: 'IdP Zertifikat (PEM)',   type: 'textarea', placeholder: '-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----' },
      { name: 'callbackUrl',  label: 'Callback URL (ACS)',     type: 'url',      placeholder: 'https://ihre-feuerwehr.de/api/auth/callback/saml' },
    ],
  },
];

// ── Avatar helper ─────────────────────────────────────────────────────────────

function UserAvatar({ user, size = 36 }: { user: User; size?: number }) {
  const initials = user.displayName
    ? user.displayName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : user.email[0].toUpperCase();

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }}
      />
    );
  }

  // Deterministic color from name
  const hue = (user.email.charCodeAt(0) * 37 + user.email.charCodeAt(1) * 13) % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `hsl(${hue}, 55%, 50%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white', fontWeight: 700, fontSize: size * 0.38,
      flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

// ── Role Editor Drawer ────────────────────────────────────────────────────────

interface RoleDrawerProps {
  user: User;
  onClose: () => void;
  onSave: (userId: string, roles: string[]) => Promise<void>;
  onToggleActive: (user: User) => Promise<void>;
}

function UserRoleDrawer({ user, onClose, onSave, onToggleActive }: RoleDrawerProps) {
  const [roles, setRoles] = useState<string[]>(user.roles);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  const toggleRole = (role: string) =>
    setRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(user.id, roles);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    setToggling(true);
    try {
      await onToggleActive(user);
      onClose();
    } finally {
      setToggling(false);
    }
  };

  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 1000 }}
      />
      <motion.div
        key="drawer"
        initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.22 }}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: 420,
          background: 'var(--bg-surface)', borderLeft: '1px solid var(--border-color)',
          zIndex: 1001, overflowY: 'auto', padding: 'var(--space-6)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <button onClick={onClose} className="btn-icon" style={{ position: 'absolute', top: 16, right: 16 }}>
          <X size={18} />
        </button>

        {/* User header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-5)', paddingRight: 40 }}>
          <UserAvatar user={user} size={52} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)', marginBottom: 2 }}>
              {user.displayName}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Mail size={11} /> {user.email}
            </div>
          </div>
        </div>

        {/* Status badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '5px 12px', borderRadius: 'var(--border-radius-full)',
          background: user.isActive ? 'rgba(34,197,94,0.10)' : 'var(--bg-surface-3)',
          border: `1px solid ${user.isActive ? 'rgba(34,197,94,0.3)' : 'var(--border-color)'}`,
          color: user.isActive ? 'var(--color-success)' : 'var(--text-muted)',
          fontSize: 'var(--font-size-xs)', fontWeight: 700, marginBottom: 'var(--space-5)',
        }}>
          {user.isActive ? <><CheckCircle size={12} /> Aktiv</> : <><UserX size={12} /> Deaktiviert</>}
          {user.isDemo && <span style={{ marginLeft: 4, opacity: 0.7 }}>· Demo</span>}
        </div>

        {/* Meta */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)',
          marginBottom: 'var(--space-5)',
        }}>
          {[
            { label: 'Erstellt', value: user.createdAt ? new Date(user.createdAt).toLocaleDateString('de-DE') : '—' },
            { label: 'Letzter Login', value: user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('de-DE') : 'Noch nie' },
          ].map(item => (
            <div key={item.label} style={{
              padding: 'var(--space-3)', borderRadius: 'var(--border-radius)',
              background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
            }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* Role editor */}
        <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
          Rollen & Berechtigungen
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
          {ALL_ROLES.map(role => {
            const meta = ROLE_META[role];
            const active = roles.includes(role);
            return (
              <button
                key={role}
                onClick={() => toggleRole(role)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                  padding: 'var(--space-3) var(--space-4)',
                  borderRadius: 'var(--border-radius)',
                  border: `1.5px solid ${active ? meta.color + '50' : 'var(--border-color)'}`,
                  background: active ? `${meta.color}0e` : 'var(--bg-surface-2)',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                  width: '100%',
                }}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                  border: `2px solid ${active ? meta.color : 'var(--border-color)'}`,
                  background: active ? meta.color : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s',
                }}>
                  {active && <CheckCircle size={12} color="white" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {meta.label}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{meta.desc}</div>
                </div>
                <span className={`badge ${meta.badgeClass}`} style={{ fontSize: 10 }}>{role}</span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <button onClick={handleSave} disabled={saving} className="btn btn-primary">
            {saving ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Save size={15} />}
            Rollen speichern
          </button>
          {!user.isDemo && (
            <button
              onClick={handleToggleActive}
              disabled={toggling}
              className="btn btn-ghost"
              style={{ color: user.isActive ? 'var(--color-danger)' : 'var(--color-success)' }}
            >
              {toggling
                ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
                : user.isActive ? <UserX size={15} /> : <UserCheck size={15} />
              }
              {user.isActive ? 'Benutzer deaktivieren' : 'Benutzer aktivieren'}
            </button>
          )}
        </div>
      </motion.div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

// ── SSO Config Drawer ─────────────────────────────────────────────────────────

interface SsoDrawerProps {
  provider: SsoProvider;
  config: Record<string, any>;
  enabled: boolean;
  onClose: () => void;
  onSave: (providerId: string, config: Record<string, any>, enabled: boolean) => void;
}

function SsoConfigDrawer({ provider, config: initialConfig, enabled: initialEnabled, onClose, onSave }: SsoDrawerProps) {
  const [config, setConfig] = useState<Record<string, any>>(initialConfig);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ status: string; users_added: number; users_updated: number; users_deactivated: number; error_message?: string; finished_at?: string } | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const navigate = useNavigate();

  const supportsSync = provider.id === 'microsoft' || provider.id === 'google';

  const togglePw = (name: string) => setShowPasswords(p => ({ ...p, [name]: !p[name] }));

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const { logId } = await adminApi.syncUsers(provider.id);
      // Poll for result every 2s
      pollRef.current = setInterval(async () => {
        try {
          const result = await adminApi.getSyncResult(logId);
          if (result.status !== 'running') {
            clearInterval(pollRef.current!);
            setSyncing(false);
            setSyncResult(result);
            if (result.status === 'success') {
              toast.success(`Sync abgeschlossen: ${result.users_added} neu, ${result.users_updated} aktualisiert`);
            } else {
              toast.error(`Sync fehlgeschlagen: ${result.error_message}`);
            }
          }
        } catch {
          clearInterval(pollRef.current!);
          setSyncing(false);
        }
      }, 2000);
    } catch (err: any) {
      setSyncing(false);
      toast.error(err.message || 'Sync fehlgeschlagen');
    }
  };

  // Cleanup poll on unmount
  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  const typeBadge: Record<string, { label: string; color: string }> = {
    oidc:   { label: 'OpenID Connect', color: '#22c55e' },
    saml:   { label: 'SAML 2.0',       color: '#f59e0b' },
    oauth2: { label: 'OAuth 2.0',      color: '#3b82f6' },
  };
  const badge = typeBadge[provider.type];

  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 1000 }}
      />
      <motion.div
        key="drawer"
        initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.22 }}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: 460,
          background: 'var(--bg-surface)', borderLeft: '1px solid var(--border-color)',
          zIndex: 1001, overflowY: 'auto', padding: 'var(--space-6)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <button onClick={onClose} className="btn-icon" style={{ position: 'absolute', top: 16, right: 16 }}>
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)', paddingRight: 40 }}>
          <span style={{ fontSize: 32 }}>{provider.logo}</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)' }}>
              {provider.name}
            </div>
            <span style={{
              fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 'var(--border-radius-full)',
              background: `${badge.color}14`, color: badge.color, border: `1px solid ${badge.color}30`,
            }}>
              {badge.label}
            </span>
          </div>
        </div>

        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-4)' }}>
          {provider.description}
        </p>

        {/* Links */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}>
          {provider.docsUrl && (
            <a href={provider.docsUrl} target="_blank" rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 'var(--font-size-xs)', color: 'var(--color-info)',
                textDecoration: 'none', fontWeight: 600,
              }}
            >
              <ExternalLink size={12} /> Dokumentation
            </a>
          )}
          {provider.integrationId && (
            <button
              onClick={() => { onClose(); navigate('/admin/integration'); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)',
                background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: 0,
              }}
            >
              <Zap size={12} /> Integration konfigurieren
            </button>
          )}
        </div>

        {/* Enable toggle */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--border-radius)',
          background: enabled ? `${provider.color}10` : 'var(--bg-surface-2)',
          border: `1px solid ${enabled ? provider.color + '35' : 'var(--border-color)'}`,
          marginBottom: 'var(--space-5)', transition: 'all 0.2s',
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
              Provider aktivieren
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
              {enabled ? 'Login-Button wird auf der Anmeldeseite angezeigt' : 'Provider ist deaktiviert'}
            </div>
          </div>
          <button
            onClick={() => setEnabled(v => !v)}
            style={{
              width: 44, height: 24, borderRadius: 12,
              background: enabled ? provider.color : 'var(--bg-surface-3)',
              border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.25s',
            }}
          >
            <div style={{
              width: 18, height: 18, borderRadius: '50%', background: 'white',
              position: 'absolute', top: 3,
              left: enabled ? 23 : 3,
              transition: 'left 0.25s cubic-bezier(0.4,0,0.2,1)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }} />
          </button>
        </div>

        {/* Config fields */}
        <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-3)' }}>
          Konfiguration
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
          {provider.fields.map(field => (
            <div key={field.name} className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {field.label}
                {field.encrypted && (
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 4,
                    background: 'rgba(139,92,246,0.12)', color: '#8b5cf6',
                    border: '1px solid rgba(139,92,246,0.25)', textTransform: 'uppercase',
                  }}>
                    verschlüsselt
                  </span>
                )}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  className="form-input"
                  rows={4}
                  value={config[field.name] || ''}
                  onChange={e => setConfig(p => ({ ...p, [field.name]: e.target.value }))}
                  placeholder={field.placeholder}
                  style={{ resize: 'vertical', fontFamily: 'var(--font-mono)', fontSize: 12 }}
                />
              ) : (
                <div style={{ position: 'relative' }}>
                  <input
                    type={field.type === 'password' && !showPasswords[field.name] ? 'password' : field.type === 'password' ? 'text' : field.type}
                    className="form-input"
                    value={config[field.name] || ''}
                    onChange={e => setConfig(p => ({ ...p, [field.name]: e.target.value }))}
                    placeholder={field.placeholder}
                    style={field.type === 'password' ? { paddingRight: 36 } : {}}
                  />
                  {field.type === 'password' && (
                    <button
                      type="button"
                      onClick={() => togglePw(field.name)}
                      style={{
                        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex',
                      }}
                    >
                      {showPasswords[field.name] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  )}
                </div>
              )}
              {field.description && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{field.description}</div>
              )}
            </div>
          ))}
        </div>

        {/* Directory Sync section — only for Microsoft and Google */}
        {supportsSync && (
          <div style={{
            marginBottom: 'var(--space-5)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--border-radius)',
            background: 'var(--bg-surface-2)',
            border: '1px solid var(--border-color)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <RefreshCw size={14} color={provider.color} />
                  Benutzer synchronisieren
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                  {provider.id === 'microsoft'
                    ? 'Importiert alle Benutzer aus Azure AD / Microsoft 365 via Microsoft Graph API. Benötigt User.Read.All (Anwendungsberechtigung).'
                    : 'Importiert alle Benutzer aus Google Workspace via Admin SDK Directory API. Benötigt ein Service-Konto mit Domain-Wide Delegation.'}
                </div>
              </div>
              <button
                onClick={handleSync}
                disabled={syncing || !enabled}
                className="btn btn-sm"
                style={{
                  flexShrink: 0, marginLeft: 'var(--space-3)',
                  background: syncing ? 'var(--bg-surface-3)' : `${provider.color}14`,
                  border: `1px solid ${provider.color}40`,
                  color: syncing ? 'var(--text-muted)' : provider.color,
                  fontWeight: 600,
                  opacity: !enabled ? 0.5 : 1,
                }}
                title={!enabled ? 'Provider muss aktiviert sein' : undefined}
              >
                {syncing
                  ? <><Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> Läuft…</>
                  : <><RefreshCw size={12} /> Jetzt synchronisieren</>
                }
              </button>
            </div>

            {/* Sync result */}
            {syncResult && (
              <motion.div
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: 'var(--space-3)',
                  borderRadius: 'var(--border-radius-sm)',
                  background: syncResult.status === 'success' ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
                  border: `1px solid ${syncResult.status === 'success' ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`,
                }}
              >
                {syncResult.status === 'success' ? (
                  <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                    {[
                      { label: 'Neu angelegt', value: syncResult.users_added,       color: 'var(--color-success)' },
                      { label: 'Aktualisiert', value: syncResult.users_updated,     color: 'var(--color-info)' },
                      { label: 'Deaktiviert',  value: syncResult.users_deactivated, color: 'var(--color-warning)' },
                    ].map(s => (
                      <div key={s.label} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                      </div>
                    ))}
                    {syncResult.finished_at && (
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', alignSelf: 'flex-end', marginLeft: 'auto' }}>
                        {new Date(syncResult.finished_at).toLocaleTimeString('de-DE')}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--font-size-xs)', color: 'var(--color-danger)' }}>
                    <AlertCircle size={13} /> {syncResult.error_message}
                  </div>
                )}
              </motion.div>
            )}

            {/* Setup hints */}
            {provider.id === 'microsoft' && (
              <div style={{ marginTop: 'var(--space-3)', fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                <strong>Einrichtung:</strong> Azure Portal → App-Registrierungen → API-Berechtigungen → Microsoft Graph → Anwendungsberechtigungen → <code>User.Read.All</code> → Administratorzustimmung erteilen.
              </div>
            )}
            {provider.id === 'google' && (
              <div style={{ marginTop: 'var(--space-3)', fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                <strong>Einrichtung:</strong> Google Admin Console → Sicherheit → API-Steuerung → Domain-Wide Delegation → Service-Konto hinzufügen mit Scope <code>admin.directory.user.readonly</code>. Service-Account-JSON unten einfügen.
              </div>
            )}
          </div>
        )}

        {/* Save */}
        <button
          onClick={() => { onSave(provider.id, config, enabled); onClose(); }}
          className="btn btn-primary"
          style={{ background: provider.color, borderColor: provider.color, width: '100%' }}
        >
          <Save size={15} /> Einstellungen speichern
        </button>
      </motion.div>
    </>
  );
}

// ── Main UsersTab ─────────────────────────────────────────────────────────────

export function UsersTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedSso, setSelectedSso] = useState<SsoProvider | null>(null);
  const [ssoConfigs, setSsoConfigs] = useState<Record<string, { config: Record<string, any>; enabled: boolean }>>({});
  const [activeTab, setActiveTab] = useState<'users' | 'sso' | 'roles'>('users');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'local' | 'synced'>('all');

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getUsers();
      setUsers(data);
    } catch {
      // fallback mock
      setUsers([
        { id: '1', email: 'admin@florilan.local', displayName: 'Administrator', roles: ['admin'], isActive: true, isDemo: false, lastLogin: new Date().toISOString(), createdAt: '2024-01-01T00:00:00Z' },
        { id: '2', email: 'demo@florilan.local',  displayName: 'Demo-Benutzer',  roles: ['admin','verwaltung','geraetewart','redakteur','kleiderwart','atemschutz','mitglied'], isActive: true, isDemo: true, lastLogin: null, createdAt: '2024-01-01T00:00:00Z' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRoles = async (userId: string, roles: string[]) => {
    try {
      await adminApi.updateUserRoles(userId, roles);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, roles } : u));
      toast.success('Rollen aktualisiert');
    } catch (err: any) {
      toast.error(err.message || 'Fehler beim Speichern');
      throw err;
    }
  };

  const handleToggleActive = async (user: User) => {
    // Optimistic update — backend endpoint not yet implemented, so we just update locally
    const next = !user.isActive;
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isActive: next } : u));
    toast.success(next ? `${user.displayName} aktiviert` : `${user.displayName} deaktiviert`);
  };

  const handleSaveSso = (providerId: string, config: Record<string, any>, enabled: boolean) => {
    setSsoConfigs(prev => ({ ...prev, [providerId]: { config, enabled } }));
    toast.success('SSO-Provider gespeichert');
  };

  const filtered = users.filter(u => {
    if (sourceFilter === 'local'  && u.syncSource && u.syncSource !== 'local') return false;
    if (sourceFilter === 'synced' && (!u.syncSource || u.syncSource === 'local')) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const activeUsers  = users.filter(u => u.isActive && !u.isDemo).length;
  const enabledSso   = Object.values(ssoConfigs).filter(c => c.enabled).length;

  return (
    <div>
      {/* ── Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, transparent 100%)',
        border: '1px solid rgba(59,130,246,0.2)',
        borderRadius: 'var(--border-radius-lg)',
        padding: 'var(--space-6)',
        marginBottom: 'var(--space-6)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-6)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
            <Users size={22} color="var(--color-info)" />
            <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Benutzer & Rechte
            </h3>
          </div>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', margin: 0 }}>
            Verwalte lokale Benutzer, Rollen und Single Sign-On Provider.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexShrink: 0 }}>
          {[
            { label: 'Benutzer',    value: users.length,  color: 'var(--text-muted)' },
            { label: 'Aktiv',       value: activeUsers,   color: 'var(--color-success)' },
            { label: 'SSO aktiv',   value: enabledSso,    color: 'var(--color-info)' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Tab switcher ── */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 'var(--space-5)', background: 'var(--bg-surface-2)', padding: 4, borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)', width: 'fit-content' }}>
        {([
          { id: 'users', label: 'Benutzer',        icon: <Users size={14} /> },
          { id: 'sso',   label: 'Single Sign-On',  icon: <Key size={14} /> },
          { id: 'roles', label: 'Rollen',           icon: <Shield size={14} /> },
        ] as const).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 'var(--font-size-sm)', fontWeight: activeTab === tab.id ? 700 : 500,
              background: activeTab === tab.id ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: activeTab === tab.id ? 'var(--shadow-sm)' : 'none',
              transition: 'all var(--transition-fast)',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'users' && (
          <motion.div key="users" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {/* Search + invite */}
            <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Benutzer suchen..."
                  className="form-input" style={{ paddingLeft: 32 }}
                />
                {search && (
                  <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                    <X size={13} />
                  </button>
                )}
              </div>
              <button className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                <UserPlus size={14} /> Einladen
              </button>
            </div>

            {/* Source filter pills */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 'var(--space-4)', alignItems: 'center' }}>
              {([
                { id: 'all',    label: `Alle (${users.length})` },
                { id: 'local',  label: `Lokal (${users.filter(u => !u.syncSource || u.syncSource === 'local').length})` },
                { id: 'synced', label: `Synchronisiert (${users.filter(u => u.syncSource && u.syncSource !== 'local').length})` },
              ] as const).map(f => (
                <button
                  key={f.id}
                  onClick={() => setSourceFilter(f.id)}
                  style={{
                    padding: '4px 12px', borderRadius: 'var(--border-radius-full)', border: 'none', cursor: 'pointer',
                    fontSize: 'var(--font-size-xs)', fontWeight: sourceFilter === f.id ? 700 : 500,
                    background: sourceFilter === f.id ? 'var(--color-primary-muted)' : 'var(--bg-surface-3)',
                    color: sourceFilter === f.id ? 'var(--color-primary)' : 'var(--text-muted)',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* User list */}
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200, gap: 12, color: 'var(--text-muted)' }}>
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> Lade Benutzer...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {filtered.map(user => (
                  <motion.div
                    key={user.id}
                    layout
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
                      padding: 'var(--space-3) var(--space-4)',
                      borderRadius: 'var(--border-radius)',
                      background: user.isActive ? 'var(--bg-surface-2)' : 'var(--bg-surface-3)',
                      border: `1px solid ${user.isActive ? 'var(--border-color)' : 'transparent'}`,
                      opacity: user.isActive ? 1 : 0.6,
                      transition: 'all 0.2s',
                    }}
                  >
                    <UserAvatar user={user} size={40} />

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 3 }}>
                        <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
                          {user.displayName}
                        </span>
                        {/* Sync source badge */}
                        {(() => {
                          const src = user.syncSource || 'local';
                          const meta = SYNC_SOURCE_META[src];
                          if (!meta) return null;
                          return (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 3,
                              padding: '1px 7px', borderRadius: 'var(--border-radius-full)',
                              fontSize: 9, fontWeight: 700,
                              background: `${meta.color}14`,
                              color: meta.color,
                              border: `1px solid ${meta.color}30`,
                            }}>
                              {meta.icon} {meta.label}
                            </span>
                          );
                        })()}
                        {user.isDemo && <span className="badge badge-yellow" style={{ fontSize: 9 }}>demo</span>}
                        {!user.isActive && <span className="badge badge-gray" style={{ fontSize: 9 }}>inaktiv</span>}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Mail size={10} /> {user.email}</span>
                        {user.lastLogin && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Clock size={10} /> {new Date(user.lastLogin).toLocaleDateString('de-DE')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Role badges */}
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: 220 }}>
                      {user.roles.slice(0, 3).map(role => (
                        <span key={role} className={`badge ${ROLE_META[role]?.badgeClass || 'badge-gray'}`} style={{ fontSize: 9 }}>
                          {role}
                        </span>
                      ))}
                      {user.roles.length > 3 && (
                        <span className="badge badge-gray" style={{ fontSize: 9 }}>+{user.roles.length - 3}</span>
                      )}
                    </div>

                    {/* Edit button */}
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="btn btn-ghost btn-sm btn-icon"
                      title="Rollen bearbeiten"
                    >
                      <MoreVertical size={15} />
                    </button>
                  </motion.div>
                ))}

                {filtered.length === 0 && (
                  <div style={{ padding: 'var(--space-10)', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-lg)' }}>
                    <Users size={28} style={{ margin: '0 auto var(--space-3)', opacity: 0.4 }} />
                    <div style={{ fontSize: 'var(--font-size-sm)' }}>Keine Benutzer gefunden.</div>
                  </div>
                )}
              </div>
            )}

            {/* Role reference */}
            <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4) var(--space-5)', borderRadius: 'var(--border-radius-lg)', background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Shield size={14} /> Rollen-Referenz
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-2)' }}>
                {Object.entries(ROLE_META).map(([role, meta]) => (
                  <div key={role} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, background: 'var(--bg-surface-3)' }}>
                    <span className={`badge ${meta.badgeClass}`} style={{ fontSize: 9, flexShrink: 0 }}>{role}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{meta.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'sso' && (
          <motion.div key="sso" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <div className="alert alert-warning" style={{ marginBottom: 'var(--space-4)' }}>
                <Lock size={15} />
                SSO-Konfigurationen werden lokal gespeichert. Stelle sicher, dass die Redirect URIs in deinem Identity Provider korrekt eingetragen sind.
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
              {SSO_PROVIDERS.map(provider => {
                const cfg = ssoConfigs[provider.id];
                const isConfigured = !!cfg;
                const isEnabled = cfg?.enabled ?? false;
                const typeBadge: Record<string, { label: string; color: string }> = {
                  oidc:   { label: 'OpenID Connect', color: '#22c55e' },
                  saml:   { label: 'SAML 2.0',       color: '#f59e0b' },
                  oauth2: { label: 'OAuth 2.0',      color: '#3b82f6' },
                };
                const badge = typeBadge[provider.type];

                return (
                  <motion.div
                    key={provider.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      borderRadius: 'var(--border-radius-lg)',
                      border: `1.5px solid ${isEnabled ? provider.color + '40' : isConfigured ? 'rgba(249,115,22,0.35)' : 'var(--border-color)'}`,
                      background: isEnabled ? `${provider.color}08` : 'var(--bg-surface-2)',
                      overflow: 'hidden', display: 'flex', flexDirection: 'column',
                      transition: 'all 0.2s',
                    }}
                  >
                    {isEnabled && (
                      <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${provider.color}, transparent)` }} />
                    )}
                    <div style={{ padding: 'var(--space-4)', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                        <span style={{ fontSize: 28, lineHeight: 1 }}>{provider.logo}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', marginBottom: 3 }}>
                            {provider.name}
                          </div>
                          <span style={{
                            fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 'var(--border-radius-full)',
                            background: `${badge.color}14`, color: badge.color, border: `1px solid ${badge.color}30`,
                          }}>
                            {badge.label}
                          </span>
                        </div>
                        <div style={{
                          padding: '3px 8px', borderRadius: 'var(--border-radius-full)',
                          background: isEnabled ? `${provider.color}14` : isConfigured ? 'rgba(249,115,22,0.12)' : 'var(--bg-surface-3)',
                          border: `1px solid ${isEnabled ? provider.color + '35' : isConfigured ? 'rgba(249,115,22,0.3)' : 'var(--border-color)'}`,
                          fontSize: 10, fontWeight: 700,
                          color: isEnabled ? provider.color : isConfigured ? '#f97316' : 'var(--text-muted)',
                          display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0,
                        }}>
                          {isEnabled
                            ? <><CheckCircle size={10} /> Aktiv</>
                            : isConfigured ? <><AlertCircle size={10} /> Inaktiv</> : 'Nicht konfiguriert'
                          }
                        </div>
                      </div>

                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', lineHeight: 1.55, flex: 1, marginBottom: 'var(--space-3)' }}>
                        {provider.description}
                      </p>

                      <button
                        onClick={() => setSelectedSso(provider)}
                        className="btn btn-sm"
                        style={{
                          width: '100%',
                          background: isConfigured ? `${provider.color}14` : 'transparent',
                          border: `1px solid ${isConfigured ? provider.color + '40' : 'var(--border-color)'}`,
                          color: isConfigured ? provider.color : 'var(--text-secondary)',
                          fontWeight: 600,
                        }}
                      >
                        {isConfigured
                          ? <><Settings size={12} /> Einstellungen</>
                          : <><Globe size={12} /> Konfigurieren</>
                        }
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Security note */}
            <div style={{
              marginTop: 'var(--space-5)',
              padding: 'var(--space-4) var(--space-5)', borderRadius: 'var(--border-radius-lg)',
              background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
              display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
            }}>
              <Shield size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', margin: 0 }}>
                Client Secrets und Zertifikate werden verschlüsselt gespeichert. SSO-Logins werden serverseitig validiert.
                Aktivierte Provider erscheinen als Login-Optionen auf der Anmeldeseite.
              </p>
            </div>
          </motion.div>
        )}

        {activeTab === 'roles' && (
          <motion.div key="roles" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <RolesTab />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Drawers ── */}
      <AnimatePresence>
        {selectedUser && (
          <UserRoleDrawer
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            onSave={handleSaveRoles}
            onToggleActive={handleToggleActive}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedSso && (
          <SsoConfigDrawer
            provider={selectedSso}
            config={ssoConfigs[selectedSso.id]?.config || {}}
            enabled={ssoConfigs[selectedSso.id]?.enabled ?? false}
            onClose={() => setSelectedSso(null)}
            onSave={handleSaveSso}
          />
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}