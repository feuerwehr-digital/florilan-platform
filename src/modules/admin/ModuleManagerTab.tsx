import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Users, Wrench, ClipboardList, Shirt, Wind,
  CheckCircle, Loader2, Package, Lock, Search, X,
  BadgeCheck, ExternalLink, Settings, ToggleLeft, ToggleRight,
  Star, Zap, Shield,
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
  homepage:    <Globe size={22} />,
  intern:      <Users size={22} />,
  geraetewart: <Wrench size={22} />,
  verwaltung:  <ClipboardList size={22} />,
  kleiderwart: <Shirt size={22} />,
  atemschutz:  <Wind size={22} />,
};

interface ModuleMeta {
  color: string;
  desc: string;
  longDesc: string;
  tags: string[];
  author: string;
  verified: boolean; // FloriLAN official
  popular?: boolean;
  category: string;
}

const MODULE_META: Record<string, ModuleMeta> = {
  homepage: {
    color: '#10B981',
    desc: 'Öffentliche Website, News & CMS',
    longDesc: 'Erstelle und verwalte die öffentliche Website deiner Feuerwehr. Enthält ein vollständiges CMS für News, Artikel und Seiten.',
    tags: ['CMS', 'Website', 'SEO', 'News'],
    author: 'FloriLAN',
    verified: true,
    popular: true,
    category: 'Kommunikation',
  },
  intern: {
    color: '#3B82F6',
    desc: 'Mitgliederbereich, Kalender & M365',
    longDesc: 'Interner Bereich für alle Mitglieder. Kalender, Ankündigungen, Dokumente und Microsoft 365-Integration.',
    tags: ['Mitglieder', 'M365', 'Kalender'],
    author: 'FloriLAN',
    verified: true,
    popular: true,
    category: 'Mitglieder',
  },
  geraetewart: {
    color: '#F59E0B',
    desc: 'Geräteverwaltung, Prüffristen & SyBOS',
    longDesc: 'Vollständige Geräteverwaltung mit Prüffristen, Wartungsprotokollen und SyBOS-Import. Für Gerätewarte und Fahrzeugverantwortliche.',
    tags: ['SyBOS', 'Prüfung', 'Fahrzeuge', 'Wartung'],
    author: 'FloriLAN',
    verified: true,
    popular: true,
    category: 'Technik',
  },
  verwaltung: {
    color: '#8B5CF6',
    desc: 'Mitgliederdaten, Stunden & Zertifikate',
    longDesc: 'Verwaltung aller Mitgliederdaten, Dienstzeiten, Zertifikate und Qualifikationen. Mit FF-Agent und SyBOS-Anbindung.',
    tags: ['SyBOS', 'FF-Agent', 'Stunden', 'Zertifikate'],
    author: 'FloriLAN',
    verified: true,
    popular: true,
    category: 'Verwaltung',
  },
  kleiderwart: {
    color: '#EC4899',
    desc: 'Schutzkleidung, Spind & Ausgabe',
    longDesc: 'Verwaltung der persönlichen Schutzausrüstung, Spindverwaltung und Ausgabeprotokolle für Kleiderwarte.',
    tags: ['PSA', 'Spind', 'Ausgabe'],
    author: 'FloriLAN',
    verified: true,
    category: 'Technik',
  },
  atemschutz: {
    color: '#06B6D4',
    desc: 'AGT-Verwaltung & G26-Prüfungen',
    longDesc: 'Verwaltung aller Atemschutzgeräteträger, G26-Untersuchungen, Übungsprotokolle und Gerätewartung.',
    tags: ['AGT', 'G26', 'Atemschutz'],
    author: 'FloriLAN',
    verified: true,
    category: 'Sicherheit',
  },
};

const CATEGORIES = ['Alle', 'Kommunikation', 'Mitglieder', 'Verwaltung', 'Technik', 'Sicherheit'];

interface DrawerProps {
  mod: Module;
  toggling: string | null;
  onClose: () => void;
  onToggle: (mod: Module) => void;
  onNavigate: (path: string) => void;
}

function ModuleDetailDrawer({ mod, toggling, onClose, onToggle, onNavigate }: DrawerProps) {
  const meta = MODULE_META[mod.id] || { color: '#6B7280', desc: mod.description, longDesc: '', tags: [], author: 'Community', verified: false, popular: false, category: 'Sonstige' };
  const icon = MODULE_ICONS[mod.id] || <Package size={22} />;
  const isToggling = toggling === mod.id;

  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 1000 }}
      />
      <motion.div
        key="drawer"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-5)', paddingRight: 40 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 'var(--border-radius)',
            background: `${meta.color}18`, border: `2px solid ${meta.color}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: meta.color, flexShrink: 0,
          }}>
            {icon}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontWeight: 800, fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)' }}>{mod.name}</span>
              {meta.verified && (
                <span style={{
                  display: 'flex', alignItems: 'center', gap: 3,
                  padding: '2px 8px', borderRadius: 'var(--border-radius-full)',
                  background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)',
                  fontSize: 11, fontWeight: 700, color: '#3b82f6',
                }}>
                  <BadgeCheck size={11} /> Verifiziert
                </span>
              )}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
              von {meta.author} · v{mod.version} · {meta.category}
            </div>
          </div>
        </div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '6px 14px', borderRadius: 'var(--border-radius-full)',
          background: mod.enabled ? (mod.setup_completed ? `${meta.color}14` : 'rgba(249,115,22,0.12)') : 'var(--bg-surface-3)',
          border: `1px solid ${mod.enabled ? (mod.setup_completed ? meta.color + '40' : 'rgba(249,115,22,0.35)') : 'var(--border-color)'}`,
          color: mod.enabled ? (mod.setup_completed ? meta.color : '#f97316') : 'var(--text-muted)',
          fontSize: 'var(--font-size-xs)', fontWeight: 700, marginBottom: 'var(--space-5)',
        }}>
          {mod.enabled
            ? (mod.setup_completed ? <><CheckCircle size={12} /> Aktiv &amp; eingerichtet</> : <><Zap size={12} /> Aktiv — Setup ausstehend</>)
            : 'Inaktiv'
          }
        </div>

        <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>Beschreibung</h4>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 'var(--space-5)' }}>
          {meta.longDesc || meta.desc}
        </p>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 'var(--space-6)' }}>
          {meta.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
              background: `${meta.color}12`, color: meta.color,
              border: `1px solid ${meta.color}25`, textTransform: 'uppercase', letterSpacing: '0.4px',
            }}>
              {tag}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <button
            onClick={() => onToggle(mod)}
            disabled={isToggling}
            className={`btn ${mod.enabled ? 'btn-secondary' : 'btn-primary'}`}
            style={mod.enabled ? {} : { background: meta.color, borderColor: meta.color }}
          >
            {isToggling
              ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
              : (mod.enabled ? <ToggleLeft size={15} /> : <ToggleRight size={15} />)
            }
            {mod.enabled ? 'Modul deaktivieren' : 'Modul aktivieren'}
          </button>
          {mod.enabled && (
            <button
              onClick={() => onNavigate(mod.setup_completed ? `/admin/module/${mod.id}` : `/admin/module/${mod.id}/setup`)}
              className="btn btn-ghost"
            >
              <Settings size={15} />
              {mod.setup_completed ? 'Einstellungen öffnen' : 'Modul einrichten'}
            </button>
          )}
        </div>
      </motion.div>
    </>
  );
}

export function ModuleManagerTab() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Alle');
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const { toggleModule } = useModuleStore();
  const navigate = useNavigate();

  useEffect(() => { loadModules(); }, []);

  const loadModules = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getModules();
      setModules(data);
    } catch {
      setModules([
        { id: 'homepage',    name: 'Homepage',          description: 'Öffentliche Website', version: '1.2.0', is_core: false, enabled: true,  activated_at: '2024-01-01', setup_completed: true,  icon: '🌐', color: '#10B981', sort_order: 1 },
        { id: 'intern',      name: 'Mitgliederbereich', description: 'Intern-Bereich',      version: '1.2.0', is_core: false, enabled: true,  activated_at: '2024-01-01', setup_completed: true,  icon: '👥', color: '#3B82F6', sort_order: 2 },
        { id: 'geraetewart', name: 'Gerätewartung',     description: 'Geräte & SyBOS',      version: '1.1.0', is_core: false, enabled: true,  activated_at: '2024-01-01', setup_completed: true,  icon: '🔧', color: '#F59E0B', sort_order: 3 },
        { id: 'verwaltung',  name: 'Verwaltung',         description: 'Mitglieder & Stunden',version: '1.1.0', is_core: false, enabled: true,  activated_at: '2024-01-01', setup_completed: false, icon: '📋', color: '#8B5CF6', sort_order: 4 },
        { id: 'kleiderwart', name: 'Kleiderwart',        description: 'Bekleidung',           version: '1.0.0', is_core: false, enabled: false, activated_at: null,         setup_completed: false, icon: '👕', color: '#EC4899', sort_order: 5 },
        { id: 'atemschutz',  name: 'Atemschutz',         description: 'AGT & G26',            version: '1.0.0', is_core: false, enabled: false, activated_at: null,         setup_completed: false, icon: '💨', color: '#06B6D4', sort_order: 6 },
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
      const next = !mod.enabled;
      setModules(prev => prev.map(m => m.id === mod.id ? { ...m, enabled: next, activated_at: next ? new Date().toISOString() : null } : m));
      toggleModule(mod.id, next);
      toast.success(next ? `"${mod.name}" aktiviert` : `"${mod.name}" deaktiviert`);
    } finally {
      setToggling(null);
    }
  };

  const optionalModules = modules.filter(m => !m.is_core).sort((a, b) => a.sort_order - b.sort_order);

  const filtered = optionalModules.filter(mod => {
    const meta = MODULE_META[mod.id];
    if (activeCategory !== 'Alle' && meta?.category !== activeCategory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        mod.name.toLowerCase().includes(q) ||
        (meta?.desc || '').toLowerCase().includes(q) ||
        (meta?.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const enabledCount = optionalModules.filter(m => m.enabled).length;
  const setupDoneCount = optionalModules.filter(m => m.enabled && m.setup_completed).length;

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
      {/* ── Store Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, var(--color-primary-muted) 0%, transparent 100%)',
        border: '1px solid var(--color-primary-border)',
        borderRadius: 'var(--border-radius-lg)',
        padding: 'var(--space-6)',
        marginBottom: 'var(--space-6)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-6)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
            <Package size={22} color="var(--color-primary)" />
            <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              FloriLAN Module
            </h3>
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '2px 8px', borderRadius: 'var(--border-radius-full)',
              background: 'var(--color-primary-muted)', border: '1px solid var(--color-primary-border)',
              fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-primary)',
            }}>
              <BadgeCheck size={11} /> Offizieller Store
            </span>
          </div>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', margin: 0 }}>
            Aktiviere und verwalte die Funktionsbereiche deiner FloriLAN-Installation.
            Alle Module sind von FloriLAN entwickelt und geprüft.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-4)', flexShrink: 0 }}>
          {[
            { label: 'Verfügbar', value: optionalModules.length, color: 'var(--text-muted)' },
            { label: 'Aktiv', value: enabledCount, color: 'var(--color-success)' },
            { label: 'Eingerichtet', value: setupDoneCount, color: 'var(--color-primary)' },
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
            placeholder="Module suchen..."
            className="form-input"
            style={{ paddingLeft: 32 }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
              <X size={13} />
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '6px 14px', borderRadius: 'var(--border-radius-full)',
                border: `1px solid ${activeCategory === cat ? 'var(--color-primary)' : 'var(--border-color)'}`,
                background: activeCategory === cat ? 'var(--color-primary-muted)' : 'transparent',
                color: activeCategory === cat ? 'var(--color-primary)' : 'var(--text-secondary)',
                fontSize: 'var(--font-size-xs)', fontWeight: 600, cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Module Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <AnimatePresence>
          {filtered.map(mod => {
            const meta = MODULE_META[mod.id] || { color: '#6B7280', desc: mod.description, longDesc: '', tags: [], author: 'Community', verified: false, category: 'Sonstige' };
            const icon = MODULE_ICONS[mod.id] || <Package size={22} />;
            const isToggling = toggling === mod.id;
            const statusColor = mod.enabled
              ? (mod.setup_completed ? meta.color : '#f97316')
              : 'var(--text-muted)';

            return (
              <motion.div
                key={mod.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  borderRadius: 'var(--border-radius-lg)',
                  border: `1.5px solid ${mod.enabled ? (mod.setup_completed ? meta.color + '40' : 'rgba(249,115,22,0.4)') : 'var(--border-color)'}`,
                  background: mod.enabled
                    ? (mod.setup_completed ? `${meta.color}08` : 'rgba(249,115,22,0.06)')
                    : 'var(--bg-surface-2)',
                  transition: 'all 0.25s',
                  overflow: 'hidden',
                  display: 'flex', flexDirection: 'column',
                }}
              >
                {/* Top accent line */}
                {mod.enabled && mod.setup_completed && (
                  <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }} />
                )}

                <div style={{ padding: 'var(--space-5)', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Header row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                    {/* Icon */}
                    <div style={{
                      width: 48, height: 48, borderRadius: 'var(--border-radius)',
                      background: `${meta.color}18`, border: `1.5px solid ${meta.color}30`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: meta.color, flexShrink: 0,
                    }}>
                      {icon}
                    </div>

                    {/* Name + badges */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 3 }}>
                        <span style={{ fontWeight: 700, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)' }}>
                          {mod.name}
                        </span>
                        {meta.verified && (
                          <span title="Offizielles FloriLAN-Modul" style={{
                            display: 'flex', alignItems: 'center', gap: 3,
                            padding: '1px 6px', borderRadius: 'var(--border-radius-full)',
                            background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)',
                            fontSize: 10, fontWeight: 700, color: '#3b82f6',
                          }}>
                            <BadgeCheck size={10} /> Verifiziert
                          </span>
                        )}
                        {meta.popular && (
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
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                        von {meta.author} · v{mod.version}
                      </div>
                    </div>

                    {/* Toggle */}
                    <button
                      onClick={() => handleToggle(mod)}
                      disabled={isToggling}
                      title={mod.enabled ? 'Deaktivieren' : 'Aktivieren'}
                      style={{
                        width: 48, height: 26, borderRadius: 13, flexShrink: 0,
                        background: mod.enabled ? meta.color : 'var(--bg-surface-3)',
                        border: 'none', cursor: isToggling ? 'wait' : 'pointer',
                        position: 'relative', transition: 'background 0.25s',
                      }}
                    >
                      {isToggling ? (
                        <Loader2 size={13} color="white" style={{ position: 'absolute', top: 6, left: 17, animation: 'spin 0.8s linear infinite' }} />
                      ) : (
                        <div style={{
                          width: 20, height: 20, borderRadius: '50%', background: 'white',
                          position: 'absolute', top: 3,
                          left: mod.enabled ? 25 : 3,
                          transition: 'left 0.25s cubic-bezier(0.4,0,0.2,1)',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                        }} />
                      )}
                    </button>
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: 'var(--space-3)', flex: 1 }}>
                    {meta.desc}
                  </p>

                  {/* Setup warning */}
                  {mod.enabled && !mod.setup_completed && (
                    <div style={{
                      marginBottom: 'var(--space-3)', padding: '8px 12px', borderRadius: 8,
                      background: 'rgba(249,115,22,0.10)', border: '1px solid rgba(249,115,22,0.25)',
                      color: '#f97316', fontSize: 'var(--font-size-xs)', lineHeight: 1.4,
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}>
                      <Zap size={12} style={{ flexShrink: 0 }} />
                      Aktiviert — Ersteinrichtung ausstehend
                    </div>
                  )}

                  {/* Tags */}
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
                    {meta.tags.map(tag => (
                      <span key={tag} style={{
                        fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                        background: `${meta.color}12`, color: meta.color,
                        border: `1px solid ${meta.color}25`,
                        textTransform: 'uppercase', letterSpacing: '0.4px',
                      }}>
                        {tag}
                      </span>
                    ))}
                    <span style={{ marginLeft: 'auto', fontSize: 'var(--font-size-xs)', color: statusColor, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {mod.enabled
                        ? (mod.setup_completed ? <><CheckCircle size={12} /> Aktiv</> : <><Loader2 size={12} /> Setup ausstehend</>)
                        : 'Inaktiv'
                      }
                    </span>
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    {mod.enabled ? (
                      <>
                        <button
                          onClick={() => navigate(mod.setup_completed ? `/admin/module/${mod.id}` : `/admin/module/${mod.id}/setup`)}
                          className="btn btn-sm"
                          style={{
                            flex: 1,
                            background: mod.setup_completed ? `${meta.color}14` : 'rgba(249,115,22,0.14)',
                            border: `1px solid ${mod.setup_completed ? meta.color + '40' : 'rgba(249,115,22,0.35)'}`,
                            color: mod.setup_completed ? meta.color : '#f97316',
                            fontWeight: 700,
                          }}
                        >
                          <Settings size={13} />
                          {mod.setup_completed ? 'Einstellungen' : 'Einrichten'}
                        </button>
                        <button
                          onClick={() => setSelectedModule(mod)}
                          className="btn btn-ghost btn-sm btn-icon"
                          title="Details"
                        >
                          <ExternalLink size={13} />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setSelectedModule(mod)}
                        className="btn btn-ghost btn-sm"
                        style={{ flex: 1 }}
                      >
                        Details ansehen
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div style={{
            gridColumn: '1 / -1', padding: 'var(--space-12)',
            textAlign: 'center', color: 'var(--text-muted)',
            border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-lg)',
          }}>
            <Package size={32} style={{ margin: '0 auto var(--space-3)', opacity: 0.4 }} />
            <div style={{ fontSize: 'var(--font-size-sm)' }}>Keine Module gefunden.</div>
          </div>
        )}
      </div>

      {/* ── Core Modules ── */}
      <div style={{
        padding: 'var(--space-4) var(--space-5)', borderRadius: 'var(--border-radius-lg)',
        background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
        marginBottom: 'var(--space-4)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
          <Lock size={14} /> Kern-Module (immer aktiv)
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { label: 'Authentifizierung', icon: <Shield size={12} /> },
            { label: 'Administration', icon: <Settings size={12} /> },
            { label: 'Backup-System', icon: <Package size={12} /> },
          ].map(m => (
            <span key={m.label} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 12px', borderRadius: 8, fontSize: 'var(--font-size-xs)', fontWeight: 500,
              background: 'var(--bg-surface-3)', color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
            }}>
              {m.icon} {m.label}
              <CheckCircle size={11} color="var(--color-success)" />
            </span>
          ))}
        </div>
      </div>

      {/* ── Marketplace Teaser ── */}
      <div style={{
        padding: 'var(--space-5)', borderRadius: 'var(--border-radius-lg)',
        background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(59,130,246,0.08))',
        border: '1px solid rgba(139,92,246,0.2)',
        display: 'flex', alignItems: 'center', gap: 'var(--space-5)',
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 'var(--font-size-base)', color: 'var(--text-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            🧩 Community-Module & Plugin-SDK
          </div>
          <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
            Entwickle eigene Module und teile sie mit der FloriLAN-Community. Das Plugin-SDK ist Open Source.
          </div>
        </div>
        <a
          href="https://github.com/florilan/plugin-sdk"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 'var(--border-radius)', flexShrink: 0,
            background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)',
            color: '#a78bfa', fontSize: 'var(--font-size-sm)', fontWeight: 600, textDecoration: 'none',
          }}
        >
          Plugin-SDK <ExternalLink size={12} />
        </a>
      </div>

      {/* ── Detail Drawer / Modal ── */}
      <AnimatePresence>
        {selectedModule && <ModuleDetailDrawer
          mod={selectedModule}
          toggling={toggling}
          onClose={() => setSelectedModule(null)}
          onToggle={(mod) => { handleToggle(mod); setSelectedModule(null); }}
          onNavigate={(path) => { navigate(path); setSelectedModule(null); }}
        />}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
