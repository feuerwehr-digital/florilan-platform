import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Search, X, Star, Settings,
  CheckCircle, Loader2, Plus, Trash2, Eye, EyeOff, Save,
  AlertCircle, Globe, Shield,
} from 'lucide-react';
import { adminApi } from '../../api/client';
import {
  INTEGRATION_CATALOG,
  INTEGRATION_CATEGORIES,
  type Integration,
} from './catalog';
import toast from 'react-hot-toast';

// ── Types ─────────────────────────────────────────────────────────────────────

interface InstalledIntegration {
  id: string;           // DB row id (uuid)
  software_id: string;  // catalog id
  software_name: string;
  enabled: boolean;
  config: Record<string, any>;
  created_at: string;
}

// ── Logo component ────────────────────────────────────────────────────────────

function IntegrationLogo({ integration, size = 40 }: { integration: Integration; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (integration.logoUrl && !failed) {
    return (
      <img
        src={integration.logoUrl}
        alt={integration.name}
        onError={() => setFailed(true)}
        style={{ width: size, height: size, objectFit: 'contain', borderRadius: 6 }}
      />
    );
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: `${integration.color}18`,
      border: `1.5px solid ${integration.color}30`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: integration.color, fontWeight: 800,
      fontSize: size > 36 ? 14 : 11,
    }}>
      {integration.logoText}
    </div>
  );
}

// ── Config Drawer ─────────────────────────────────────────────────────────────

interface DrawerProps {
  integration: Integration;
  installed: InstalledIntegration | null;
  onClose: () => void;
  onSave: (catalogId: string, config: Record<string, any>, enabled: boolean) => Promise<void>;
  onDelete: (installedId: string) => Promise<void>;
}

function IntegrationConfigDrawer({ integration, installed, onClose, onSave, onDelete }: DrawerProps) {
  const [config, setConfig] = useState<Record<string, any>>(installed?.config || {});
  const [enabled, setEnabled] = useState(installed?.enabled ?? true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  const togglePassword = (name: string) =>
    setShowPasswords(prev => ({ ...prev, [name]: !prev[name] }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(integration.id, config, enabled);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!installed) return;
    setDeleting(true);
    try {
      await onDelete(installed.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  const catMeta = INTEGRATION_CATEGORIES.find(c => c.id === integration.category);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 1000 }}
      />

      {/* Drawer */}
      <motion.div
        key="drawer"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.22 }}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: 460,
          background: 'var(--bg-surface)', borderLeft: '1px solid var(--border-color)',
          zIndex: 1001, overflowY: 'auto', padding: 'var(--space-6)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Close */}
        <button onClick={onClose} className="btn-icon" style={{ position: 'absolute', top: 16, right: 16 }}>
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-5)', paddingRight: 40 }}>
          <IntegrationLogo integration={integration} size={52} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontWeight: 800, fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)' }}>
                {integration.name}
              </span>
              {integration.popular && (
                <span style={{
                  display: 'flex', alignItems: 'center', gap: 3,
                  padding: '2px 7px', borderRadius: 'var(--border-radius-full)',
                  background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)',
                  fontSize: 10, fontWeight: 700, color: '#f59e0b',
                }}>
                  <Star size={9} /> Beliebt
                </span>
              )}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
              {catMeta?.emoji} {catMeta?.label}
            </div>
          </div>
        </div>

        {/* Description */}
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 'var(--space-5)' }}>
          {integration.longDescription || integration.description}
        </p>

        {/* Tags */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 'var(--space-5)' }}>
          {integration.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 10, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
              background: `${integration.color}12`, color: integration.color,
              border: `1px solid ${integration.color}25`,
              textTransform: 'uppercase', letterSpacing: '0.4px',
            }}>
              {tag}
            </span>
          ))}
        </div>

        {/* Enable toggle */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--border-radius)',
          background: enabled ? `${integration.color}10` : 'var(--bg-surface-2)',
          border: `1px solid ${enabled ? integration.color + '35' : 'var(--border-color)'}`,
          marginBottom: 'var(--space-5)', transition: 'all 0.2s',
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
              Integration aktiv
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
              {enabled ? 'Verbindung wird hergestellt' : 'Integration ist deaktiviert'}
            </div>
          </div>
          <button
            onClick={() => setEnabled(v => !v)}
            style={{
              width: 44, height: 24, borderRadius: 12,
              background: enabled ? integration.color : 'var(--bg-surface-3)',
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
        {integration.configFields.length > 0 && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
              <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Konfiguration
              </h4>
              <button
                onClick={() => setShowPasswords(prev => {
                  const allShown = integration.configFields
                    .filter(f => f.type === 'password')
                    .every(f => prev[f.name]);
                  const next: Record<string, boolean> = {};
                  integration.configFields.filter(f => f.type === 'password').forEach(f => {
                    next[f.name] = !allShown;
                  });
                  return next;
                })}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: 11, gap: 4 }}
              >
                <Eye size={12} /> Secrets anzeigen
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
              {integration.configFields.map(field => (
                <div key={field.name} className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {field.label}
                    {field.required && <span style={{ color: 'var(--color-danger)', fontSize: 11 }}>*</span>}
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

                  {field.type === 'select' ? (
                    <select
                      className="form-input"
                      value={config[field.name] || ''}
                      onChange={e => setConfig(prev => ({ ...prev, [field.name]: e.target.value }))}
                    >
                      <option value="">— Bitte wählen —</option>
                      {field.options?.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      className="form-input"
                      rows={3}
                      value={config[field.name] || ''}
                      onChange={e => setConfig(prev => ({ ...prev, [field.name]: e.target.value }))}
                      placeholder={field.placeholder}
                      style={{ resize: 'vertical', minHeight: 72 }}
                    />
                  ) : (
                    <div style={{ position: 'relative' }}>
                      <input
                        type={field.type === 'password' && !showPasswords[field.name] ? 'password' : field.type === 'password' ? 'text' : field.type}
                        className="form-input"
                        value={config[field.name] || ''}
                        onChange={e => setConfig(prev => ({ ...prev, [field.name]: e.target.value }))}
                        placeholder={field.placeholder}
                        style={field.type === 'password' ? { paddingRight: 36 } : {}}
                      />
                      {field.type === 'password' && (
                        <button
                          type="button"
                          onClick={() => togglePassword(field.name)}
                          style={{
                            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'var(--text-muted)', display: 'flex',
                          }}
                        >
                          {showPasswords[field.name] ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      )}
                    </div>
                  )}

                  {field.description && (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                      {field.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Recommended modules */}
        {integration.recommendedModules.length > 0 && (
          <div style={{
            padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--border-radius)',
            background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
            marginBottom: 'var(--space-5)',
          }}>
            <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
              Empfohlene Module
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {integration.recommendedModules.map(m => (
                <span key={m} className="badge badge-blue">{m}</span>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary"
            style={{ background: integration.color, borderColor: integration.color }}
          >
            {saving
              ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
              : <Save size={15} />
            }
            {installed ? 'Einstellungen speichern' : 'Integration hinzufügen'}
          </button>

          {installed && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn btn-ghost"
              style={{ color: 'var(--color-danger)' }}
            >
              {deleting
                ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
                : <Trash2 size={15} />
              }
              Integration entfernen
            </button>
          )}
        </div>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

const CATEGORY_FILTERS = [
  { id: 'all', label: 'Alle' },
  ...INTEGRATION_CATEGORIES.map(c => ({ id: c.id, label: c.label })),
];

export function IntegrationManagerTab() {
  const [installed, setInstalled] = useState<InstalledIntegration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);

  useEffect(() => { loadInstalled(); }, []);

  const loadInstalled = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getIntegrations();
      setInstalled(data);
    } catch {
      setInstalled([]);
    } finally {
      setLoading(false);
    }
  };

  const getInstalled = (catalogId: string): InstalledIntegration | null =>
    installed.find(i => i.software_id === catalogId) ?? null;

  const handleSave = async (catalogId: string, config: Record<string, any>, enabled: boolean) => {
    const existing = getInstalled(catalogId);
    const catalogEntry = INTEGRATION_CATALOG.find(i => i.id === catalogId)!;
    try {
      if (existing) {
        await adminApi.updateIntegration(existing.id, { enabled, config });
        setInstalled(prev => prev.map(i =>
          i.id === existing.id ? { ...i, enabled, config } : i
        ));
        toast.success(`"${catalogEntry.name}" aktualisiert`);
      } else {
        const created = await adminApi.createIntegration({
          software_id: catalogId,
          software_name: catalogEntry.name,
          config,
        });
        // also set enabled state
        if (!enabled) {
          await adminApi.updateIntegration(created.id, { enabled: false });
        }
        setInstalled(prev => [...prev, { ...created, enabled, config }]);
        toast.success(`"${catalogEntry.name}" hinzugefügt!`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Fehler beim Speichern');
      throw err;
    }
  };

  const handleDelete = async (installedId: string) => {
    const item = installed.find(i => i.id === installedId);
    try {
      await adminApi.deleteIntegration(installedId);
      setInstalled(prev => prev.filter(i => i.id !== installedId));
      toast.success(`"${item?.software_name}" entfernt`);
    } catch (err: any) {
      toast.error(err.message || 'Fehler beim Entfernen');
      throw err;
    }
  };

  // Filter catalog
  const filtered = INTEGRATION_CATALOG.filter(item => {
    if (activeCategory !== 'all' && item.category !== activeCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const installedCount = installed.filter(i => i.enabled).length;
  const totalInstalled = installed.length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: 12, color: 'var(--text-muted)' }}>
        <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} />
        Lade Integrationen...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div>
      {/* ── Store Header ── */}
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
            <Zap size={22} color="var(--color-info)" />
            <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Integrationen
            </h3>
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '2px 8px', borderRadius: 'var(--border-radius-full)',
              background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)',
              fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-info)',
            }}>
              <Globe size={11} /> {INTEGRATION_CATALOG.length} verfügbar
            </span>
          </div>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', margin: 0 }}>
            Verbinde FloriLAN mit externen Systemen — Alarmierung, Einsatzführung, Verwaltung und mehr.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexShrink: 0 }}>
          {[
            { label: 'Verfügbar', value: INTEGRATION_CATALOG.length, color: 'var(--text-muted)' },
            { label: 'Installiert', value: totalInstalled, color: 'var(--color-info)' },
            { label: 'Aktiv', value: installedCount, color: 'var(--color-success)' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Search + Category Filter ── */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-5)', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Integrationen suchen..."
            className="form-input"
            style={{ paddingLeft: 32 }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
            >
              <X size={13} />
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CATEGORY_FILTERS.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              style={{
                padding: '6px 14px', borderRadius: 'var(--border-radius-full)',
                border: `1px solid ${activeCategory === cat.id ? 'var(--color-info)' : 'var(--border-color)'}`,
                background: activeCategory === cat.id ? 'rgba(59,130,246,0.10)' : 'transparent',
                color: activeCategory === cat.id ? 'var(--color-info)' : 'var(--text-secondary)',
                fontSize: 'var(--font-size-xs)', fontWeight: 600, cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Category sections ── */}
      {activeCategory === 'all' ? (
        // Group by category when showing all
        INTEGRATION_CATEGORIES.map(cat => {
          const items = filtered.filter(i => i.category === cat.id);
          if (items.length === 0) return null;
          return (
            <div key={cat.id} style={{ marginBottom: 'var(--space-8)' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                marginBottom: 'var(--space-4)',
              }}>
                <span style={{ fontSize: 18 }}>{cat.emoji}</span>
                <h4 style={{ fontWeight: 700, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)', margin: 0 }}>
                  {cat.label}
                </h4>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: '1px 7px', borderRadius: 'var(--border-radius-full)',
                  background: `${cat.color}12`, color: cat.color, border: `1px solid ${cat.color}25`,
                }}>
                  {items.length}
                </span>
                <div style={{ flex: 1, height: 1, background: 'var(--border-color)', marginLeft: 4 }} />
              </div>
              <IntegrationGrid
                items={items}
                getInstalled={getInstalled}
                onSelect={setSelectedIntegration}
              />
            </div>
          );
        })
      ) : (
        <IntegrationGrid
          items={filtered}
          getInstalled={getInstalled}
          onSelect={setSelectedIntegration}
        />
      )}

      {filtered.length === 0 && (
        <div style={{
          padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-muted)',
          border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-lg)',
        }}>
          <Zap size={32} style={{ margin: '0 auto var(--space-3)', opacity: 0.4 }} />
          <div style={{ fontSize: 'var(--font-size-sm)' }}>Keine Integrationen gefunden.</div>
        </div>
      )}

      {/* ── Security note ── */}
      <div style={{
        marginTop: 'var(--space-4)',
        padding: 'var(--space-4) var(--space-5)', borderRadius: 'var(--border-radius-lg)',
        background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
        display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
      }}>
        <Shield size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', margin: 0 }}>
          Alle Passwörter und API-Schlüssel werden verschlüsselt in der Datenbank gespeichert.
          Verbindungen werden ausschließlich serverseitig hergestellt.
        </p>
      </div>

      {/* ── Config Drawer ── */}
      <AnimatePresence>
        {selectedIntegration && (
          <IntegrationConfigDrawer
            integration={selectedIntegration}
            installed={getInstalled(selectedIntegration.id)}
            onClose={() => setSelectedIntegration(null)}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Grid sub-component ────────────────────────────────────────────────────────

interface GridProps {
  items: Integration[];
  getInstalled: (id: string) => InstalledIntegration | null;
  onSelect: (i: Integration) => void;
}

function IntegrationGrid({ items, getInstalled, onSelect }: GridProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
      <AnimatePresence>
        {items.map(item => {
          const inst = getInstalled(item.id);
          const isInstalled = !!inst;
          const isActive = inst?.enabled ?? false;
          const catMeta = INTEGRATION_CATEGORIES.find(c => c.id === item.category);

          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                borderRadius: 'var(--border-radius-lg)',
                border: `1.5px solid ${isActive ? item.color + '40' : isInstalled ? 'rgba(249,115,22,0.35)' : 'var(--border-color)'}`,
                background: isActive
                  ? `${item.color}08`
                  : isInstalled ? 'rgba(249,115,22,0.05)' : 'var(--bg-surface-2)',
                transition: 'all 0.25s',
                overflow: 'hidden',
                display: 'flex', flexDirection: 'column',
              }}
            >
              {/* Top accent line for active integrations */}
              {isActive && (
                <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${item.color}, transparent)` }} />
              )}

              <div style={{ padding: 'var(--space-4)', flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Header row */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                  <IntegrationLogo integration={item} size={40} />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', marginBottom: 2 }}>
                      <span style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
                        {item.name}
                      </span>
                      {item.popular && (
                        <span style={{
                          display: 'flex', alignItems: 'center', gap: 3,
                          padding: '1px 6px', borderRadius: 'var(--border-radius-full)',
                          background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)',
                          fontSize: 10, fontWeight: 700, color: '#f59e0b',
                        }}>
                          <Star size={9} /> Beliebt
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {catMeta?.emoji} {catMeta?.label}
                    </div>
                  </div>

                  {/* Status indicator */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    padding: '3px 8px', borderRadius: 'var(--border-radius-full)',
                    background: isActive
                      ? `${item.color}14`
                      : isInstalled ? 'rgba(249,115,22,0.12)' : 'var(--bg-surface-3)',
                    border: `1px solid ${isActive ? item.color + '35' : isInstalled ? 'rgba(249,115,22,0.3)' : 'var(--border-color)'}`,
                    fontSize: 10, fontWeight: 700,
                    color: isActive ? item.color : isInstalled ? '#f97316' : 'var(--text-muted)',
                    flexShrink: 0,
                  }}>
                    {isActive
                      ? <><CheckCircle size={10} /> Aktiv</>
                      : isInstalled
                        ? <><AlertCircle size={10} /> Inaktiv</>
                        : 'Nicht installiert'
                    }
                  </div>
                </div>

                {/* Description */}
                <p style={{
                  fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)',
                  lineHeight: 1.55, marginBottom: 'var(--space-3)', flex: 1,
                }}>
                  {item.description}
                </p>

                {/* Tags */}
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
                  {item.tags.slice(0, 3).map(tag => (
                    <span key={tag} style={{
                      fontSize: 9, fontWeight: 600, padding: '2px 7px', borderRadius: 20,
                      background: `${item.color}10`, color: item.color,
                      border: `1px solid ${item.color}20`,
                      textTransform: 'uppercase', letterSpacing: '0.4px',
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action button */}
                <button
                  onClick={() => onSelect(item)}
                  className="btn btn-sm"
                  style={{
                    width: '100%',
                    background: isInstalled ? `${item.color}14` : 'transparent',
                    border: `1px solid ${isInstalled ? item.color + '40' : 'var(--border-color)'}`,
                    color: isInstalled ? item.color : 'var(--text-secondary)',
                    fontWeight: 600,
                  }}
                >
                  {isInstalled
                    ? <><Settings size={12} /> Einstellungen</>
                    : <><Plus size={12} /> Hinzufügen</>
                  }
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}