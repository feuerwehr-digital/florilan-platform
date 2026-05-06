import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, ChevronRight, ChevronLeft, Check, Eye, EyeOff,
  Globe, Users, Wrench, ClipboardList, Shirt, Wind,
  Shield, Server, Database, Building2, Palette, User,
  Bug, RotateCcw, X, Sun, Moon,
} from 'lucide-react';
import { authApi } from '../../api/client';
import { useConfigStore } from '../../store';
import { IntegrationPicker } from '../../modules/integrations/IntegrationPicker';
import { getRecommendedModules } from '../../modules/integrations/catalog';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 'welcome', label: 'Willkommen', icon: Flame },
  { id: 'software', label: 'Integrationen', icon: Server },
  { id: 'organization', label: 'Organisation', icon: Building2 },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'admin', label: 'Administrator', icon: User },
  { id: 'modules', label: 'Module', icon: Database },
  { id: 'done', label: 'Fertig', icon: Check },
];

interface SetupData {
  organizationName: string;
  organizationShort: string;
  logoUrl: string;
  primaryColor: string;
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  ffAgentOrgGuid: string;
  softwareSystems: string[];
  modules: string[];
  demoInstance: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
interface SetupWizardProps {}

const AVAILABLE_MODULES = [
  { id: 'homepage',    name: 'Homepage',         desc: 'Öffentliche Website & CMS',         icon: Globe,         color: '#10B981', recommended: true  },
  { id: 'intern',      name: 'Mitgliederbereich', desc: 'Internes Dashboard für alle',        icon: Users,         color: '#3B82F6', recommended: true  },
  { id: 'geraetewart', name: 'Gerätewartung',     desc: 'Fahrzeuge, Geräte, SyBOS',           icon: Wrench,        color: '#F59E0B', recommended: true  },
  { id: 'verwaltung',  name: 'Verwaltung',         desc: 'Mitglieder, Stunden, Zertifikate',   icon: ClipboardList, color: '#8B5CF6', recommended: true  },
  { id: 'kleiderwart', name: 'Kleiderwart',        desc: 'Schutzkleidung & Ausrüstung',        icon: Shirt,         color: '#EC4899', recommended: false },
  { id: 'atemschutz',  name: 'Atemschutz',         desc: 'AGT, G26-Prüfungen',                 icon: Wind,          color: '#06B6D4', recommended: false },
];

const SETUP_CACHE_KEY = 'florilan_setup_wizard_v2';
const NO_SOFTWARE_ID = 'no-software';

const DEFAULT_SETUP_DATA: SetupData = {
  organizationName: '',
  organizationShort: '',
  logoUrl: '',
  primaryColor: '#CC0000',
  displayName: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  ffAgentOrgGuid: '',
  softwareSystems: [],
  modules: ['homepage', 'intern', 'geraetewart', 'verwaltung'],
  demoInstance: false,
};

function hasMeaningfulSetupProgress(data: SetupData): boolean {
  return !!(
    data.organizationName.trim() ||
    data.organizationShort.trim() ||
    data.logoUrl.trim() ||
    data.displayName.trim() ||
    data.firstName.trim() ||
    data.lastName.trim() ||
    data.email.trim() ||
    data.password.trim() ||
    data.confirmPassword.trim() ||
    data.ffAgentOrgGuid.trim() ||
    data.softwareSystems.length > 0 ||
    data.modules.length !== DEFAULT_SETUP_DATA.modules.length ||
    data.modules.some((moduleId, index) => moduleId !== DEFAULT_SETUP_DATA.modules[index])
  );
}

const FF_AGENT_LOGO_PREFIX = 'https://www.ff-agent.com/app/assets/orglogo';

function getFFAgentLogoUrl(orgGuid: string): string {
  return `${FF_AGENT_LOGO_PREFIX}?orgGuid=${encodeURIComponent(orgGuid)}&width=200&height=200`;
}

function clampStep(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.min(STEPS.length - 1, Math.floor(numeric)));
}

function normalizeSetupData(value: Partial<SetupData> | undefined): SetupData {
  if (!value) return DEFAULT_SETUP_DATA;
  return {
    ...DEFAULT_SETUP_DATA,
    ...value,
    softwareSystems: Array.isArray(value.softwareSystems)
      ? value.softwareSystems.filter((e): e is string => typeof e === 'string')
      : [],
    modules: Array.isArray(value.modules)
      ? value.modules.filter((e): e is string => typeof e === 'string')
      : DEFAULT_SETUP_DATA.modules,
  };
}

function loadPersistedSetupState(): { step: number; data: SetupData } | null {
  try {
    const raw = localStorage.getItem(SETUP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { step?: unknown; data?: Partial<SetupData> };
    const data = normalizeSetupData(parsed.data);
    const persistedStep = clampStep(parsed.step);
    const softwareStepIndex = STEPS.findIndex(s => s.id === 'software');
    const needsSoftwareSelection = data.softwareSystems.length === 0;
    let step = hasMeaningfulSetupProgress(data) ? persistedStep : 0;
    const doneStepIndex = STEPS.length - 1;
    if (step >= doneStepIndex) step = Math.max(0, doneStepIndex - 1);
    if (needsSoftwareSelection && softwareStepIndex >= 0 && step > softwareStepIndex) {
      step = softwareStepIndex;
    }
    return { step, data };
  } catch {
    return null;
  }
}

export function SetupWizard({}: SetupWizardProps) {
  const { isDarkMode, toggleDarkMode } = useConfigStore();

  // Apply data-theme to document root so CSS variables switch correctly
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const persistedState = loadPersistedSetupState();
  const [step, setStep] = useState(() => persistedState?.step ?? 0);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [reportEmail, setReportEmail] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [reportContext, setReportContext] = useState('');
  const [data, setData] = useState<SetupData>(() => persistedState?.data ?? DEFAULT_SETUP_DATA);
  const softwareStepIndex = STEPS.findIndex(s => s.id === 'software');

  const s = (key: keyof SetupData, value: any) =>
    setData(prev => ({ ...prev, [key]: value }));

  useEffect(() => {
    try {
      if (step >= STEPS.length - 1) { localStorage.removeItem(SETUP_CACHE_KEY); return; }
      localStorage.setItem(SETUP_CACHE_KEY, JSON.stringify({ step, data }));
    } catch { /* ignore */ }
  }, [step, data]);

  useEffect(() => {
    if (softwareStepIndex < 0) return;
    if (step > softwareStepIndex && data.softwareSystems.length === 0) setStep(softwareStepIndex);
  }, [step, softwareStepIndex, data.softwareSystems.length]);

  const clearSetupCache = () => { try { localStorage.removeItem(SETUP_CACHE_KEY); } catch { /* ignore */ } };

  const restartSetup = () => {
    clearSetupCache();
    setData(DEFAULT_SETUP_DATA);
    setStep(0);
    setIsSubmitting(false);
    toast.success('Setup wurde zurückgesetzt.');
  };

  const openErrorModal = () => {
    setReportContext(`URL: ${window.location.pathname} | Schritt: ${step + 1}/${STEPS.length}`);
    setShowErrorModal(true);
  };

  const submitErrorReport = () => {
    if (!reportMessage.trim()) { toast.error('Bitte beschreibe den Fehler.'); return; }
    const payload = { time: new Date().toISOString(), email: reportEmail.trim() || undefined, message: reportMessage.trim(), context: reportContext };
    try {
      const key = 'florilan_error_reports';
      const current = JSON.parse(localStorage.getItem(key) || '[]');
      localStorage.setItem(key, JSON.stringify([...current, payload]));
    } catch { /* ignore */ }
    setShowErrorModal(false);
    setReportEmail(''); setReportMessage(''); setReportContext('');
    toast.success('Fehler gespeichert. Danke für dein Feedback!');
  };

  const toggleModule = (id: string) => {
    s('modules', data.modules.includes(id)
      ? data.modules.filter(m => m !== id)
      : [...data.modules, id]);
  };

  const toggleSoftware = (id: string) => {
    if (id === NO_SOFTWARE_ID) {
      s('softwareSystems', data.softwareSystems.includes(NO_SOFTWARE_ID) ? [] : [NO_SOFTWARE_ID]);
      return;
    }
    if (data.softwareSystems.includes(id)) {
      s('softwareSystems', data.softwareSystems.filter(sys => sys !== id));
      return;
    }
    s('softwareSystems', [...data.softwareSystems.filter(sys => sys !== NO_SOFTWARE_ID), id]);
  };

  useEffect(() => {
    const usesFFAgent = data.softwareSystems.includes('ff-agent');
    const orgGuid = data.ffAgentOrgGuid.trim();
    if (!usesFFAgent || !orgGuid) return;
    const computedLogo = getFFAgentLogoUrl(orgGuid);
    const currentLogo = data.logoUrl.trim();
    const mayReplace = !currentLogo || currentLogo.startsWith(FF_AGENT_LOGO_PREFIX);
    if (mayReplace && currentLogo !== computedLogo) s('logoUrl', computedLogo);
  }, [data.softwareSystems, data.ffAgentOrgGuid]);

  // Use catalog-driven recommended modules
  const recommendedModules = getRecommendedModules(
    data.softwareSystems.filter(id => id !== NO_SOFTWARE_ID)
  );

  const applyRecommendedModules = () => {
    if (recommendedModules.length === 0) return;
    s('modules', Array.from(new Set([...data.modules, ...recommendedModules])));
  };

  const canNext = () => {
    switch (step) {
      case 0: return true;
      case 1: return data.softwareSystems.length > 0;
      case 2: return !!(data.organizationName.trim() && data.organizationShort.trim());
      case 3: return !!data.primaryColor;
      case 4: return !!(data.email && data.password && data.password === data.confirmPassword && data.displayName && data.password.length >= 8);
      case 5: return data.modules.length > 0;
      default: return true;
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      const result = await authApi.setupInit({
        email: data.email,
        password: data.password,
        displayName: data.displayName,
        firstName: data.firstName || undefined,
        lastName: data.lastName || undefined,
        organizationName: data.organizationName,
        organizationShort: data.organizationShort,
        primaryColor: data.primaryColor,
        logoUrl: data.logoUrl || undefined,
        ffAgentOrgGuid: data.ffAgentOrgGuid || undefined,
        softwareSystems: data.softwareSystems,
        demoInstance: data.demoInstance,
      });
      localStorage.setItem('florilan_access_token', result.accessToken);
      localStorage.setItem('florilan_refresh_token', result.refreshToken);
      toast.success('🔥 FloriLAN eingerichtet! Willkommen!');
      clearSetupCache();
      setStep(6);
      setTimeout(() => { window.location.href = '/admin'; }, 2500);
    } catch (err: any) {
      toast.error(err.message || 'Setup fehlgeschlagen');
    } finally {
      setIsSubmitting(false);
    }
  };

  const primary = data.primaryColor || '#CC0000';

  // ── Theme-adaptive tokens ─────────────────────────────────────────────────
  const bg = isDarkMode
    ? 'linear-gradient(135deg, #0f0f1a 0%, #1a0a0a 50%, #0f0f1a 100%)'
    : 'radial-gradient(ellipse at 30% 20%, rgba(204,0,0,0.10) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(180,0,0,0.06) 0%, transparent 60%), #f0f0f0';

  const cardBg     = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.82)';
  const cardBorder = isDarkMode ? '1px solid rgba(255,255,255,0.10)' : '1px solid rgba(0,0,0,0.08)';
  const cardShadow = isDarkMode
    ? '0 20px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)'
    : '0 20px 80px rgba(0,0,0,0.10), 0 0 0 1px rgba(255,255,255,0.9)';

  const textPrimary = isDarkMode ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.85)';
  const textMuted   = isDarkMode ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)';
  const textSubtle  = isDarkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)';

  const inputBg     = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const inputBorder = isDarkMode ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.12)';

  const tileBg     = isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
  const tileBorder = isDarkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.07)';

  const stepDoneBg      = primary;
  const stepActiveBg    = isDarkMode ? `${primary}30` : `${primary}18`;
  const stepInactiveBg  = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const stepInactiveBdr = isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.10)';
  const connActive      = primary;
  const connInactive    = isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const logoSrc = isDarkMode
    ? '/logos/florilan-logo-white-text.png'
    : '/logos/florilan-logo-red-text.png';

  const navBackBg  = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const navBackBdr = isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.10)';

  const fabBg    = isDarkMode ? 'rgba(20,20,20,0.85)' : 'rgba(255,255,255,0.90)';
  const fabColor = isDarkMode ? 'white' : 'rgba(0,0,0,0.75)';
  const fabBdr   = isDarkMode ? '1px solid rgba(255,255,255,0.25)' : '1px solid rgba(0,0,0,0.12)';

  const modalBg        = isDarkMode ? '#181818' : '#ffffff';
  const modalBdr       = isDarkMode ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(0,0,0,0.10)';
  const modalTextMuted = isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.55)';
  const modalLabel     = isDarkMode ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.65)';
  const modalInputBg   = isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const modalInputBdr  = isDarkMode ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(0,0,0,0.12)';

  return (
    <div style={{
      minHeight: '100vh',
      background: bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'Inter, -apple-system, sans-serif',
      transition: 'background 0.4s',
    }}>

      {/* ── Dark/Light toggle ── */}
      <button
        onClick={toggleDarkMode}
        title={isDarkMode ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln'}
        style={{
          position: 'fixed', top: 16, right: 16, zIndex: 1100,
          width: 40, height: 40, borderRadius: '50%',
          background: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
          border: isDarkMode ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(0,0,0,0.10)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.2s', backdropFilter: 'blur(8px)',
        }}
      >
        {isDarkMode
          ? <Sun size={16} color="rgba(255,255,255,0.75)" />
          : <Moon size={16} color="rgba(0,0,0,0.55)" />
        }
      </button>

      <div style={{ width: '100%', maxWidth: 680 }}>

        {/* ── Logo ── */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ marginBottom: 24 }}>
            <img src={logoSrc} alt="FloriLAN" style={{ height: 56, margin: '0 auto', display: 'block' }} />
          </div>
          <div style={{ color: textSubtle, fontSize: 12, marginTop: 2, textTransform: 'uppercase', letterSpacing: '2px' }}>
            Feuerwehrverwaltung
          </div>
          <div style={{ color: textSubtle, fontSize: 13, marginTop: 4 }}>
            Erst-Einrichtung · Schritt {step + 1} von {STEPS.length}
          </div>
        </div>

        {/* ── Progress Steps ── */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 40 }}>
          {STEPS.map((st, i) => (
            <div key={st.id} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: i < step ? stepDoneBg : i === step ? stepActiveBg : stepInactiveBg,
                border: `2px solid ${i <= step ? primary : stepInactiveBdr}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.3s',
              }}>
                {i < step
                  ? <Check size={14} color="white" />
                  : <st.icon size={13} color={i === step ? primary : (isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.25)')} />
                }
              </div>
              {i < STEPS.length - 1 && (
                <div style={{
                  width: 24, height: 2,
                  background: i < step ? connActive : connInactive,
                  transition: 'background 0.3s',
                }} />
              )}
            </div>
          ))}
        </div>

        {/* ── Card ── */}
        <div style={{
          background: cardBg,
          backdropFilter: 'blur(20px)',
          border: cardBorder,
          borderRadius: 24,
          padding: '40px',
          boxShadow: cardShadow,
          transition: 'background 0.4s, border-color 0.4s, box-shadow 0.4s',
        }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >

              {/* ── Step 0: Welcome ── */}
              {step === 0 && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>🔥</div>
                  <h2 style={{ color: textPrimary, fontSize: 26, fontWeight: 700, marginBottom: 12 }}>
                    Willkommen bei FloriLAN
                  </h2>
                  <p style={{ color: textMuted, fontSize: 15, lineHeight: 1.7, marginBottom: 32 }}>
                    Die modulare Digitalplattform für Feuerwehren.<br />
                    Dieser Assistent führt dich durch die Erst-Einrichtung.<br />
                    Es dauert nur ca. <strong style={{ color: primary }}>3 Minuten</strong>.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
                    {[
                      { icon: Shield,   label: 'Kostenlos & Open Source' },
                      { icon: Database, label: 'Deine Daten, dein Server' },
                      { icon: Globe,    label: 'Für jede Feuerwehr' },
                    ].map(({ icon: Icon, label }) => (
                      <div key={label} style={{
                        padding: '16px 12px', borderRadius: 12,
                        background: tileBg, border: tileBorder, textAlign: 'center',
                      }}>
                        <Icon size={20} color={primary} style={{ marginBottom: 8 }} />
                        <div style={{ color: textMuted, fontSize: 11, lineHeight: 1.4 }}>{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Demo-Instanz toggle */}
                  <button
                    type="button"
                    onClick={() => setData(d => ({ ...d, demoInstance: !d.demoInstance }))}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '14px 16px', borderRadius: 12,
                      background: data.demoInstance
                        ? (isDarkMode ? 'rgba(204,0,0,0.12)' : 'rgba(204,0,0,0.07)')
                        : tileBg,
                      border: data.demoInstance ? '1px solid rgba(204,0,0,0.35)' : tileBorder,
                      cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ color: textPrimary, fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
                        Demo-Instanz aktivieren
                      </div>
                      <div style={{ color: textMuted, fontSize: 11, lineHeight: 1.4 }}>
                        Ermöglicht den "Demo starten"-Button auf der Login-Seite für Präsentationen
                      </div>
                    </div>
                    <div style={{
                      flexShrink: 0, marginLeft: 16, width: 40, height: 22, borderRadius: 11,
                      background: data.demoInstance ? primary : (isDarkMode ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'),
                      position: 'relative', transition: 'background 0.2s',
                    }}>
                      <div style={{
                        position: 'absolute', top: 3, left: data.demoInstance ? 21 : 3,
                        width: 16, height: 16, borderRadius: '50%', background: 'white',
                        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                      }} />
                    </div>
                  </button>
                </div>
              )}

              {/* ── Step 1: Integrations ── */}
              {step === 1 && (
                <div>
                  <h2 style={{ color: textPrimary, fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                    Welche Software nutzt ihr?
                  </h2>
                  <p style={{ color: textMuted, fontSize: 14, marginBottom: 20 }}>
                    Wähle die Systeme, die eure Feuerwehr bereits nutzt. FloriLAN bereitet passende Integrationen und Modulvorschläge vor.
                  </p>

                  <IntegrationPicker
                    selectedIds={data.softwareSystems}
                    onToggle={toggleSoftware}
                    isDarkMode={isDarkMode}
                  />

                  {data.softwareSystems.includes('ff-agent') && (
                    <div style={{
                      marginTop: 16, padding: '14px 16px', borderRadius: 14,
                      background: tileBg, border: tileBorder,
                    }}>
                      <div style={{ color: textMuted, fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        FF-Agent erkannt
                      </div>
                      <label style={{ display: 'block', color: textMuted, fontSize: 12, marginBottom: 6 }}>
                        orgGuid (optional, für automatisches Feuerwehr-Logo)
                      </label>
                      <input
                        type="text"
                        value={data.ffAgentOrgGuid}
                        onChange={e => s('ffAgentOrgGuid', e.target.value)}
                        placeholder="682384e6-ca22-4644-96fa-e728dd699109"
                        style={{
                          width: '100%', padding: '10px 12px', borderRadius: 10,
                          background: inputBg, border: inputBorder,
                          color: textPrimary, fontSize: 13, outline: 'none', boxSizing: 'border-box',
                        }}
                      />
                      {!!data.ffAgentOrgGuid.trim() && (
                        <div style={{ marginTop: 8, color: textMuted, fontSize: 12, wordBreak: 'break-all' }}>
                          Logo-URL: {getFFAgentLogoUrl(data.ffAgentOrgGuid.trim())}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── Step 2: Organization ── */}
              {step === 2 && (
                <div>
                  <h2 style={{ color: textPrimary, fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                    Deine Feuerwehr
                  </h2>
                  <p style={{ color: textMuted, fontSize: 14, marginBottom: 28 }}>
                    Wie heißt deine Feuerwehr?
                  </p>
                  {[
                    { key: 'organizationName',  label: 'Vollständiger Name',       placeholder: 'Freiwillige Feuerwehr Musterstadt' },
                    { key: 'organizationShort', label: 'Kürzel / Kurzbezeichnung', placeholder: 'FF-M' },
                    { key: 'logoUrl',           label: 'Logo-URL (optional)',       placeholder: 'https://ihre-feuerwehr.de/logo.png' },
                  ].map(field => (
                    <div key={field.key} style={{ marginBottom: 16 }}>
                      <label style={{ display: 'block', color: textMuted, fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={(data as any)[field.key]}
                        onChange={e => s(field.key as keyof SetupData, e.target.value)}
                        placeholder={field.placeholder}
                        style={{
                          width: '100%', padding: '12px 16px', borderRadius: 10,
                          background: inputBg, border: inputBorder,
                          color: textPrimary, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  ))}
                  {data.softwareSystems.includes('ff-agent') && data.ffAgentOrgGuid.trim() && (
                    <div style={{ marginTop: 8, color: textMuted, fontSize: 12 }}>
                      Logo wurde aus FF-Agent orgGuid vorbereitet. Du kannst die URL hier weiterhin frei ändern.
                    </div>
                  )}
                </div>
              )}

              {/* ── Step 3: Design ── */}
              {step === 3 && (
                <div>
                  <h2 style={{ color: textPrimary, fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                    Design & Branding
                  </h2>
                  <p style={{ color: textMuted, fontSize: 14, marginBottom: 28 }}>
                    Wähle die Hauptfarbe deiner Feuerwehr
                  </p>
                  <div style={{ marginBottom: 24 }}>
                    <label style={{ display: 'block', color: textMuted, fontSize: 12, fontWeight: 600, marginBottom: 12, textTransform: 'uppercase' }}>
                      Primärfarbe
                    </label>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
                      {['#CC0000', '#E63946', '#D62828', '#023E8A', '#0077B6', '#1A936F', '#FF6B35'].map(color => (
                        <button
                          key={color}
                          onClick={() => s('primaryColor', color)}
                          style={{
                            width: 40, height: 40, borderRadius: 10, background: color,
                            border: data.primaryColor === color ? '3px solid white' : '2px solid transparent',
                            cursor: 'pointer', transition: 'transform 0.15s',
                            transform: data.primaryColor === color ? 'scale(1.15)' : 'scale(1)',
                          }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <input
                        type="color"
                        value={data.primaryColor}
                        onChange={e => s('primaryColor', e.target.value)}
                        style={{ width: 48, height: 40, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent' }}
                      />
                      <input
                        type="text"
                        value={data.primaryColor}
                        onChange={e => s('primaryColor', e.target.value)}
                        style={{
                          flex: 1, padding: '10px 14px', borderRadius: 8,
                          background: inputBg, border: inputBorder,
                          color: textPrimary, fontSize: 13, outline: 'none',
                        }}
                      />
                    </div>
                  </div>
                  {/* Preview */}
                  <div style={{
                    padding: 20, borderRadius: 12,
                    background: tileBg, border: tileBorder,
                  }}>
                    <div style={{ color: textMuted, fontSize: 11, marginBottom: 12, textTransform: 'uppercase' }}>Vorschau</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: 12, background: `${data.primaryColor}20`,
                        border: `2px solid ${data.primaryColor}40`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Flame size={22} color={data.primaryColor} />
                      </div>
                      <div>
                        <div style={{ color: textPrimary, fontWeight: 700, fontSize: 15 }}>{data.organizationShort || 'FF-M'} Digital</div>
                        <img src="/logos/florilan-logo-white-text.png" alt="FloriLAN" style={{ height: 14, width: 'auto', marginTop: 4, opacity: 0.9 }} />
                      </div>
                      <button style={{
                        marginLeft: 'auto', padding: '8px 18px', borderRadius: 8,
                        background: data.primaryColor, color: 'white', fontSize: 13, fontWeight: 600,
                        border: 'none', cursor: 'pointer',
                      }}>
                        Primär-Button
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 4: Admin Account ── */}
              {step === 4 && (
                <div>
                  <h2 style={{ color: textPrimary, fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                    Administrator-Account
                  </h2>
                  <p style={{ color: textMuted, fontSize: 14, marginBottom: 28 }}>
                    Der erste Account hat vollen Admin-Zugriff
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    {[
                      { key: 'firstName', label: 'Vorname',   placeholder: 'Max' },
                      { key: 'lastName',  label: 'Nachname',  placeholder: 'Mustermann' },
                    ].map(field => (
                      <div key={field.key}>
                        <label style={{ display: 'block', color: textMuted, fontSize: 11, fontWeight: 600, marginBottom: 5, textTransform: 'uppercase' }}>
                          {field.label}
                        </label>
                        <input
                          type="text"
                          value={(data as any)[field.key]}
                          onChange={e => s(field.key as keyof SetupData, e.target.value)}
                          placeholder={field.placeholder}
                          style={{
                            width: '100%', padding: '11px 14px', borderRadius: 8,
                            background: inputBg, border: inputBorder,
                            color: textPrimary, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  {[
                    { key: 'displayName', label: 'Anzeigename',    placeholder: 'Max Mustermann',              type: 'text'  },
                    { key: 'email',       label: 'E-Mail-Adresse', placeholder: 'admin@ihre-feuerwehr.de',     type: 'email' },
                  ].map(field => (
                    <div key={field.key} style={{ marginBottom: 12 }}>
                      <label style={{ display: 'block', color: textMuted, fontSize: 11, fontWeight: 600, marginBottom: 5, textTransform: 'uppercase' }}>
                        {field.label}
                      </label>
                      <input
                        type={field.type}
                        value={(data as any)[field.key]}
                        onChange={e => s(field.key as keyof SetupData, e.target.value)}
                        placeholder={field.placeholder}
                        style={{
                          width: '100%', padding: '11px 14px', borderRadius: 8,
                          background: inputBg, border: inputBorder,
                          color: textPrimary, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  ))}
                  {[
                    { key: 'password',        label: 'Passwort (min. 8 Zeichen)' },
                    { key: 'confirmPassword', label: 'Passwort bestätigen' },
                  ].map(field => (
                    <div key={field.key} style={{ marginBottom: 12 }}>
                      <label style={{ display: 'block', color: textMuted, fontSize: 11, fontWeight: 600, marginBottom: 5, textTransform: 'uppercase' }}>
                        {field.label}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={(data as any)[field.key]}
                          onChange={e => s(field.key as keyof SetupData, e.target.value)}
                          style={{
                            width: '100%', padding: '11px 44px 11px 14px', borderRadius: 8,
                            background: inputBg,
                            border: field.key === 'confirmPassword' && data.confirmPassword && data.password !== data.confirmPassword
                              ? '1px solid #ef4444' : inputBorder,
                            color: textPrimary, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                          }}
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: textMuted }}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {field.key === 'confirmPassword' && data.confirmPassword && data.password !== data.confirmPassword && (
                        <div style={{ color: '#ef4444', fontSize: 11, marginTop: 4 }}>Passwörter stimmen nicht überein</div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* ── Step 5: Modules ── */}
              {step === 5 && (
                <div>
                  <h2 style={{ color: textPrimary, fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                    Module aktivieren
                  </h2>
                  <p style={{ color: textMuted, fontSize: 14, marginBottom: 28 }}>
                    Wähle die Bereiche, die du nutzen möchtest. Du kannst jederzeit mehr aktivieren.
                  </p>
                  {recommendedModules.length > 0 && (
                    <div style={{
                      marginBottom: 18, padding: '14px 16px', borderRadius: 14,
                      background: tileBg, border: tileBorder,
                    }}>
                      <div style={{ color: textMuted, fontSize: 12, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Empfohlene Module aus deiner Softwareauswahl
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                        {recommendedModules.map(moduleId => (
                          <span key={moduleId} style={{
                            padding: '6px 10px', borderRadius: 999,
                            background: `${primary}18`, border: `1px solid ${primary}30`,
                            color: textPrimary, fontSize: 12,
                          }}>
                            {moduleId}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={applyRecommendedModules}
                        style={{
                          padding: '10px 14px', borderRadius: 10,
                          background: primary, border: 'none', color: 'white',
                          fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        Empfohlene Module übernehmen
                      </button>
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {AVAILABLE_MODULES.map(mod => {
                      const isActive = data.modules.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          onClick={() => toggleModule(mod.id)}
                          style={{
                            padding: '14px 16px', borderRadius: 12, textAlign: 'left',
                            background: isActive ? `${mod.color}12` : tileBg,
                            border: `1.5px solid ${isActive ? mod.color + '60' : (isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)')}`,
                            cursor: 'pointer', transition: 'all 0.2s', position: 'relative',
                          }}
                        >
                          {mod.recommended && !isActive && (
                            <div style={{
                              position: 'absolute', top: 8, right: 8, fontSize: 9, fontWeight: 700,
                              background: `${mod.color}30`, color: mod.color,
                              padding: '2px 6px', borderRadius: 4, textTransform: 'uppercase',
                            }}>Empfohlen</div>
                          )}
                          {isActive && (
                            <div style={{
                              position: 'absolute', top: 8, right: 8,
                              width: 18, height: 18, borderRadius: '50%', background: mod.color,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <Check size={10} color="white" />
                            </div>
                          )}
                          <mod.icon size={18} color={mod.color} style={{ marginBottom: 8 }} />
                          <div style={{ color: textPrimary, fontWeight: 600, fontSize: 13 }}>{mod.name}</div>
                          <div style={{ color: textMuted, fontSize: 11, marginTop: 2 }}>{mod.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Step 6: Done ── */}
              {step === 6 && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  >
                    <div style={{
                      width: 80, height: 80, borderRadius: '50%', margin: '0 auto 24px',
                      background: `${primary}20`, border: `2px solid ${primary}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Check size={36} color={primary} />
                    </div>
                  </motion.div>
                  <h2 style={{ color: textPrimary, fontSize: 26, fontWeight: 700, marginBottom: 12 }}>
                    FloriLAN ist bereit! 🔥
                  </h2>
                  <p style={{ color: textMuted, fontSize: 15 }}>
                    Du wirst jetzt zu deinem Dashboard weitergeleitet...
                  </p>
                  <button
                    onClick={() => { window.location.href = '/admin'; }}
                    style={{
                      marginTop: 24, padding: '12px 24px', borderRadius: 12,
                      background: primary, border: 'none',
                      color: 'white', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                      boxShadow: `0 6px 24px ${primary}40`,
                    }}
                  >
                    Jetzt zum Dashboard gehen
                  </button>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Navigation ── */}
        {step < 6 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            <button
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '12px 24px', borderRadius: 12,
                background: navBackBg, border: navBackBdr,
                color: step === 0 ? textSubtle : textPrimary,
                fontSize: 14, fontWeight: 500, cursor: step === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronLeft size={16} /> Zurück
            </button>

            {step === 5 ? (
              <button
                onClick={handleFinish}
                disabled={!canNext() || isSubmitting}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '12px 32px', borderRadius: 12,
                  background: canNext() ? primary : (isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'),
                  border: 'none', color: 'white',
                  fontSize: 14, fontWeight: 600, cursor: canNext() ? 'pointer' : 'not-allowed',
                  boxShadow: canNext() ? `0 4px 20px ${primary}40` : 'none',
                }}
              >
                {isSubmitting ? 'Wird eingerichtet...' : '🔥 FloriLAN starten'}
              </button>
            ) : (
              <button
                onClick={() => setStep(Math.min(6, step + 1))}
                disabled={!canNext()}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '12px 28px', borderRadius: 12,
                  background: canNext() ? primary : (isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'),
                  border: 'none', color: 'white',
                  fontSize: 14, fontWeight: 600, cursor: canNext() ? 'pointer' : 'not-allowed',
                  boxShadow: canNext() ? `0 4px 20px ${primary}40` : 'none',
                  transition: 'all 0.2s',
                }}
              >
                Weiter <ChevronRight size={16} />
              </button>
            )}
          </div>
        )}

        {/* ── FAB buttons ── */}
        <div style={{ position: 'fixed', right: 20, bottom: 20, display: 'flex', gap: 10, zIndex: 1200 }}>
          <button
            onClick={openErrorModal}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 14px', borderRadius: 10,
              border: `1px solid ${primary}66`,
              background: fabBg, color: fabColor,
              cursor: 'pointer', fontSize: 13, fontWeight: 600,
            }}
          >
            <Bug size={15} /> Fehler melden
          </button>
          <button
            onClick={restartSetup}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 14px', borderRadius: 10,
              border: fabBdr, background: fabBg, color: fabColor,
              cursor: 'pointer', fontSize: 13, fontWeight: 600,
            }}
          >
            <RotateCcw size={15} /> Setup neustarten
          </button>
        </div>

        {/* ── Error modal ── */}
        {showErrorModal && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1300, padding: 16,
          }}>
            <div style={{
              width: '100%', maxWidth: 560, borderRadius: 16,
              border: modalBdr, background: modalBg, color: textPrimary, padding: 18,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h3 style={{ margin: 0, fontSize: 18, color: textPrimary }}>Fehler melden</h3>
                <button
                  onClick={() => setShowErrorModal(false)}
                  style={{ background: 'transparent', border: 'none', color: modalTextMuted, cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>
              <p style={{ color: modalTextMuted, fontSize: 13, marginTop: 0 }}>
                Beschreibe bitte kurz, was passiert ist.
              </p>
              <label style={{ display: 'block', fontSize: 12, color: modalLabel, marginBottom: 6 }}>E-Mail (optional)</label>
              <input
                type="email"
                value={reportEmail}
                onChange={e => setReportEmail(e.target.value)}
                placeholder="name@feuerwehr.de"
                style={{
                  width: '100%', boxSizing: 'border-box', marginBottom: 12,
                  padding: '10px 12px', borderRadius: 10,
                  border: modalInputBdr, background: modalInputBg, color: textPrimary,
                }}
              />
              <label style={{ display: 'block', fontSize: 12, color: modalLabel, marginBottom: 6 }}>Fehlerbeschreibung</label>
              <textarea
                value={reportMessage}
                onChange={e => setReportMessage(e.target.value)}
                placeholder="Was hast du gemacht? Was ist stattdessen passiert?"
                rows={5}
                style={{
                  width: '100%', boxSizing: 'border-box', marginBottom: 12,
                  padding: '10px 12px', borderRadius: 10,
                  border: modalInputBdr, background: modalInputBg, color: textPrimary,
                  resize: 'vertical',
                }}
              />
              <label style={{ display: 'block', fontSize: 12, color: modalLabel, marginBottom: 6 }}>Kontext</label>
              <input
                type="text"
                value={reportContext}
                onChange={e => setReportContext(e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box', marginBottom: 16,
                  padding: '10px 12px', borderRadius: 10,
                  border: modalInputBdr, background: modalInputBg, color: textPrimary,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  onClick={() => setShowErrorModal(false)}
                  style={{
                    padding: '10px 14px', borderRadius: 10,
                    border: modalInputBdr, background: 'transparent', color: textPrimary, cursor: 'pointer',
                  }}
                >
                  Abbrechen
                </button>
                <button
                  onClick={submitErrorReport}
                  style={{
                    padding: '10px 14px', borderRadius: 10,
                    border: 'none', background: primary, color: 'white',
                    cursor: 'pointer', fontWeight: 700,
                  }}
                >
                  Senden
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
