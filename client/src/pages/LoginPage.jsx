import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/quizService';
import useAuthStore from '../store/authStore';
import Spinner from '../components/Spinner';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuthStore();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const validate = () => {
    const e = {};
    if (!form.email)    e.email    = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setErrors({});
    setLoading(true);
    try {
      const { data } = await authService.login(form);
      setAuth(data.user, data.token);
      toast.success(`Welcome back, ${data.user.name}! 👋`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card animate-slide-up" style={{ boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Welcome Back</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '.25rem', fontSize: '.9rem' }}>
          Sign in to continue your learning journey
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Email */}
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">Email <span>*</span></label>
          <div className="input-group">
            <Mail size={16} className="input-icon" />
            <input
              id="login-email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
          </div>
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        {/* Password */}
        <div className="form-group">
          <label className="form-label" htmlFor="login-password">Password <span>*</span></label>
          <div className="input-group">
            <Lock size={16} className="input-icon" />
            <input
              id="login-password"
              type={showPass ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
              style={{ paddingRight: '2.75rem' }}
            />
            <button
              type="button"
              className="btn-icon"
              onClick={() => setShowPass(!showPass)}
              style={{ position: 'absolute', right: '.5rem', top: '50%', transform: 'translateY(-50%)' }}
              tabIndex={-1}
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <button
          id="login-submit"
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={loading}
          style={{ marginTop: '.5rem', justifyContent: 'center' }}
        >
          {loading ? <><Spinner size="sm" /> Signing in…</> : <><LogIn size={18} /> Sign In</>}
        </button>
      </form>

      <div className="divider" style={{ margin: '1.5rem 0' }}>or</div>

      <p style={{ textAlign: 'center', fontSize: '.9rem', color: 'var(--text-secondary)' }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ fontWeight: 600 }}>Create one free</Link>
      </p>
    </div>
  );
};

export default LoginPage;


//4 errors 1.login wrong password email  not showing any thing in ui 
//2.in create quiz page ui not good 
//3.options like AA two times will show 
//4.lloading not show in center 