import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/client';
import { useConfigStore } from '../../store';
import { HomepageSetup } from '../../modules/homepage';
import { getModuleConfig } from '../../config/modules.config';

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

const MODULE_ICON_FALLBACK: Record<string, string> = {
  auth: '🔐',
  admin: '⚙️',
  backup: '💾',
  homepage: '🌐',
  intern: '👥',
  geraetewart: '🔧',
  verwaltung: '📋',
  kleiderwart: '👕',
  atemschutz: '🦺',
  integrations: '⚡',
};

function normalizeModuleIcon(iconCandidate: string | undefined, moduleId: string | undefined): string {
  if (iconCandidate && iconCandidate.trim().length > 0) {
    const maybeKeyword = iconCandidate.trim();
    if (maybeKeyword === 'Globe' || maybeKeyword === 'Settings' || maybeKeyword === 'Users' || maybeKeyword === 'Wrench' || maybeKeyword === 'ClipboardList' || maybeKeyword === 'Shirt' || maybeKeyword === 'Wind') {
      return MODULE_ICON_FALLBACK[moduleId ?? ''] || '❌';
    }
    return maybeKeyword;
  }
  return MODULE_ICON_FALLBACK[moduleId ?? ''] || '❌';
}

function normalizePrimaryColor(colorCandidate: string | undefined): string {
  if (!colorCandidate) return '#CC0000';
  const cleaned = colorCandidate.trim();
  const hexColorPattern = /^#[0-9A-Fa-f]{6}$/;
  return hexColorPattern.test(cleaned) ? cleaned : '#CC0000';
}

export function AdminModuleSetupPage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const { config } = useConfigStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [module, setModule] = useState<ModuleRecord | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [permissionsConfirmed, setPermissionsConfirmed] = useState(false);

  const moduleConfig = moduleId ? getModuleConfig(moduleId) : undefined;
  const defaultSteps = [
    { id: 'permissions', title: 'Berechtigungen', section: 'permissions' },
    { id: 'configure', title: 'Konfigurieren', section: 'configure' },
  ];
  const steps = moduleConfig?.setupSteps && (moduleConfig.setupSteps as any[]).length > 0 ? (moduleConfig.setupSteps as any[]) : defaultSteps;
  const currentStepObj = steps[currentStep];
  const currentStepId = currentStepObj?.id || currentStepObj?.section;
  const moduleIcon = normalizeModuleIcon(moduleConfig?.icon || module?.icon, moduleId);
  const primaryColor = normalizePrimaryColor(config.primaryColor);

  useEffect(() => {
    loadModule();
  }, [moduleId]);

  useEffect(() => {
    setPermissionsConfirmed(false);
    setCurrentStep(0);
  }, [moduleId]);

  const loadModule = async () => {
    if (!moduleId) return;
    try {
      setLoading(true);
      const data = await adminApi.getModules();
      const found = data.find((m: ModuleRecord) => m.id === moduleId);
      if (!found) {
        toast.error('Modul nicht gefunden');
        navigate('/admin');
        return;
      }
      setModule(found as ModuleRecord);
      if (!found.enabled) {
        toast.error('Modul ist deaktiviert');
        navigate('/admin');
      }
    } catch (err) {
      toast.error('Fehler beim Laden des Moduls');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setPermissionsConfirmed(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setPermissionsConfirmed(false);
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await adminApi.completeModuleSetup(moduleId!, {
        setupCompleted: true,
      });
      toast.success(`${module?.name} wurde erfolgreich eingerichtet!`);
      navigate('/admin/module');
    } catch (err) {
      toast.error('Fehler beim Speichern der Setup-Daten');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-container">Wird geladen...</div>;
  }

  if (!module) {
    return <div className="page-container">Modul nicht gefunden</div>;
  }

  const isLastStep = currentStep === steps.length - 1;

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin')} style={{ marginBottom: 12 }}>
          <ArrowLeft size={14} /> Zurück zur Administration
        </button>
        <h1 className="page-title">{module.name}</h1>
        <p className="page-subtitle">Modul-Einrichtung</p>
      </div>

      <div className="flex gap-8">
        <div style={{ width: 280, flexShrink: 0 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{
              padding: '24px',
              background: 'linear-gradient(160deg, rgba(31, 41, 55, 0.98), rgba(15, 23, 42, 0.96))',
              color: 'white',
              textAlign: 'center',
              borderBottom: `2px solid ${primaryColor}`,
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>{moduleIcon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>{module.name}</h3>
              <p style={{ fontSize: 12, opacity: 0.9 }}>{module.description}</p>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Schritte ({currentStep + 1} von {steps.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {steps.map((step, idx) => (
                  <div
                    key={step.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: idx === currentStep ? 'var(--color-primary-muted)' : 'transparent',
                      border: idx === currentStep ? '1px solid var(--color-primary)' : '1px solid var(--border-color)',
                      fontSize: 12,
                      color: idx === currentStep ? 'var(--color-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onClick={() => setCurrentStep(idx)}
                  >
                    {idx < currentStep && <CheckCircle size={14} style={{ display: 'inline', marginRight: 6 }} />}
                    {idx >= currentStep && <div style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', background: 'currentColor', textAlign: 'center', lineHeight: '14px', fontSize: 10, color: 'white', marginRight: 6 }}>{idx + 1}</div>}
                    {(step as any).title || step.id}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="card">
            <AnimatePresence mode="wait">
              {currentStepId === 'permissions' && (
                <motion.div key="permissions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="section-title mb-4">Berechtigungen für {module.name}</h3>
                  <div className="text-sm text-muted mb-4">
                    Die Applikation fragt folgende Berechtigungen für dieses Modul an. Bitte prüfen und bestätigen.
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {(moduleConfig as any)?.permissions?.map((permission: any) => (
                      <div key={permission.id} style={{ padding: 12, background: 'var(--bg-surface-2)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>{permission.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>{permission.description}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          Begründung: {permission.reason}
                        </div>
                      </div>
                    ))}
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      marginBottom: 10,
                      border: `1px solid ${permissionsConfirmed ? 'var(--color-primary)' : '#dc2626'}`,
                      background: permissionsConfirmed ? 'var(--color-primary-muted)' : 'rgba(220, 38, 38, 0.08)',
                      borderRadius: 10,
                      padding: '12px 14px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={permissionsConfirmed}
                      onChange={(e) => setPermissionsConfirmed(e.target.checked)}
                      style={{
                        position: 'absolute',
                        opacity: 0,
                        pointerEvents: 'none',
                        width: 1,
                        height: 1,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 6,
                        border: permissionsConfirmed ? '1px solid var(--color-primary)' : '1px solid #dc2626',
                        background: permissionsConfirmed ? 'var(--color-primary)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: 14,
                        fontWeight: 700,
                        lineHeight: 1,
                        flexShrink: 0,
                      }}
                    >
                      {permissionsConfirmed ? '✓' : ''}
                    </span>
                    <span style={{ userSelect: 'none', fontWeight: 600 }}>Ich habe die angeforderten Berechtigungen geprüft und stimme zu.</span>
                  </label>
                  {!permissionsConfirmed && (
                    <div style={{ fontSize: 12, color: '#fca5a5', marginBottom: 14 }}>
                      Pflichtfeld: Erst nach Bestätigung wird der Button Weiter aktiviert.
                    </div>
                  )}
                </motion.div>
              )}

              {currentStepId === 'homepage' && (
                <motion.div key="homepage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <HomepageSetup onComplete={() => handleNext()} />
                </motion.div>
              )}

              {!currentStepId && (
                <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                    <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>Setup abgeschlossen!</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                      {module.id === 'homepage' && `Deine Website ist nun konfiguriert. Du kannst die Einstellungen jederzeit in der Modul-Verwaltung ändern.`}
                      {module.id !== 'homepage' && `${module.name} ist nun vollständig eingerichtet und einsatzbereit.`}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border-color)' }}>
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="btn btn-ghost btn-sm"
              >
                <ChevronLeft size={14} /> Zurück
              </button>
              <button
                onClick={isLastStep ? handleComplete : handleNext}
                disabled={currentStepId === 'permissions' && !permissionsConfirmed}
                className="btn btn-primary btn-sm"
              >
                {saving ? 'Speichern...' : isLastStep ? 'Abschließen' : 'Weiter'} <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
