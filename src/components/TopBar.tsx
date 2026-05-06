import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, Bell, Grid3x3, Settings, ExternalLink } from 'lucide-react';
import { useConfigStore, useModuleStore } from '../store';
import { useNotificationStore } from '../store/notificationStore';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MODULE_NAV_ITEMS } from '../config/moduleNavRegistry';
import { INTEGRATION_CATALOG } from '../modules/integrations/catalog';
import { adminApi } from '../api/client';

// ── Page title from pathname ──────────────────────────────────────────────────
const STATIC_TITLES: Record<string, string> = {
  '/admin/allgemein':       'Allgemeine Einstellungen',
  '/admin/design':          'Design & Branding',
  '/admin/module':          'Module',
  '/admin/integration':     'Integrationen',
  '/admin/backup':          'Datensicherung',
  '/admin/benutzer-rechte': 'Benutzer & Rechte',
  '/admin/demo':            'Demo-Modus',
  '/admin':                 'Administration',
  '/login':                 'Anmelden',
  '/':                      'Öffentliche Website',
};

function getTitle(pathname: string): string {
  if (STATIC_TITLES[pathname]) return STATIC_TITLES[pathname];
  let best = '';
  let bestTitle = 'FloriLAN';
  for (const [path, title] of Object.entries(STATIC_TITLES)) {
    if (path !== '/' && pathname.startsWith(path) && path.length > best.length) {
      best = path;
      bestTitle = title;
    }
  }
  return bestTitle;
}

// ── Notification level colors ─────────────────────────────────────────────────
const NOTIF_COLORS: Record<string, string> = {
  info: '#3b82f6', success: '#22c55e', warning: '#f59e0b', danger: '#ef4444',
};

// ── App Tile ──────────────────────────────────────────────────────────────────
function AppTile({ label, icon, color }: { label: string; icon: string; color: string }) {
  const [imgError, setImgError] = useState(false);
  const isEmoji = /^\p{Emoji}/u.test(icon) && icon.length <= 4;
  const isUrl = icon.startsWith('http') || icon.startsWith('/');
  const showImg = isUrl && !imgError;

  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
        padding: '8px 4px', borderRadius: 'var(--border-radius)',
        cursor: 'pointer', transition: 'background var(--transition-fast)',
      }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
    >
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: `${color}18`,
        border: `1.5px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: isEmoji ? 22 : undefined,
        overflow: 'hidden', flexShrink: 0,
      }}>
        {showImg
          ? <img src={icon} alt={label} style={{ width: 26, height: 26, objectFit: 'contain' }} onError={() => setImgError(true)} />
          : isEmoji
            ? icon
            : <span style={{ fontSize: 11, fontWeight: 700, color, letterSpacing: '-0.5px' }}>{label.slice(0, 3)}</span>
        }
      </div>
      <span style={{
        fontSize: 10, fontWeight: 500, color: 'var(--text-secondary)',
        textAlign: 'center', lineHeight: 1.2, maxWidth: 56,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {label}
      </span>
    </div>
  );
}

// ── TopBar ────────────────────────────────────────────────────────────────────

export function TopBar() {
  const { config, isDarkMode } = useConfigStore();
  const { isEnabled } = useModuleStore();
  const { notifications, markRead, markAllRead } = useNotificationStore();
  const location = useLocation();
  const navigate = useNavigate();
  const title = getTitle(location.pathname);
  const primaryColor = config.primaryColor || '#CC0000';
  const unreadCount = notifications.filter(n => !n.read).length;

  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [panel, setPanel] = useState<'none' | 'apps' | 'notifications'>('none');
  const [installedIntegrationIds, setInstalledIntegrationIds] = useState<string[]>([]);

  const searchRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const appsButtonRef = useRef<HTMLButtonElement>(null);
  const notifButtonRef = useRef<HTMLButtonElement>(null);

  // Load installed integrations
  useEffect(() => {
    adminApi.getSoftware().then((list: any[]) => {
      setInstalledIntegrationIds(list.filter((s: any) => s.enabled).map((s: any) => s.catalog_id ?? s.id));
    }).catch(() => {
      // Fallback: show all integrations that have launcher entries
      setInstalledIntegrationIds(INTEGRATION_CATALOG.map(i => i.id));
    });
  }, []);

  // Close search dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedPanel = panelRef.current?.contains(target);
      const clickedAppsBtn = appsButtonRef.current?.contains(target);
      const clickedNotifBtn = notifButtonRef.current?.contains(target);
      if (!clickedPanel && !clickedAppsBtn && !clickedNotifBtn) {
        setPanel('none');
      }
    };
    if (panel !== 'none') document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [panel]);

  // Build search suggestions from enabled nav items
  const suggestions = MODULE_NAV_ITEMS
    .filter(item => !item.moduleId || isEnabled(item.moduleId))
    .map(item => ({ label: item.label, path: item.path }));

  const filteredSuggestions = search.trim()
    ? suggestions.filter(s => s.label.toLowerCase().includes(search.toLowerCase()))
    : suggestions;

  // Build app launcher tiles from installed integrations
  const appLauncherTiles = useMemo(() => {
    const tiles: Array<{
      key: string; label: string; icon: string; color: string; url: string; external: boolean;
    }> = [];

    // FloriLAN internal links always shown
    tiles.push({ key: 'florilan-intern', label: 'Mitgliederbereich', icon: '🏠', color: primaryColor, url: '/intern', external: false });
    tiles.push({ key: 'florilan-admin',  label: 'Administration',    icon: '⚙️', color: '#6b7280',    url: '/admin', external: false });

    for (const integration of INTEGRATION_CATALOG) {
      if (!installedIntegrationIds.includes(integration.id)) continue;

      if (integration.appLauncherApps && integration.appLauncherApps.length > 0) {
        for (const app of integration.appLauncherApps) {
          tiles.push({
            key: `${integration.id}-${app.id}`,
            label: app.label,
            icon: app.icon,
            color: integration.color,
            url: app.url,
            external: true,
          });
        }
      } else if (integration.appLauncherUrl) {
        tiles.push({
          key: integration.id,
          label: integration.name,
          icon: integration.logoUrl || integration.logoText,
          color: integration.color,
          url: integration.appLauncherUrl,
          external: true,
        });
      }
    }

    return tiles;
  }, [installedIntegrationIds, primaryColor]);

  const togglePanel = (p: 'apps' | 'notifications') =>
    setPanel(prev => prev === p ? 'none' : p);

  const handleSuggestionClick = (path: string) => {
    navigate(path);
    setSearch('');
    setSearchFocused(false);
  };

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      right: 0,
      left: 'var(--sidebar-width)',
      height: 'var(--topbar-height)',
      background: 'var(--glass-bg)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      borderBottom: '1px solid var(--glass-border)',
      zIndex: 20,
      display: 'flex',
      alignItems: 'center',
      padding: '0 var(--space-6)',
      gap: 'var(--space-4)',
      transition: 'left var(--transition)',
    }}>

      {/* Page title */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{
          fontSize: 'var(--font-size-lg)',
          fontWeight: 700,
          color: 'var(--text-primary)',
          margin: 0,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {title}
        </h1>
        {config.organizationName && (
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 1 }}>
            {config.organizationName}
          </div>
        )}
      </div>

      {/* Search */}
      <div ref={searchRef} style={{ position: 'relative', width: 220 }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={14}
            color="var(--text-muted)"
            style={{
              position: 'absolute', left: 11, top: '50%',
              transform: 'translateY(-50%)', pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            placeholder="Suchen…"
            className="form-input"
            style={{
              paddingLeft: 32,
              paddingRight: search ? 32 : 14,
              background: 'var(--glass-bg-strong)',
              backdropFilter: 'var(--glass-blur)',
              WebkitBackdropFilter: 'var(--glass-blur)',
              border: `1px solid ${searchFocused ? 'var(--color-primary)' : 'var(--glass-border)'}`,
              fontSize: 'var(--font-size-sm)',
              transition: 'border-color var(--transition-fast)',
              height: 36,
            }}
            aria-label="Global suchen"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', display: 'flex',
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <AnimatePresence>
          {searchFocused && filteredSuggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.13 }}
              style={{
                position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
                background: 'var(--glass-bg-strong)',
                backdropFilter: 'var(--glass-blur-strong)',
                WebkitBackdropFilter: 'var(--glass-blur-strong)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--border-radius-lg)',
                boxShadow: 'var(--glass-shadow-lg)',
                overflow: 'hidden',
                zIndex: 300,
              }}
            >
              {search.trim() === '' && (
                <div style={{
                  padding: '8px 12px 4px',
                  fontSize: 10, fontWeight: 700, color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.07em',
                }}>
                  Schnellzugriff
                </div>
              )}
              {filteredSuggestions.map(s => (
                <button
                  key={s.path}
                  onMouseDown={() => handleSuggestionClick(s.path)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 12px', width: '100%',
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)',
                    textAlign: 'left', transition: 'background var(--transition-fast)',
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >
                  {s.label}
                </button>
              ))}
              {search.trim() !== '' && filteredSuggestions.length === 0 && (
                <div style={{ padding: '12px', fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', textAlign: 'center' }}>
                  Keine Ergebnisse für „{search}"
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Right-side controls ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, position: 'relative' }}>

        {/* Apps waffle button */}
        <button
          ref={appsButtonRef}
          onClick={() => togglePanel('apps')}
          title="Apps & Dienste"
          style={{
            width: 36, height: 36, borderRadius: 'var(--border-radius)',
            background: panel === 'apps' ? `${primaryColor}18` : 'transparent',
            border: `1px solid ${panel === 'apps' ? primaryColor + '40' : 'transparent'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all var(--transition-fast)',
            color: panel === 'apps' ? primaryColor : 'var(--text-secondary)',
          }}
          onMouseEnter={e => {
            if (panel !== 'apps') (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)';
          }}
          onMouseLeave={e => {
            if (panel !== 'apps') (e.currentTarget as HTMLElement).style.background = 'transparent';
          }}
        >
          <Grid3x3 size={18} />
        </button>

        {/* Notifications bell */}
        <button
          ref={notifButtonRef}
          onClick={() => togglePanel('notifications')}
          title="Benachrichtigungen"
          style={{
            width: 36, height: 36, borderRadius: 'var(--border-radius)',
            background: panel === 'notifications' ? `${primaryColor}18` : 'transparent',
            border: `1px solid ${panel === 'notifications' ? primaryColor + '40' : 'transparent'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all var(--transition-fast)',
            color: panel === 'notifications' ? primaryColor : 'var(--text-secondary)',
            position: 'relative',
          }}
          onMouseEnter={e => {
            if (panel !== 'notifications') (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface-3)';
          }}
          onMouseLeave={e => {
            if (panel !== 'notifications') (e.currentTarget as HTMLElement).style.background = 'transparent';
          }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute', top: 6, right: 6,
              width: 7, height: 7,
              background: 'var(--color-danger)',
              borderRadius: '50%',
              border: `1.5px solid ${isDarkMode ? '#141414' : '#ffffff'}`,
            }} />
          )}
        </button>

        {/* Dropdown panels */}
        <AnimatePresence>
          {panel !== 'none' && (
            <motion.div
              ref={panelRef}
              key={panel}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
              style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                right: 0,
                width: panel === 'apps' ? 380 : 340,
                maxHeight: 'calc(100vh - 90px)',
                overflowY: 'auto',
                background: 'var(--glass-bg-strong)',
                backdropFilter: 'var(--glass-blur-strong)',
                WebkitBackdropFilter: 'var(--glass-blur-strong)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--border-radius-xl)',
                boxShadow: 'var(--glass-shadow-lg)',
                zIndex: 300,
                padding: 'var(--space-4)',
              }}
            >

              {/* ── Apps Panel ── */}
              {panel === 'apps' && (
                <div>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: 'var(--space-4)',
                  }}>
                    <div style={{ fontWeight: 800, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)' }}>
                      Apps & Dienste
                    </div>
                    <button onClick={() => setPanel('none')} className="btn-icon" style={{ color: 'var(--text-muted)' }}>
                      <X size={15} />
                    </button>
                  </div>

                  {appLauncherTiles.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 'var(--space-8) 0', color: 'var(--text-muted)' }}>
                      <Grid3x3 size={28} style={{ margin: '0 auto var(--space-3)', opacity: 0.3, display: 'block' }} />
                      <div style={{ fontSize: 'var(--font-size-sm)' }}>Keine Apps konfiguriert</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', marginTop: 4 }}>
                        Integrationen im Admin-Bereich einrichten
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                      {appLauncherTiles.map(tile =>
                        tile.external ? (
                          <a
                            key={tile.key}
                            href={tile.url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setPanel('none')}
                            style={{ textDecoration: 'none' }}
                          >
                            <AppTile label={tile.label} icon={tile.icon} color={tile.color} />
                          </a>
                        ) : (
                          <Link
                            key={tile.key}
                            to={tile.url}
                            onClick={() => setPanel('none')}
                            style={{ textDecoration: 'none' }}
                          >
                            <AppTile label={tile.label} icon={tile.icon} color={tile.color} />
                          </Link>
                        )
                      )}
                    </div>
                  )}

                  <div style={{
                    borderTop: '1px solid var(--glass-border)',
                    paddingTop: 'var(--space-3)', marginTop: 'var(--space-3)',
                  }}>
                    <Link
                      to="/admin/integration"
                      onClick={() => setPanel('none')}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)',
                        textDecoration: 'none', fontWeight: 500,
                      }}
                    >
                      <Settings size={12} /> Apps & Integrationen verwalten
                      <ExternalLink size={10} style={{ marginLeft: 'auto' }} />
                    </Link>
                  </div>
                </div>
              )}

              {/* ── Notifications Panel ── */}
              {panel === 'notifications' && (
                <div>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: 'var(--space-4)',
                  }}>
                    <div style={{
                      fontWeight: 800, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                      Benachrichtigungen
                      {unreadCount > 0 && (
                        <span style={{
                          padding: '1px 7px', borderRadius: 'var(--border-radius-full)',
                          background: 'var(--color-danger)', color: 'white',
                          fontSize: 10, fontWeight: 700,
                        }}>
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          style={{
                            fontSize: 11, color: primaryColor, background: 'none',
                            border: 'none', cursor: 'pointer', fontWeight: 600,
                          }}
                        >
                          Alle gelesen
                        </button>
                      )}
                      <button onClick={() => setPanel('none')} className="btn-icon" style={{ color: 'var(--text-muted)' }}>
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 'var(--space-8) 0', color: 'var(--text-muted)' }}>
                      <Bell size={28} style={{ margin: '0 auto var(--space-3)', opacity: 0.3, display: 'block' }} />
                      <div style={{ fontSize: 'var(--font-size-sm)' }}>Keine Benachrichtigungen</div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {notifications.map(n => (
                        <motion.div
                          key={n.id}
                          layout
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => {
                            markRead(n.id);
                            if (n.link) { navigate(n.link); setPanel('none'); }
                          }}
                          style={{
                            padding: 'var(--space-3)',
                            borderRadius: 'var(--border-radius)',
                            background: n.read ? 'transparent' : `${NOTIF_COLORS[n.level] || '#3b82f6'}0d`,
                            border: `1px solid ${n.read ? 'var(--glass-border)' : (NOTIF_COLORS[n.level] || '#3b82f6') + '30'}`,
                            cursor: n.link ? 'pointer' : 'default',
                            transition: 'all 0.15s',
                          }}
                        >
                          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                            <span style={{ fontSize: 18, lineHeight: 1, flexShrink: 0 }}>{n.icon || '🔔'}</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                                <div style={{
                                  fontWeight: n.read ? 500 : 700,
                                  fontSize: 'var(--font-size-sm)',
                                  color: 'var(--text-primary)',
                                }}>
                                  {n.title}
                                </div>
                                {!n.read && (
                                  <span style={{
                                    width: 7, height: 7, borderRadius: '50%',
                                    background: NOTIF_COLORS[n.level] || '#3b82f6',
                                    flexShrink: 0,
                                  }} />
                                )}
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>
                                {n.body}
                              </div>
                              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                                {new Date(n.createdAt).toLocaleString('de-DE', {
                                  day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
                                })}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
