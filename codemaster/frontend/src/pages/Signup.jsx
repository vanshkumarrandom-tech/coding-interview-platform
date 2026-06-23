import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import toast from 'react-hot-toast';
import './Auth.css';

const PasswordStrength = ({ password }) => {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Special character', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['', 'var(--red-500)', 'var(--orange-500)', 'var(--yellow-500)', 'var(--green-500)'];
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;

  return (
    <div className="password-strength">
      <div className="pw-bars">
        {[1,2,3,4].map(i => (
          <div key={i} className="pw-bar" style={{background: i <= score ? colors[score] : 'var(--gray-200)'}} />
        ))}
      </div>
      <span className="pw-label" style={{color: colors[score]}}>{labels[score]}</span>
      <div className="pw-checks">
        {checks.map(c => (
          <div key={c.label} className={`pw-check ${c.ok ? 'ok' : ''}`}>
            {c.ok ? '✓' : '○'} {c.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.username.length < 3) { toast.error('Username must be at least 3 characters'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));

    const newUser = {
      id: Date.now().toString(),
      username: form.username,
      email: form.email,
      rating: 0,
      rank: 'Newbie',
    };
    login(newUser, 'new_jwt_' + Date.now());
    toast.success(`Welcome to CodeMaster, ${form.username}! 🚀`);
    navigate('/problems');
    setLoading(false);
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
          <h1 className="auth-headline">Start your journey today</h1>
          <p className="auth-subheadline">Free forever. No credit card required. Join thousands of engineers who cracked FAANG interviews.</p>
          <div className="auth-testimonials">
            {[
              { text: 'Got my Google offer after 2 months on CodeMaster!', user: 'priya_dev', role: 'SWE @ Google' },
              { text: 'The AI hints are a game changer. Finally understood DP.', user: 'alex_c', role: 'SWE @ Meta' },
            ].map(t => (
              <div key={t.user} className="testimonial">
                <p>"{t.text}"</p>
                <div className="testimonial__user">
                  <div className="testimonial__avatar">{t.user[0].toUpperCase()}</div>
                  <div>
                    <div className="testimonial__name">{t.user}</div>
                    <div className="testimonial__role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="auth-right">
          <div className="auth-card">
            <h2 className="auth-title">Create your account</h2>
            <p className="auth-desc">Free account — no credit card needed</p>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>Username</label>
                <input
                  className="input"
                  type="text"
                  name="username"
                  placeholder="your_username"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
                {form.username && form.username.length >= 3 && (
                  <div className="field-ok">✓ Username available</div>
                )}
              </div>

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
                <label>Password</label>
                <div className="input-with-icon">
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                  <button type="button" className="eye-btn" onClick={() => setShowPassword(v => !v)}>
                    {showPassword ? '🙈' : '👁'}
                  </button>
                </div>
                <PasswordStrength password={form.password} />
              </div>

              <button type="submit" className={`btn btn-primary auth-submit ${loading ? 'loading' : ''}`} disabled={loading}>
                {loading ? (
                  <><div className="spinner" style={{width:'16px',height:'16px',borderWidth:'2px',borderTopColor:'white'}} /> Creating account...</>
                ) : 'Create Free Account →'}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>

            <p className="auth-terms">
              By signing up, you agree to our <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
