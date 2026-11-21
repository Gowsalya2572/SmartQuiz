import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, PlusCircle, History, User, LogOut,
  BookOpen, Menu, X, Brain,
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const navLinks = [
  { to: '/dashboard',     icon: <LayoutDashboard size={18} />, label: 'Dashboard'    },
  { to: '/create-quiz',   icon: <PlusCircle size={18} />,      label: 'Create Quiz'  },
  { to: '/history',       icon: <History size={18} />,          label: 'Quiz History' },
  { to: '/profile',       icon: <User size={18} />,             label: 'Profile'      },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 39 }}
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.625rem' }}>
              <div style={{
                background: 'var(--primary-600)', borderRadius: 'var(--radius-md)',
                padding: '.5rem', display: 'flex',
              }}>
                <Brain size={20} color="#fff" />
              </div>
              <div>
                <p style={{ color: '#fff', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>SmartQuiz</p>
                <p style={{ color: 'rgba(255,255,255,.45)', fontSize: '.7rem' }}>AI Learning Platform</p>
              </div>
            </div>
            <button
              className="btn-icon"
              onClick={onClose}
              style={{ color: 'rgba(255,255,255,.5)', display: 'none' }}
              id="sidebar-close-btn"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {navLinks.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              {icon}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,.08)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '.75rem',
            padding: '.75rem', borderRadius: 'var(--radius-md)',
            background: 'rgba(255,255,255,.06)', marginBottom: '.625rem',
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'var(--primary-600)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '.85rem', fontWeight: 700, color: '#fff', flexShrink: 0,
            }}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ color: '#fff', fontSize: '.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </p>
              <p style={{ color: 'rgba(255,255,255,.4)', fontSize: '.72rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="sidebar-link"
            style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer' }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
