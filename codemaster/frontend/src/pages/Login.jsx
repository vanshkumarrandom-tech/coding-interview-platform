import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1200));

    // Mock login — in production, call your Express API
    const mockUser = {
      id: '1',
      username: form.email.split('@')[0],
      email: form.email,
      rating: 1842,
      rank: 'Expert',
    };
    const mockToken = 'mock_jwt_token_' + Date.now();
    login(mockUser, mockToken);
    toast.success(`Welcome back, ${mockUser.username}! 🎉`);
    navigate('/problems');
    setLoading(false);
  };

  const handleDemo = () => {
    const demoUser = { id: 'demo', username: 'demo_coder', email: 'demo@codemaster.dev', rating: 1500, rank: 'Specialist' };
    login(demoUser, 'demo_token');
    toast.success('Logged in as demo user!');
    navigate('/problems');
  };

  return (
    <div className="auth-page page">
      <div className="auth-container">
        {/* Left panel */}
        <div className="auth-left">
          <div className="auth-brand">
            <svg width="40" height="40" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="#2563EB"/>
              <path d="M8 10L4 14L8 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20 10L24 14L20 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 8L12 20" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span>CodeMaster</span>
          </div>
          <h1 className="auth-headline">Level up your coding skills</h1>
          <p className="auth-subheadline">Join 500,000+ developers mastering algorithms and data structures.</p>
          <div className="auth-features">
            {[
              { icon: '⚡', text: 'Monaco Editor with 4 languages' },
              { icon: '🤖', text: 'AI hints powered by Gemini' },
              { icon: '🏆', text: 'Weekly contests & global ranking' },
              { icon: '📊', text: 'Progress tracking & heatmaps' },
            ].map(f => (
              <div key={f.text} className="auth-feature">
                <span>{f.icon}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel — form */}
        <div className="auth-right">
          <div className="auth-card">
            <h2 className="auth-title">Welcome back</h2>
            <p className="auth-desc">Sign in to continue your journey</p>

            <button className="demo-btn" onClick={handleDemo}>
              <span>⚡</span> Try Demo Account
            </button>

            <div className="auth-divider"><span>or continue with email</span></div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>Email address</label>
                <input
                  className="input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>Password</label>
                  <a href="#forgot" className="forgot-link">Forgot password?</a>
                </div>
                <div className="input-with-icon">
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />
                  <button type="button" className="eye-btn" onClick={() => setShowPassword(v => !v)}>
                    {showPassword ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              <button type="submit" className={`btn btn-primary auth-submit ${loading ? 'loading' : ''}`} disabled={loading}>
                {loading ? (
                  <><div className="spinner" style={{width:'16px',height:'16px',borderWidth:'2px',borderTopColor:'white'}} /> Signing in...</>
                ) : 'Sign In →'}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account? <Link to="/signup">Create one free</Link>
            </p>

            <p className="auth-terms">
              By signing in, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
