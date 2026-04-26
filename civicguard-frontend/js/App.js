// ============================================================
// CivicGuard - Main App Component (Router)
// ============================================================

function App() {
  const [state, setState] = React.useState({
    page: AppState.currentPage,
    user: AppState.currentUser,
    params: AppState.params || {},
  });

  React.useEffect(() => {
    const unsub = AppState.subscribe(() => {
      setState({
        page: AppState.currentPage,
        user: AppState.currentUser,
        params: AppState.params || {},
      });
    });
    // Restore session from stored token and load initial data
    AppState.restoreSession();
    AppState.loadIssues();
    AppState.loadStats();
    return unsub;
  }, []);

  const { page, user, params } = state;

  // Render current page
  function renderPage() {
    switch (page) {
      case 'landing':
        return (
          <>
            <Navbar currentPage={page} />
            <LandingPage />
          </>
        );

      case 'login':
        if (user) {
          AppState.navigate(user.role === 'AUTHORITY' ? 'auth-dashboard' : 'citizen-dashboard');
          return null;
        }
        return <AuthPage mode="login" />;

      case 'register':
        if (user) {
          AppState.navigate(user.role === 'AUTHORITY' ? 'auth-dashboard' : 'citizen-dashboard');
          return null;
        }
        return <AuthPage mode="register" />;

      case 'citizen-dashboard':
        if (!user || user.role !== 'CITIZEN') {
          AppState.navigate('login');
          return null;
        }
        return <CitizenDashboard />;

      case 'report-issue':
        if (!user) {
          AppState.navigate('login');
          return null;
        }
        return <ReportIssuePage />;

      case 'public-feed':
        return <PublicFeedPage />;

      case 'issue-detail':
        if (!params.issueId) { AppState.navigate('public-feed'); return null; }
        return <IssueDetailPage issueId={params.issueId} />;

      case 'user-profile':
        if (!user) {
          AppState.navigate('login');
          return null;
        }
        return <UserProfilePage />;

      case 'auth-dashboard':
        if (!user || user.role !== 'AUTHORITY') {
          AppState.navigate('login');
          return null;
        }
        return <AuthorityDashboard />;

      case 'authority-issues':
        if (!user || user.role !== 'AUTHORITY') {
          AppState.navigate('login');
          return null;
        }
        return <AuthorityIssueManagement />;

      default:
        return (
          <>
            <Navbar currentPage={page} />
            <LandingPage />
          </>
        );
    }
  }

  return (
    <div key={page} className="fade-in">
      {renderPage()}
    </div>
  );
}

// ---- Mount App ----
const root = ReactDOM.createRoot(document.getElementById('app'));
root.render(<App />);
