// ============================================================
// CivicGuard - Utility Functions
// ============================================================

// Format date
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(dateStr);
}

// Get category info
function getCategoryInfo(categoryId) {
  return CATEGORIES.find(c => c.id === categoryId) || { label: categoryId, icon: 'fa-circle', color: '#6b7280' };
}

// Get status config
function getStatusConfig(status) {
  const configs = {
    pending: { label: 'Pending', color: '#92400e', bg: '#fef3c7', icon: 'fa-clock', dot: '#f59e0b' },
    inprogress: { label: 'In Progress', color: '#1e40af', bg: '#dbeafe', icon: 'fa-spinner', dot: '#3b82f6' },
    resolved: { label: 'Resolved', color: '#065f46', bg: '#d1fae5', icon: 'fa-check-circle', dot: '#10b981' },
  };
  return configs[status] || configs.pending;
}

// Get priority config
function getPriorityConfig(priority) {
  const configs = {
    high: { label: 'High', color: '#991b1b', bg: '#fee2e2', icon: 'fa-arrow-up' },
    medium: { label: 'Medium', color: '#92400e', bg: '#fef3c7', icon: 'fa-minus' },
    low: { label: 'Low', color: '#065f46', bg: '#d1fae5', icon: 'fa-arrow-down' },
  };
  return configs[priority] || configs.medium;
}

// Show toast notification
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
  };
  const icons = {
    success: 'fa-check-circle',
    error: 'fa-times-circle',
    info: 'fa-info-circle',
    warning: 'fa-exclamation-triangle',
  };
  const toast = document.createElement('div');
  toast.className = `toast flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl ${colors[type]} mb-2`;
  toast.innerHTML = `<i class="fa-solid ${icons[type]}"></i><span class="font-medium text-sm">${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ---- URL Routing ----
const ROUTES = {
  'landing':           '/',
  'login':             '/login',
  'register':          '/register',
  'citizen-dashboard': '/dashboard',
  'report-issue':      '/report',
  'public-feed':       '/feed',
  'issue-detail':      '/issue',
  'user-profile':      '/profile',
  'auth-dashboard':    '/authority',
  'authority-issues':  '/authority/issues',
};

const PATH_TO_PAGE = Object.fromEntries(Object.entries(ROUTES).map(([k, v]) => [v, k]));

function resolveRoute() {
  const path = window.location.pathname;
  if (path.startsWith('/issue/')) {
    return { page: 'issue-detail', params: { issueId: path.split('/')[2] } };
  }
  return { page: PATH_TO_PAGE[path] || 'landing', params: {} };
}

// Sync browser back/forward to AppState
window.addEventListener('popstate', (e) => {
  const { page, params } = e.state || resolveRoute();
  AppState.currentPage = page;
  AppState.params = params;
  AppState.notify();
});

// App State (Global)
const AppState = {
  currentPage: resolveRoute().page,
  currentUser: null,
  issues: [],
  stats: null,
  params: resolveRoute().params,
  listeners: [],

  navigate(page, params = {}) {
    this.currentPage = page;
    this.params = params;
    let path = ROUTES[page] || '/';
    if (page === 'issue-detail' && params.issueId) path = `/issue/${params.issueId}`;
    window.history.pushState({ page, params }, '', path);
    window.scrollTo(0, 0);
    this.notify();
  },

  // Called after a successful api.login / api.register
  setUser(user) {
    this.currentUser = user;
    const page = user.role === 'AUTHORITY' ? 'auth-dashboard' : 'citizen-dashboard';
    this.navigate(page);
    showToast(`Welcome back, ${user.name}!`, 'success');
  },

  logout() {
    api.logout();
    this.currentUser = null;
    this.navigate('landing');
    showToast('Logged out successfully', 'info');
  },

  async upvoteIssue(issueId) {
    if (!this.currentUser) return;
    try {
      const result = await api.toggleUpvote(issueId);
      const issue = this.issues.find(i => i.id === issueId);
      if (issue) {
        issue.upvotes = result.upvotes;
        issue.upvotedByMe = result.upvotedByMe;
      }
      this.notify();
    } catch (e) {
      showToast(e.message, 'error');
    }
  },

  async addIssue(issueData) {
    try {
      const newIssue = await api.createIssue(issueData);
      this.issues.unshift(newIssue);
      this.notify();
      return newIssue;
    } catch (e) {
      showToast(e.message, 'error');
      throw e;
    }
  },

  async updateIssueStatus(issueId, status, remark, department) {
    try {
      const updated = await api.updateStatus(issueId, status, remark, department);
      const idx = this.issues.findIndex(i => i.id === issueId);
      if (idx !== -1) this.issues[idx] = updated;
      this.notify();
    } catch (e) {
      showToast(e.message, 'error');
      throw e;
    }
  },

  async loadIssues(params = {}) {
    try {
      const { issues } = await api.getIssues(params);
      this.issues = issues;
      this.notify();
    } catch (e) {
      showToast('Failed to load issues', 'error');
    }
  },

  async loadStats() {
    try {
      this.stats = await api.getStats();
      this.notify();
    } catch { /* stats stay null, pages use fallbacks */ }
  },

  // Restore session from stored token
  async restoreSession() {
    try {
      const user = await api.me();
      this.currentUser = user;
      this.notify();
    } catch {
      api.logout();
    }
  },

  subscribe(listener) {
    this.listeners.push(listener);
    return () => { this.listeners = this.listeners.filter(l => l !== listener); };
  },

  notify() {
    this.listeners.forEach(l => l());
  }
};
