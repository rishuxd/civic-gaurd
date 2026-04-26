// ============================================================
// CivicGuard - User Profile Page
// ============================================================

function UserProfilePage() {
  const [allIssues, setAllIssues] = React.useState(AppState.issues);
  React.useEffect(() => AppState.subscribe(() => setAllIssues([...AppState.issues])), []);

  const user = AppState.currentUser;
  const myIssues = allIssues.filter(i => i.reportedBy?.id === user.id);
  const stats = {
    total: myIssues.length,
    pending: myIssues.filter(i => i.status === 'pending').length,
    inProgress: myIssues.filter(i => i.status === 'inprogress').length,
    resolved: myIssues.filter(i => i.status === 'resolved').length,
  };
  const [activeTab, setActiveTab] = React.useState('my-reports');
  const [editMode, setEditMode] = React.useState(false);
  const [profileForm, setProfileForm] = React.useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    location: user.location || '',
  });

  const badges = [
    { icon: 'fa-flag', label: 'First Report', color: '#1d4ed8', earned: myIssues.length >= 1 },
    { icon: 'fa-fire', label: 'Active Citizen', color: '#ea580c', earned: myIssues.length >= 5 },
    { icon: 'fa-star', label: 'Community Hero', color: '#ca8a04', earned: myIssues.length >= 10 },
    { icon: 'fa-check-double', label: 'Issue Resolver', color: '#16a34a', earned: stats.resolved >= 3 },
    { icon: 'fa-users', label: 'Upvote Champion', color: '#7c3aed', earned: allIssues.filter(i => i.upvotedByMe).length >= 3 },
    { icon: 'fa-shield-halved', label: 'Verified User', color: '#0891b2', earned: true },
  ];

  const activityFeed = myIssues.slice(0, 5).map(issue => ({
    type: issue.status === 'resolved' ? 'resolved' : 'report',
    text: issue.status === 'resolved' ? `Your report was resolved: ${issue.title}` : `Reported: ${issue.title}`,
    time: issue.status === 'resolved' ? issue.updatedAt : issue.reportedAt,
    icon: issue.status === 'resolved' ? 'fa-check-circle' : 'fa-flag',
    color: issue.status === 'resolved' ? '#16a34a' : '#1d4ed8',
  })).filter(a => a.time);

  function handleSave() {
    setEditMode(false);
    showToast('Profile updated successfully!', 'success');
  }

  return (
    <PageWrapper title="My Profile" subtitle="Manage your account and track your civic contributions" currentPage="user-profile">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="space-y-5">
          {/* Avatar & Info */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="h-24 relative" style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8, #7c3aed)' }}>
              <div className="absolute inset-0 flex items-center justify-center opacity-10">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="absolute w-12 h-12 rounded-full border-2 border-white/30"
                    style={{ left: i * 80 - 20 + '%', top: Math.random() * 60 + '%' }}></div>
                ))}
              </div>
            </div>
            <div className="px-6 pb-6">
              <div className="flex items-end justify-between -mt-8 mb-4">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-black text-white border-4 border-white shadow-xl"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                  {user.avatar}
                </div>
                <button onClick={() => setEditMode(!editMode)}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 transition-colors">
                  <i className={`fa-solid ${editMode ? 'fa-times' : 'fa-pen'} mr-1`}></i>
                  {editMode ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {editMode ? (
                <div className="space-y-3">
                  {[
                    { label: 'Name', key: 'name', type: 'text', icon: 'fa-user' },
                    { label: 'Email', key: 'email', type: 'email', icon: 'fa-envelope' },
                    { label: 'Phone', key: 'phone', type: 'tel', icon: 'fa-phone' },
                    { label: 'Location', key: 'location', type: 'text', icon: 'fa-location-dot' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-xs text-gray-500 mb-1">{field.label}</label>
                      <div className="relative">
                        <i className={`fa-solid ${field.icon} absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs`}></i>
                        <input type={field.type} className="form-input pl-9 py-2 text-sm"
                          value={profileForm[field.key]}
                          onChange={e => setProfileForm({...profileForm, [field.key]: e.target.value})} />
                      </div>
                    </div>
                  ))}
                  <button onClick={handleSave}
                    className="w-full py-2.5 rounded-xl text-white font-semibold text-sm hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                    Save Changes
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                  <p className="text-blue-600 text-sm font-medium mb-3">Civic Contributor</p>
                  <div className="space-y-2">
                    {[
                      { icon: 'fa-envelope', val: user.email },
                      { icon: 'fa-phone', val: user.phone },
                      { icon: 'fa-location-dot', val: user.location },
                      { icon: 'fa-calendar', val: 'Joined ' + formatDate(user.createdAt || user.joinedAt) },
                    ].filter(i => i.val).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-500">
                        <i className={`fa-solid ${item.icon} w-4 text-gray-400 text-xs`}></i>
                        {item.val}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-4">My Contributions</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: stats.total, label: 'Reports', color: '#1d4ed8', icon: 'fa-flag' },
                { val: stats.resolved, label: 'Resolved', color: '#16a34a', icon: 'fa-check-circle' },
                { val: stats.inProgress, label: 'In Progress', color: '#d97706', icon: 'fa-spinner' },
                { val: allIssues.filter(i => i.upvotedByMe).length, label: 'Upvoted', color: '#7c3aed', icon: 'fa-triangle-exclamation' },
              ].map(s => (
                <div key={s.label} className="p-3 rounded-xl text-center" style={{ background: s.color + '10' }}>
                  <i className={`fa-solid ${s.icon} mb-1.5 block`} style={{ color: s.color }}></i>
                  <p className="text-xl font-black" style={{ color: s.color }}>{s.val}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Badges Earned</h3>
            <div className="grid grid-cols-3 gap-3">
              {badges.map((b, i) => (
                <div key={i} className={`p-2.5 rounded-xl text-center ${b.earned ? 'opacity-100' : 'opacity-30 grayscale'}`}
                  style={{ background: b.earned ? b.color + '12' : '#f1f5f9' }}>
                  <i className={`fa-solid ${b.icon} text-xl mb-1 block`} style={{ color: b.earned ? b.color : '#9ca3af' }}></i>
                  <p className="text-xs font-medium text-gray-700 leading-tight">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex border-b border-gray-100">
              {[
                { id: 'my-reports', label: 'My Reports', icon: 'fa-flag', count: myIssues.length },
                { id: 'activity', label: 'Activity', icon: 'fa-clock-rotate-left', count: activityFeed.length },
                { id: 'settings', label: 'Settings', icon: 'fa-gear', count: null },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors border-b-2 
                    ${activeTab === tab.id ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                  <i className={`fa-solid ${tab.icon}`}></i>
                  <span className="hidden sm:inline">{tab.label}</span>
                  {tab.count !== null && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                      style={{ background: activeTab === tab.id ? '#dbeafe' : '#f1f5f9', color: activeTab === tab.id ? '#1d4ed8' : '#6b7280' }}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* My Reports Tab */}
              {activeTab === 'my-reports' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900">All My Reports</h3>
                    <button onClick={() => AppState.navigate('report-issue')}
                      className="px-4 py-2 rounded-xl text-white text-sm font-semibold hover:opacity-90"
                      style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                      <i className="fa-solid fa-plus mr-1.5"></i>New Report
                    </button>
                  </div>

                  {/* Resolution summary */}
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    {[
                      { status: 'pending', icon: 'fa-clock', val: stats.pending },
                      { status: 'inprogress', icon: 'fa-spinner', val: stats.inProgress },
                      { status: 'resolved', icon: 'fa-check-circle', val: stats.resolved },
                    ].map(s => {
                      const cfg = getStatusConfig(s.status);
                      return (
                        <div key={s.status} className="p-3 rounded-xl border text-center" style={{ background: cfg.bg + '80', borderColor: cfg.dot + '40' }}>
                          <i className={`fa-solid ${s.icon} mb-1`} style={{ color: cfg.dot }}></i>
                          <p className="text-lg font-black" style={{ color: cfg.color }}>{s.val}</p>
                          <p className="text-xs" style={{ color: cfg.color }}>{cfg.label}</p>
                        </div>
                      );
                    })}
                  </div>

                  {myIssues.length === 0 ? (
                    <EmptyState icon="fa-flag" title="No reports yet" description="Start contributing to your city." />
                  ) : (
                    <div className="space-y-3">
                      {myIssues.map(issue => (
                        <CitizenIssueRow key={issue.id} issue={issue} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Activity Tab */}
              {activeTab === 'activity' && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="relative pl-6">
                    {activityFeed.map((a, idx) => (
                      <div key={idx} className="relative mb-5">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full flex items-center justify-center"
                          style={{ background: a.color + '20', border: `2px solid ${a.color}` }}>
                          <i className={`fa-solid ${a.icon} text-xs`} style={{ color: a.color, fontSize: '7px' }}></i>
                        </div>
                        {idx < activityFeed.length - 1 && (
                          <div className="absolute -left-4 top-4 w-0.5 h-full bg-gray-100"></div>
                        )}
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-sm font-medium text-gray-800">{a.text}</p>
                          <p className="text-xs text-gray-400 mt-1">{timeAgo(a.time)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="space-y-5">
                  <h3 className="font-bold text-gray-900">Account Settings</h3>

                  {/* Notification Settings */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Notifications</p>
                    <div className="space-y-3">
                      {[
                        { label: 'Status updates on my reports', desc: 'Get notified when your issue status changes', defaultOn: true },
                        { label: 'New issues in my area', desc: 'Be informed about new reports near you', defaultOn: true },
                        { label: 'Email notifications', desc: 'Receive updates via email', defaultOn: false },
                        { label: 'SMS notifications', desc: 'Receive SMS alerts for urgent issues', defaultOn: false },
                      ].map((notif, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{notif.label}</p>
                            <p className="text-xs text-gray-400">{notif.desc}</p>
                          </div>
                          <ToggleSwitch defaultOn={notif.defaultOn} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Privacy */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Privacy</p>
                    <div className="space-y-3">
                      {[
                        { label: 'Show my name on reports', defaultOn: true },
                        { label: 'Public profile visibility', defaultOn: true },
                      ].map((p, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <p className="text-sm font-medium text-gray-800">{p.label}</p>
                          <ToggleSwitch defaultOn={p.defaultOn} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Danger zone */}
                  <div className="p-4 rounded-xl bg-red-50 border border-red-100">
                    <p className="text-sm font-semibold text-red-800 mb-3">Danger Zone</p>
                    <button onClick={() => showToast('Account deletion requires email verification', 'warning')}
                      className="px-4 py-2 rounded-xl bg-white border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors">
                      Delete Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

// Toggle Switch Component
function ToggleSwitch({ defaultOn }) {
  const [on, setOn] = React.useState(defaultOn);
  return (
    <button onClick={() => setOn(!on)}
      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${on ? 'bg-blue-600' : 'bg-gray-200'}`}>
      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${on ? 'left-6' : 'left-1'}`}></span>
    </button>
  );
}
