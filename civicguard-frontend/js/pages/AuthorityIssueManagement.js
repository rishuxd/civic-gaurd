// ============================================================
// CivicGuard - Authority Issue Management Page
// ============================================================

function AuthorityIssueManagement() {
  const [issues, setIssues] = React.useState([...AppState.issues]);
  const [search, setSearch] = React.useState('');
  const [filters, setFilters] = React.useState({ status: 'all', category: 'all', priority: 'all', sort: 'upvotes' });
  const [selectedIssue, setSelectedIssue] = React.useState(null);
  const [updateModal, setUpdateModal] = React.useState(false);
  const [updateForm, setUpdateForm] = React.useState({ status: 'inprogress', department: '', remark: '' });
  const [updating, setUpdating] = React.useState(false);

  // Refresh on AppState change
  React.useEffect(() => {
    const unsub = AppState.subscribe(() => setIssues([...AppState.issues]));
    return unsub;
  }, []);

  const filtered = React.useMemo(() => {
    let result = [...issues];
    if (search) result = result.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.location.address.toLowerCase().includes(search.toLowerCase()) || i.id.toLowerCase().includes(search.toLowerCase()));
    if (filters.status !== 'all') result = result.filter(i => i.status === filters.status);
    if (filters.category !== 'all') result = result.filter(i => i.category === filters.category);
    if (filters.priority !== 'all') result = result.filter(i => i.priority === filters.priority);
    if (filters.sort === 'upvotes') result.sort((a, b) => b.upvotes - a.upvotes);
    else if (filters.sort === 'newest') result.sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt));
    else if (filters.sort === 'oldest') result.sort((a, b) => new Date(a.reportedAt) - new Date(b.reportedAt));
    else if (filters.sort === 'priority') result.sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.priority] - order[b.priority];
    });
    return result;
  }, [issues, search, filters]);

  function openUpdateModal(issue) {
    setSelectedIssue(issue);
    setUpdateForm({ status: issue.status === 'resolved' ? 'resolved' : 'inprogress', department: issue.assignedTo || '', remark: '' });
    setUpdateModal(true);
  }

  async function handleUpdate() {
    if (!updateForm.remark.trim()) { showToast('Please add a remark/update note', 'warning'); return; }
    setUpdating(true);
    try {
      await AppState.updateIssueStatus(selectedIssue.id, updateForm.status, updateForm.remark, updateForm.department);
      setUpdateModal(false);
      showToast(`Issue status updated to "${updateForm.status}"!`, 'success');
    } catch {
      // error shown by AppState
    } finally {
      setUpdating(false);
    }
  }

  const statusTabs = [
    { key: 'all', label: 'All', count: issues.length },
    { key: 'pending', label: 'Pending', count: issues.filter(i => i.status === 'pending').length },
    { key: 'inprogress', label: 'In Progress', count: issues.filter(i => i.status === 'inprogress').length },
    { key: 'resolved', label: 'Resolved', count: issues.filter(i => i.status === 'resolved').length },
  ];

  return (
    <PageWrapper
      title="Issue Management"
      subtitle="Review, assign and update status of reported issues"
      currentPage="authority-issues"
      actions={
        <button onClick={() => AppState.navigate('auth-dashboard')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors">
          <i className="fa-solid fa-chart-pie"></i>
          Dashboard
        </button>
      }>

      {/* Status Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {statusTabs.map(tab => {
          const cfg = tab.key !== 'all' ? getStatusConfig(tab.key) : null;
          return (
            <button key={tab.key} onClick={() => setFilters(f => ({ ...f, status: tab.key }))}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all border
                ${filters.status === tab.key ? 'shadow-md' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50'}`}
              style={filters.status === tab.key ? { background: cfg?.bg || '#dbeafe', color: cfg?.color || '#1d4ed8', borderColor: cfg?.dot || '#3b82f6' } : {}}>
              {tab.key !== 'all' && <span className="w-2 h-2 rounded-full" style={{ background: filters.status === tab.key ? cfg?.dot : '#9ca3af' }}></span>}
              {tab.label}
              <span className="px-1.5 py-0.5 rounded-md text-xs font-bold"
                style={{ background: filters.status === tab.key ? (cfg?.dot || '#3b82f6') + '30' : '#f1f5f9', color: filters.status === tab.key ? (cfg?.dot || '#3b82f6') : '#6b7280' }}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-5 shadow-sm">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            <input className="form-input pl-9 py-2.5" placeholder="Search by title, location, ID..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input py-2.5 w-auto min-w-40 cursor-pointer"
            value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <select className="form-input py-2.5 w-auto min-w-36 cursor-pointer"
            value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="all">All Priority</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <select className="form-input py-2.5 w-auto min-w-36 cursor-pointer"
            value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}>
            <option value="upvotes">Sort: Most Upvoted</option>
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="priority">Sort: By Priority</option>
          </select>
          <div className="text-xs text-gray-500 ml-auto">
            {filtered.length} issue{filtered.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </div>

      {/* Issues Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon="fa-clipboard-list" title="No issues found" description="Try adjusting your filters." />
        ) : (
          <>
            {/* Table Header */}
            <div className="grid gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider"
              style={{ gridTemplateColumns: '1fr 2fr 1fr 100px 100px 80px 180px' }}>
              <span>ID</span>
              <span>Issue</span>
              <span>Category</span>
              <span>Status</span>
              <span>Priority</span>
              <span>Upvotes</span>
              <span>Actions</span>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-50">
              {filtered.map(issue => (
                <IssueTableRow key={issue.id} issue={issue} onUpdate={openUpdateModal} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Update Status Modal */}
      {updateModal && selectedIssue && (
        <Modal title="Update Issue Status" onClose={() => setUpdateModal(false)} size="md">
          {/* Issue Summary */}
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 mb-5">
            <div className="flex items-start gap-3">
              {selectedIssue.images?.[0] && (
                <img src={selectedIssue.images[0]} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-semibold text-sm text-gray-900">{selectedIssue.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <CategoryBadge categoryId={selectedIssue.category} />
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <i className="fa-solid fa-triangle-exclamation text-orange-400"></i> {selectedIssue.upvotes} votes
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <i className="fa-solid fa-location-dot"></i>{selectedIssue.location.address}
                </p>
              </div>
            </div>
          </div>

          {/* Status Selection */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">New Status</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'pending', icon: 'fa-clock' },
                { val: 'inprogress', icon: 'fa-gear' },
                { val: 'resolved', icon: 'fa-check-circle' },
              ].map(s => {
                const cfg = getStatusConfig(s.val);
                return (
                  <button key={s.val} onClick={() => setUpdateForm(f => ({ ...f, status: s.val }))}
                    className={`p-3 rounded-xl border-2 text-center transition-all`}
                    style={updateForm.status === s.val ? { background: cfg.bg, borderColor: cfg.dot, color: cfg.color } : { borderColor: '#e2e8f0' }}>
                    <i className={`fa-solid ${s.icon} text-lg mb-1 block`}></i>
                    <span className="text-xs font-semibold">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Assignment */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Assign to Department</label>
            <div className="relative">
              <i className="fa-solid fa-building-columns absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
              <select className="form-input pl-10 appearance-none"
                value={updateForm.department} onChange={e => setUpdateForm(f => ({ ...f, department: e.target.value }))}>
                <option value="">Select Department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Remark */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">
              Update Remark / Notes <span className="text-red-500">*</span>
            </label>
            <textarea className="form-input resize-none" rows={3}
              placeholder="e.g., Repair crew dispatched. Work to begin Monday morning..."
              value={updateForm.remark} onChange={e => setUpdateForm(f => ({ ...f, remark: e.target.value }))} />
            <p className="text-xs text-gray-400 mt-1">This will be logged in the public audit trail</p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button onClick={() => setUpdateModal(false)}
              className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button onClick={handleUpdate} disabled={updating}
              className="flex-1 py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-70 hover:opacity-90 transition-all"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
              {updating ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Updating...
                </span>
              ) : (
                <><i className="fa-solid fa-save mr-2"></i>Update Status</>
              )}
            </button>
          </div>
        </Modal>
      )}
    </PageWrapper>
  );
}

// Issue Table Row
function IssueTableRow({ issue, onUpdate }) {
  return (
    <div className="grid gap-4 px-5 py-4 items-center hover:bg-blue-50/30 transition-colors group"
      style={{ gridTemplateColumns: '1fr 2fr 1fr 100px 100px 80px 180px' }}>
      <span className="text-xs font-mono font-semibold text-gray-400">{issue.id}</span>

      <div className="flex items-center gap-3 min-w-0 cursor-pointer"
        onClick={() => AppState.navigate('issue-detail', { issueId: issue.id })}>
        {issue.images?.[0] && (
          <img src={issue.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-blue-700 transition-colors">{issue.title}</p>
          <p className="text-xs text-gray-400 truncate">{issue.location.address.split(',')[0]} • {timeAgo(issue.reportedAt)}</p>
        </div>
      </div>

      <div><CategoryBadge categoryId={issue.category} /></div>
      <div><StatusBadge status={issue.status} /></div>
      <div><PriorityBadge priority={issue.priority} /></div>

      <span className="flex items-center gap-1 text-sm font-bold text-gray-700">
        <i className="fa-solid fa-triangle-exclamation text-orange-400 text-xs"></i>
        {issue.upvotes}
      </span>

      <div className="flex items-center gap-2">
        <button onClick={() => onUpdate(issue)}
          className="flex-1 px-3 py-1.5 rounded-lg text-white text-xs font-semibold hover:opacity-90 transition-all"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
          <i className="fa-solid fa-pen-to-square mr-1"></i>Update
        </button>
        <button onClick={() => AppState.navigate('issue-detail', { issueId: issue.id })}
          className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
          <i className="fa-solid fa-eye text-gray-500 text-xs"></i>
        </button>
      </div>
    </div>
  );
}
