// ============================================================
// CivicGuard - Public Issue Feed Page (List + Map)
// ============================================================

function PublicFeedPage() {
  const [view, setView] = React.useState('grid');
  const [search, setSearch] = React.useState('');
  const [filters, setFilters] = React.useState({ status: 'all', category: 'all', priority: 'all', sort: 'upvotes' });
  const [mapLoaded, setMapLoaded] = React.useState(false);
  const [issues, setIssues] = React.useState(AppState.issues);
  const [loading, setLoading] = React.useState(false);
  const [authUser, setAuthUser] = React.useState(AppState.currentUser);
  const isAuthenticated = !!authUser;

  React.useEffect(() => {
    const unsub = AppState.subscribe(() => {
      setIssues([...AppState.issues]);
      setAuthUser(AppState.currentUser);
    });
    return unsub;
  }, []);

  // Re-fetch from API when filters/search change
  React.useEffect(() => {
    setLoading(true);
    AppState.loadIssues({ status: filters.status, category: filters.category, priority: filters.priority, sort: filters.sort, search })
      .finally(() => setLoading(false));
  }, [filters, search]);

  // Filter logic (client-side sort/search as fallback while API handles it server-side)
  const filtered = issues;

  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === 'pending').length,
    inProgress: issues.filter(i => i.status === 'inprogress').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
  };

  const isAuthority = authUser?.role === 'AUTHORITY';

  // Initialize map
  React.useEffect(() => {
    if (view === 'map' && !mapLoaded) {
      setTimeout(() => {
        const container = document.getElementById('feed-map');
        if (!container || container._leaflet_id) { setMapLoaded(true); return; }
        const map = L.map('feed-map').setView([12.95, 77.60], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);

        const statusColors = { pending: '#f59e0b', inprogress: '#3b82f6', resolved: '#10b981' };

        issues.forEach(issue => {
          const color = statusColors[issue.status] || '#6b7280';
          const cat = getCategoryInfo(issue.category);
          const icon = L.divIcon({
            html: `<div style="width:34px;height:34px;border-radius:50% 50% 50% 0;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;">
                    <i class="fa-solid ${cat.icon}" style="color:white;font-size:11px;transform:rotate(45deg);margin-top:-2px;margin-left:-2px;"></i>
                   </div>`,
            className: '',
            iconSize: [34, 34],
            iconAnchor: [17, 34],
          });

          const marker = L.marker([issue.location.lat, issue.location.lng], { icon }).addTo(map);
          const statusCfg = getStatusConfig(issue.status);
          marker.bindPopup(`
            <div style="min-width:220px;font-family:Inter,sans-serif">
              <div style="font-weight:700;font-size:13px;margin-bottom:6px;color:#1e293b">${issue.title}</div>
              <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap">
                <span style="background:${statusCfg.bg};color:${statusCfg.color};padding:2px 8px;border-radius:20px;font-size:11px;font-weight:600">${statusCfg.label}</span>
                <span style="background:#f1f5f9;color:#475569;padding:2px 8px;border-radius:20px;font-size:11px">${cat.label}</span>
              </div>
              <div style="color:#64748b;font-size:11px;margin-bottom:4px">📍 ${issue.location.address}</div>
              <div style="color:#64748b;font-size:11px;margin-bottom:8px">⬆ ${issue.upvotes} upvotes</div>
              <button onclick="window._civicViewIssue('${issue.id}')" style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);color:white;border:none;padding:6px 12px;border-radius:8px;font-size:11px;font-weight:600;cursor:pointer;width:100%">
                View Details →
              </button>
            </div>
          `, { maxWidth: 260 });
        });

        window._civicViewIssue = (id) => AppState.navigate('issue-detail', { issueId: id });
        setMapLoaded(true);
      }, 200);
    }
  }, [view]);

  const feedContent = (
    <>
      {/* Status summary strip */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total', val: stats.total, color: '#1d4ed8', bg: '#eff6ff' },
          { label: 'Pending', val: stats.pending, color: '#d97706', bg: '#fffbeb' },
          { label: 'In Progress', val: stats.inProgress, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Resolved', val: stats.resolved, color: '#16a34a', bg: '#f0fdf4' },
        ].map(s => (
          <button key={s.label} onClick={() => setFilters(f => ({ ...f, status: s.label === 'Total' ? 'all' : s.label.toLowerCase().replace(' ', '') }))}
            className="bg-white rounded-xl p-3 text-center border border-gray-100 hover:shadow-md transition-all card-hover">
            <p className="text-xl font-black" style={{ color: s.color }}>{s.val}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 shadow-sm">
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            <input className="form-input pl-9 py-2.5" placeholder="Search issues..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {/* Status filter */}
          <select className="form-input py-2.5 w-auto min-w-36 cursor-pointer"
            value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="inprogress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          {/* Category filter */}
          <select className="form-input py-2.5 w-auto min-w-40 cursor-pointer"
            value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>

          {/* Sort */}
          <select className="form-input py-2.5 w-auto min-w-36 cursor-pointer"
            value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}>
            <option value="upvotes">Most Upvoted</option>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>

          {/* View toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            {[
              { v: 'grid', icon: 'fa-grip' },
              { v: 'list', icon: 'fa-list' },
              { v: 'map', icon: 'fa-map' },
            ].map(btn => (
              <button key={btn.v} onClick={() => setView(btn.v)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all
                  ${view === btn.v ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}>
                <i className={`fa-solid ${btn.icon}`}></i>
              </button>
            ))}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mt-3 flex-wrap">
          <button onClick={() => setFilters(f => ({ ...f, category: 'all' }))}
            className={`category-pill px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${filters.category === 'all' ? 'selected' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            All
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setFilters(f => ({ ...f, category: cat.id }))}
              className={`category-pill px-3 py-1.5 rounded-lg border text-xs font-medium transition-all flex items-center gap-1.5 ${filters.category === cat.id ? 'selected' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              <i className={`fa-solid ${cat.icon} text-xs`} style={{ color: filters.category === cat.id ? 'inherit' : cat.color }}></i>
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-2 text-xs text-gray-500">
          Showing {filtered.length} issue{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Map View */}
      {view === 'map' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6" style={{ height: '550px' }}>
          <div id="feed-map" style={{ height: '100%', width: '100%' }}></div>
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' && (
        filtered.length === 0 ? (
          <EmptyState icon="fa-search" title="No issues found" description="Try adjusting your search or filters." />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map(issue => (
              <IssueCard key={issue.id} issue={issue} onClick={i => AppState.navigate('issue-detail', { issueId: i.id })} />
            ))}
          </div>
        )
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState icon="fa-search" title="No issues found" description="Try adjusting your filters." />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {['Issue', 'Category', 'Location', 'Status', 'Priority', 'Upvotes', 'Reported'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((issue, idx) => (
                  <tr key={issue.id}
                    className="border-b border-gray-50 hover:bg-blue-50/30 cursor-pointer transition-colors"
                    onClick={() => AppState.navigate('issue-detail', { issueId: issue.id })}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {issue.images?.[0] && <img src={issue.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                        <p className="text-sm font-medium text-gray-900 max-w-48 truncate">{issue.title}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4"><CategoryBadge categoryId={issue.category} /></td>
                    <td className="py-3 px-4 text-xs text-gray-500 max-w-36 truncate">{issue.location.address.split(',')[0]}</td>
                    <td className="py-3 px-4"><StatusBadge status={issue.status} /></td>
                    <td className="py-3 px-4"><PriorityBadge priority={issue.priority} /></td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1 text-sm font-semibold text-gray-700">
                        <i className="fa-solid fa-triangle-exclamation text-orange-400 text-xs"></i>{issue.upvotes}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-500">{timeAgo(issue.reportedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );

  if (isAuthenticated) {
    return (
      <PageWrapper title="Issue Feed" subtitle="Browse and upvote infrastructure issues in your city" currentPage="public-feed"
        actions={isAuthority ? null : (
          <button onClick={() => AppState.navigate('report-issue')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold shadow-md hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
            <i className="fa-solid fa-plus"></i> Report Issue
          </button>
        )}>
        {feedContent}
      </PageWrapper>
    );
  }
  return (
    <div className="pt-16">
      <Navbar currentPage="public-feed" />
      <div className="max-w-7xl mx-auto px-4 py-8">{feedContent}</div>
      <LandingFooter />
    </div>
  );
}
