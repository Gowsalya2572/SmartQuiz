import { Outlet } from 'react-router-dom';
import { Brain } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

const AuthLayout = () => (
  <>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          fontFamily: 'Inter, sans-serif',
          fontSize: '.875rem',
          borderRadius: '10px',
          boxShadow: '0 4px 20px rgba(0,0,0,.12)',
        },
      }}
    />
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 50%, #f0fdf4 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
    }}>
      {/* Brand mark */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '.625rem',
          background: '#fff', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)', padding: '.625rem 1.25rem',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '1rem',
        }}>
          <div style={{ background: 'var(--primary-600)', borderRadius: 'var(--radius-sm)', padding: '.375rem', display: 'flex' }}>
            <Brain size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em' }}>SmartQuiz</span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>AI-Powered Learning Platform</p>
      </div>

      <div style={{ width: '100%', maxWidth: 440 }}>
        <Outlet />
      </div>
    </div>
  </>
);

export default AuthLayout;
