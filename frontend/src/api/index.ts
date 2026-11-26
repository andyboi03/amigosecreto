import { User, Group, Assignment, AuthResponse } from '../types';

const API_BASE = '/api';

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

// Auth
export const auth = {
  login: (username: string, password: string) =>
    fetchApi<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (username: string, password: string, name: string) =>
    fetchApi<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, name }),
    }),

  me: () => fetchApi<User>('/auth/me'),
};

// Users
export const users = {
  getAll: () => fetchApi<User[]>('/users'),

  updateGiftRequest: (giftRequest: string, giftLink: string) =>
    fetchApi<User>('/users/gift-request', {
      method: 'PATCH',
      body: JSON.stringify({ giftRequest, giftLink }),
    }),

  uploadGiftImage: async (file: File) => {
    const token = localStorage.getItem('token');
    const body = new FormData();
    body.append('image', file);

    const response = await fetch(`${API_BASE}/users/gift-image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json() as Promise<User>;
  },

  deleteGiftImage: () =>
    fetchApi<User>('/users/gift-image', {
      method: 'DELETE',
    }),

  toggleAdmin: (userId: string, isAdmin: boolean) =>
    fetchApi<User>(`/users/${userId}/admin`, {
      method: 'PATCH',
      body: JSON.stringify({ isAdmin }),
    }),

  delete: (userId: string) =>
    fetchApi<{ message: string }>(`/users/${userId}`, {
      method: 'DELETE',
    }),
};

// Groups
export const groups = {
  getAll: () => fetchApi<Group[]>('/groups'),

  getAllAdmin: () => fetchApi<Group[]>('/groups/all'),

  getOne: (id: string) => fetchApi<Group>(`/groups/${id}`),

  create: (data: { name: string; description?: string; budget?: number; joinCode?: string }) =>
    fetchApi<Group>('/groups', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Group>) =>
    fetchApi<Group>(`/groups/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchApi<{ message: string }>(`/groups/${id}`, {
      method: 'DELETE',
    }),

  joinWithCode: (code: string) =>
    fetchApi<{ message: string; groupId: string }>(`/groups/join/${code}`, {
      method: 'POST',
    }),

  addMember: (groupId: string, userId: string) =>
    fetchApi<{ id: string }>(`/groups/${groupId}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  removeMember: (groupId: string, userId: string) =>
    fetchApi<{ message: string }>(`/groups/${groupId}/members/${userId}`, {
      method: 'DELETE',
    }),
};

// Assignments
export const assignments = {
  getMine: () => fetchApi<Assignment[]>('/assignments/my-assignments'),

  getForGroup: (groupId: string) =>
    fetchApi<Assignment[]>(`/assignments/group/${groupId}`),

  generate: (groupId: string) =>
    fetchApi<{ message: string; count: number }>(`/assignments/generate/${groupId}`, {
      method: 'POST',
    }),

  deleteForGroup: (groupId: string) =>
    fetchApi<{ message: string }>(`/assignments/group/${groupId}`, {
      method: 'DELETE',
    }),
};
