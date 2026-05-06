import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Settings, Users, Palette, Shield, Key,
  Save, RefreshCw, Eye, EyeOff,
  Flame, Package, HardDrive, Zap, FlaskConical,
  ExternalLink, RotateCcw, ToggleLeft, ToggleRight, Sparkles,
} from 'lucide-react';
import { useConfigStore } from '../../store';
import { ModuleManagerTab } from '../../modules/admin';
import { IntegrationManagerTab } from '../../modules/integrations';
import { BackupTab } from '../../components/admin/BackupTab';
import { UsersTab } from './UsersTab';
import { adminApi, authApi } from '../../api/client';
import toast from 'react-hot-toast';

type AdminSection = 'general' | 'design' | 'modules' | 'integration' | 'backup' | 'users' | 'demo';

const SECTION_ROUTES: Record<AdminSection, string> = {
  general: '/admin/allgemein',
  design: '/admin/design',
  modules: '/admin/module',
  integration: '/admin/integration',
  backup: '/admin/backup',
  users: '/admin/benutzer-rechte',
  demo: '/admin/demo',
};

export function AdminDashboard({ section = 'general' }: { section?: AdminSection }) {
  const { config, updateConfig } = useConfigStore();
  const navigate = useNavigate();
  const [showSecrets, setShowSecrets] = useState(false);
  const [localConfig, setLocalConfig] = useState(config);
  const [isDemoInstance, setIsDemoInstance] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [seedLoading, setSeedLoading] = useState(false);
  const [seedResult, setSeedResult] = useState<{ geraete: number; mitglieder: number; integrations: number } | null>(null);
  const activeSection = section;

  // Sync localConfig when config changes (on component mount or external updates)
  useEffect(() => {
    setLocalConfig(config);
  }, []); // Only run once on mount

  // Fetch demo status
  useEffect(() => {
    authApi.demoStatus()
      .then(r => setIsDemoInstance(r.isDemoInstance))
      .catch(() => {});
  }, []);

  const toggleDemoInstance = async () => {
    setDemoLoading(true);
    try {
      const newValue = !isDemoInstance;
      await adminApi.updateConfig({ demo_instance: newValue });
      setIsDemoInstance(newValue);
      toast.success(newValue ? 'Demo-Modus aktiviert' : 'Demo-Modus deaktiviert');
    } catch {
      toast.error('Fehler beim Speichern');
    } finally {
      setDemoLoading(false);
    }
  };

  const seedDemoData = async () => {
    setSeedLoading(true);
    try {
      const result = await adminApi.demoSeed();
      setSeedResult(result.seeded);
      toast.success(`Demo-Daten geladen: ${result.seeded.geraete} Geräte, ${result.seeded.mitglieder} Mitglieder, ${result.seeded.integrations} Integrationen`);
    } catch (err: any) {
      toast.error(err.message || 'Demo-Seeding fehlgeschlagen');
    } finally {
      setSeedLoading(false);
    }
  };

  const handleSave = () => {
    updateConfig(localConfig);
    toast.success('Einstellungen gespeichert!');
  };

  const set = (path: string, value: string | boolean) => {
    const parts = path.split('.');
    setLocalConfig(prev => {
      const next = { ...prev } as any;
      let obj = next;
      for (let i = 0; i < parts.length - 1; i++) {
        obj[parts[i]] = { ...obj[parts[i]] };
        obj = obj[parts[i]];
      }
      obj[parts[parts.length - 1]] = value;
      return next;
    });
  };

  const SECTIONS = [
    { key: 'general',  label: 'Allgemein',        icon: <Settings size={16} /> },
    { key: 'design',   label: 'Design & Branding', icon: <Palette size={16} /> },
    { key: 'modules',  label: 'Module',            icon: <Package size={16} /> },
    { key: 'integration', label: 'Integration',   icon: <Zap size={16} /> },
    { key: 'backup',   label: 'Backup',            icon: <HardDrive size={16} /> },
    { key: 'users',    label: 'Benutzer & Rechte', icon: <Users size={16} /> },
    { key: 'demo',     label: 'Demo-Instanz',      icon: <FlaskConical size={16} /> },
  ] as const;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Administration</h2>
        <p className="page-subtitle">Systemweite Einstellungen, Benutzerrechte und Integration</p>
      </div>

      <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
        {/* Side nav */}
        <div style={{ width: 220, flexShrink: 0 }}>
          <div className="card" style={{ padding: '8px' }}>
            {SECTIONS.map(s => (
              <button
                key={s.key}
                id={`admin-section-${s.key}`}
                onClick={() => navigate(SECTION_ROUTES[s.key])}
                className="flex items-center gap-3"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--border-radius)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: activeSection === s.key ? 600 : 400,
                  color: activeSection === s.key ? 'var(--color-primary)' : 'var(--text-secondary)',
                  background: activeSection === s.key ? 'var(--color-primary-muted)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  textAlign: 'left',
                  marginBottom: 2,
                }}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* General Settings */}
            {activeSection === 'general' && (
              <div className="card">
                <h3 className="section-title mb-6"><Settings size={18} />Allgemeine Einstellungen</h3>
                <div className="flex-col gap-4">
                  <div className="form-group">
                    <label className="form-label">Organisationsname</label>
                    <input id="org-name" type="text" className="form-input" value={localConfig.organizationName}
                      onChange={e => set('organizationName', e.target.value)} placeholder="Freiwillige Feuerwehr Musterstadt" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Kurzbezeichnung</label>
                    <input id="org-short" type="text" className="form-input" value={localConfig.organizationShortName}
                      onChange={e => set('organizationShortName', e.target.value)} placeholder="FF-M" />
                  </div>
                </div>
              </div>
            )}

            {/* Design */}
            {activeSection === 'design' && (
              <div className="card">
                <h3 className="section-title mb-6"><Palette size={18} />Design & Branding</h3>
                <div className="flex-col gap-6">
                  <div className="form-group">
                    <label className="form-label">Primärfarbe</label>
                    <div className="flex items-center gap-3">
                      <input id="primary-color" type="color" value={localConfig.primaryColor}
                        onChange={e => set('primaryColor', e.target.value)}
                        style={{ width: 52, height: 40, borderRadius: 8, border: '1px solid var(--border-color)', cursor: 'pointer', padding: 2 }} />
                      <input type="text" className="form-input flex-1" value={localConfig.primaryColor}
                        onChange={e => set('primaryColor', e.target.value)} placeholder="#CC0000" />
                    </div>
                    <div className="text-xs text-muted mt-1">Ändert die Primärfarbe in der gesamten Anwendung</div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Logo URL</label>
                    <input id="logo-url" type="url" className="form-input" value={localConfig.logoUrl || ''}
                      onChange={e => set('logoUrl', e.target.value)} placeholder="https://ihre-feuerwehr.de/logo.png" />
                  </div>

                  {/* Preview */}
                  <div style={{
                    padding: '20px',
                    background: 'var(--bg-surface-2)',
                    borderRadius: 'var(--border-radius)',
                    border: '1px solid var(--border-color)',
                  }}>
                    <div className="text-sm text-muted mb-3">Vorschau</div>
                    <div className="flex items-center gap-3 mb-4">
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        background: localConfig.primaryColor,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: `0 4px 16px ${localConfig.primaryColor}40`,
                      }}>
                        <Flame size={22} color="white" />
                      </div>
                      <div>
                        <div className="font-bold">{localConfig.organizationShortName}</div>
                        <div className="text-xs text-muted">Digital</div>
                      </div>
                    </div>
                    <button className="btn btn-primary btn-sm" style={{ background: localConfig.primaryColor }}>
                      Primärbutton
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Users */}
            {activeSection === 'users' && (
              <UsersTab />
            )}

            {/* Module Manager */}
            {activeSection === 'modules' && (
              <ModuleManagerTab />
            )}

            {/* Integration Manager */}
            {activeSection === 'integration' && (
              <IntegrationManagerTab />
            )}

            {/* Backup */}
            {activeSection === 'backup' && (
              <div className="card">
                <h3 className="section-title mb-6"><HardDrive size={18} />Datensicherung</h3>
                <BackupTab />
              </div>
            )}

            {/* Demo Instance */}
            {activeSection === 'demo' && (
              <div className="flex-col gap-4">
                <div className="card">
                  <h3 className="section-title mb-2"><FlaskConical size={18} />Demo-Instanz</h3>
                  <p className="text-sm text-muted mb-6">
                    Aktiviere den Demo-Modus, um FloriLAN für Präsentationen und Vorführungen bereitzustellen.
                    Im Demo-Modus erscheint ein "Demo starten"-Button auf der Login-Seite, der einen vorkonfigurierten
                    Demo-Benutzer mit allen Rollen und Zugriffen anmeldet.
                  </p>

                  {/* Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-lg mb-4" style={{
                    background: isDemoInstance ? 'var(--color-primary-muted)' : 'var(--bg-surface-2)',
                    border: isDemoInstance ? '1px solid var(--color-primary-border)' : '1px solid var(--border-color)',
                    transition: 'all var(--transition)',
                  }}>
                    <div>
                      <div className="font-semibold text-sm" style={{ marginBottom: 2 }}>Demo-Modus</div>
                      <div className="text-xs text-muted">
                        {isDemoInstance ? 'Aktiv — "Demo starten" ist auf der Login-Seite sichtbar' : 'Inaktiv — Login-Seite zeigt keinen Demo-Button'}
                      </div>
                    </div>
                    <button
                      onClick={toggleDemoInstance}
                      disabled={demoLoading}
                      style={{
                        background: 'none', border: 'none', cursor: demoLoading ? 'not-allowed' : 'pointer',
                        color: isDemoInstance ? 'var(--color-primary)' : 'var(--text-muted)',
                        opacity: demoLoading ? 0.5 : 1,
                        display: 'flex', alignItems: 'center',
                        transition: 'all var(--transition-fast)',
                      }}
                    >
                      {isDemoInstance
                        ? <ToggleRight size={36} />
                        : <ToggleLeft size={36} />
                      }
                    </button>
                  </div>

                  {/* Demo user info */}
                  {isDemoInstance && (
                    <div className="alert alert-warning mb-4">
                      <Shield size={16} />
                      Der Demo-Benutzer (<strong>demo@florilan.local</strong>) hat alle Rollen und vollen Admin-Zugriff.
                      Verwende Demo-Instanzen nur in kontrollierten Umgebungen.
                    </div>
                  )}
                </div>

                {/* Re-run setup */}
                <div className="card">
                  <h3 className="section-title mb-2"><RotateCcw size={18} />Einrichtung wiederholen</h3>
                  <p className="text-sm text-muted mb-4">
                    Starte den Einrichtungsassistenten erneut, um Organisations­daten, Design oder Module anzupassen.
                    Bestehende Daten und Benutzer bleiben erhalten.
                  </p>
                  <button
                    className="btn btn-secondary flex items-center gap-2"
                    onClick={() => navigate('/admin/setup/modules')}
                  >
                    <RotateCcw size={15} />
                    Modul-Einrichtung öffnen
                  </button>
                </div>

                {/* Demo data seeding */}
                <div className="card">
                  <h3 className="section-title mb-2"><Sparkles size={18} />Demo-Daten laden</h3>
                  <p className="text-sm text-muted mb-4">
                    Befülle die Datenbank mit realistischen Beispieldaten für eine vollständige Demo-Erfahrung.
                    Bereits vorhandene Daten werden nicht überschrieben.
                  </p>

                  <div className="flex-col gap-2 mb-4">
                    {[
                      { label: 'Gerätewartung', desc: '12 Fahrzeuge & Geräte mit Prüfterminen', color: 'badge-yellow' },
                      { label: 'Verwaltung', desc: '12 Mitglieder mit Dienstgraden & Funktionen', color: 'badge-purple' },
                      { label: 'Integrationen', desc: 'SyBOS, FF-Agent, MP-Feuer vorkonfiguriert', color: 'badge-blue' },
                    ].map(item => (
                      <div key={item.label} className="flex items-center gap-3 p-3 rounded-lg" style={{
                        background: 'var(--bg-surface-2)', border: '1px solid var(--border-color)',
                      }}>
                        <span className={`badge ${item.color}`}>{item.label}</span>
                        <span className="text-xs text-muted">{item.desc}</span>
                      </div>
                    ))}
                  </div>

                  {seedResult && (
                    <div className="alert alert-success mb-4">
                      <Sparkles size={16} />
                      Demo-Daten erfolgreich geladen: <strong>{seedResult.geraete}</strong> Geräte,{' '}
                      <strong>{seedResult.mitglieder}</strong> Mitglieder,{' '}
                      <strong>{seedResult.integrations}</strong> Integrationen
                    </div>
                  )}

                  <button
                    className="btn btn-primary flex items-center gap-2"
                    onClick={seedDemoData}
                    disabled={seedLoading || !isDemoInstance}
                  >
                    {seedLoading ? (
                      <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                    ) : (
                      <Sparkles size={15} />
                    )}
                    {seedLoading ? 'Lade Demo-Daten...' : 'Demo-Daten jetzt laden'}
                  </button>
                  {!isDemoInstance && (
                    <p className="text-xs text-muted mt-2">Demo-Modus muss zuerst aktiviert werden.</p>
                  )}
                </div>
              </div>
            )}

            {/* Save Button */}
            {activeSection !== 'modules' && activeSection !== 'integration' && activeSection !== 'backup' && activeSection !== 'demo' && activeSection !== 'users' && (
              <div className="flex justify-between mt-4">
                <button className="btn btn-secondary btn-sm flex items-center gap-2" onClick={() => setLocalConfig(config)} id="reset-settings-btn">
                  <RefreshCw size={14} />
                  Zurücksetzen
                </button>
                <button className="btn btn-primary flex items-center gap-2" onClick={handleSave} id="save-settings-btn">
                  <Save size={16} />
                  Einstellungen speichern
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
