import React, { useState } from 'react';
import axios from '../axiosConfig';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail, User, ArrowRight } from 'lucide-react';
import './Auth.css';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/auth/signup', formData);
      toast.success('Account created. You can now sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page hd-grid-stage">
      <div className="auth-card surface-panel">
        <header className="auth-header">
          <h1>Create account</h1>
          <p>Save hardware builds, track dispatches, and consult the advisor.</p>
        </header>

        <form onSubmit={handleSignup} className="auth-form">
          <div className="auth-field">
            <label htmlFor="signup-name">Full name</label>
            <div className="auth-input-wrap">
              <User size={16} strokeWidth={1.6} className="auth-input-icon" aria-hidden="true" />
              <input
                id="signup-name"
                type="text"
                name="name"
                className="hd-input auth-input"
                placeholder="Dinesh Rajan"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email">Email address</label>
            <div className="auth-input-wrap">
              <Mail size={16} strokeWidth={1.6} className="auth-input-icon" aria-hidden="true" />
              <input
                id="signup-email"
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
            <label htmlFor="signup-password">Password</label>
            <div className="auth-input-wrap">
              <Lock size={16} strokeWidth={1.6} className="auth-input-icon" aria-hidden="true" />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="hd-input auth-input auth-input-pass"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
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
            <span>{loading ? 'Creating account…' : 'Create account'}</span>
            {!loading && <ArrowRight size={16} strokeWidth={1.6} />}
          </button>
        </form>

        <footer className="auth-footer">
          <span>Already have an account?</span>
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </footer>
      </div>
    </div>
  );
};

export default Signup;
