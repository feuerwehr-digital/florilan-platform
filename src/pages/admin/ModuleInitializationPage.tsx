import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Check, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../api/client';
import { HomepageSetup } from '../../modules/homepage';

interface Module {
  id: string;
  name: string;
  description: string;
  version: string;
  is_core: boolean;
  enabled: boolean;
  activated_at: string | null;
  icon: string;
  color: string;
  sort_order: number;
}

type SetupStep = 'module-list' | 'setup-active';

export function ModuleInitializationPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<SetupStep>('module-list');
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [initializedModules, setInitializedModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getModules();
      setModules(data.filter(m => m.enabled && !m.is_core));
      // Load initialized modules from localStorage
      const stored = localStorage.getItem('florilan_initialized_modules');
      if (stored) {
        setInitializedModules(new Set(JSON.parse(stored)));
      }
    } catch (err) {
      toast.error('Fehler beim Laden der Module');
    } finally {
      setLoading(false);
    }
  };

  const handleModuleSetup = (module: Module) => {
    setActiveModule(module);
    setStep('setup-active');
  };

  const handleSetupComplete = (moduleId: string) => {
    const updated = new Set(initializedModules);
    updated.add(moduleId);
    setInitializedModules(updated);
    localStorage.setItem('florilan_initialized_modules', JSON.stringify([...updated]));
    setStep('module-list');
    setActiveModule(null);
    toast.success(`✅ ${modules.find(m => m.id === moduleId)?.name} initialisiert!`);
  };

  const uninitializedModules = modules.filter(m => !initializedModules.has(m.id));
  const allInitialized = uninitializedModules.length === 0;

  if (loading) {
    return (
      <div className="page-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px' }}>
          <Loader2 className="animate-spin" size={24} color="white" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <AnimatePresence mode="wait">
        {/* Step 1: Module List */}
        {step === 'module-list' && (
          <motion.div
            key="module-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="page-header">
              <h1 className="page-title">Module initialisieren</h1>
              <p className="page-subtitle">
                Richte deine aktivierten Module ein. Jedes Modul erfordert eine Basis-Konfiguration.
              </p>
            </div>

            {allInitialized && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  padding: '40px',
                  borderRadius: 16,
                  background: 'rgba(34, 197, 94, 0.1)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  textAlign: 'center',
                  marginBottom: 32,
                }}
              >
                <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
                <h3 style={{ color: 'white', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                  Alle Module initialisiert!
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, marginBottom: 16 }}>
                  Dein FloriLAN-System ist bereit. Du kannst nun alle Module im Admin-Dashboard verwalten.
                </p>
                <a
                  href="/admin"
                  style={{
                    display: 'inline-block',
                    padding: '10px 20px',
                    borderRadius: 8,
                    background: '#22c55e',
                    color: 'white',
                    textDecoration: 'none',
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  Zum Admin-Dashboard
                </a>
              </motion.div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {modules.map((module, idx) => {
                const isInitialized = initializedModules.has(module.id);

                return (
                  <motion.div
                    key={module.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    style={{
                      padding: 20,
                      borderRadius: 16,
                      background: isInitialized
                        ? 'rgba(34, 197, 94, 0.1)'
                        : 'rgba(255,255,255,0.05)',
                      border: isInitialized
                        ? '1px solid rgba(34, 197, 94, 0.3)'
                        : '1px solid rgba(255,255,255,0.1)',
                      cursor: isInitialized ? 'default' : 'pointer',
                      transition: 'all 0.2s',
                      position: 'relative',
                    }}
                    whileHover={!isInitialized ? { scale: 1.02, y: -4 } : {}}
                  >
                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                      <div style={{
                        fontSize: 32,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 48,
                      }}>
                        {module.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          color: 'white',
                          fontWeight: 600,
                          fontSize: 16,
                          marginBottom: 2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}>
                          {module.name}
                          {isInitialized && <Check size={16} color="#22c55e" />}
                        </div>
                        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, lineHeight: 1.4 }}>
                          {module.description}
                        </div>
                      </div>
                    </div>

                    {/* Status */}
                    <div style={{
                      padding: '12px 10px',
                      borderRadius: 10,
                      background: isInitialized
                        ? 'rgba(34, 197, 94, 0.15)'
                        : 'rgba(249, 115, 22, 0.15)',
                      border: `1px solid ${isInitialized ? 'rgba(34, 197, 94, 0.3)' : 'rgba(249, 115, 22, 0.3)'}`,
                      marginBottom: 16,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 12,
                      color: isInitialized ? '#22c55e' : '#f97316',
                      fontWeight: 500,
                    }}>
                      {isInitialized ? (
                        <>
                          <Check size={14} /> Initialisiert
                        </>
                      ) : (
                        <>
                          <AlertCircle size={14} /> Noch nicht initialisiert
                        </>
                      )}
                    </div>

                    {/* Action Button */}
                    {!isInitialized && (
                      <button
                        onClick={() => handleModuleSetup(module)}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: 8,
                          background: 'rgba(59, 130, 246, 0.2)',
                          border: '1px solid rgba(59, 130, 246, 0.3)',
                          color: '#3b82f6',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: 12,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(59, 130, 246, 0.3)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)';
                        }}
                      >
                        <ChevronRight size={14} /> Einrichten
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Step 2: Setup Active Module */}
        {step === 'setup-active' && activeModule && (
          <motion.div
            key="setup-active"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div style={{ marginBottom: 32 }}>
              <button
                onClick={() => setStep('module-list')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  fontSize: 14,
                  marginBottom: 16,
                  textDecoration: 'underline',
                }}
              >
                ← Zurück zur Module-Übersicht
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div style={{ fontSize: 32 }}>{activeModule.icon}</div>
                <div>
                  <h1 style={{ color: 'white', fontSize: 28, fontWeight: 700, margin: 0 }}>
                    {activeModule.name} einrichten
                  </h1>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, margin: '4px 0 0' }}>
                    {activeModule.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              {activeModule.id === 'homepage' && (
                <HomepageSetup
                    onComplete={() => {
                      handleSetupComplete(activeModule.id);
                    }}
                />
              )}

              {/* Other modules would go here */}
              {activeModule.id !== 'homepage' && (
                <div style={{ padding: '40px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
                  <p style={{ fontSize: 14 }}>{activeModule.name} Setup kommt bald 🔜</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
