// FloriLAN Frontend � API Client
// Centralized fetch client with JWT auth + auto-refresh

// In development: Vite proxy routes /api -> http://localhost:3001
// In production: set VITE_API_URL to your backend URL
const BASE_URL = import.meta.env.VITE_API_URL || '';



// Simple fetch-based client (no axios needed since we already have deps)
async function apiRequest<T>(
  method: string,
  path: string,
  body?: any,
  options?: { skipAuth?: boolean }
): Promise<T> {
  const token = localStorage.getItem('florilan_access_token');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token && !options?.skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Handle 401 � try refresh
  if (response.status === 401 && !options?.skipAuth) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      const newToken = localStorage.getItem('florilan_access_token');
      headers['Authorization'] = `Bearer ${newToken}`;
      const retry = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (retry.ok) return retry.json();
    }
    // Refresh failed � redirect to login
    localStorage.removeItem('florilan_access_token');
    localStorage.removeItem('florilan_refresh_token');
    window.location.href = '/login';
    throw new Error('Session abgelaufen');
  }

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

async function tryRefreshToken(): Promise<boolean> {
  const refreshToken = localStorage.getItem('florilan_refresh_token');
  if (!refreshToken) return false;

  try {
    const response = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) return false;

    const { accessToken, refreshToken: newRefresh } = await response.json();
    localStorage.setItem('florilan_access_token', accessToken);
    localStorage.setItem('florilan_refresh_token', newRefresh);
    return true;
  } catch {
    return false;
  }
}

// Upload helper (FormData)
export async function apiUpload<T>(path: string, file: File, fieldName = 'file'): Promise<T> {
  const token = localStorage.getItem('florilan_access_token');
  const formData = new FormData();
  formData.append(fieldName, file);

  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
}

export const api = {
  get: <T>(path: string) => apiRequest<T>('GET', path),
  post: <T>(path: string, body?: any) => apiRequest<T>('POST', path, body),
  put: <T>(path: string, body?: any) => apiRequest<T>('PUT', path, body),
  delete: <T>(path: string) => apiRequest<T>('DELETE', path),
  upload: apiUpload,
};

// ������ Auth API ����������������������������������������������������������������������������������������������������������������������������������
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; refreshToken: string; user: any }>('/api/auth/login', { email, password }),

  demoLogin: () =>
    api.post<{ accessToken: string; refreshToken: string; user: any }>('/api/auth/demo-login'),

  demoStatus: () =>
    apiRequest<{ isDemoInstance: boolean }>('GET', '/api/auth/demo-status', undefined, { skipAuth: true }),

  me: () => api.get<any>('/api/auth/me'),

  logout: (refreshToken?: string) =>
    api.post('/api/auth/logout', { refreshToken }),

  setupStatus: () =>
    apiRequest<{ setupComplete: boolean }>('GET', '/api/auth/setup/status', undefined, { skipAuth: true }),

  setupInit: (data: {
    email: string; password: string; displayName: string;
    firstName?: string; lastName?: string;
    organizationName: string; organizationShort: string;
    primaryColor: string; logoUrl?: string;
    ffAgentOrgGuid?: string;
    softwareSystems?: string[];
    demoInstance?: boolean;
  }) => apiRequest<any>('POST', '/api/auth/setup/init', data, { skipAuth: true }),
};

// ������ Admin API ��������������������������������������������������������������������������������������������������������������������������������
export const adminApi = {
  getConfig: () => api.get<Record<string, any>>('/api/admin/config'),
  updateConfig: (data: Record<string, any>) => api.put('/api/admin/config', data),
  demoSeed: () => api.post<{ success: boolean; seeded: { geraete: number; mitglieder: number; integrations: number } }>('/api/admin/demo-seed'),
  
  getModules: () => api.get<any[]>('/api/admin/modules'),
  activatePlugin: (id: string) => api.post(`/api/admin/modules/${id}/activate`),
  deactivatePlugin: (id: string) => api.post(`/api/admin/modules/${id}/deactivate`),
  completeModuleSetup: (id: string, setupData: Record<string, any>) => api.put(`/api/admin/modules/${id}/setup`, { setupData }),
  
  getUsers: () => api.get<any[]>('/api/admin/users'),
  updateUserRoles: (id: string, roles: string[]) => api.put(`/api/admin/users/${id}/roles`, { roles }),
  syncUsers: (providerId: string) => api.post<{ logId: string; status: string }>(`/api/admin/users/sync/${providerId}`),
  getSyncResult: (logId: string) => api.get<{ status: string; users_added: number; users_updated: number; users_deactivated: number; error_message?: string; finished_at?: string }>(`/api/admin/users/sync/${logId}/result`),
  getSyncStatus: () => api.get<Array<{ provider_id: string; status: string; started_at: string; finished_at?: string; users_added: number; users_updated: number; users_deactivated: number; error_message?: string }>>('/api/admin/users/sync/status'),
  
  getAuditLog: (limit?: number) => api.get<any[]>(`/api/admin/audit?limit=${limit || 50}`),

  // Integrationen
  getSoftware: () => api.get<any[]>('/api/admin/software'),
  createSoftware: (data: { software_id: string; software_name: string; config?: Record<string, any> }) =>
    api.post<any>('/api/admin/software', data),
  updateSoftware: (id: string, data: { enabled?: boolean; config?: Record<string, any> }) =>
    api.put<any>(`/api/admin/software/${id}`, data),
  deleteSoftware: (id: string) => api.delete(`/api/admin/software/${id}`),
  getSoftwareFields: (id: string) => api.get<{ fields: any[] }>(`/api/admin/software/${id}/fields`),
  updateSoftwareFields: (id: string, fields: any[]) => api.put(`/api/admin/software/${id}/fields`, { fields }),
  getIntegrations: () => api.get<any[]>('/api/admin/software'),
  createIntegration: (data: { software_id: string; software_name: string; config?: Record<string, any> }) =>
    api.post<any>('/api/admin/software', data),
  updateIntegration: (id: string, data: { enabled?: boolean; config?: Record<string, any> }) =>
    api.put<any>(`/api/admin/software/${id}`, data),
  deleteIntegration: (id: string) => api.delete(`/api/admin/software/${id}`),
  getIntegrationFields: (id: string) => api.get<{ fields: any[] }>(`/api/admin/software/${id}/fields`),
  updateIntegrationFields: (id: string, fields: any[]) => api.put(`/api/admin/software/${id}/fields`, { fields }),
};

// ������ Backup API ������������������������������������������������������������������������������������������������������������������������������
export const backupApi = {
  list: () => api.get<any[]>('/api/backup'),
  trigger: () => api.post<{ backupId: string }>('/api/backup/trigger'),
  getStatus: (id: string) => api.get<any>(`/api/backup/${id}/status`),
  getDownloadUrl: (id: string) => `${BASE_URL}/api/backup/${id}/download`,
};

// ������ Gerätewartung API ����������������������������������������������������������������������������������������������������������������
export const geraetewartApi = {
  getGeraete: (params?: { status?: string; search?: string; limit?: number; offset?: number }) => {
    const q = new URLSearchParams(params as any).toString();
    return api.get<{ data: any[]; total: number }>(`/api/modules/geraetewart/geraete?${q}`);
  },
  getGeraet: (id: string) => api.get<any>(`/api/modules/geraetewart/geraete/${id}`),
  createGeraet: (data: any) => api.post('/api/modules/geraetewart/geraete', data),
  updateGeraet: (id: string, data: any) => api.put(`/api/modules/geraetewart/geraete/${id}`, data),
  getStats: () => api.get<any>('/api/modules/geraetewart/geraete/stats'),
  getKategorien: () => api.get<string[]>('/api/modules/geraetewart/kategorien'),
  getWartung: (_params?: any) => api.get<any[]>('/api/modules/geraetewart/wartung'),
  importSybos: (file: File) => apiUpload('/api/modules/geraetewart/import/sybos', file),
};

// ������ Verwaltung API ����������������������������������������������������������������������������������������������������������������������
export const verwaltungApi = {
  getMitglieder: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return api.get<{ data: any[]; total: number }>(`/api/modules/verwaltung/mitglieder?${q}`);
  },
  getMitglied: (id: string) => api.get<any>(`/api/modules/verwaltung/mitglieder/${id}`),
  createMitglied: (data: any) => api.post('/api/modules/verwaltung/mitglieder', data),
  getStats: () => api.get<any>('/api/modules/verwaltung/mitglieder/stats'),
  getTaetigkeiten: (params?: any) => {
    const q = new URLSearchParams(params || {}).toString();
    return api.get<any[]>(`/api/modules/verwaltung/taetigkeiten?${q}`);
  },
  importTaetigkeiten: (file: File) => apiUpload('/api/modules/verwaltung/import/taetigkeiten', file),
  getStundenAuswertung: (jahr?: number) =>
    api.get<any[]>(`/api/modules/verwaltung/stunden/auswertung?jahr=${jahr || new Date().getFullYear()}`),
};
