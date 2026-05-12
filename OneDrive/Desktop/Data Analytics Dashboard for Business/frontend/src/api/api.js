/**
 * API client - all backend calls with auth token
 */
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getHeaders(includeAuth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: { ...getHeaders(!options.skipAuth), ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || res.statusText || 'Request failed');
  return data;
}

// Auth
export const authAPI = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
};

// Datasets
export const datasetsAPI = {
  list: () => request('/datasets'),
  get: (id) => request(`/datasets/${id}`),
  upload: (formData) => {
    const token = getToken();
    return fetch(`${API_BASE}/datasets/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Upload failed');
      return data;
    });
  },
  delete: (id) => request(`/datasets/${id}`, { method: 'DELETE' }),
};

// Analytics (datasetId required for most)
export const analyticsAPI = {
  summary: (datasetId, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/analytics/${datasetId}/summary${q ? `?${q}` : ''}`);
  },
  charts: (datasetId, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/analytics/${datasetId}/charts${q ? `?${q}` : ''}`);
  },
  insights: (datasetId, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/analytics/${datasetId}/insights${q ? `?${q}` : ''}`);
  },
  forecast: (datasetId, params = {}) => request(`/analytics/${datasetId}/forecast?${new URLSearchParams(params)}`),
  executive: (datasetId, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/analytics/${datasetId}/executive${q ? `?${q}` : ''}`);
  },
  nlParse: (datasetId, query) =>
    request(`/analytics/${datasetId}/nl`, { method: 'POST', body: JSON.stringify({ query }) }),
  alertsList: () => request('/analytics/alerts/list'),
  alertMarkRead: (id) => request(`/analytics/alerts/${id}/read`, { method: 'PATCH' }),
};
