import { useEffect, useMemo, useState } from 'react';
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

type SetupStep = {
  id: string;
  label?: string;
  description?: string;
  componentId?: string;
  title?: string;
  section?: string;
};

type ModulePermission = {
  id: string;
  title: string;
  accessType: 'Nur Lesen' | 'Lesen und Schreiben' | 'Administrativ';
  reason: string;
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
    const hasMojibake = /[�]|ðŸ|Ò|Ã|Â|Ê|Õ/.test(maybeKeyword);
    if (maybeKeyword === 'Globe' || maybeKeyword === 'Settings' || maybeKeyword === 'Users' || maybeKeyword === 'Wrench' || maybeKeyword === 'ClipboardList' || maybeKeyword === 'Shirt' || maybeKeyword === 'Wind') {
      return MODULE_ICON_FALLBACK[moduleId ?? ''] || '❌';
    }
    if (hasMojibake) {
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
  const [permissionsGatePassed, setPermissionsGatePassed] = useState(false);
  const [permissionContinueAttempted, setPermissionContinueAttempted] = useState(false);
  const [homepageSetupData, setHomepageSetupData] = useState<Record<string, any> | null>(null);

  const setupProgressKey = moduleId ? `florilan.module.setup.progress.${moduleId}` : null;

  const moduleConfig = moduleId ? getModuleConfig(moduleId) : undefined;
  const defaultSteps: SetupStep[] = [
    { id: 'welcome', label: 'Start', description: 'Willkommen im Modul-Onboarding' },
    { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestätigen' },
    { id: 'done', label: 'Fertig', description: 'Einrichtung abschließen' },
  ];

  const steps = moduleConfig?.setupSteps && moduleConfig.setupSteps.length > 0
    ? (moduleConfig.setupSteps as SetupStep[])
    : defaultSteps;
  const currentStepObj = steps[currentStep];
  const currentStepId = currentStepObj?.id || currentStepObj?.section;
  const currentStepLabel = currentStepObj?.label || currentStepObj?.title || currentStepObj?.id || 'Schritt';
  const permissionsStepIndex = steps.findIndex((step) => (step.id || step.section) === 'permissions');
  const homepageSetupStepIndex = steps.findIndex(
    (step) => (step.id || step.section) === 'setup' || (step.id || step.section) === 'homepage' || step.componentId === 'HomepageSetup',
  );
  const permissions = (moduleConfig?.requiredPermissions ?? []) as ModulePermission[];

  const isHomepageSetupStep = useMemo(() => {
    if (!module || module.id !== 'homepage') return false;
    const componentId = currentStepObj?.componentId;
    return currentStepId === 'setup' || currentStepId === 'homepage' || componentId === 'HomepageSetup';
  }, [module, currentStepId, currentStepObj]);

  const moduleIcon = normalizeModuleIcon(moduleConfig?.icon || module?.icon, moduleId);
  const primaryColor = normalizePrimaryColor(config.primaryColor);

  useEffect(() => {
    loadModule();
  }, [moduleId]);

  useEffect(() => {
    if (!setupProgressKey) return;

    try {
      const raw = localStorage.getItem(setupProgressKey);
      if (!raw) {
        setPermissionsConfirmed(false);
        setPermissionsGatePassed(false);
        setPermissionContinueAttempted(false);
        setCurrentStep(0);
        setHomepageSetupData(null);
        return;
      }

      const parsed = JSON.parse(raw) as {
        currentStep?: number;
        permissionsConfirmed?: boolean;
        permissionsGatePassed?: boolean;
        homepageSetupData?: Record<string, any> | null;
      };

      const safeStep = Math.max(0, Math.min(steps.length - 1, Number(parsed.currentStep ?? 0)));
      setCurrentStep(safeStep);
      setPermissionsConfirmed(Boolean(parsed.permissionsConfirmed));
      setPermissionsGatePassed(Boolean(parsed.permissionsGatePassed));
      setPermissionContinueAttempted(false);
      setHomepageSetupData(parsed.homepageSetupData ?? null);
    } catch {
      setPermissionsConfirmed(false);
      setPermissionsGatePassed(false);
      setPermissionContinueAttempted(false);
      setCurrentStep(0);
      setHomepageSetupData(null);
    }
  }, [setupProgressKey, steps.length]);

  useEffect(() => {
    if (!setupProgressKey || loading) return;

    const payload = {
      currentStep,
      permissionsConfirmed,
      permissionsGatePassed,
      homepageSetupData,
    };

    try {
      localStorage.setItem(setupProgressKey, JSON.stringify(payload));
    } catch {
      // Ignore storage failures.
    }
  }, [setupProgressKey, loading, currentStep, permissionsConfirmed, permissionsGatePassed, homepageSetupData]);

  useEffect(() => {
    if (currentStepId !== 'permissions') {
      setPermissionContinueAttempted(false);
    }
  }, [currentStepId]);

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
    if (currentStepId === 'permissions' && !permissionsConfirmed) {
      setPermissionContinueAttempted(true);
      return;
    }

    if (currentStepId === 'permissions' && permissionsConfirmed) {
      setPermissionsGatePassed(true);
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setPermissionContinueAttempted(false);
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
        onboardingCompletedAt: new Date().toISOString(),
        homepage: homepageSetupData,
      });
      if (setupProgressKey) {
        try {
          localStorage.removeItem(setupProgressKey);
        } catch {
          // Ignore storage cleanup failures.
        }
      }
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

  const stepTitle = (step: SetupStep) => step.label || step.title || step.id;
  const isLastStep = currentStep === steps.length - 1;
  const disableNext = isHomepageSetupStep && !homepageSetupData;
  const showPermissionError = currentStepId === 'permissions' && !permissionsConfirmed && permissionContinueAttempted;

  const canNavigateToStep = (targetIndex: number) => {
    if (targetIndex <= currentStep) return true;

    const requiresPermissions = permissionsStepIndex >= 0 && targetIndex > permissionsStepIndex;
    if (requiresPermissions && !permissionsGatePassed && !permissionsConfirmed) {
      return false;
    }

    const requiresHomepageSetup = isHomepageSetupStep && homepageSetupStepIndex >= 0 && targetIndex > homepageSetupStepIndex;
    if (requiresHomepageSetup && !homepageSetupData) {
      return false;
    }

    return true;
  };

  const handleStepClick = (targetIndex: number) => {
    if (!canNavigateToStep(targetIndex)) {
      if (permissionsStepIndex >= 0 && targetIndex > permissionsStepIndex && !permissionsGatePassed && !permissionsConfirmed) {
        setCurrentStep(permissionsStepIndex);
        setPermissionContinueAttempted(true);
        toast.error('Bitte bestätige zuerst die Berechtigungen.');
        return;
      }

      if (isHomepageSetupStep && homepageSetupStepIndex >= 0 && targetIndex > homepageSetupStepIndex && !homepageSetupData) {
        toast.error('Bitte schließe zuerst die Website-Konfiguration ab.');
        return;
      }
      return;
    }

    setCurrentStep(targetIndex);
  };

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

            <div style={{ padding: '18px 16px 20px' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Schritte ({currentStep + 1} von {steps.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {steps.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    style={{
                      padding: '10px 10px',
                      borderRadius: 10,
                      background: idx === currentStep ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.08)',
                      border: idx === currentStep ? '1px solid rgba(148, 163, 184, 0.45)' : '1px solid rgba(148, 163, 184, 0.18)',
                      fontSize: 12,
                      color: idx === currentStep ? 'var(--text-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                    onClick={() => handleStepClick(idx)}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: '50%', border: idx <= currentStep ? '1px solid rgba(148, 163, 184, 0.65)' : '1px solid rgba(148, 163, 184, 0.28)', background: idx < currentStep ? 'rgba(148, 163, 184, 0.55)' : 'transparent', color: idx < currentStep ? 'white' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                      {idx < currentStep ? <CheckCircle size={11} /> : <span style={{ fontSize: 10, fontWeight: 700 }}>{idx + 1}</span>}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: idx === currentStep ? 700 : 600, color: idx === currentStep ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{stepTitle(step)}</div>
                      {step.description && (
                        <div style={{ fontSize: 11, marginTop: 2, color: 'var(--text-muted)', lineHeight: 1.25 }}>
                          {step.description}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="card">
            <AnimatePresence mode="wait">
              {currentStepId === 'welcome' && (
                <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="section-title mb-4">Willkommen bei {module.name}</h3>
                  <p className="text-sm text-muted mb-4">
                    Dieser Assistent führt dich durch alle wichtigen Schritte, damit dein Modul sofort einsatzbereit ist.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                    <div style={{ padding: 12, border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--bg-surface-2)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>1. Überblick</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Wir starten mit dem Modul-Überblick und prüfen den Kontext.</div>
                    </div>
                    <div style={{ padding: 12, border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--bg-surface-2)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>2. Zugriffe</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Benötigte Berechtigungen werden transparent erklärt.</div>
                    </div>
                    <div style={{ padding: 12, border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--bg-surface-2)' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>3. Einrichtung</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Du konfigurierst das Modul in einem geführten Flow.</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStepId === 'permissions' && (
                <motion.div key="permissions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="section-title mb-4">Berechtigungen für {module.name}</h3>
                  <div className="text-sm text-muted mb-4">
                    Die Applikation fragt folgende Berechtigungen für dieses Modul an. Bitte prüfen und bestätigen.
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {permissions.map((permission) => (
                      <div key={permission.id} style={{ padding: 12, background: 'var(--bg-surface-2)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>{permission.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>Zugriff: {permission.accessType}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          Begründung: {permission.reason}
                        </div>
                      </div>
                    ))}

                    {permissions.length === 0 && (
                      <div style={{ padding: 12, background: 'var(--bg-surface-2)', borderRadius: 8, border: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: 12 }}>
                        Für dieses Modul sind keine zusätzlichen Berechtigungen erforderlich.
                      </div>
                    )}
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      marginBottom: 10,
                      border: `1px solid ${permissionsConfirmed ? 'var(--color-primary)' : showPermissionError ? '#dc2626' : 'var(--border-color)'}`,
                      background: permissionsConfirmed ? 'var(--color-primary-muted)' : showPermissionError ? 'rgba(220, 38, 38, 0.08)' : 'var(--bg-surface-2)',
                      borderRadius: 10,
                      padding: '12px 14px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={permissionsConfirmed}
                      onChange={(e) => {
                        setPermissionsConfirmed(e.target.checked);
                        setPermissionsGatePassed(e.target.checked);
                        if (e.target.checked) {
                          setPermissionContinueAttempted(false);
                        }
                      }}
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
                        border: permissionsConfirmed ? '1px solid var(--color-primary)' : showPermissionError ? '1px solid #dc2626' : '1px solid var(--border-color)',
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
                  {showPermissionError && (
                    <div style={{ fontSize: 12, color: '#fca5a5', marginBottom: 14 }}>
                      Pflichtfeld: Erst nach Bestätigung wird der Button Weiter aktiviert.
                    </div>
                  )}
                </motion.div>
              )}

              {isHomepageSetupStep && (
                <motion.div key="homepage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <HomepageSetup
                    allowSectionEditing={false}
                    onComplete={(homepageConfig: Record<string, any>) => {
                      setHomepageSetupData(homepageConfig);
                      toast.success('Homepage-Konfiguration gespeichert');
                      if (currentStep < steps.length - 1) {
                        setCurrentStep(currentStep + 1);
                      }
                    }}
                  />
                </motion.div>
              )}

              {currentStepId === 'done' && (
                <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                    <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>Setup abgeschlossen!</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                      {module.id === 'homepage' && `Deine Website ist nun konfiguriert. Du kannst die Einstellungen jederzeit in der Modul-Verwaltung ändern.`}
                      {module.id !== 'homepage' && `${module.name} ist nun vollständig eingerichtet und einsatzbereit.`}
                    </p>

                    {module.id === 'homepage' && homepageSetupData && (
                      <div style={{ textAlign: 'left', maxWidth: 520, margin: '0 auto', padding: 12, border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--bg-surface-2)' }}>
                        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Zusammenfassung</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Template: {homepageSetupData.templateName || homepageSetupData.templateId}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Sektionen: {homepageSetupData.sections?.length ?? 0}</div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {!['welcome', 'permissions', 'done'].includes(String(currentStepId)) && !isHomepageSetupStep && (
                <motion.div key="generic" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <h3 className="section-title mb-4">{currentStepLabel}</h3>
                  <p className="text-sm text-muted mb-4">
                    Dieser Schritt wird in der aktuellen Version als Assistenten-Schritt geführt und kann direkt abgeschlossen werden.
                  </p>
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
                disabled={disableNext}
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
