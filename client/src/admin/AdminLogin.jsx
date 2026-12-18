import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mail, Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { validateEmail } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { getSetting } = useSettings();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await login(data.email, data.password);
      if (res.user.role !== 'admin') {
        setError('email', { type: 'manual', message: 'Admin access required' });
        toast.error('Admin access required');
        return;
      }
      toast.success('Welcome to Admin Panel!');
      navigate('/admin/dashboard');
    } catch (error) {
      const message = error.response?.data?.error || 'Invalid email or password';
      setError('email', { type: 'manual', message });
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ background: 'var(--background)' }}>
      <div className="auth-card" style={{ maxWidth: '440px' }}>
        <div className="auth-header">
          <div className="auth-logo">
            <img 
              src={getSetting('site_logo', '/logo.webp')} 
              alt="Generous Mediwaves" 
              className="auth-logo-img"
              onError={(e) => { e.target.src = '/logo.webp'; }}
            />
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{getSetting('site_name', 'Generous Mediwaves')}</span>
          </div>
          <h1 className="auth-title">Admin Panel</h1>
          <p className="auth-subtitle">Sign in to manage your pharmacy</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          {errors.email && errors.email.type?.includes('manual') && (
            <div className="alert alert-error" style={{ marginBottom: '20px' }}>
              <AlertCircle size={20} />
              <div>
                <p className="alert-title">Error</p>
                <p className="alert-message">{errors.email.message}</p>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Admin Email <span style={{ color: 'var(--error)' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <Mail className="form-input-icon" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} size={20} />
              <input
                type="email"
                className="form-input"
                placeholder="admin@generousmediwaves.com"
                style={{ paddingLeft: '48px' }}
                {...register('email', { 
                  required: 'Email is required',
                  validate: value => validateEmail(value) || 'Invalid email address'
                })}
              />
            </div>
            {errors.email && !errors.email.type?.includes('manual') && <p className="form-error">{errors.email.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password <span style={{ color: 'var(--error)' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <Lock className="form-input-icon" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your password"
                style={{ paddingLeft: '48px', paddingRight: '48px' }}
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginBottom: '24px' }}>
            {loading ? (
              <>
                <Loader2 className="loading-spinner" size={20} />
                Signing in...
              </>
            ) : (
              'Sign In to Admin Panel'
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', paddingTop: '16px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <strong>Default credentials:</strong><br />
            Email: admin@generousmediwaves.com<br />
            Password: admin123
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Link to="/" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}