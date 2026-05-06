import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, LogOut, Menu, X, Wrench, ShieldCheck,
  FileEdit, Globe, ChevronRight, Sun, Moon, Wind,
  ClipboardList, Shirt, ChevronDown, Settings,
  Plus, Check,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useConfigStore, useAuthStore, useModuleStore } from '../store';
import { useAccountStore } from '../store/accountStore';
import { motion, AnimatePresence } from 'framer-motion';
import { MODULE_NAV_ITEMS } from '../config/moduleNavRegistry';

// ── Icon resolver ─────────────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={18} />,
  Wrench:          <Wrench size={18} />,
  ClipboardList:   <ClipboardList size={18} />,
  FileEdit:        <FileEdit size={18} />,
  Shirt:           <Shirt size={18} />,
  Wind:            <Wind size={18} />,
  ShieldCheck:     <ShieldCheck size={18} />,
  Globe:           <Globe size={18} />,
  Settings:        <Settings size={18} />,
};

// ── Avatar ────────────────────────────────────────────────────────────────────
function UserAvatar({ displayName, avatarUrl, size = 32 }: {
  displayName: string; avatarUrl?: string; size?: number;
}) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={displayName}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
      />
    );
  }
  const initials = displayName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  const hue = (displayName.charCodeAt(0) * 37 + (displayName.charCodeAt(1) || 0) * 13) % 360;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `hsl(${hue}, 55%, 48%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white', fontWeight: 700, fontSize: size * 0.38, flexShrink: 0,
      letterSpacing: '-0.5px',
    }}>
      {initials}
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

export function Sidebar() {
  const { config, isDarkMode, toggleDarkMode } = useConfigStore();
  const { user, logout } = useAuthStore();
  const { isEnabled } = useModuleStore();
  const { accounts, activeAccountId, addOrUpdateAccount, setActiveAccount } = useAccountStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountPanelOpen, setAccountPanelOpen] = useState(false);

  const sidebarRef = useRef<HTMLElement>(null);
  const accountPanelRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  const userRoles: string[] = (user as any)?.roles ?? [];
  const primaryColor = config.primaryColor || '#CC0000';

  // Close account panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !accountPanelRef.current?.contains(target) &&
        !accountButtonRef.current?.contains(target)
      ) {
        setAccountPanelOpen(false);
      }
    };
    if (accountPanelOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [accountPanelOpen]);

  // Sync current user into account store
  useEffect(() => {
    if (user && (user as any).id) {
      const u = user as any;
      addOrUpdateAccount({
        id: u.id,
        email: u.email,
        displayName: u.displayName || `${u.firstName || ''} ${u.lastName || ''}`.trim(),
        avatarUrl: u.avatarUrl,
        organizationName: config.organizationName || 'FloriLAN',
        organizationShortName: config.organizationShortName || 'FF',
        primaryColor,
        accessToken: localStorage.getItem('florilan_access_token') || '',
        refreshToken: localStorage.getItem('florilan_refresh_token') || '',
        roles: u.roles || [],
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(user as any)?.id]);

  // Nav items from registry
  const visibleNavItems = useMemo(() => {
    return MODULE_NAV_ITEMS
      .filter(item => {
        const hasRole = !user || item.requiredRoles.some(r => userRoles.includes(r));
        const moduleActive = !item.moduleId || isEnabled(item.moduleId);
        return hasRole && moduleActive;
      })
      .sort((a, b) => a.order - b.order);
  }, [user, userRoles, isEnabled]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleSwitchAccount = (id: string) => {
    const acc = accounts.find(a => a.id === id);
    if (!acc || acc.id === activeAccountId) return;
    setActiveAccount(id);
    localStorage.setItem('florilan_access_token', acc.accessToken);
    localStorage.setItem('florilan_refresh_token', acc.refreshToken);
    window.location.reload();
  };

  const displayName = (user as any)?.displayName
    || `${(user as any)?.firstName || ''} ${(user as any)?.lastName || ''}`.trim()
    || 'Benutzer';

  const panelLeft = collapsed
    ? 'calc(var(--sidebar-collapsed) + 8px)'
    : 'calc(var(--sidebar-width) + 8px)';

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 40 }}
          />
        )}
      </AnimatePresence>

      {/* Mobile Toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          position: 'fixed', top: 12, left: 12, zIndex: 50,
          background: 'var(--glass-bg)',
          backdropFilter: 'var(--glass-blur)',
          WebkitBackdropFilter: 'var(--glass-blur)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--border-radius)', padding: 10,
          boxShadow: 'var(--glass-shadow)', display: 'none',
        }}
        id="mobile-menu-toggle"
        aria-label="Menü öffnen"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* ── Sidebar ── */}
      <motion.aside
        ref={sidebarRef as React.RefObject<HTMLElement>}
        animate={{ width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        style={{
          position: 'fixed', top: 0, left: 0, height: '100vh',
          background: 'var(--glass-bg)',
          backdropFilter: 'var(--glass-blur)',
          WebkitBackdropFilter: 'var(--glass-blur)',
          borderRight: '1px solid var(--glass-border)',
          zIndex: 30,
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: 'var(--glass-shadow-lg)',
        }}
      >
        {/* ── Logo row ── */}
        <div style={{
          padding: collapsed ? '18px 0' : '18px 16px',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex', alignItems: 'center', gap: 10,
          minHeight: 'var(--topbar-height)',
          justifyContent: collapsed ? 'center' : 'space-between',
          position: 'relative',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
            {/* Logo / brand mark */}
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: `${primaryColor}18`,
              border: `1.5px solid ${primaryColor}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
            }}>
              {config.logoUrl
                ? <img src={config.logoUrl} alt="Logo" style={{ width: 22, height: 22, objectFit: 'contain' }} />
                : <span style={{ fontSize: 18 }}>🔥</span>
              }
            </div>

            {!collapsed && (
              <div style={{ overflow: 'hidden' }}>
                <img
                  src={isDarkMode ? '/logos/florilan-logo-white-text.png' : '/logos/florilan-logo-red-text.png'}
                  alt="FloriLAN"
                  style={{ height: 17, width: 'auto', display: 'block' }}
                />
                <div style={{
                  fontSize: 10, color: 'var(--text-muted)',
                  whiteSpace: 'nowrap', letterSpacing: '0.4px', marginTop: 1,
                }}>
                  {config.organizationShortName || 'Feuerwehrverwaltung'}
                </div>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="btn-icon"
              style={{ color: 'var(--text-muted)', flexShrink: 0 }}
              aria-label="Sidebar einklappen"
            >
              <ChevronRight size={15} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              style={{
                position: 'absolute', right: -11, top: '50%', transform: 'translateY(-50%)',
                width: 22, height: 22,
                background: 'var(--glass-bg-strong)',
                backdropFilter: 'var(--glass-blur)',
                WebkitBackdropFilter: 'var(--glass-blur)',
                border: '1px solid var(--glass-border)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', boxShadow: 'var(--glass-shadow)',
              }}
              aria-label="Sidebar ausklappen"
            >
              <ChevronRight size={11} />
            </button>
          )}
        </div>

        {/* ── Nav ── */}
        <nav style={{ flex: 1, padding: '10px 0', overflowY: 'auto', overflowX: 'hidden' }}>
          {visibleNavItems.map((item, idx) => {
            const active = isActive(item.path);
            const prevItem = visibleNavItems[idx - 1];
            const showSection = item.section && item.section !== prevItem?.section;

            return (
              <React.Fragment key={item.path}>
                {showSection && !collapsed && (
                  <div style={{
                    padding: '10px 18px 3px',
                    fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
                    color: 'var(--text-muted)', textTransform: 'uppercase',
                  }}>
                    {item.section}
                  </div>
                )}
                <Link
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: collapsed ? '10px 0' : '9px 14px',
                    margin: '1px 8px',
                    borderRadius: 'var(--border-radius)',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    background: active ? `${primaryColor}16` : 'transparent',
                    color: active ? primaryColor : 'var(--text-secondary)',
                    fontWeight: active ? 600 : 400,
                    fontSize: 13.5,
                    transition: 'all var(--transition-fast)',
                    textDecoration: 'none',
                    borderLeft: active && !collapsed ? `2.5px solid ${primaryColor}` : '2.5px solid transparent',
                  }}
                  onMouseEnter={e => {
                    if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)';
                  }}
                  onMouseLeave={e => {
                    if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <span style={{ flexShrink: 0 }}>{ICON_MAP[item.iconName] ?? <Settings size={18} />}</span>
                  {!collapsed && (
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.label}
                    </span>
                  )}
                </Link>
              </React.Fragment>
            );
          })}
        </nav>

        {/* ── Bottom controls ── */}
        <div style={{
          borderTop: '1px solid var(--glass-border)',
          padding: collapsed ? '10px 0' : '10px 12px',
          display: 'flex',
          flexDirection: collapsed ? 'column' : 'row',
          alignItems: 'center',
          gap: 4,
          justifyContent: collapsed ? 'center' : 'space-between',
        }}>
          <button
            onClick={toggleDarkMode}
            className="btn-icon"
            title={isDarkMode ? 'Hellmodus' : 'Dunkelmodus'}
            style={{ color: 'var(--text-muted)' }}
          >
            {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <Link
            to="/admin"
            className="btn-icon"
            title="Einstellungen"
            style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Settings size={17} />
          </Link>

          <button
            onClick={logout}
            className="btn-icon"
            title="Abmelden"
            style={{ color: 'var(--text-muted)' }}
          >
            <LogOut size={17} />
          </button>
        </div>

        {/* ── User / Account switcher trigger ── */}
        {user && (
          <button
            ref={accountButtonRef}
            onClick={() => setAccountPanelOpen(p => !p)}
            style={{
              padding: collapsed ? '12px 0' : '10px 14px',
              borderTop: '1px solid var(--glass-border)',
              display: 'flex', alignItems: 'center', gap: 10,
              justifyContent: collapsed ? 'center' : 'flex-start',
              background: accountPanelOpen ? `${primaryColor}10` : 'transparent',
              border: 'none', cursor: 'pointer', width: '100%',
              transition: 'background var(--transition-fast)',
            }}
            onMouseEnter={e => {
              if (!accountPanelOpen) (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)';
            }}
            onMouseLeave={e => {
              if (!accountPanelOpen) (e.currentTarget as HTMLElement).style.background = 'transparent';
            }}
          >
            <UserAvatar displayName={displayName} avatarUrl={(user as any).avatarUrl} size={32} />
            {!collapsed && (
              <>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <div style={{
                    fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {displayName}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {userRoles[0] || 'Mitglied'}
                    {accounts.length > 1 && (
                      <span style={{ marginLeft: 4, opacity: 0.7 }}>· {accounts.length} Konten</span>
                    )}
                  </div>
                </div>
                <ChevronDown
                  size={13}
                  color="var(--text-muted)"
                  style={{
                    flexShrink: 0,
                    transform: accountPanelOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                  }}
                />
              </>
            )}
          </button>
        )}
      </motion.aside>

      {/* ── Account panel — floats to the right of sidebar ── */}
      <AnimatePresence>
        {accountPanelOpen && (
          <motion.div
            ref={accountPanelRef}
            initial={{ opacity: 0, x: -12, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -12, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.4, 0, 0.2, 1] }}
            style={{
              position: 'fixed',
              bottom: 12,
              left: panelLeft,
              width: 300,
              background: 'var(--glass-bg-strong)',
              backdropFilter: 'var(--glass-blur-strong)',
              WebkitBackdropFilter: 'var(--glass-blur-strong)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--border-radius-xl)',
              boxShadow: 'var(--glass-shadow-lg)',
              zIndex: 200,
              padding: 'var(--space-4)',
            }}
          >
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 'var(--space-3)',
            }}>
              <div style={{ fontWeight: 800, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)' }}>
                Konten
              </div>
              <button onClick={() => setAccountPanelOpen(false)} className="btn-icon" style={{ color: 'var(--text-muted)' }}>
                <X size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'var(--space-3)' }}>
              {accounts.map(acc => (
                <button
                  key={acc.id}
                  onClick={() => handleSwitchAccount(acc.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--border-radius)',
                    background: acc.id === activeAccountId ? `${acc.primaryColor}12` : 'transparent',
                    border: `1px solid ${acc.id === activeAccountId ? acc.primaryColor + '35' : 'var(--glass-border)'}`,
                    cursor: 'pointer', width: '100%', textAlign: 'left',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={e => {
                    if (acc.id !== activeAccountId)
                      (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)';
                  }}
                  onMouseLeave={e => {
                    if (acc.id !== activeAccountId)
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <UserAvatar displayName={acc.displayName} avatarUrl={acc.avatarUrl} size={36} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {acc.displayName}
                    </div>
                    <div style={{
                      fontSize: 10, color: 'var(--text-muted)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {acc.email}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>
                      {acc.organizationShortName}
                    </div>
                  </div>
                  {acc.id === activeAccountId && (
                    <Check size={14} color={acc.primaryColor} style={{ flexShrink: 0 }} />
                  )}
                </button>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: 'var(--space-3)' }}>
              <button
                onClick={() => { setAccountPanelOpen(false); navigate('/login'); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--border-radius)',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)',
                  fontWeight: 500, width: '100%',
                  transition: 'background var(--transition-fast)',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <Plus size={15} /> Weiteres Konto hinzufügen
              </button>
              <button
                onClick={() => { logout(); setAccountPanelOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--border-radius)',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  fontSize: 'var(--font-size-sm)', color: 'var(--color-danger)',
                  fontWeight: 500, width: '100%',
                  transition: 'background var(--transition-fast)',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.08)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <LogOut size={15} /> Abmelden
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
