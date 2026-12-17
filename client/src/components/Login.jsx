import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserContext } from '../context/UserContext';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(UserContext);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        toast.success('Signed in');
        navigate('/');
      } else {
        toast.error(result.message || 'Invalid credentials');
      }
    } catch {
      toast.error('Could not reach authentication server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page hd-grid-stage">
      <div className="auth-card surface-panel">
        <header className="auth-header">
          <h1>Sign in</h1>
          <p>Access your saved cart, order history, and build advisor.</p>
        </header>

        <form onSubmit={handleLogin} className="auth-form">
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <div className="auth-input-wrap">
              <Mail size={16} strokeWidth={1.6} className="auth-input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                name="email"
                className="hd-input auth-input"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-input-wrap">
              <Lock size={16} strokeWidth={1.6} className="auth-input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="hd-input auth-input auth-input-pass"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary auth-submit">
            <span>{loading ? 'Signing in…' : 'Sign in'}</span>
            {!loading && <ArrowRight size={16} strokeWidth={1.6} />}
          </button>
        </form>

        <footer className="auth-footer">
          <span>New to HyperDrive?</span>
          <Link to="/signup" className="auth-link">
            Create an account
          </Link>
        </footer>
      </div>
    </div>
  );
};

export default Login;
