import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { useAuthStore, useConfigStore, useModuleStore } from './store';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { LoginPage } from './pages/auth/LoginPage';
import { SetupWizard } from './pages/setup/SetupWizard';
import { AdminModuleSetupPage } from './pages/admin/AdminModuleSetupPage';
import { InternDashboard } from './modules/intern';
import { GeraetewartungDashboard } from './modules/geraetewart';
import { VerwaltungDashboard } from './modules/verwaltung';
import { AdminDashboard, ModuleInitializationPage, ModuleWorkspacePage } from './modules/admin';
import { RedaktionDashboard } from './modules/homepage';
import { PublicWebsite } from './pages/public/PublicWebsite';
import { MitgliedsantragForm } from './pages/public/MitgliedsantragForm';
import { LandingPage } from './pages/landing/LandingPage';
import { authApi, adminApi } from './api/client';

// Protected Route
function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.some(r => (user as any).roles?.includes(r))) {
    return <Navigate to="/intern" replace />;
  }
  return <>{children}</>;
}

// App Layout
function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <main>{children}</main>
      </div>
    </div>
  );
}

// Module-Guarded Route
function ModuleRoute({ moduleId, children }: { moduleId: string; children: React.ReactNode }) {
  const { isEnabled } = useModuleStore();
  if (!isEnabled(moduleId)) {
    return (
      <div className="page-container">
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
          <h2 style={{ marginBottom: 8 }}>Modul nicht aktiviert</h2>
          <p className="text-muted">Dieses Modul ist noch nicht aktiv. Aktiviere es im Admin-Bereich unter „Modul".</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function App() {
  const { isDarkMode, config, updateConfig } = useConfigStore();
  const { setUser, logout } = useAuthStore();
  const { setModules } = useModuleStore();
  const [setupComplete, setSetupComplete] = useState<boolean | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', config.primaryColor);
    document.documentElement.style.setProperty('--color-primary-dark', adjustColor(config.primaryColor, -20));
    document.documentElement.style.setProperty('--color-primary-light', adjustColor(config.primaryColor, 20));
    document.documentElement.style.setProperty('--color-primary-muted', `${config.primaryColor}1a`);
    document.documentElement.style.setProperty('--color-primary-border', `${config.primaryColor}40`);
    document.documentElement.style.setProperty('--shadow-primary', `0 4px 20px ${config.primaryColor}40`);
    document.title = `${config.organizationShortName} · FloriLAN`;
  }, [config.primaryColor, config.organizationShortName]);

  // Bootstrap: check setup status, then load user + modules
  useEffect(() => {
    async function initialize() {
      try {
        // Check if setup is complete
        const { setupComplete: isComplete } = await authApi.setupStatus();
        setSetupComplete(isComplete);

        if (!isComplete) {
          setIsInitializing(false);
          return;
        }

        // Try to restore session
        const token = localStorage.getItem('florilan_access_token');
        if (token) {
          try {
            const user = await authApi.me();
            setUser(user);

            // Load modules
            const modules = await adminApi.getModules();
            setModules(modules);

            // Sync config from backend
            const backendConfig = await adminApi.getConfig();
            if (backendConfig.organization_name) {
              updateConfig({
                organizationName: backendConfig.organization_name as string,
                organizationShortName: backendConfig.organization_short as string,
                primaryColor: backendConfig.primary_color as string,
                logoUrl: backendConfig.logo_url as string,
              });
            }
          } catch {
            logout(); // Token invalid
          }
        }
      } catch {
        // Backend not available - allow offline-ish operation
        setSetupComplete(true);
      } finally {
        setIsInitializing(false);
      }
    }
    initialize();
  }, []);

  // Loading screen
  if (isInitializing) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-base)', flexDirection: 'column', gap: 16,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: `${config.primaryColor}20`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26,
        }}>🔥</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>FloriLAN wird geladen...</div>
      </div>
    );
  }

  // Setup Wizard (first run)
  if (setupComplete === false) {
    return (
      <>
        <Toaster position="top-right" />
        <SetupWizard />
      </>
    );
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: isDarkMode ? '#1a1a1a' : 'white',
            color: isDarkMode ? '#f0f0f0' : '#111',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            fontSize: '14px',
          },
        }}
      />
      <Routes>
        {/* Public Website */}
        <Route path="/" element={<PublicWebsite />} />
        <Route path="/platform" element={<LandingPage />} />
        <Route path="/antrag" element={<MitgliedsantragForm />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route path="/intern/*" element={
          <ProtectedRoute>
            <AppLayout>
              <ModuleRoute moduleId="intern">
                <InternDashboard />
              </ModuleRoute>
            </AppLayout>
          </ProtectedRoute>
        } />

        <Route path="/geraetewartung/*" element={
          <ProtectedRoute>
            <AppLayout>
              <ModuleRoute moduleId="geraetewart">
                <GeraetewartungDashboard />
              </ModuleRoute>
            </AppLayout>
          </ProtectedRoute>
        } />

        <Route path="/verwaltung/*" element={
          <ProtectedRoute>
            <AppLayout>
              <ModuleRoute moduleId="verwaltung">
                <VerwaltungDashboard />
              </ModuleRoute>
            </AppLayout>
          </ProtectedRoute>
        } />

        <Route path="/admin/*" element={
          <ProtectedRoute roles={['admin']}>
            <AppLayout>
              <Routes>
                <Route path="module/:moduleId/setup" element={<AdminModuleSetupPage />} />
                <Route path="module/:moduleId" element={<ModuleWorkspacePage />} />
                <Route path="modules/:moduleId/setup" element={<AdminModuleSetupPage />} />
                <Route path="modules/:moduleId" element={<ModuleWorkspacePage />} />
                <Route path="setup/modules" element={<ModuleInitializationPage />} />
                <Route path="index" element={<Navigate to="allgemein" replace />} />
                <Route path="allgemein" element={<AdminDashboard section="general" />} />
                <Route path="design" element={<AdminDashboard section="design" />} />
                <Route path="module" element={<AdminDashboard section="modules" />} />
                <Route path="integration" element={<AdminDashboard section="integration" />} />
                <Route path="backup" element={<AdminDashboard section="backup" />} />
                <Route path="benutzer-rechte" element={<AdminDashboard section="users" />} />
                <Route path="demo" element={<AdminDashboard section="demo" />} />
                <Route path="*" element={<Navigate to="allgemein" replace />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        } />

        <Route path="/redaktion/*" element={
          <ProtectedRoute roles={['admin', 'redakteur']}>
            <AppLayout>
              <ModuleRoute moduleId="homepage">
                <RedaktionDashboard />
              </ModuleRoute>
            </AppLayout>
          </ProtectedRoute>
        } />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

// Helper to adjust color brightness
function adjustColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

export default App;
