// ============================================================
// CivicGuard - Landing Page
// ============================================================

function LandingPage() {
  return (
    <div className="min-h-screen">
      <LandingHero />
      <LandingStats />
      <LandingFeatures />
      <LandingHowItWorks />
      <LandingCategories />
      <LandingCTA />
      <LandingFooter />
    </div>
  );
}

// ---- HERO SECTION ----
function LandingHero() {
  return (
    <section className="hero-gradient min-h-screen flex items-center relative overflow-hidden pt-16">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-white/5 blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full bg-blue-400/10 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full bg-indigo-400/5 blur-2xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/90 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              Bengaluru's Civic Platform — Now Live
            </div>

            <h1 className="text-5xl lg:text-6xl font-black text-white leading-tight mb-6" style={{ fontFamily: 'Space Grotesk' }}>
              Your City,<br />
              <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #93c5fd, #a5f3fc)' }}>
                Your Voice.
              </span>
            </h1>

            <p className="text-white/80 text-lg mb-8 max-w-lg leading-relaxed">
              CivicGuard bridges the gap between citizens and municipal authorities. Report infrastructure issues, track resolution progress, and hold your city accountable — all in one platform.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              <button onClick={() => AppState.navigate('register')}
                className="px-8 py-4 rounded-2xl font-bold text-blue-700 bg-white hover:bg-blue-50 transition-all shadow-xl text-base hover:scale-105">
                <i className="fa-solid fa-plus-circle mr-2"></i>
                Report an Issue
              </button>
              <button onClick={() => AppState.navigate('public-feed')}
                className="px-8 py-4 rounded-2xl font-bold text-white border-2 border-white/30 hover:bg-white/10 transition-all text-base">
                <i className="fa-solid fa-map mr-2"></i>
                View Live Feed
              </button>
            </div>

            {/* Mini Stats */}
            <HeroMiniStats />
          </div>

          {/* Right - Visual Dashboard Preview */}
          <div className="hidden lg:block relative slide-up">
            <div className="bg-white/10 backdrop-blur rounded-3xl p-6 border border-white/20 shadow-2xl">
              {/* Mock dashboard preview */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-white font-semibold text-sm">Live Issue Feed</span>
                <span className="px-2 py-1 rounded-full bg-green-400/20 text-green-300 text-xs font-medium">
                  <span className="w-1.5 h-1.5 inline-block rounded-full bg-green-400 mr-1"></span>Live
                </span>
              </div>
              {(AppState.issues.length > 0 ? AppState.issues : MOCK_ISSUES).slice(0, 4).map((issue, i) => {
                const cfg = getStatusConfig(issue.status);
                const cat = getCategoryInfo(issue.category);
                return (
                  <div key={issue.id || i} className="flex items-center gap-3 p-3 mb-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
                    onClick={() => AppState.navigate('issue-detail', { issueId: issue.id })}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: cat.color + '30' }}>
                      <i className={`fa-solid ${cat.icon} text-sm`} style={{ color: cat.color }}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-medium truncate">{issue.title}</p>
                      <p className="text-white/50 text-xs">{issue.location.address.split(',')[0]}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-white/60 text-xs flex items-center gap-1">
                        <i className="fa-solid fa-triangle-exclamation text-xs"></i> {issue.upvotes}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: cfg.bg, color: cfg.color }}>
                        {cfg.label}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div className="mt-3 text-center">
                <button onClick={() => AppState.navigate('public-feed')}
                  className="text-blue-300 text-xs hover:text-blue-200 font-medium">
                  View all issues <i className="fa-solid fa-arrow-right ml-1"></i>
                </button>
              </div>
            </div>

            {/* Floating badges */}
            <div className="absolute -top-4 -right-4 bg-white rounded-2xl px-4 py-2 shadow-2xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <i className="fa-solid fa-check-circle text-green-600 text-sm"></i>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">Issue Resolved!</p>
                <p className="text-xs text-gray-500">Indiranagar, 100ft Rd</p>
              </div>
            </div>

            <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl px-4 py-2 shadow-2xl flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                <i className="fa-solid fa-triangle-exclamation text-orange-600 text-sm"></i>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">445 upvotes</p>
                <p className="text-xs text-gray-500">HSR Layout Tree</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 80L48 66.7C96 53.3 192 26.7 288 20C384 13.3 480 26.7 576 33.3C672 40 768 40 864 33.3C960 26.7 1056 13.3 1152 13.3C1248 13.3 1344 26.7 1392 33.3L1440 40V80H1392C1344 80 1248 80 1152 80C1056 80 960 80 864 80C768 80 672 80 576 80C480 80 384 80 288 80C192 80 96 80 48 80H0Z" fill="#f8fafc"/>
        </svg>
      </div>
    </section>
  );
}

// ---- HERO MINI STATS (live) ----
function HeroMiniStats() {
  const [s, setS] = React.useState(AppState.stats);
  React.useEffect(() => AppState.subscribe(() => setS(AppState.stats)), []);
  const stats = s
    ? [
        { val: Number(s.totalReports).toLocaleString() + '+', label: 'Issues Reported' },
        { val: s.resolutionRate + '%', label: 'Resolution Rate' },
        { val: Number(s.activeUsers).toLocaleString() + '+', label: 'Active Citizens' },
      ]
    : [
        { val: '...', label: 'Issues Reported' },
        { val: '...', label: 'Resolution Rate' },
        { val: '...', label: 'Active Citizens' },
      ];
  return (
    <div className="flex flex-wrap gap-6">
      {stats.map(st => (
        <div key={st.label}>
          <p className="text-2xl font-black text-white">{st.val}</p>
          <p className="text-white/60 text-sm">{st.label}</p>
        </div>
      ))}
    </div>
  );
}

// ---- STATS SECTION ----
function LandingStats() {
  const [liveStats, setLiveStats] = React.useState(AppState.stats);
  React.useEffect(() => AppState.subscribe(() => setLiveStats(AppState.stats)), []);
  const s = liveStats || { totalReports: '...', resolved: '...', resolutionRate: '...', activeUsers: '...' };
  const stats = [
    { val: s.totalReports === '...' ? '...' : Number(s.totalReports).toLocaleString(), label: 'Total Reports', icon: 'fa-flag', color: '#1d4ed8' },
    { val: s.resolved === '...' ? '...' : Number(s.resolved).toLocaleString(), label: 'Issues Resolved', icon: 'fa-check-circle', color: '#16a34a' },
    { val: s.resolutionRate === '...' ? '...' : s.resolutionRate + '%', label: 'Resolution Rate', icon: 'fa-chart-line', color: '#7c3aed' },
    { val: s.activeUsers === '...' ? '...' : Number(s.activeUsers).toLocaleString(), label: 'Active Citizens', icon: 'fa-users', color: '#ea580c' },
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100 card-hover">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                style={{ background: s.color + '15' }}>
                <i className={`fa-solid ${s.icon} text-xl`} style={{ color: s.color }}></i>
              </div>
              <p className="text-3xl font-black text-gray-900 mb-1" style={{ fontFamily: 'Space Grotesk' }}>{s.val}</p>
              <p className="text-gray-500 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- FEATURES SECTION ----
function LandingFeatures() {
  const features = [
    {
      icon: 'fa-map-location-dot',
      color: '#1d4ed8',
      title: 'Geospatial Reporting',
      desc: 'Pin exact locations on an interactive map using GPS or manual selection. Never miss an issue location again.'
    },
    {
      icon: 'fa-camera',
      color: '#7c3aed',
      title: 'Photo Evidence',
      desc: 'Upload photos to visually document infrastructure problems. AI-powered verification coming soon.'
    },
    {
      icon: 'fa-arrow-trend-up',
      color: '#ea580c',
      title: 'Community Upvoting',
      desc: 'Upvote issues in your locality. High-upvote issues get prioritized on the authority dashboard.'
    },
    {
      icon: 'fa-clock-rotate-left',
      color: '#16a34a',
      title: 'Real-time Tracking',
      desc: 'Track your reported issues from Pending → In Progress → Resolved with complete audit trail.'
    },
    {
      icon: 'fa-shield-halved',
      color: '#0891b2',
      title: 'Role-Based Access',
      desc: 'Citizens and authority officials have separate, secure dashboards with appropriate permissions.'
    },
    {
      icon: 'fa-bell',
      color: '#ca8a04',
      title: 'Status Notifications',
      desc: 'Get notified when your reported issue status changes. Stay informed throughout the resolution process.'
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold mb-4">
            Platform Features
          </span>
          <h2 className="text-4xl font-black text-gray-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>
            Everything you need to improve your city
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            CivicGuard provides powerful tools for citizens to report issues and authorities to resolve them efficiently.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="p-6 rounded-2xl border border-gray-100 card-hover bg-white hover:border-blue-100 group">
              <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ background: f.color + '15' }}>
                <i className={`fa-solid ${f.icon} text-lg`} style={{ color: f.color }}></i>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- HOW IT WORKS ----
function LandingHowItWorks() {
  const steps = [
    { step: '01', icon: 'fa-camera', color: '#1d4ed8', title: 'Spot & Report', desc: 'See an infrastructure issue? Take a photo, pin the location, select a category, and submit a report in under 2 minutes.' },
    { step: '02', icon: 'fa-users', color: '#7c3aed', title: 'Community Validates', desc: 'Other citizens in the area upvote the issue. High-priority issues rise to the top of the authority dashboard.' },
    { step: '03', icon: 'fa-building-columns', color: '#16a34a', title: 'Authority Acts', desc: 'Municipal officials review, assign to the relevant department, and begin the resolution process.' },
    { step: '04', icon: 'fa-check-double', color: '#ea580c', title: 'Issue Resolved', desc: 'Status updates in real-time. You get notified when your issue is resolved and can verify the fix.' },
  ];

  return (
    <section className="py-20" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #f0fdf4 100%)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full bg-green-50 text-green-700 text-sm font-semibold mb-4">
            How It Works
          </span>
          <h2 className="text-4xl font-black text-gray-900 mb-4" style={{ fontFamily: 'Space Grotesk' }}>
            From Report to Resolution
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            A transparent 4-step process that ensures every issue gets the attention it deserves.
          </p>
        </div>

        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-blue-200 via-purple-200 to-green-200"></div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="text-center relative">
                <div className="relative inline-block mb-6">
                  <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}cc)` }}>
                    <i className={`fa-solid ${s.icon} text-xl text-white`}></i>
                  </div>
                  <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white flex items-center justify-center text-xs font-black shadow-md"
                    style={{ color: s.color }}>
                    {s.step}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed px-2">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---- CATEGORIES ----
function LandingCategories() {
  const [liveStats, setLiveStats] = React.useState(AppState.stats);
  React.useEffect(() => AppState.subscribe(() => setLiveStats(AppState.stats)), []);
  const categoryCounts = liveStats?.categories?.counts || [];
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-50 text-orange-700 text-sm font-semibold mb-4">
            Issue Categories
          </span>
          <h2 className="text-4xl font-black text-gray-900" style={{ fontFamily: 'Space Grotesk' }}>
            Report Any Urban Issue
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((cat, idx) => (
            <button key={cat.id} onClick={() => AppState.navigate('public-feed')}
              className="p-5 rounded-2xl border-2 border-gray-100 text-center card-hover group hover:border-blue-100"
              style={{ borderColor: 'transparent' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = cat.color + '40'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
              <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ background: cat.color + '15' }}>
                <i className={`fa-solid ${cat.icon} text-2xl`} style={{ color: cat.color }}></i>
              </div>
              <p className="font-semibold text-gray-800 text-sm">{cat.label}</p>
              <p className="text-gray-400 text-xs mt-1">
                {categoryCounts[idx] ?? '...'} reports
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- CTA SECTION ----
function LandingCTA() {
  return (
    <section className="py-20">
      <div className="max-w-4xl mx-auto px-4">
        <div className="rounded-3xl p-12 text-center relative overflow-hidden shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #7c3aed 100%)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white/5 translate-y-24 -translate-x-24"></div>

          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-white/20 mx-auto mb-6 flex items-center justify-center">
              <i className="fa-solid fa-shield-halved text-white text-2xl"></i>
            </div>
            <h2 className="text-4xl font-black text-white mb-4" style={{ fontFamily: 'Space Grotesk' }}>
              Ready to make your city better?
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
              Join 8,400+ citizens who are actively improving urban infrastructure in Bengaluru. Every report makes a difference.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button onClick={() => AppState.navigate('register')}
                className="px-8 py-4 rounded-2xl font-bold text-blue-700 bg-white hover:bg-blue-50 transition-all shadow-xl hover:scale-105">
                <i className="fa-solid fa-user-plus mr-2"></i>
                Join as Citizen
              </button>
              <button onClick={() => AppState.navigate('login')}
                className="px-8 py-4 rounded-2xl font-bold text-white border-2 border-white/30 hover:bg-white/10 transition-all">
                <i className="fa-solid fa-building-columns mr-2"></i>
                Authority Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---- FOOTER ----
function LandingFooter() {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
                <i className="fa-solid fa-shield-halved text-white text-sm"></i>
              </div>
              <span className="font-bold text-xl" style={{ fontFamily: 'Space Grotesk' }}>
                Civic<span className="text-blue-400">Guard</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-4">
              Bridging the gap between citizens and municipal authorities for faster, transparent infrastructure issue resolution.
            </p>
            <div className="flex gap-3">
              {['fa-twitter', 'fa-linkedin', 'fa-github', 'fa-instagram'].map(icon => (
                <button key={icon} className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center transition-colors">
                  <i className={`fa-brands ${icon} text-sm`}></i>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-white text-sm uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2">
              {['Report Issue', 'Issue Feed', 'Interactive Map', 'How It Works'].map(item => (
                <li key={item}><a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">{item}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-white text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2"><i className="fa-solid fa-envelope w-4"></i> support@civicguard.in</li>
              <li className="flex items-center gap-2"><i className="fa-solid fa-phone w-4"></i> +91 80 2222 4444</li>
              <li className="flex items-center gap-2"><i className="fa-solid fa-location-dot w-4"></i> Bengaluru, Karnataka</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">© 2024 CivicGuard. All rights reserved.</p>
          <p className="text-gray-500 text-sm">Built with ❤️ for a better Bengaluru</p>
        </div>
      </div>
    </footer>
  );
}
