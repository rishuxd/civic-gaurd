// ============================================================
// CivicGuard - API Client
// All communication with the backend lives here.
// ============================================================

const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('cg_token');
}

function setToken(token) {
  localStorage.setItem('cg_token', token);
}

function clearToken() {
  localStorage.removeItem('cg_token');
}

async function request(method, path, body, isFormData = false) {
  const headers = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

const api = {
  // Auth
  async register(payload) {
    const data = await request('POST', '/auth/register', payload);
    setToken(data.token);
    return data.user;
  },

  async login(email, password, role) {
    const data = await request('POST', '/auth/login', { email, password, role });
    setToken(data.token);
    return data.user;
  },

  async me() {
    return request('GET', '/auth/me');
  },

  logout() {
    clearToken();
  },

  // Issues
  async getIssues(params = {}) {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v && v !== 'all'))
    ).toString();
    return request('GET', `/issues${qs ? '?' + qs : ''}`);
  },

  async getIssue(id) {
    return request('GET', `/issues/${id}`);
  },

  async createIssue(payload) {
    return request('POST', '/issues', payload);
  },

  async updateStatus(issueId, status, remark, department) {
    return request('PATCH', `/issues/${issueId}/status`, { status, remark, department });
  },

  async toggleUpvote(issueId) {
    return request('POST', `/issues/${issueId}/upvote`);
  },

  async getComments(issueId) {
    return request('GET', `/issues/${issueId}/comments`);
  },

  async addComment(issueId, text) {
    return request('POST', `/issues/${issueId}/comments`, { text });
  },

  // Upload
  async uploadFile(file) {
    const form = new FormData();
    form.append('file', file);
    return request('POST', '/upload', form, true);
  },

  async deleteFile(url) {
    return request('DELETE', '/upload', { url });
  },

  // Stats
  async getStats() {
    return request('GET', '/stats');
  },
};
