import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import './Landing.css';

const stats = [
  { value: '2,500+', label: 'Problems', icon: '🧩' },
  { value: '500K+', label: 'Users', icon: '👥' },
  { value: '50+', label: 'Companies', icon: '🏢' },
  { value: '10M+', label: 'Submissions', icon: '📤' },
];

const features = [
  {
    icon: '⚡',
    title: 'Monaco Code Editor',
    desc: 'Industry-grade editor with syntax highlighting, autocomplete, and multi-language support — C++, Java, Python, JavaScript.',
    badge: 'Editor',
  },
  {
    icon: '🤖',
    title: 'AI-Powered Hints',
    desc: 'Stuck on a problem? Get intelligent hints, complexity analysis, and step-by-step solution explanations powered by Gemini AI.',
    badge: 'AI Feature',
  },
  {
    icon: '🏆',
    title: 'Live Contests',
    desc: 'Join weekly coding contests with real-time leaderboards, countdowns, and global rankings. Compete, improve, repeat.',
    badge: 'Contest',
  },
  {
    icon: '📊',
    title: 'Deep Analytics',
    desc: 'Track your progress with streaks, heatmaps, and solve history. Visualize your growth over time.',
    badge: 'Profile',
  },
  {
    icon: '🔍',
    title: 'Smart Problem Filter',
    desc: 'Filter by difficulty, topic, company, and acceptance rate. Find exactly the problems you need to practice.',
    badge: 'Problems',
  },
  {
    icon: '🌍',
    title: 'Global Leaderboard',
    desc: 'See where you rank globally, weekly, and in contests. Climb the board and earn your place among the elite.',
    badge: 'Ranking',
  },
];

const companies = ['Google', 'Amazon', 'Microsoft', 'Meta', 'Apple', 'Netflix', 'Uber', 'Airbnb'];

const recentProblems = [
  { id: 1, title: 'Two Sum', difficulty: 'Easy', acceptance: '49.2%', tags: ['Array', 'Hash Table'] },
  { id: 2, title: 'Longest Substring Without Repeating', difficulty: 'Medium', acceptance: '33.8%', tags: ['String', 'Sliding Window'] },
  { id: 3, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', acceptance: '36.1%', tags: ['Array', 'Binary Search'] },
  { id: 4, title: 'Valid Parentheses', difficulty: 'Easy', acceptance: '40.5%', tags: ['Stack', 'String'] },
  { id: 5, title: 'Merge k Sorted Lists', difficulty: 'Hard', acceptance: '47.3%', tags: ['Heap', 'Linked List'] },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="landing">
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg-pattern" />
        <div className="container">
          <div className="hero__content">
            <div className="hero__eyebrow">
              <span className="hero__badge">🚀 New: AI-Powered Hints with Gemini</span>
            </div>
            <h1 className="hero__title">
              Master Coding
              <span className="hero__title-accent"> Interviews</span>
              <br />Like a Pro
            </h1>
            <p className="hero__subtitle">
              Practice with 2,500+ problems, compete in live contests, get AI-powered hints,
              and land your dream job at top tech companies.
            </p>
            <div className="hero__actions">
              {user ? (
                <Link to="/problems" className="btn btn-primary btn-lg">
                  Continue Practicing →
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="btn btn-primary btn-lg">
                    Start for Free →
                  </Link>
                  <Link to="/problems" className="btn btn-ghost btn-lg">
                    Browse Problems
                  </Link>
                </>
              )}
            </div>
            <div className="hero__trust">
              <span>Trusted by engineers at</span>
              <div className="hero__companies-inline">
                {companies.slice(0, 5).map(c => (
                  <span key={c} className="hero__company-chip">{c}</span>
                ))}
                <span className="hero__company-chip hero__company-chip--more">+{companies.length - 5} more</span>
              </div>
            </div>
          </div>

          {/* Code preview card */}
          <div className="hero__preview">
            <div className="hero__editor-card">
              <div className="hero__editor-header">
                <div className="hero__editor-dots">
                  <span style={{background:'#FF5F57'}} /><span style={{background:'#FEBC2E'}} /><span style={{background:'#28C840'}} />
                </div>
                <span className="hero__editor-title">two_sum.py</span>
                <div className="hero__editor-lang">Python</div>
              </div>
              <pre className="hero__editor-code">
{`def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

# Time: O(n) | Space: O(n)
# ✅ Accepted • Runtime: 56ms`}
              </pre>
              <div className="hero__editor-footer">
                <span className="badge badge-easy">Easy</span>
                <span className="hero__editor-ai">🤖 AI Hint Available</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map(stat => (
              <div key={stat.label} className="stat-card">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section features-section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Everything You Need</div>
            <h2 className="section-title">Built for Serious Engineers</h2>
            <p className="section-subtitle">
              Every feature designed to maximize your interview preparation and help you succeed.
            </p>
          </div>
          <div className="features-grid">
            {features.map(f => (
              <div key={f.title} className="feature-card card">
                <div className="feature-card__top">
                  <div className="feature-icon">{f.icon}</div>
                  <span className="badge badge-blue">{f.badge}</span>
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problems Preview */}
      <section className="section problems-preview">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Problem Set</div>
            <h2 className="section-title">Start Solving Today</h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Difficulty</th>
                  <th>Acceptance</th>
                  <th>Tags</th>
                </tr>
              </thead>
              <tbody>
                {recentProblems.map((p, i) => (
                  <tr key={p.id}>
                    <td style={{color:'var(--gray-400)', fontFamily:'var(--font-mono)', fontSize:'13px'}}>{i + 1}</td>
                    <td>
                      <Link to={`/problems/${p.id}`} className="problem-link">{p.title}</Link>
                    </td>
                    <td>
                      <span className={`badge badge-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                    </td>
                    <td style={{fontFamily:'var(--font-mono)', fontSize:'13px', color:'var(--gray-500)'}}>{p.acceptance}</td>
                    <td>
                      <div style={{display:'flex', gap:'6px', flexWrap:'wrap'}}>
                        {p.tags.map(t => (
                          <span key={t} style={{
                            background:'var(--gray-100)', color:'var(--gray-600)',
                            padding:'2px 8px', borderRadius:'4px', fontSize:'11px', fontWeight:'500'
                          }}>{t}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{textAlign:'center', marginTop:'32px'}}>
            <Link to="/problems" className="btn btn-primary btn-lg">View All 2,500+ Problems →</Link>
          </div>
        </div>
      </section>

      {/* Companies */}
      <section className="section companies-section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Company Questions</div>
            <h2 className="section-title">Practice Company-Specific Problems</h2>
          </div>
          <div className="companies-grid">
            {companies.map(c => (
              <Link to="/problems" key={c} className="company-card card">
                <div className="company-logo">{c[0]}</div>
                <div className="company-name">{c}</div>
                <div className="company-count">{Math.floor(Math.random()*150+50)} problems</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2 className="cta-title">Ready to Level Up?</h2>
            <p className="cta-subtitle">Join 500,000+ engineers who improved their coding skills with CodeMaster.</p>
            <div className="cta-actions">
              <Link to="/signup" className="btn btn-primary btn-lg">Create Free Account</Link>
              <Link to="/contest" className="btn btn-ghost btn-lg" style={{color:'white', borderColor:'rgba(255,255,255,0.3)'}}>Join a Contest</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer__grid">
            <div>
              <div className="footer__brand">
                <span className="footer__logo">CodeMaster</span>
                <p>The best platform to sharpen your coding skills and ace technical interviews.</p>
              </div>
            </div>
            <div>
              <h4>Platform</h4>
              <ul>
                <li><Link to="/problems">Problems</Link></li>
                <li><Link to="/contest">Contests</Link></li>
                <li><Link to="/leaderboard">Leaderboard</Link></li>
              </ul>
            </div>
            <div>
              <h4>Community</h4>
              <ul>
                <li><a href="#discussion">Discussion</a></li>
                <li><a href="#blog">Blog</a></li>
                <li><a href="#github">GitHub</a></li>
              </ul>
            </div>
            <div>
              <h4>Legal</h4>
              <ul>
                <li><a href="#privacy">Privacy Policy</a></li>
                <li><a href="#terms">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="footer__bottom">
            <span>© 2024 CodeMaster. Built with ❤️ for developers.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
