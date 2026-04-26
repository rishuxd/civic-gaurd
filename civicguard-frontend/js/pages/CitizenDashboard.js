// ============================================================
// CivicGuard - Citizen Dashboard
// ============================================================

function CitizenDashboard() {
  const [issues, setIssues] = React.useState(AppState.issues);
  const [liveStats, setLiveStats] = React.useState(AppState.stats);
  const chartRef = React.useRef(null);

  React.useEffect(() => AppState.subscribe(() => {
    setIssues([...AppState.issues]);
    setLiveStats(AppState.stats);
  }), []);

  React.useEffect(() => {
    const canvas = document.getElementById('citizen-monthly-chart');
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();
    const monthly = liveStats?.monthly || { labels: [], reported: [], resolved: [] };
    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: monthly.labels,
        datasets: [
          { label: 'Reported', data: monthly.reported, backgroundColor: '#bfdbfe', borderColor: '#3b82f6', borderWidth: 2, borderRadius: 6 },
          { label: 'Resolved', data: monthly.resolved, backgroundColor: '#bbf7d0', borderColor: '#16a34a', borderWidth: 2, borderRadius: 6 },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { font: { size: 12 }, usePointStyle: true, pointStyleWidth: 8 } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } }, border: { display: false } }
        }
      }
    });
  }, [liveStats]);

  const user = AppState.currentUser;
  const myIssues = issues.filter(i => i.reportedBy?.id === user.id);
  const stats = {
    total: myIssues.length,
    pending: myIssues.filter(i => i.status === 'pending').length,
    inProgress: myIssues.filter(i => i.status === 'inprogress').length,
    resolved: myIssues.filter(i => i.status === 'resolved').length,
  };
  const cityStats = liveStats || { pending: '-', inProgress: '-', resolved: '-', resolutionRate: '-' };

  const recentIssues = myIssues.slice(0, 3);
  const topIssues = [...issues].sort((a, b) => b.upvotes - a.upvotes).slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const reportedThisMonth = myIssues.filter(i => new Date(i.reportedAt) >= startOfMonth).length;
  const resolvedThisWeek = myIssues.filter(i => i.status === 'resolved' && new Date(i.reportedAt) >= startOfWeek).length;

  return (
    <PageWrapper
      title={`${greeting}, ${user.name.split(' ')[0]}!`}
      subtitle="Here's what's happening in your city today"
      currentPage="citizen-dashboard"
      actions={
        <button onClick={() => AppState.navigate('report-issue')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold shadow-md hover:opacity-90 transition-all"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
          <i className="fa-solid fa-plus"></i>
          Report Issue
        </button>
      }>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="My Reports" value={stats.total} icon="fa-flag" gradient="stat-card-1" change={reportedThisMonth > 0 ? `↑ ${reportedThisMonth} this month` : 'All time'} />
        <StatCard label="Resolved" value={stats.resolved} icon="fa-check-circle" gradient="stat-card-2" change={resolvedThisWeek > 0 ? `↑ ${resolvedThisWeek} this week` : 'Keep it up!'} />
        <StatCard label="In Progress" value={stats.inProgress} icon="fa-spinner" gradient="stat-card-3" change="Being handled" />
        <StatCard label="Pending" value={stats.pending} icon="fa-clock" gradient="stat-card-4" change="Awaiting action" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* City Overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">City Overview</h2>
              <p className="text-sm text-gray-500">Issues by status this month</p>
            </div>
            <div className="flex gap-4 text-sm">
              {[
                { color: '#f59e0b', label: 'Pending', val: cityStats.pending },
                { color: '#3b82f6', label: 'In Progress', val: cityStats.inProgress },
                { color: '#10b981', label: 'Resolved', val: cityStats.resolved },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <div className="w-2 h-2 rounded-full mx-auto mb-1" style={{ background: s.color }}></div>
                  <p className="font-bold text-gray-800">{s.val}</p>
                  <p className="text-gray-400 text-xs">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="chart-wrap" style={{ height: '220px' }}>
            <canvas id="citizen-monthly-chart"></canvas>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { icon: 'fa-plus-circle', color: '#1d4ed8', label: 'Report New Issue', desc: 'Submit a new infrastructure report', action: 'report-issue' },
              { icon: 'fa-map', color: '#7c3aed', label: 'View Issue Map', desc: 'See all reported issues on map', action: 'public-feed' },
              { icon: 'fa-list-check', color: '#16a34a', label: 'My Reports', desc: 'Track all your submitted issues', action: 'user-profile' },
            ].map(a => (
              <button key={a.label} onClick={() => AppState.navigate(a.action)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors text-left group border border-gray-100 hover:border-blue-100">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                  style={{ background: a.color + '15' }}>
                  <i className={`fa-solid ${a.icon}`} style={{ color: a.color }}></i>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{a.label}</p>
                  <p className="text-xs text-gray-400">{a.desc}</p>
                </div>
                <i className="fa-solid fa-chevron-right text-gray-300 ml-auto text-xs"></i>
              </button>
            ))}
          </div>

          {/* Resolution rate card */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-green-800">City Resolution Rate</span>
              <span className="text-lg font-black text-green-700">{cityStats.resolutionRate}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill bg-green-500" style={{ width: (cityStats.resolutionRate || 0) + '%' }}></div>
            </div>
            <p className="text-xs text-green-600 mt-1.5">{cityStats.resolutionRate >= 70 ? 'Great work!' : 'Keep reporting issues'}</p>
          </div>
        </div>
      </div>

      {/* My Recent Issues */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">My Recent Reports</h2>
            <p className="text-sm text-gray-500">Your latest submitted issues</p>
          </div>
          <button onClick={() => AppState.navigate('user-profile')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all <i className="fa-solid fa-arrow-right ml-1"></i>
          </button>
        </div>

        {recentIssues.length === 0 ? (
          <EmptyState icon="fa-flag" title="No reports yet" description="Start by reporting an infrastructure issue in your area."
            action={<button onClick={() => AppState.navigate('report-issue')} className="px-5 py-2 rounded-xl text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>Report Issue</button>} />
        ) : (
          <div className="space-y-3">
            {recentIssues.map(issue => (
              <CitizenIssueRow key={issue.id} issue={issue} />
            ))}
          </div>
        )}
      </div>

      {/* Trending Issues in City */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">🔥 Trending in Your City</h2>
            <p className="text-sm text-gray-500">Most upvoted issues right now</p>
          </div>
          <button onClick={() => AppState.navigate('public-feed')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all <i className="fa-solid fa-arrow-right ml-1"></i>
          </button>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {topIssues.map(issue => (
            <IssueCard key={issue.id} issue={issue} onClick={i => AppState.navigate('issue-detail', { issueId: i.id })} />
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

function CitizenIssueRow({ issue }) {
  const cfg = getStatusConfig(issue.status);
  const cat = getCategoryInfo(issue.category);
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer border border-gray-50 hover:border-blue-50 group"
      onClick={() => AppState.navigate('issue-detail', { issueId: issue.id })}>
      {issue.images?.[0] ? (
        <img src={issue.images[0]} alt="" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: cat.color + '15' }}>
          <i className={`fa-solid ${cat.icon}`} style={{ color: cat.color }}></i>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-gray-900 truncate">{issue.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <CategoryBadge categoryId={issue.category} />
          <span className="text-xs text-gray-400">{timeAgo(issue.reportedAt)}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <StatusBadge status={issue.status} />
        <span className="text-xs text-gray-400 flex items-center gap-1">
          <i className="fa-solid fa-triangle-exclamation text-xs"></i> {issue.upvotes}
        </span>
      </div>
      <i className="fa-solid fa-chevron-right text-gray-300 text-xs group-hover:text-blue-400 transition-colors"></i>
    </div>
  );
}

