import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { validateEmail } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const { getSetting } = useSettings();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setError
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser(data.email, data.password, data.name);
      toast.success('Account created successfully! Please sign in.');
      navigate('/login');
    } catch (error) {
      const message = error.response?.data?.error || 'Registration failed. Please try again.';
      setError('email', { type: 'manual', message });
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <img 
              src={getSetting('site_logo', '/logo.webp')} 
              alt="Generous Mediwaves" 
              className="auth-logo-img"
              onError={(e) => { e.target.src = '/logo.webp'; }}
            />
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{getSetting('site_name', 'Generous Mediwaves')}</span>
          </Link>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join us for a better healthcare experience</p>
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
            <label className="form-label">Full Name <span style={{ color: 'var(--error)' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <User className="form-input-icon" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} size={20} />
              <input
                type="text"
                className="form-input"
                placeholder="John Doe"
                style={{ paddingLeft: '48px' }}
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } })}
              />
            </div>
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address <span style={{ color: 'var(--error)' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <Mail className="form-input-icon" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} size={20} />
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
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
                placeholder="Create a password"
                style={{ paddingLeft: '48px', paddingRight: '48px' }}
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                  validate: value => (value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value)) || 'Password must contain uppercase and number'
                })}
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
            <p className="form-help">At least 8 characters with uppercase letter and number</p>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password <span style={{ color: 'var(--error)' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <Lock className="form-input-icon" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} size={20} />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Confirm your password"
                style={{ paddingLeft: '48px', paddingRight: '48px' }}
                {...register('confirmPassword', { 
                  required: 'Please confirm your password',
                  validate: value => value === password || 'Passwords do not match'
                })}
              />
              <button
                type="button"
                style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
          </div>

          <div className="form-group">
            <label className="checkbox-group">
              <input 
                type="checkbox" 
                {...register('terms', { required: 'You must accept the terms and conditions' })} 
              />
              <span>
                I agree to the <Link to="/page/terms-conditions" style={{ color: 'var(--primary)' }}>Terms & Conditions</Link> 
                and <Link to="/page/privacy-policy" style={{ color: 'var(--primary)' }}>Privacy Policy</Link>
              </span>
            </label>
            {errors.terms && <p className="form-error">{errors.terms.message}</p>}
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginBottom: '16px' }}>
            {loading ? (
              <>
                <Loader2 className="loading-spinner" size={20} />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="divider">or sign up with</div>

        <div className="social-login">
          <button type="button" className="social-btn">
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            <span>Continue with Google</span>
          </button>
          <button type="button" className="social-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.579v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            <span>Continue with GitHub</span>
          </button>
        </div>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}