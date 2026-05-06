import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Users, Wrench, ClipboardList, Shirt, Wind,
  CheckCircle, XCircle, Loader2, Package,
  ExternalLink, Zap, Lock,
} from 'lucide-react';
import { adminApi } from '../../api/client';
import { useModuleStore } from '../../store';
import toast from 'react-hot-toast';

interface Module {
  id: string;
  name: string;
  description: string;
  version: string;
  is_core: boolean;
  enabled: boolean;
  activated_at: string | null;
  setup_completed?: boolean;
  setup_completed_at?: string | null;
  setup_data?: Record<string, any> | null;
  icon: string;
  color: string;
  sort_order: number;
}

const MODULE_ICONS: Record<string, React.ReactNode> = {
  homepage: <Globe size={20} />,
  intern: <Users size={20} />,
  geraetewart: <Wrench size={20} />,
  verwaltung: <ClipboardList size={20} />,
  kleiderwart: <Shirt size={20} />,
  atemschutz: <Wind size={20} />,
};

const MODULE_META: Record<string, { desc: string; color: string; tags: string[] }> = {
  homepage:    { color: '#10B981', desc: 'Öffentliche Website, News, CMS & Google Ads',          tags: ['CMS', 'SEO'] },
  intern:      { color: '#3B82F6', desc: 'Mitgliederbereich, Kalender & M365-Dienste',            tags: ['Mitglieder', 'M365'] },
  geraetewart: { color: '#F59E0B', desc: 'Geräteverwaltung, Prüffristen & SyBOS-Import',           tags: ['SyBOS', 'Prüfung'] },
  verwaltung:  { color: '#8B5CF6', desc: 'Mitgliederdaten, Stunden, Zertifikate & FF-Agent',      tags: ['SyBOS', 'FF-Agent'] },
  kleiderwart: { color: '#EC4899', desc: 'Schutzkleidung, Spind & Ausgabeprotokolle',             tags: ['Ausstattung'] },
  atemschutz:  { color: '#06B6D4', desc: 'AGT-Verwaltung, G26-Prüfungen & Übungsprotokolle',      tags: ['AGT', 'G26'] },
};

export function ModuleManagerTab() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);
  const { toggleModule } = useModuleStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getModules();
      setModules(data);
    } catch {
      // Fallback to demo data if backend not connected
      setModules([
        { id: 'homepage',    name: 'Homepage',         description: 'Öffentliche Website', version: '1.0.0', is_core: false, enabled: true,  activated_at: '2024-01-01', icon: '🌐', color: '#10B981', sort_order: 1 },
        { id: 'intern',      name: 'Mitgliederbereich', description: 'Intern-Bereich',      version: '1.0.0', is_core: false, enabled: true,  activated_at: '2024-01-01', icon: '👥', color: '#3B82F6', sort_order: 2 },
        { id: 'geraetewart', name: 'Gerätewartung',    description: 'Geräte & SyBOS',       version: '1.0.0', is_core: false, enabled: true,  activated_at: '2024-01-01', icon: '🔧', color: '#F59E0B', sort_order: 3 },
        { id: 'verwaltung',  name: 'Verwaltung',       description: 'Mitglieder & Stunden', version: '1.0.0', is_core: false, enabled: true,  activated_at: '2024-01-01', icon: '📋', color: '#8B5CF6', sort_order: 4 },
        { id: 'kleiderwart', name: 'Kleiderwart',      description: 'Bekleidung',            version: '1.0.0', is_core: false, enabled: false, activated_at: null,         icon: '👕', color: '#EC4899', sort_order: 5 },
        { id: 'atemschutz',  name: 'Atemschutz',       description: 'AGT & G26',             version: '1.0.0', is_core: false, enabled: false, activated_at: null,         icon: '💨', color: '#06B6D4', sort_order: 6 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (mod: Module) => {
    if (mod.is_core) return;
    setToggling(mod.id);
    try {
      if (mod.enabled) {
        await adminApi.deactivatePlugin(mod.id);
        setModules(prev => prev.map(m => m.id === mod.id ? { ...m, enabled: false, activated_at: null } : m));
        toggleModule(mod.id, false);
        toast.success(`Modul "${mod.name}" deaktiviert`);
      } else {
        await adminApi.activatePlugin(mod.id);
        setModules(prev => prev.map(m => m.id === mod.id ? { ...m, enabled: true, activated_at: new Date().toISOString() } : m));
        toggleModule(mod.id, true);
        toast.success(`Modul "${mod.name}" aktiviert!`);
      }
    } catch {
      // In demo mode just toggle locally
      const next = !mod.enabled;
      setModules(prev => prev.map(m => m.id === mod.id ? { ...m, enabled: next, activated_at: next ? new Date().toISOString() : null } : m));
      toggleModule(mod.id, next);
      toast.success(next ? `"${mod.name}" aktiviert (Demo)` : `"${mod.name}" deaktiviert`);
    } finally {
      setToggling(null);
    }
  };

  const initializedCount = modules.filter(m => m.enabled && m.setup_completed && !m.is_core).length;
  const totalCount = modules.filter(m => !m.is_core).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: 12, color: 'var(--text-muted)' }}>
        <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} />
        Lade Module...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div>
      {/* Header Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { icon: <Package size={18} />, label: 'Module verfügbar', value: totalCount, color: 'var(--color-primary)' },
          { icon: <CheckCircle size={18} />, label: 'Eingerichtet', value: initializedCount, color: '#22c55e' },
          { icon: <XCircle size={18} />, label: 'Nicht eingerichtet', value: totalCount - initializedCount, color: 'var(--text-muted)' },
        ].map(stat => (
          <div key={stat.label} style={{
            padding: '16px 20px', borderRadius: 12,
            background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ color: stat.color }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Info Banner */}
      <div style={{
        padding: '12px 16px', borderRadius: 10, marginBottom: 24,
        background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)',
        display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: 'rgba(147,197,253,1)',
      }}>
        <Zap size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          Aktivieren schaltet ein Modul frei, aber erst nach abgeschlossener Ersteinrichtung wird es als grün markiert.
          Der Button „Modul einrichten“ führt immer in die modulspezifische Verwaltungsseite.
        </div>
      </div>

      {/* Module Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        <AnimatePresence>
          {modules.filter(m => !m.is_core).sort((a, b) => a.sort_order - b.sort_order).map(mod => {
            const meta = MODULE_META[mod.id] || { color: '#6B7280', desc: mod.description, tags: [] };
            const icon = MODULE_ICONS[mod.id] || <Package size={20} />;
            const isToggling = toggling === mod.id;

            return (
              <motion.div
                key={mod.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  borderRadius: 14,
                    border: `1.5px solid ${mod.enabled ? (mod.setup_completed ? meta.color + '40' : 'rgba(249,115,22,0.45)') : 'var(--border-color)'}`,
                    background: mod.enabled ? (mod.setup_completed ? `${meta.color}08` : 'rgba(249,115,22,0.08)') : 'var(--bg-surface-2)',
                    padding: '20px 20px 64px',
                  transition: 'all 0.25s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Active glow */}
                  {mod.enabled && mod.setup_completed && (
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                    background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)`,
                    opacity: 0.7,
                  }} />
                )}

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 11,
                      background: `${meta.color}18`,
                      border: `1.5px solid ${meta.color}30`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: meta.color, flexShrink: 0,
                    }}>
                      {icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{mod.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>v{mod.version}</div>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    onClick={() => handleToggle(mod)}
                    disabled={isToggling}
                    title={mod.enabled ? 'Deaktivieren' : 'Aktivieren'}
                    style={{
                      width: 52, height: 28, borderRadius: 14, flexShrink: 0,
                      background: mod.enabled ? meta.color : 'var(--bg-surface-3)',
                      border: 'none', cursor: isToggling ? 'wait' : 'pointer',
                      position: 'relative', transition: 'background 0.25s',
                    }}
                  >
                    {isToggling ? (
                      <Loader2 size={14} color="white" style={{ position: 'absolute', top: 7, left: 19, animation: 'spin 0.8s linear infinite' }} />
                    ) : (
                      <div style={{
                        width: 22, height: 22, borderRadius: '50%', background: 'white',
                        position: 'absolute', top: 3,
                        left: mod.enabled ? 27 : 3,
                        transition: 'left 0.25s cubic-bezier(0.4,0,0.2,1)',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                      }} />
                    )}
                  </button>
                </div>

                <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12 }}>
                  {meta.desc}
                </div>

                {mod.enabled && !mod.setup_completed && (
                  <div style={{
                    marginBottom: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(249, 115, 22, 0.12)',
                    border: '1px solid rgba(249, 115, 22, 0.25)',
                    color: '#f97316',
                    fontSize: 12,
                    lineHeight: 1.4,
                  }}>
                    Aktiviert, aber noch nicht initialisiert. Erst nach dem Einrichtungsflow wird das Modul grün.
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {meta.tags.map(tag => (
                    <span key={tag} style={{
                      fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                      background: `${meta.color}15`, color: meta.color,
                      border: `1px solid ${meta.color}30`,
                      textTransform: 'uppercase', letterSpacing: '0.5px',
                    }}>
                      {tag}
                    </span>
                  ))}
                  {mod.enabled && (
                    <span style={{ marginLeft: 'auto', fontSize: 11, color: meta.color, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {mod.setup_completed ? <CheckCircle size={12} /> : <Loader2 size={12} />} {mod.setup_completed ? 'Grün' : 'Setup ausstehend'}
                    </span>
                  )}
                </div>

                {mod.enabled && (
                  <button
                    onClick={() => navigate(mod.setup_completed ? `/admin/module/${mod.id}` : `/admin/module/${mod.id}/setup`)}
                    style={{
                      position: 'absolute',
                      right: 16,
                      bottom: 16,
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: `1px solid ${mod.setup_completed ? meta.color + '55' : 'rgba(249,115,22,0.35)'}`,
                      background: mod.setup_completed ? `${meta.color}14` : 'rgba(249,115,22,0.14)',
                      color: mod.setup_completed ? meta.color : '#f97316',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: 12,
                    }}
                  >
                    {mod.setup_completed ? 'Einstellungen' : 'Modul einrichten'}
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Core Modules Info */}
      <div style={{ marginTop: 32, padding: '16px 20px', borderRadius: 12, background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
          <Lock size={14} /> Kern-Module (immer aktiv)
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['🔐 Authentifizierung', '⚙️ Administration', '💾 Backup-System'].map(m => (
            <span key={m} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              background: 'var(--bg-surface-3)', color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
            }}>{m}</span>
          ))}
        </div>
      </div>

      {/* Plugin Marketplace Teaser */}
      <div style={{
        marginTop: 20, padding: '16px 20px', borderRadius: 12,
        background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(59,130,246,0.1))',
        border: '1px solid rgba(139,92,246,0.2)',
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>
            🧩 FloriLAN Plugin-Marketplace
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Eigene Plugins entwickeln und teilen – das Plugin-SDK ist Open Source.
            Integriere jede Software nahtlos in FloriLAN.
          </div>
        </div>
        <a
          href="https://github.com/florilan/plugin-sdk"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 8, flexShrink: 0,
            background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)',
            color: '#a78bfa', fontSize: 12, fontWeight: 600, textDecoration: 'none',
          }}
        >
          Plugin-SDK <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
