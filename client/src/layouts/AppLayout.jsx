import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import useAuthStore from '../store/authStore';

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuthStore();

  return (
    <div className="app-layout">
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
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        {/* Top bar */}
        <header className="topbar">
          <button
            className="btn-icon"
            onClick={() => setSidebarOpen(true)}
            id="sidebar-toggle"
            style={{ display: 'none' }}  /* shown via CSS media query override below */
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            {/* Spacer on desktop — hamburger shows only on mobile via global CSS */}
            <style>{`
              @media (max-width: 1024px) {
                #sidebar-toggle { display: flex !important; }
                #sidebar-close-btn { display: flex !important; }
              }
            `}</style>
          </div>

          <div style={{ flex: 1 }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '.875rem' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '.5rem',
              background: '#fff', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', padding: '.375rem .75rem',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--primary-600)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '.75rem', fontWeight: 700, color: '#fff',
              }}>
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: '.85rem', fontWeight: 600 }}>{user?.name}</span>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
