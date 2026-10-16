/**
 * URIEL OS — API Client Service
 * Compatible avec le backend Django REST Framework et le serveur d'aperçu Express.
 */

import { ConstructionMilestone, User, UserPermissions, UserRole, OrganizationCode } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const ACCESS_TOKEN_KEY = 'uriel_access_token';
const REFRESH_TOKEN_KEY = 'uriel_refresh_token';
const FIGURE_TOKEN_KEY = 'uriel_figure_token';

export type ManagedAccountInput = {
  name: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  organizationCode: OrganizationCode;
  phone: string;
  location: string;
  status: User['status'];
  password?: string;
  accessCode?: string;
  avatarFile?: File;
  permissions: Omit<UserPermissions, 'canManageUsers'>;
};

export type ProfileUpdateInput = {
  name: string;
  email: string;
  phone: string;
  location: string;
  password?: string;
  avatarFile?: File;
};

type ApiList<T> = T[] | { results?: T[] };

type LoginResponse = {
  access: string;
  refresh: string;
  user: User;
};

function setSession(access: string, refresh: string) {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, access);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, refresh);
}

function getAccessToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

function expireSession() {
  apiClient.logout();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('uriel:session-expired'));
  }
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload === 'object' && payload !== null) {
    const error = payload as Record<string, unknown>;
    if (typeof error.detail === 'string') return error.detail;
    return Object.values(error).flatMap(value => Array.isArray(value) ? value : [value])
      .filter((value): value is string => typeof value === 'string')
      .join(' ');
  }
  return 'Une erreur est survenue lors de la requête.';
}

async function request<T>(path: string, options: RequestInit = {}, authenticated = true): Promise<T> {
  const makeHeaders = () => {
    const headers = new Headers(options.headers);
    if (authenticated) {
      const access = getAccessToken();
      if (access) headers.set('Authorization', `Bearer ${access}`);
      const figureToken = sessionStorage.getItem(FIGURE_TOKEN_KEY);
      if (figureToken) headers.set('X-Uriel-Figure-Token', figureToken);
    }
    if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return headers;
  };

  let response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers: makeHeaders() });
  if (authenticated && response.status === 401) {
    const refresh = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (refresh) {
      const refreshResponse = await fetch(`${API_BASE_URL}/api/v1/accounts/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      const tokens = refreshResponse.ok ? await refreshResponse.json() : null;
      if (tokens?.access) {
        setSession(tokens.access, tokens.refresh || refresh);
        response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers: makeHeaders() });
      }
    }
    if (response.status === 401) {
      expireSession();
    }
  }
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(getErrorMessage(payload));
  return payload as T;
}

async function fetchProtectedFile(path: string): Promise<Response> {
  const makeHeaders = () => {
    const headers = new Headers();
    const access = getAccessToken();
    if (access) headers.set('Authorization', `Bearer ${access}`);
    return headers;
  };

  let response = await fetch(`${API_BASE_URL}${path}`, { headers: makeHeaders() });
  if (response.status === 401) {
    const refresh = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (refresh) {
      const refreshed = await fetch(`${API_BASE_URL}/api/v1/accounts/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      const tokens = refreshed.ok ? await refreshed.json() : null;
      if (tokens?.access) {
        setSession(tokens.access, tokens.refresh || refresh);
        response = await fetch(`${API_BASE_URL}${path}`, { headers: makeHeaders() });
      }
    }
    if (response.status === 401) {
      expireSession();
    }
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(getErrorMessage(payload));
  }
  return response;
}

function makeAccountFormData(input: ManagedAccountInput): FormData {
  const body = new FormData();
  body.append('name', input.name);
  body.append('email', input.email);
  body.append('role', input.role);
  body.append('roleTitle', input.roleTitle);
  body.append('organizationCode', input.organizationCode);
  body.append('phone', input.phone);
  body.append('location', input.location);
  body.append('status', input.status);
  body.append('permissions', JSON.stringify(input.permissions));
  if (input.password) body.append('password', input.password);
  if (input.accessCode) body.append('accessCode', input.accessCode);
  if (input.avatarFile) body.append('avatarFile', input.avatarFile);
  return body;
}

function makeProfileFormData(input: ProfileUpdateInput): FormData {
  const body = new FormData();
  body.append('name', input.name);
  body.append('email', input.email.trim().toLowerCase());
  body.append('phone', input.phone);
  body.append('location', input.location);
  if (input.password) body.append('password', input.password);
  if (input.avatarFile) body.append('avatarFile', input.avatarFile);
  return body;
}

export const apiClient = {
  async get<T>(path: string): Promise<T> {
    return request<T>(path);
  },

  async list<T>(path: string): Promise<T[]> {
    const collected: T[] = [];
    let page = 1;
    while (true) {
      const separator = path.includes('?') ? '&' : '?';
      const response = await request<ApiList<T> & { next?: string | null }>(`${path}${separator}page=${page}`);
      if (Array.isArray(response)) {
        collected.push(...response);
        return collected;
      }
      collected.push(...(response.results || []));
      if (!response.next) return collected;
      page += 1;
    }
  },

  async create<T>(path: string, value: object): Promise<T> {
    return request<T>(path, { method: 'POST', body: JSON.stringify(value) });
  },

  async update<T>(path: string, id: string, value: object): Promise<T> {
    return request<T>(`${path}${id}/`, { method: 'PATCH', body: JSON.stringify(value) });
  },

  async remove(path: string, id: string): Promise<void> {
    await request<void>(`${path}${id}/`, { method: 'DELETE' });
  },

  async resolveAttentionItem(id: string): Promise<void> {
    await request(`/api/v1/crm/attention-items/${id}/resolve/`, { method: 'POST' });
  },

  async addInteraction(contactId: string, value: object) {
    return request('/api/v1/crm/contacts/' + contactId + '/add_interaction/', {
      method: 'POST',
      body: JSON.stringify(value),
    });
  },

  async updateOpportunityStage(id: string, stage: string) {
    return request(`/api/v1/crm/opportunities/${id}/update_stage/`, {
      method: 'PATCH',
      body: JSON.stringify({ stage }),
    });
  },

  async markPaymentPaid(id: string, amountEur: number, paymentMethod: string) {
    return request(`/api/v1/finance/schedules/${id}/mark_as_paid/`, {
      method: 'POST',
      body: JSON.stringify({ amount_eur: amountEur, payment_method: paymentMethod }),
    });
  },

  async uploadDocument(value: {
    title: string;
    category: string;
    contactId?: string;
    programId?: string;
    notes?: string;
    file: File;
  }) {
    const body = new FormData();
    body.append('title', value.title);
    body.append('category', value.category);
    body.append('file', value.file);
    body.append('notes', value.notes || '');
    if (value.contactId) body.append('contactId', value.contactId);
    if (value.programId) body.append('programId', value.programId);
    return request('/api/v1/documents/vault/', { method: 'POST', body });
  },

  async uploadMilestonePhoto(milestoneId: string, file: File, caption: string): Promise<ConstructionMilestone> {
    const body = new FormData();
    body.append('file', file);
    body.append('caption', caption);
    return request(`/api/v1/operations/milestones/${milestoneId}/photos/`, {
      method: 'POST',
      body,
    });
  },

  async getMilestonePhotoUrl(path: string): Promise<string> {
    const response = await fetchProtectedFile(path);
    return URL.createObjectURL(await response.blob());
  },

  async removeMilestonePhoto(milestoneId: string, photoId: string): Promise<void> {
    await request(`/api/v1/operations/milestones/${milestoneId}/photos/${photoId}/`, {
      method: 'DELETE',
    });
  },

  async downloadDocument(id: string, fileName: string) {
    const path = `/api/v1/documents/vault/${id}/download/`;
    const makeHeaders = () => new Headers({ Authorization: `Bearer ${getAccessToken() || ''}` });
    let response = await fetch(`${API_BASE_URL}${path}`, { headers: makeHeaders() });
    if (response.status === 401) {
      const refresh = sessionStorage.getItem(REFRESH_TOKEN_KEY);
      if (refresh) {
        const refreshed = await fetch(`${API_BASE_URL}/api/v1/accounts/auth/refresh/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh }),
        });
        const tokens = refreshed.ok ? await refreshed.json() : null;
        if (tokens?.access) {
          setSession(tokens.access, tokens.refresh || refresh);
          response = await fetch(`${API_BASE_URL}${path}`, { headers: makeHeaders() });
        } else {
          apiClient.logout();
        }
      }
    }
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(getErrorMessage(payload));
    }
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  },

  async verifyDocument(id: string, status: 'VALIDE_CONFORME' | 'REJETE', verifiedBy: string) {
    return request(`/api/v1/documents/vault/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ verificationStatus: status, verifiedBy }),
    });
  },

  async login(email: string, password: string): Promise<User> {
    const response = await request<LoginResponse>('/api/v1/accounts/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    }, false);
    setSession(response.access, response.refresh);
    return response.user;
  },

  async getCurrentUser(): Promise<User> {
    return request<User>('/api/v1/accounts/me/');
  },

  async updateCurrentUserProfile(input: ProfileUpdateInput): Promise<User> {
    return request<User>('/api/v1/accounts/me/profile/', {
      method: 'PATCH',
      body: makeProfileFormData(input),
    });
  },

  async getUsers(): Promise<User[]> {
    const response = await request<{ results?: User[] } | User[]>('/api/v1/accounts/users/');
    return Array.isArray(response) ? response : response.results || [];
  },

  async createUser(input: ManagedAccountInput): Promise<User> {
    return request<User>('/api/v1/accounts/users/', {
      method: 'POST',
      body: makeAccountFormData(input),
    });
  },

  async updateUser(id: string, input: ManagedAccountInput): Promise<User> {
    return request<User>(`/api/v1/accounts/users/${id}/`, {
      method: 'PUT',
      body: makeAccountFormData(input),
    });
  },

  async deleteUser(id: string): Promise<void> {
    await request<void>(`/api/v1/accounts/users/${id}/`, { method: 'DELETE' });
  },

  async unlockKeyFigures(code: string): Promise<void> {
    const response = await request<{ figureAccessToken: string }>('/api/v1/accounts/auth/verify-code/', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    sessionStorage.setItem(FIGURE_TOKEN_KEY, response.figureAccessToken);
  },

  logout() {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(FIGURE_TOKEN_KEY);
  },
};
