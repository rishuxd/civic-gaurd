// ============================================================
// CivicGuard - Auth Pages (Login + Register)
// ============================================================

function AuthPage({ mode }) {
  const [tab, setTab] = React.useState(mode || 'login');
  const [role, setRole] = React.useState('citizen');
  const [form, setForm] = React.useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', department: '' });
  const [loading, setLoading] = React.useState(false);
  const [showPass, setShowPass] = React.useState(false);
  const [errors, setErrors] = React.useState({});

  function validate() {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (tab === 'register') {
      if (!form.name) errs.name = 'Full name is required';
      if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
      if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      let user;
      if (tab === 'login') {
        user = await api.login(form.email, form.password, role);
      } else {
        user = await api.register({ name: form.name, email: form.email, password: form.password, phone: form.phone, role, department: form.department });
      }
      AppState.setUser(user);
    } catch (err) {
      setErrors({ submit: err.message });
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e8f5e9 100%)' }}>
      {/* Left Panel - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 hero-gradient items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white"
              style={{
                width: Math.random() * 100 + 20 + 'px',
                height: Math.random() * 100 + 20 + 'px',
                left: Math.random() * 100 + '%',
                top: Math.random() * 100 + '%',
                opacity: Math.random() * 0.3
              }}></div>
          ))}
        </div>

        <div className="relative text-center">
          <div className="w-24 h-24 rounded-3xl bg-white/20 mx-auto mb-8 flex items-center justify-center">
            <i className="fa-solid fa-shield-halved text-white text-4xl"></i>
          </div>
          <h2 className="text-4xl font-black text-white mb-4" style={{ fontFamily: 'Space Grotesk' }}>CivicGuard</h2>
          <p className="text-white/80 text-lg mb-10 max-w-sm">
            Empowering citizens to build better cities through transparent infrastructure reporting.
          </p>

          {/* Feature list */}
          {[
            'Report issues with photos & GPS',
            'Track resolution in real-time',
            'Community upvoting system',
            'Transparent authority dashboard',
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 mb-3 text-left">
              <div className="w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-check text-green-300 text-xs"></i>
              </div>
              <span className="text-white/80 text-sm">{f}</span>
            </div>
          ))}

          {/* Stats */}
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[['2,847+', 'Reports'], ['68%', 'Resolved'], ['8,400+', 'Users']].map(([val, label]) => (
              <div key={label} className="bg-white/10 rounded-xl p-3 border border-white/20">
                <p className="text-xl font-black text-white">{val}</p>
                <p className="text-white/60 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo (mobile) */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
              <i className="fa-solid fa-shield-halved text-white text-sm"></i>
            </div>
            <span className="font-bold text-xl text-gray-900" style={{ fontFamily: 'Space Grotesk' }}>
              Civic<span className="text-blue-600">Guard</span>
            </span>
          </div>

          {/* Tab switcher */}
          <div className="flex bg-gray-100 rounded-2xl p-1 mb-8">
            {[['login', 'Sign In'], ['register', 'Create Account']].map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
                {label}
              </button>
            ))}
          </div>

          <h1 className="text-2xl font-black text-gray-900 mb-1" style={{ fontFamily: 'Space Grotesk' }}>
            {tab === 'login' ? 'Welcome back!' : 'Join CivicGuard'}
          </h1>
          <p className="text-gray-500 text-sm mb-6">
            {tab === 'login' ? 'Sign in to your account to continue' : 'Create your account and start making a difference'}
          </p>

          {/* Role Selector */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">I am a</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'citizen', icon: 'fa-user', label: 'Citizen', desc: 'Report & track issues' },
                { val: 'authority', icon: 'fa-building-columns', label: 'Authority', desc: 'Manage & resolve issues' },
              ].map(r => (
                <button key={r.val} onClick={() => setRole(r.val)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${role === r.val ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-200'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <i className={`fa-solid ${r.icon} text-sm ${role === r.val ? 'text-blue-600' : 'text-gray-400'}`}></i>
                    <span className={`text-sm font-semibold ${role === r.val ? 'text-blue-700' : 'text-gray-700'}`}>{r.label}</span>
                  </div>
                  <p className="text-xs text-gray-400">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <i className="fa-solid fa-user absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                  <input className="form-input pl-10" placeholder="Rahul Sharma"
                    value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <i className="fa-solid fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                <input type="email" className="form-input pl-10" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {tab === 'register' && role === 'authority' && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Department</label>
                <div className="relative">
                  <i className="fa-solid fa-briefcase absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                  <select className="form-input pl-10 appearance-none"
                    value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
            )}

            {tab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <i className="fa-solid fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                  <input className="form-input pl-10" placeholder="+91 98765 43210"
                    value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <i className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                <input type={showPass ? 'text' : 'password'} className="form-input pl-10 pr-10" placeholder="••••••••"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <i className={`fa-solid ${showPass ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {tab === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <i className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                  <input type="password" className="form-input pl-10" placeholder="••••••••"
                    value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} />
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            )}

            {tab === 'login' && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                  <span className="text-sm text-gray-500">Remember me</span>
                </label>
                <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Forgot password?</a>
              </div>
            )}

            {tab === 'register' && (
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 mt-0.5" required />
                <span className="text-xs text-gray-500">
                  I agree to the <a href="#" className="text-blue-600">Terms of Service</a> and <a href="#" className="text-blue-600">Privacy Policy</a>
                </span>
              </label>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white transition-all disabled:opacity-70 hover:opacity-90 shadow-lg mt-2"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  {tab === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                <span>
                  {tab === 'login' ? <><i className="fa-solid fa-right-to-bracket mr-2"></i>Sign In</> : <><i className="fa-solid fa-user-plus mr-2"></i>Create Account</>}
                </span>
              )}
            </button>
          </form>

          {errors.submit && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-100">
              <p className="text-xs text-red-700 text-center">{errors.submit}</p>
            </div>
          )}

          <p className="text-center text-gray-500 text-sm mt-5">
            {tab === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
              className="text-blue-600 font-semibold hover:text-blue-700">
              {tab === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>

          <button onClick={() => AppState.navigate('landing')}
            className="w-full mt-4 py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors">
            <i className="fa-solid fa-arrow-left mr-1"></i> Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
