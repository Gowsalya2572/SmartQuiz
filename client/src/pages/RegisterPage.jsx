import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/quizService';
import useAuthStore from '../store/authStore';
import Spinner from '../components/Spinner';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name    = 'Name is required';
    if (!form.email)           e.email   = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password)        e.password = 'Password is required';
    else if (form.password.length < 6)         e.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      const { data } = await authService.register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      setAuth(data.user, data.token);
      toast.success(`Welcome to SmartQuiz, ${data.user.name}! 🎉`);
      // navigate('/dashboard', { replace: true });
      navigate("/login");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (id, label, type, placeholder, icon, key, autocomplete) => (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>{label} <span>*</span></label>
      <div className="input-group">
        <span className="input-icon">{icon}</span>
        <input
          id={id}
          type={type}
          className={`form-input ${errors[key] ? 'error' : ''}`}
          placeholder={placeholder}
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          autoComplete={autocomplete}
        />
      </div>
      {errors[key] && <span className="form-error">{errors[key]}</span>}
    </div>
  );

  return (
    <div className="card animate-slide-up" style={{ boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)' }}>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Create Account</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '.25rem', fontSize: '.9rem' }}>
          Start your AI-powered learning journey today
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {field('reg-name',  'Full Name', 'text',  'Your full name',    <User size={16} />, 'name',  'name')}
        {field('reg-email', 'Email',     'email', 'you@example.com',   <Mail size={16} />, 'email', 'email')}

        {/* Password with toggle */}
        <div className="form-group">
          <label className="form-label" htmlFor="reg-password">Password <span>*</span></label>
          <div className="input-group">
            <Lock size={16} className="input-icon" />
            <input
              id="reg-password"
              type={showPass ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
              style={{ paddingRight: '2.75rem' }}
            />
            <button type="button" className="btn-icon" onClick={() => setShowPass(!showPass)}
              style={{ position: 'absolute', right: '.5rem', top: '50%', transform: 'translateY(-50%)' }} tabIndex={-1}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        {/* Confirm password */}
        <div className="form-group">
          <label className="form-label" htmlFor="reg-confirm">Confirm Password <span>*</span></label>
          <div className="input-group">
            <Lock size={16} className="input-icon" />
            <input
              id="reg-confirm"
              type={showPass ? 'text' : 'password'}
              className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Repeat your password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              autoComplete="new-password"
            />
          </div>
          {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
        </div>

        <button
          id="register-submit"
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={loading}
          style={{ marginTop: '.5rem', justifyContent: 'center' }}
        >
          {loading ? <><Spinner size="sm" /> Creating account…</> : <><UserPlus size={18} /> Create Account</>}
        </button>
      </form>

      <div className="divider" style={{ margin: '1.5rem 0' }}>or</div>

      <p style={{ textAlign: 'center', fontSize: '.9rem', color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
