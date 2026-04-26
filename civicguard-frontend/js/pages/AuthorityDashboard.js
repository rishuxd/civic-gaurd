// ============================================================
// CivicGuard - Authority Dashboard
// ============================================================

function AuthorityDashboard() {
  const [issues, setIssues] = React.useState(AppState.issues);
  const [liveStats, setLiveStats] = React.useState(AppState.stats);
  const trendChartRef = React.useRef(null);
  const catChartRef = React.useRef(null);

  React.useEffect(() => AppState.subscribe(() => {
    setIssues([...AppState.issues]);
    setLiveStats(AppState.stats);
  }), []);

  const user = AppState.currentUser;
  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === 'pending').length,
    inProgress: issues.filter(i => i.status === 'inprogress').length,
    resolved: issues.filter(i => i.status === 'resolved').length,
  };
  const cityStats = liveStats || {};
  const monthly = cityStats.monthly || { labels: [], reported: [], resolved: [] };
  const catStats = cityStats.categories || { labels: [], counts: [] };

  const highPriority = issues.filter(i => i.priority === 'high' && i.status !== 'resolved')
    .sort((a, b) => b.upvotes - a.upvotes);

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const thisWeek = issues.filter(i => new Date(i.reportedAt) > oneWeekAgo).length;

  React.useEffect(() => {
    setTimeout(() => {
      // Monthly Trend Chart
      const c1 = document.getElementById('auth-trend-chart');
      if (c1) {
        if (trendChartRef.current) trendChartRef.current.destroy();
        trendChartRef.current = new Chart(c1, {
          type: 'line',
          data: {
            labels: monthly.labels,
            datasets: [
              {
                label: 'Reported',
                data: monthly.reported,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59,130,246,0.1)',
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#3b82f6',
                pointRadius: 4,
              },
              {
                label: 'Resolved',
                data: monthly.resolved,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16,185,129,0.1)',
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#10b981',
                pointRadius: 4,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top', labels: { usePointStyle: true, pointStyleWidth: 8, font: { size: 12 } } }
            },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 11 } } },
              y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } }, border: { display: false } }
            }
          }
        });
      }

      // Category Doughnut
      const c2 = document.getElementById('auth-cat-chart');
      if (c2) {
        if (catChartRef.current) catChartRef.current.destroy();
        catChartRef.current = new Chart(c2, {
          type: 'doughnut',
          data: {
            labels: catStats.labels,
            datasets: [{
              data: catStats.counts,
              backgroundColor: CATEGORIES.map(c => c.color),
              borderWidth: 2,
              borderColor: '#fff',
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
              legend: {
                position: 'right',
                labels: { font: { size: 11 }, usePointStyle: true, pointStyleWidth: 8, padding: 12 }
              }
            }
          }
        });
      }
    }, 100);
  }, [liveStats]);

  return (
    <PageWrapper
      title={`Authority Dashboard 🏛️`}
      subtitle={`${user.department || 'Government Authority'} — ${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
      currentPage="auth-dashboard"
      actions={
        <button onClick={() => AppState.navigate('authority-issues')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold shadow-md hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
          <i className="fa-solid fa-clipboard-list"></i>
          Manage Issues
        </button>
      }>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="stat-card-1 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-80">Total Issues</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-flag"></i>
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.total}</p>
          <p className="text-xs opacity-70 mt-1">↑ {thisWeek} this week</p>
        </div>
        <div className="stat-card-4 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-80">Pending</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-clock"></i>
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.pending}</p>
          <p className="text-xs opacity-70 mt-1">Needs attention</p>
        </div>
        <div className="rounded-2xl p-5 text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #0369a1, #0891b2)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-80">In Progress</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-gear"></i>
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.inProgress}</p>
          <p className="text-xs opacity-70 mt-1">Being handled</p>
        </div>
        <div className="stat-card-2 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm opacity-80">Resolved</span>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-check-circle"></i>
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.resolved}</p>
          <p className="text-xs opacity-70 mt-1">↑ {cityStats.resolutionRate ?? '-'}% rate</p>
        </div>
      </div>

      {/* Performance KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Avg Resolution Time', val: cityStats.avgResolutionDays != null ? cityStats.avgResolutionDays + ' days' : '-', icon: 'fa-stopwatch', color: '#7c3aed' },
          { label: 'Active Citizens', val: cityStats.activeUsers ? Number(cityStats.activeUsers).toLocaleString() : '-', icon: 'fa-users', color: '#1d4ed8' },
          { label: 'Resolution Rate', val: cityStats.resolutionRate != null ? cityStats.resolutionRate + '%' : '-', icon: 'fa-chart-line', color: '#16a34a' },
          { label: 'Pending > 7 Days', val: cityStats.pendingOver7Days ?? '-', icon: 'fa-triangle-exclamation', color: '#dc2626' },
        ].map(kpi => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: kpi.color + '15' }}>
                <i className={`fa-solid ${kpi.icon}`} style={{ color: kpi.color }}></i>
              </div>
              <div>
                <p className="text-xs text-gray-500">{kpi.label}</p>
                <p className="text-lg font-black text-gray-900">{kpi.val}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Monthly Issue Trends</h2>
              <p className="text-sm text-gray-500">Reported vs Resolved issues</p>
            </div>
            <select className="form-input py-1.5 px-3 text-xs w-auto">
              <option>Last 6 months</option>
              <option>Last 3 months</option>
              <option>This year</option>
            </select>
          </div>
          <div style={{ height: '240px' }}>
            <canvas id="auth-trend-chart"></canvas>
          </div>
        </div>

        {/* Category Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-1">By Category</h2>
          <p className="text-sm text-gray-500 mb-4">Distribution of issue types</p>
          <div style={{ height: '240px' }}>
            <canvas id="auth-cat-chart"></canvas>
          </div>
        </div>
      </div>

      {/* Department Resolution Progress */}
      {(() => {
        const deptColors = ['#1d4ed8','#ca8a04','#0891b2','#16a34a','#7c3aed','#dc2626','#0369a1','#ea580c'];
        const assigned = issues.filter(i => i.assignedTo);
        const deptMap = {};
        assigned.forEach(i => {
          if (!deptMap[i.assignedTo]) deptMap[i.assignedTo] = { total: 0, resolved: 0 };
          deptMap[i.assignedTo].total++;
          if (i.status === 'resolved') deptMap[i.assignedTo].resolved++;
        });
        const depts = Object.entries(deptMap)
          .sort((a, b) => b[1].total - a[1].total)
          .slice(0, 6);
        if (depts.length === 0) return null;
        return (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Department Performance</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {depts.map(([name, d], idx) => {
                const pct = d.total > 0 ? Math.round((d.resolved / d.total) * 100) : 0;
                const color = deptColors[idx % deptColors.length];
                return (
                  <div key={name} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-800 truncate max-w-48">{name}</span>
                      <span className="text-sm font-bold flex-shrink-0 ml-2" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="progress-bar mb-1.5">
                      <div className="progress-fill" style={{ width: pct + '%', background: color }}></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{d.resolved} resolved</span>
                      <span>{d.total - d.resolved} pending</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* High Priority Queue */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">🔴 High Priority Queue</h2>
            <p className="text-sm text-gray-500">Unresolved high-priority issues needing immediate attention</p>
          </div>
          <button onClick={() => AppState.navigate('authority-issues')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Manage all <i className="fa-solid fa-arrow-right ml-1"></i>
          </button>
        </div>
        <div className="space-y-3">
          {highPriority.slice(0, 4).map(issue => (
            <AuthorityIssueRow key={issue.id} issue={issue} compact />
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

// Authority Issue Row (reused in multiple places)
function AuthorityIssueRow({ issue, compact, onUpdate }) {
  const cat = getCategoryInfo(issue.category);
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors border border-gray-50 hover:border-blue-50 cursor-pointer group"
      onClick={() => AppState.navigate('issue-detail', { issueId: issue.id })}>
      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
        {issue.images?.[0] ? (
          <img src={issue.images[0]} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: cat.color + '20' }}>
            <i className={`fa-solid ${cat.icon}`} style={{ color: cat.color }}></i>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-gray-900 truncate">{issue.title}</p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <CategoryBadge categoryId={issue.category} />
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <i className="fa-solid fa-location-dot text-xs"></i>
            {issue.location.address.split(',')[0]}
          </span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <i className="fa-solid fa-triangle-exclamation text-xs text-orange-400"></i>
            {issue.upvotes} votes
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <StatusBadge status={issue.status} />
        <PriorityBadge priority={issue.priority} />
      </div>
      <i className="fa-solid fa-chevron-right text-gray-300 text-xs group-hover:text-blue-400 transition-colors"></i>
    </div>
  );
}
