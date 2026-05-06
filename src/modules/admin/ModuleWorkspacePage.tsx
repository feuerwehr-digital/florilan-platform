import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, Save, Settings, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/client';
import { HomepageSetup } from '../../modules/homepage';
import { getModuleLifecycle } from '../../config/moduleLifecycle';

type ModuleRecord = {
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
};

function getBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function getNumber(value: unknown, fallback: number): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export function ModuleWorkspacePage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [module, setModule] = useState<ModuleRecord | null>(null);
  const [setupData, setSetupData] = useState<Record<string, any>>({});

  const lifecycle = useMemo(() => (moduleId ? getModuleLifecycle(moduleId) : undefined), [moduleId]);
  const isSetupComplete = getBool(module?.setup_completed);

  useEffect(() => {
    loadModule();
  }, [moduleId]);

  useEffect(() => {
    if (module?.setup_data) {
      setSetupData(module.setup_data);
    }
  }, [module?.setup_data]);

  const loadModule = async () => {
    if (!moduleId) return;
    try {
      setLoading(true);
      const data = await adminApi.getModules();
      const found = data.find((entry: ModuleRecord) => entry.id === moduleId) ?? null;
      setModule(found);
      setSetupData(found?.setup_data || {});
    } catch {
      toast.error('Modul konnte nicht geladen werden');
    } finally {
      setLoading(false);
    }
  };

  const updateSetupData = (key: string, value: any) => {
    setSetupData(prev => ({ ...prev, [key]: value }));
  };

  const updateSetupFlag = (key: string, value: boolean) => {
    setSetupData(prev => ({ ...prev, [key]: value }));
  };

  const handlePersist = async (nextData: Record<string, any>) => {
    if (!module) return;
    try {
      setSaving(true);
      const updated = await adminApi.completeModuleSetup(module.id, nextData);
      setModule(updated as ModuleRecord);
      setSetupData((updated as ModuleRecord).setup_data || nextData);
      toast.success('Konfiguration gespeichert');
    } catch {
      toast.error('Konfiguration konnte nicht gespeichert werden');
    } finally {
      setSaving(false);
    }
  };

  const renderHomepageSettings = () => {
    return (
      <div className="card">
        <h3 className="section-title mb-4"><Settings size={18} /> Website bearbeiten</h3>
        <p className="text-muted" style={{ marginBottom: 14 }}>
          Themes, Sektionen und Reihenfolge bearbeitest du direkt hier im Modul-Bereich.
        </p>
        <HomepageSetup
          allowSectionEditing={true}
          initialConfig={{
            templateId: setupData.templateId,
            sections: Array.isArray(setupData.sections) ? setupData.sections : [],
            sectionOrder: Array.isArray(setupData.sectionOrder) ? setupData.sectionOrder : [],
          }}
          onComplete={async (config) => {
            await handlePersist({ ...setupData, ...config });
          }}
        />
      </div>
    );
  };

  const renderHomepageSetup = () => (
    <HomepageSetup
      allowSectionEditing={false}
      onComplete={async (config) => {
        await handlePersist(config);
      }}
    />
  );

  const renderGenericModuleSetup = () => {
    if (!moduleId) return null;

    if (moduleId === 'intern') {
      return (
        <div className="card">
          <h3 className="section-title mb-4"><Sparkles size={18} /> Mitgliederbereich einrichten</h3>
          <div className="flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Startansicht</label>
              <select className="form-input" value={setupData.startView || 'dashboard'} onChange={e => updateSetupData('startView', e.target.value)}>
                <option value="dashboard">Dashboard</option>
                <option value="calendar">Kalender</option>
                <option value="news">Ankündigungen</option>
              </select>
            </div>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.showIncidents, true)} onChange={e => updateSetupFlag('showIncidents', e.target.checked)} />
              Einsätze anzeigen
            </label>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.showEvents, true)} onChange={e => updateSetupFlag('showEvents', e.target.checked)} />
              Termine anzeigen
            </label>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.showAnnouncements, true)} onChange={e => updateSetupFlag('showAnnouncements', e.target.checked)} />
              Ankündigungen anzeigen
            </label>
            <button className="btn btn-primary btn-sm self-start" onClick={() => handlePersist(setupData)} disabled={saving}>
              <Save size={14} /> {saving ? 'Speichern...' : 'Einrichtung abschließen'}
            </button>
          </div>
        </div>
      );
    }

    if (moduleId === 'geraetewart') {
      return (
        <div className="card">
          <h3 className="section-title mb-4"><Sparkles size={18} /> Gerätewartung einrichten</h3>
          <div className="flex-col gap-4">
            <div className="form-group">
              <label className="form-label">SyBOS Import-URL</label>
              <input className="form-input" value={setupData.sybosUrl || ''} onChange={e => updateSetupData('sybosUrl', e.target.value)} placeholder="https://..." />
            </div>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Prüfintervall in Tagen</label>
                <input className="form-input" type="number" value={getNumber(setupData.inspectionIntervalDays, 365)} onChange={e => updateSetupData('inspectionIntervalDays', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Erinnerung vor Tagen</label>
                <input className="form-input" type="number" value={getNumber(setupData.inspectionWarningDays, 30)} onChange={e => updateSetupData('inspectionWarningDays', Number(e.target.value))} />
              </div>
            </div>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.enableSybosImport, true)} onChange={e => updateSetupFlag('enableSybosImport', e.target.checked)} />
              SyBOS-Import aktivieren
            </label>
            <button className="btn btn-primary btn-sm self-start" onClick={() => handlePersist(setupData)} disabled={saving}>
              <Save size={14} /> {saving ? 'Speichern...' : 'Einrichtung abschließen'}
            </button>
          </div>
        </div>
      );
    }

    if (moduleId === 'verwaltung') {
      return (
        <div className="card">
          <h3 className="section-title mb-4"><Sparkles size={18} /> Verwaltung einrichten</h3>
          <div className="flex-col gap-4">
            <div className="form-group">
              <label className="form-label">FF-Agent Org GUID</label>
              <input className="form-input" value={setupData.ffAgentOrgGuid || ''} onChange={e => updateSetupData('ffAgentOrgGuid', e.target.value)} placeholder="org-guid" />
            </div>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Standard-Rolle</label>
                <select className="form-input" value={setupData.defaultRole || 'mitglied'} onChange={e => updateSetupData('defaultRole', e.target.value)}>
                  <option value="mitglied">Mitglied</option>
                  <option value="jugend">Jugend</option>
                  <option value="feuerwehr">Feuerwehr</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sync-Intervall in Stunden</label>
                <input className="form-input" type="number" value={getNumber(setupData.syncIntervalHours, 24)} onChange={e => updateSetupData('syncIntervalHours', Number(e.target.value))} />
              </div>
            </div>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.syncEnabled, true)} onChange={e => updateSetupFlag('syncEnabled', e.target.checked)} />
              Synchronisation aktivieren
            </label>
            <button className="btn btn-primary btn-sm self-start" onClick={() => handlePersist(setupData)} disabled={saving}>
              <Save size={14} /> {saving ? 'Speichern...' : 'Einrichtung abschließen'}
            </button>
          </div>
        </div>
      );
    }

    if (moduleId === 'kleiderwart') {
      return (
        <div className="card">
          <h3 className="section-title mb-4"><Sparkles size={18} /> Kleiderwart einrichten</h3>
          <div className="flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Lagerort</label>
              <input className="form-input" value={setupData.storageLocation || ''} onChange={e => updateSetupData('storageLocation', e.target.value)} placeholder="Spind, Lager, Werkstatt" />
            </div>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.trackSizes, true)} onChange={e => updateSetupFlag('trackSizes', e.target.checked)} />
              Größenverwaltung aktivieren
            </label>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.trackIssueHistory, true)} onChange={e => updateSetupFlag('trackIssueHistory', e.target.checked)} />
              Ausgabeverlauf speichern
            </label>
            <button className="btn btn-primary btn-sm self-start" onClick={() => handlePersist(setupData)} disabled={saving}>
              <Save size={14} /> {saving ? 'Speichern...' : 'Einrichtung abschließen'}
            </button>
          </div>
        </div>
      );
    }

    if (moduleId === 'atemschutz') {
      return (
        <div className="card">
          <h3 className="section-title mb-4"><Sparkles size={18} /> Atemschutz einrichten</h3>
          <div className="flex-col gap-4">
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Warnung vor Ablauf in Tagen</label>
                <input className="form-input" type="number" value={getNumber(setupData.warningDays, 90)} onChange={e => updateSetupData('warningDays', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">G26 Intervall in Monaten</label>
                <input className="form-input" type="number" value={getNumber(setupData.g26Months, 24)} onChange={e => updateSetupData('g26Months', Number(e.target.value))} />
              </div>
            </div>
            <label className="flex items-center gap-3" style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={getBool(setupData.trainingTrackingEnabled, true)} onChange={e => updateSetupFlag('trainingTrackingEnabled', e.target.checked)} />
              Nachweisführung aktivieren
            </label>
            <button className="btn btn-primary btn-sm self-start" onClick={() => handlePersist(setupData)} disabled={saving}>
              <Save size={14} /> {saving ? 'Speichern...' : 'Einrichtung abschließen'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="card">
        <div style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>🚀</div>
          <h3 style={{ marginBottom: 8 }}>Für dieses Modul gibt es noch keinen Ersteinrichtungsflow</h3>
          <p className="text-muted" style={{ marginBottom: 16 }}>Der Modulentwickler hat noch keinen Setup-Assistenten hinterlegt.</p>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin')}>
            Zum Admin-Dashboard
          </button>
        </div>
      </div>
    );
  };

  const renderSettingsContent = () => {
    if (moduleId === 'homepage') return renderHomepageSettings();
    return renderGenericModuleSetup();
  };

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Modul wird geladen...</div>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
          <h2>Modul nicht gefunden</h2>
          <p className="text-muted">Das angeforderte Modul existiert nicht oder ist nicht geladen.</p>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin')}>Zurück</button>
        </div>
      </div>
    );
  }

  if (!module.enabled) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
          <h2 style={{ marginBottom: 8 }}>Modul ist deaktiviert</h2>
          <p className="text-muted" style={{ marginBottom: 16 }}>Aktiviere das Modul zuerst im Admin-Bereich, bevor du es einrichtest.</p>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin')}>Zum Modulbereich</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin')} style={{ marginBottom: 12 }}>
          <ArrowLeft size={14} /> Zurück zur Administration
        </button>
        <h1 className="page-title">{module.name}</h1>
        <p className="page-subtitle">{lifecycle?.description || module.description}</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          padding: 18,
          borderRadius: 16,
          background: isSetupComplete ? 'rgba(34,197,94,0.12)' : 'rgba(249,115,22,0.12)',
          border: `1px solid ${isSetupComplete ? 'rgba(34,197,94,0.35)' : 'rgba(249,115,22,0.35)'}`,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ fontSize: 28 }}>{module.icon}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: 'white', marginBottom: 2 }}>
              {isSetupComplete ? 'Aktiviert und eingerichtet' : 'Aktiviert, Ersteinrichtung ausstehend'}
            </div>
            <div className="text-muted" style={{ fontSize: 13 }}>{isSetupComplete ? lifecycle?.settingsSummary : lifecycle?.setupSummary}</div>
          </div>
          {isSetupComplete ? (
            <CheckCircle size={18} color="#22c55e" />
          ) : (
            <Sparkles size={18} color="#f97316" />
          )}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {!isSetupComplete ? (
          <motion.div key="setup" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 className="section-title mb-2"><Sparkles size={18} /> Ersteinrichtungsflow</h3>
              <p className="text-muted">Dieser Flow wird beim ersten Aktivieren des Moduls von uns oder vom Modulentwickler vorgegeben.</p>
            </div>
            {moduleId === 'homepage' ? renderHomepageSetup() : renderGenericModuleSetup()}
          </motion.div>
        ) : (
          <motion.div key="settings" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 className="section-title mb-2"><Settings size={18} /> Admin-Einstellungen</h3>
              <p className="text-muted">Hier bearbeitest du die modulspezifischen Einstellungen nach Abschluss der Ersteinrichtung.</p>
            </div>
            {renderSettingsContent()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
