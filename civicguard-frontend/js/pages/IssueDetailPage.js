// ============================================================
// CivicGuard - Issue Detail Page
// ============================================================

function IssueDetailPage({ issueId }) {
  const [issue, setIssue] = React.useState(AppState.issues.find(i => i.id === issueId) || null);
  const [comment, setComment] = React.useState('');
  const [comments, setComments] = React.useState([]);
  const [loadingIssue, setLoadingIssue] = React.useState(!issue);
  const user = AppState.currentUser;
  const isAuthenticated = !!user;
  const isAuthority = user?.role === 'AUTHORITY';
  const mapRef = React.useRef(null);

  // Fetch issue from API (always, to get fresh upvotedByMe + statusHistory)
  React.useEffect(() => {
    setLoadingIssue(true);
    api.getIssue(issueId)
      .then(data => { setIssue(data); setComments(data.comments || []); })
      .catch(() => {})
      .finally(() => setLoadingIssue(false));
  }, [issueId]);

  React.useEffect(() => {
    setTimeout(() => {
      const container = document.getElementById('detail-map');
      if (!container || container._leaflet_id || !issue) return;
      const map = L.map('detail-map', { zoomControl: false, scrollWheelZoom: false }).setView([issue.location.lat, issue.location.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
      const statusColors = { pending: '#f59e0b', inprogress: '#3b82f6', resolved: '#10b981' };
      const color = statusColors[issue.status];
      const icon = L.divIcon({
        html: `<div style="width:40px;height:40px;border-radius:50%;background:${color};border:4px solid white;box-shadow:0 3px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
                <i class="fa-solid fa-location-dot" style="color:white;font-size:16px;"></i>
               </div>`,
        className: '', iconSize: [40, 40], iconAnchor: [20, 40]
      });
      L.marker([issue.location.lat, issue.location.lng], { icon }).addTo(map);
    }, 200);
  }, [issue]);

  if (loadingIssue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">Issue not found</h2>
          <button onClick={() => AppState.navigate('public-feed')} className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-xl font-medium text-sm">Back to Feed</button>
        </div>
      </div>
    );
  }

  const cat = getCategoryInfo(issue.category);
  const cfg = getStatusConfig(issue.status);

  async function handleUpvote() {
    if (!isAuthenticated) { showToast('Please login to upvote', 'warning'); return; }
    try {
      const result = await api.toggleUpvote(issue.id);
      setIssue(prev => ({ ...prev, upvotes: result.upvotes, upvotedByMe: result.upvotedByMe }));
      showToast(result.upvotedByMe ? 'Upvoted! This issue is now more visible to authorities.' : 'Upvote removed', result.upvotedByMe ? 'success' : 'info');
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function handleComment() {
    if (!isAuthenticated) { showToast('Please login to comment', 'warning'); return; }
    if (!comment.trim()) return;
    try {
      const newComment = await api.addComment(issue.id, comment);
      setComments(prev => [...prev, newComment]);
      setComment('');
      showToast('Comment added!', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  const progressPct = issue.status === 'resolved' ? 100 : issue.status === 'inprogress' ? 55 : 10;

  const pageContent = (
    <>
      {/* Back button */}
      <button onClick={() => window.history.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 mb-5 transition-colors">
        <i className="fa-solid fa-arrow-left"></i>
        Back
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Issue Header */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm slide-up">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: cat.color + '20' }}>
                  <i className={`fa-solid ${cat.icon} text-lg`} style={{ color: cat.color }}></i>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{issue.id}</span>
                    <CategoryBadge categoryId={issue.category} />
                  </div>
                  <h1 className="text-xl font-bold text-gray-900 leading-tight">{issue.title}</h1>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <StatusBadge status={issue.status} size="md" />
                <PriorityBadge priority={issue.priority} />
              </div>
            </div>

            {/* Resolution Progress */}
            <div className="mb-5 p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-600">Resolution Progress</span>
                <span className="text-xs font-bold text-blue-600">{progressPct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: progressPct + '%', background: cfg.dot }}></div>
              </div>
              <div className="flex justify-between mt-1.5">
                {['Reported', 'In Progress', 'Resolved'].map((s, i) => (
                  <span key={s} className={`text-xs ${i * 50 <= progressPct ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>{s}</span>
                ))}
              </div>
            </div>

            <p className="text-gray-600 text-sm leading-relaxed mb-4">{issue.description}</p>

            {/* Images */}
            {issue.images && issue.images.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Photos</p>
                <div className="grid grid-cols-2 gap-3">
                  {issue.images.map((img, idx) => (
                    <img key={idx} src={img} alt="" className="w-full h-48 object-cover rounded-xl border border-gray-100" />
                  ))}
                </div>
              </div>
            )}

            {/* Meta Info */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 border-t border-gray-100 pt-4">
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-user text-gray-400 text-xs"></i>
                {issue.reportedBy.name}
              </span>
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-calendar text-gray-400 text-xs"></i>
                {formatDate(issue.reportedAt)}
              </span>
              {issue.assignedTo && (
                <span className="flex items-center gap-1.5">
                  <i className="fa-solid fa-building-columns text-gray-400 text-xs"></i>
                  {issue.assignedTo}
                </span>
              )}
            </div>
          </div>

          {/* Status Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5">Status Timeline</h2>
            <div className="relative pl-6">
              {issue.statusHistory.map((h, idx) => {
                const cfg = getStatusConfig(h.status);
                const isLast = idx === issue.statusHistory.length - 1;
                return (
                  <div key={idx} className={`relative mb-5 ${!isLast ? 'timeline-line' : ''}`}>
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm flex items-center justify-center"
                      style={{ background: cfg.dot }}>
                    </div>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <StatusBadge status={h.status} />
                          <span className="text-xs text-gray-400">by {h.actor}</span>
                        </div>
                        <p className="text-sm text-gray-600">{h.remark}</p>
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0 ml-4">{formatDateTime(h.timestamp)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Comments */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5">
              Community Discussion
              <span className="ml-2 text-sm font-normal text-gray-400">({comments.length} comments)</span>
            </h2>

            <div className="space-y-4 mb-5">
              {comments.map(c => {
                const initials = (c.actor || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
                return (
                  <div key={c.id} className="flex gap-3">
                    <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}>
                      {initials}
                    </div>
                    <div className="flex-1 bg-gray-50 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-gray-800">{c.actor}</span>
                        <span className="text-xs text-gray-400">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-600">{c.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Comment */}
            {isAuthenticated ? (
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                  {user.avatar}
                </div>
                <div className="flex-1 flex gap-2">
                  <input className="form-input flex-1" placeholder="Add a comment..."
                    value={comment} onChange={e => setComment(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleComment()} />
                  <button onClick={handleComment}
                    className="px-4 py-2 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-all"
                    style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                    <i className="fa-solid fa-paper-plane"></i>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-center">
                <p className="text-sm text-blue-700">
                  <button onClick={() => AppState.navigate('login')} className="font-semibold underline">Login</button> to join the discussion
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Upvote Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm text-center">
            <div className="text-4xl font-black text-gray-900 mb-1">{issue.upvotes}</div>
            <p className="text-gray-500 text-sm mb-4">community upvotes</p>
            <button onClick={handleUpvote}
              className={`upvote-btn w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border-2 transition-all
                ${issue.upvotedByMe ? 'bg-blue-50 text-blue-700 border-blue-400' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'}`}>
              <i className="fa-solid fa-triangle-exclamation"></i>
              {issue.upvotedByMe ? 'Upvoted ✓' : 'Upvote this Issue'}
            </button>
            <p className="text-xs text-gray-400 mt-2">Upvoting helps prioritize this issue</p>
          </div>

          {/* Location Card */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <a href={`https://www.google.com/maps/search/?api=1&query=${issue.location.lat},${issue.location.lng}`}
              target="_blank" rel="noopener noreferrer" className="block relative group">
              <div style={{ height: '200px' }}>
                <div id="detail-map" style={{ height: '100%', width: '100%' }}></div>
              </div>
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 group-active:bg-black/20 transition-colors flex items-center justify-center pointer-events-none">
                <span className="opacity-0 group-hover:opacity-100 bg-white/90 text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5 transition-opacity">
                  <i className="fa-solid fa-map-location-dot text-blue-600"></i> Open in Maps
                </span>
              </div>
            </a>
            <div className="p-4 flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Location</p>
                <p className="text-sm font-medium text-gray-800">{issue.location.address}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}
                </p>
              </div>
              <a href={`https://www.google.com/maps/search/?api=1&query=${issue.location.lat},${issue.location.lng}`}
                target="_blank" rel="noopener noreferrer"
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors">
                <i className="fa-solid fa-diamond-turn-right"></i> Navigate
              </a>
            </div>
          </div>

          {/* Issue Info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Issue Information</h3>
            <div className="space-y-3">
              {[
                { label: 'Issue ID', val: issue.id },
                { label: 'Reported By', val: issue.reportedBy.name },
                { label: 'Reported On', val: formatDate(issue.reportedAt) },
                { label: 'Last Updated', val: timeAgo(issue.updatedAt) },
                { label: 'Assigned To', val: issue.assignedTo || 'Not assigned yet' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{item.label}</span>
                  <span className="text-xs font-semibold text-gray-800 text-right max-w-40">{item.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Share / Actions */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Share this Issue</h3>
            <div className="flex gap-2">
              {[
                {
                  icon: 'fa-twitter', color: '#1da1f2', label: 'Twitter',
                  onClick: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Help fix this: ${issue.title}`)}&url=${encodeURIComponent(window.location.href)}`, '_blank'),
                },
                {
                  icon: 'fa-whatsapp', color: '#25d366', label: 'WhatsApp',
                  onClick: () => window.open(`https://wa.me/?text=${encodeURIComponent(`${issue.title} — ${window.location.href}`)}`, '_blank'),
                },
                {
                  icon: 'fa-link', color: '#6b7280', label: 'Copy Link',
                  onClick: () => navigator.clipboard.writeText(window.location.href).then(() => showToast('Link copied!', 'success')).catch(() => showToast('Copy failed', 'error')),
                },
              ].map(s => (
                <button key={s.icon} onClick={s.onClick}
                  className="flex-1 py-2 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                  style={{ background: s.color }}>
                  <i className={`fa-${s.icon === 'fa-link' ? 'solid' : 'brands'} ${s.icon} text-xs`}></i>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Authority Actions (if authority) */}
          {isAuthority && (
            <div className="bg-blue-50 rounded-2xl border border-blue-100 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-blue-900 mb-3">
                <i className="fa-solid fa-building-columns mr-1.5"></i>
                Authority Actions
              </h3>
              <button onClick={() => AppState.navigate('authority-issues')}
                className="w-full py-2.5 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-all"
                style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                Manage this Issue
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (isAuthenticated) {
    return (
      <PageWrapper title="" currentPage={isAuthority ? 'authority-issues' : 'public-feed'}>
        {pageContent}
      </PageWrapper>
    );
  }
  return (
    <div className="pt-16">
      <Navbar currentPage="public-feed" />
      <div className="max-w-7xl mx-auto px-4 py-8">{pageContent}</div>
    </div>
  );
}
