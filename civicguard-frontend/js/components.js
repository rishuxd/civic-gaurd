// ============================================================
// CivicGuard - Shared Components
// ============================================================

// ---- STATUS BADGE ----
function StatusBadge({ status, size = 'sm' }) {
  const cfg = getStatusConfig(status);
  const padding = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm';
  return (
    <span className={`inline-flex items-center gap-1.5 ${padding} rounded-full font-semibold`}
      style={{ background: cfg.bg, color: cfg.color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }}></span>
      {cfg.label}
    </span>
  );
}

// ---- PRIORITY BADGE ----
function PriorityBadge({ priority }) {
  const cfg = getPriorityConfig(priority);
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.color }}>
      <i className={`fa-solid ${cfg.icon} text-xs`}></i>
      {cfg.label}
    </span>
  );
}

// ---- CATEGORY BADGE ----
function CategoryBadge({ categoryId }) {
  const cat = getCategoryInfo(categoryId);
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
      <i className={`fa-solid ${cat.icon} text-xs`} style={{ color: cat.color }}></i>
      {cat.label}
    </span>
  );
}

// ---- ISSUE CARD ----
function IssueCard({ issue, onClick }) {
  const [upvotes, setUpvotes] = React.useState(issue.upvotes);
  const [voted, setVoted] = React.useState(issue.upvotedByMe || false);
  const cat = getCategoryInfo(issue.category);

  async function handleUpvote(e) {
    e.stopPropagation();
    if (!AppState.currentUser) { showToast('Please login to upvote', 'warning'); return; }
    try {
      const result = await api.toggleUpvote(issue.id);
      setUpvotes(result.upvotes);
      setVoted(result.upvotedByMe);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 card-hover cursor-pointer overflow-hidden shadow-sm"
      onClick={() => onClick && onClick(issue)}>
      {issue.images && issue.images[0] && (
        <div className="relative h-48 overflow-hidden">
          <img src={issue.images[0]} alt={issue.title} className="w-full h-full object-cover" />
          <div className="absolute top-3 left-3 flex gap-2">
            <StatusBadge status={issue.status} />
          </div>
          <div className="absolute top-3 right-3">
            <PriorityBadge priority={issue.priority} />
          </div>
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{issue.title}</h3>
        </div>
        <p className="text-gray-500 text-xs mb-3 line-clamp-2">{issue.description}</p>
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <CategoryBadge categoryId={issue.category} />
          <span className="text-gray-400 text-xs flex items-center gap-1">
            <i className="fa-solid fa-location-dot text-gray-400"></i>
            {issue.location.address.split(',')[0]}
          </span>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: '#1d4ed8' }}>
              {issue.reportedBy.avatar}
            </div>
            <span className="text-xs text-gray-500">{timeAgo(issue.reportedAt)}</span>
          </div>
          <button onClick={handleUpvote}
            className={`upvote-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all
              ${voted ? 'bg-blue-50 text-blue-700 border-blue-300' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300'}`}>
            <i className="fa-solid fa-triangle-exclamation text-xs"></i>
            {upvotes}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- NAVBAR (Public) ----
function Navbar({ currentPage }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const user = AppState.currentUser;
  // Pages that always use Sidebar — suppress Navbar there
  const hasSidebar = ['citizen-dashboard','report-issue','user-profile','auth-dashboard','authority-issues'].includes(currentPage);
  if (hasSidebar) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => AppState.navigate('landing')}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
            <i className="fa-solid fa-shield-halved text-white text-sm"></i>
          </div>
          <span className="font-bold text-gray-900 text-lg" style={{ fontFamily: 'Space Grotesk' }}>
            Civic<span className="text-blue-600">Guard</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1">
          {[['landing','Home'],['public-feed','Issue Feed']].map(([page, label]) => (
            <button key={page} onClick={() => AppState.navigate(page)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${currentPage === page ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <button onClick={() => AppState.navigate(user.role === 'AUTHORITY' ? 'auth-dashboard' : 'citizen-dashboard')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                  {user.avatar}
                </div>
                <span className="text-sm font-medium text-blue-700 hidden md:block">{user.name.split(' ')[0]}</span>
              </button>
              <button onClick={() => AppState.logout()}
                className="px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                <i className="fa-solid fa-right-from-bracket"></i>
              </button>
            </div>
          ) : (
            <>
              <button onClick={() => AppState.navigate('login')}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Login
              </button>
              <button onClick={() => AppState.navigate('register')}
                className="px-4 py-2 text-sm font-semibold text-white rounded-xl transition-all hover:opacity-90 shadow-md"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// ---- SIDEBAR (Authenticated Pages) ----
function Sidebar({ currentPage }) {
  const user = AppState.currentUser;
  if (!user) return null;
  const isAuthority = user.role === 'AUTHORITY';

  const citizenLinks = [
    { page: 'citizen-dashboard', icon: 'fa-house', label: 'Dashboard' },
    { page: 'report-issue', icon: 'fa-plus-circle', label: 'Report Issue' },
    { page: 'public-feed', icon: 'fa-list', label: 'Issue Feed' },
    { page: 'user-profile', icon: 'fa-user', label: 'My Profile' },
    { page: 'landing', icon: 'fa-globe', label: 'Home Page' },
  ];

  const authorityLinks = [
    { page: 'auth-dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
    { page: 'authority-issues', icon: 'fa-clipboard-list', label: 'Issue Management' },
    { page: 'public-feed', icon: 'fa-map', label: 'Public Feed' },
    { page: 'landing', icon: 'fa-globe', label: 'Home Page' },
  ];

  const links = isAuthority ? authorityLinks : citizenLinks;

  return (
    <aside className="sidebar fixed top-0 left-0 h-screen bg-white border-r border-gray-100 z-40 flex flex-col shadow-sm" style={{ width: '260px' }}>
      {/* Logo */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => AppState.navigate('landing')}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
            <i className="fa-solid fa-shield-halved text-white text-sm"></i>
          </div>
          <span className="font-bold text-gray-900 text-lg" style={{ fontFamily: 'Space Grotesk' }}>
            Civic<span className="text-blue-600">Guard</span>
          </span>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 mx-3 mt-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
            {user.avatar}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{user.name}</p>
            <p className="text-xs text-blue-600 font-medium capitalize">
              {isAuthority ? user.department?.split(' ')[0] + ' Official' : 'Citizen'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 mt-2 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">Menu</p>
        {links.map(link => (
          <button key={link.page} onClick={() => AppState.navigate(link.page)}
            className={`nav-link w-full flex items-center gap-3 px-3 py-2.5 mb-1 text-sm font-medium text-left
              ${currentPage === link.page ? 'active' : ''}`}>
            <i className={`fa-solid ${link.icon} w-4`}></i>
            {link.label}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100">
        <button onClick={() => AppState.logout()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
          <i className="fa-solid fa-right-from-bracket w-4"></i>
          Logout
        </button>
      </div>
    </aside>
  );
}

// ---- PAGE WRAPPER (for authenticated pages) ----
function PageWrapper({ children, title, subtitle, actions, currentPage }) {
  const user = AppState.currentUser;
  return (
    <div className="flex">
      <Sidebar currentPage={currentPage} />
      <main className="flex-1 min-h-screen bg-gray-50" style={{ marginLeft: '260px' }}>
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            {actions}
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}
              onClick={() => user.role === 'CITIZEN' && AppState.navigate('user-profile')}>
              {user?.avatar}
            </div>
          </div>
        </header>
        {/* Content */}
        <div className="p-6 fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}

// ---- MODAL ----
function Modal({ title, children, onClose, size = 'md' }) {
  const maxWidths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${maxWidths[size]} w-full p-6`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
            <i className="fa-solid fa-times text-gray-500 text-sm"></i>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ---- EMPTY STATE ----
function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
        <i className={`fa-solid ${icon} text-blue-400 text-2xl`}></i>
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-xs mb-4">{description}</p>
      {action}
    </div>
  );
}

// ---- STAT CARD ----
function StatCard({ label, value, icon, gradient, change }) {
  return (
    <div className={`rounded-2xl p-5 text-white shadow-lg ${gradient}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium opacity-80">{label}</span>
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
          <i className={`fa-solid ${icon} text-lg`}></i>
        </div>
      </div>
      <p className="text-3xl font-bold mb-1">{value.toLocaleString()}</p>
      {change && <p className="text-xs opacity-80">{change}</p>}
    </div>
  );
}

// ---- LOADING SPINNER ----
function Spinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
  );
}
