import { useState } from 'react';
import { User, Mail, Lock, Save, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../services/quizService';
import useAuthStore from '../store/authStore';
import Spinner from '../components/Spinner';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const [name, setName]     = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving(true);
    try {
      const { data } = await authService.updateProfile({ name: name.trim() });
      updateUser(data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      toast.error('All password fields are required'); return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters'); return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    setPwSaving(true);
    try {
      await authService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account settings</p>
      </div>

      {/* Avatar + Info */}
      <div className="card animate-slide-up" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.75rem', fontWeight: 800, color: '#fff', flexShrink: 0,
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 style={{ fontWeight: 800, marginBottom: '.125rem' }}>{user?.name}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '.875rem', margin: 0 }}>{user?.email}</p>
        </div>
      </div>

      {/* Edit Name */}
      <div className="card animate-slide-up" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h3 className="card-title"><User size={18} style={{ marginRight: '.5rem', verticalAlign: 'middle' }} />Personal Info</h3>
        </div>
        <form onSubmit={handleSaveName} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="profile-name">Full Name</label>
            <div className="input-group">
              <User size={16} className="input-icon" />
              <input
                id="profile-name"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="input-group">
              <Mail size={16} className="input-icon" />
              <input
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ opacity: .65, cursor: 'not-allowed' }}
              />
            </div>
            <span className="form-hint">Email cannot be changed</span>
          </div>
          <button id="save-profile-btn" type="submit" className="btn btn-primary" disabled={saving} style={{ alignSelf: 'flex-start' }}>
            {saving ? <><Spinner size="sm" /> Saving…</> : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card animate-slide-up">
        <div className="card-header">
          <h3 className="card-title"><KeyRound size={18} style={{ marginRight: '.5rem', verticalAlign: 'middle' }} />Change Password</h3>
        </div>
        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { id: 'cur-pw',  label: 'Current Password', key: 'currentPassword' },
            { id: 'new-pw',  label: 'New Password',      key: 'newPassword',     hint: 'Minimum 6 characters' },
            { id: 'conf-pw', label: 'Confirm New Password', key: 'confirmPassword' },
          ].map(({ id, label, key, hint }) => (
            <div key={key} className="form-group">
              <label className="form-label" htmlFor={id}>{label}</label>
              <div className="input-group">
                <Lock size={16} className="input-icon" />
                <input
                  id={id}
                  type="password"
                  className="form-input"
                  value={pwForm[key]}
                  onChange={(e) => setPwForm({ ...pwForm, [key]: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
              {hint && <span className="form-hint">{hint}</span>}
            </div>
          ))}
          <button id="change-pw-btn" type="submit" className="btn btn-primary" disabled={pwSaving} style={{ alignSelf: 'flex-start' }}>
            {pwSaving ? <><Spinner size="sm" /> Updating…</> : <><KeyRound size={16} /> Update Password</>}
          </button>
        </form>
      </div>
    </div>
  );
}
