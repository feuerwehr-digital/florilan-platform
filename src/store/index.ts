import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppConfig, User } from '../types';

// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
// App Config Store (from local config, synced with backend)
// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
const DEFAULT_CONFIG: AppConfig = {
  organizationName: 'FloriLAN',
  organizationShortName: 'FF',
  primaryColor: '#CC0000',
  logoUrl: '/logos/florilan-logo-red-text.png',
  domains: {
    public: '',
    intern: '',
    geraetewartung: '',
    verwaltung: '',
    admin: '',
    redaktion: '',
  },
  azure: {
    clientId: '',
    tenantId: '',
    redirectUri: window.location.origin,
  },
  ffAgent: {
    enabled: false,
    apiUrl: 'https://api.service.ff-agent.com/v1/WebService/',
    webApiToken: '',
    webApiKey: '',
    accessToken: '',
  },
  mpFeuerUrl: 'https://mpfeuer-vp.webservices.mpsoft4u.info/muenchen/index/',
};

interface ConfigState {
  config: AppConfig;
  isDarkMode: boolean;
  updateConfig: (partial: Partial<AppConfig>) => void;
  toggleDarkMode: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      config: DEFAULT_CONFIG,
      isDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      updateConfig: (partial) =>
        set((state) => ({
          config: { ...state.config, ...partial },
        })),
      toggleDarkMode: () =>
        set((state) => ({ isDarkMode: !state.isDarkMode })),
    }),
    { name: 'fw-digital-config' }
  )
);

// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
// Auth Store (API-backed)
// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  accessToken: localStorage.getItem('florilan_access_token'),
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setLoading: (isLoading) => set({ isLoading }),
  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('florilan_access_token', accessToken);
    localStorage.setItem('florilan_refresh_token', refreshToken);
    set({ accessToken });
  },
  logout: () => {
    localStorage.removeItem('florilan_access_token');
    localStorage.removeItem('florilan_refresh_token');
    set({ user: null, isAuthenticated: false, accessToken: null });
  },
}));

// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
// Module Store (which modules are enabled)
// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
interface ModuleRecord {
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

interface ModuleState {
  modules: ModuleRecord[];
  isLoaded: boolean;
  setModules: (modules: ModuleRecord[]) => void;
  isEnabled: (id: string) => boolean;
  toggleModule: (id: string, enabled: boolean) => void;
}

export const useModuleStore = create<ModuleState>()((set, get) => ({
  modules: [],
  isLoaded: false,
  setModules: (modules) => set({ modules, isLoaded: true }),
  isEnabled: (id) => get().modules.find(m => m.id === id)?.enabled ?? false,
  toggleModule: (id, enabled) =>
    set(state => ({
      modules: state.modules.map(m => m.id === id ? { ...m, enabled } : m)
    })),
}));

// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
// Incidents Store (FF-Agent)
// ���������������������������������������������������������������������������������������������������������������������������������������������������������������������������
import type { Incident, VehicleStatus } from '../types';

interface IncidentsState {
  incidents: Incident[];
  vehicleStatuses: VehicleStatus[];
  lastFetch: string | null;
  setIncidents: (incidents: Incident[]) => void;
  setVehicleStatuses: (statuses: VehicleStatus[]) => void;
  setLastFetch: (time: string) => void;
}

export const useIncidentsStore = create<IncidentsState>()((set) => ({
  incidents: [],
  vehicleStatuses: [],
  lastFetch: null,
  setIncidents: (incidents) => set({ incidents }),
  setVehicleStatuses: (vehicleStatuses) => set({ vehicleStatuses }),
  setLastFetch: (lastFetch) => set({ lastFetch }),
}));
