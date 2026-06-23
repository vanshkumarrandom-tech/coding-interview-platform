import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../App';
import './Profile.css';

// Generate heatmap data for past year
const generateHeatmap = () => {
  const data = [];
  const now = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    data.push({
      date: d.toISOString().split('T')[0],
      count: Math.random() > 0.6 ? Math.floor(Math.random() * 8) : 0,
    });
  }
  return data;
};

const HEATMAP_DATA = generateHeatmap();

const SOLVED_BREAKDOWN = [
  { level: 'Easy', solved: 234, total: 820, color: 'var(--easy)' },
  { level: 'Medium', solved: 156, total: 1670, color: 'var(--medium)' },
  { level: 'Hard', solved: 48, total: 700, color: 'var(--hard)' },
];

const RECENT_SUBMISSIONS = [
  { problem: 'Two Sum', difficulty: 'Easy', status: 'Accepted', lang: 'Python', time: '2h ago' },
  { problem: 'LRU Cache', difficulty: 'Medium', status: 'Accepted', lang: 'Java', time: '5h ago' },
  { problem: 'Merge k Sorted Lists', difficulty: 'Hard', status: 'Wrong Answer', lang: 'C++', time: '1d ago' },
  { problem: 'Valid Parentheses', difficulty: 'Easy', status: 'Accepted', lang: 'JavaScript', time: '1d ago' },
  { problem: 'Binary Tree Level Order', difficulty: 'Medium', status: 'Accepted', lang: 'Python', time: '2d ago' },
  { problem: 'Word Ladder', difficulty: 'Hard', status: 'Time Limit', lang: 'C++', time: '3d ago' },
];

const SKILLS = [
  { name: 'Dynamic Programming', count: 45, level: 80 },
  { name: 'Graphs', count: 38, level: 70 },
  { name: 'Trees', count: 52, level: 90 },
  { name: 'Sliding Window', count: 28, level: 60 },
  { name: 'Binary Search', count: 33, level: 65 },
  { name: 'Backtracking', count: 22, level: 50 },
];

const getHeatColor = (count) => {
  if (count === 0) return 'var(--gray-100)';
  if (count <= 2) return '#bbf7d0';
  if (count <= 4) return '#4ade80';
  if (count <= 6) return '#16a34a';
  return '#14532d';
};

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const isOwn = user?.username === username;

  const totalSolved = SOLVED_BREAKDOWN.reduce((s, d) => s + d.solved, 0);

  // Group heatmap by weeks
  const weeks = [];
  for (let i = 0; i < HEATMAP_DATA.length; i += 7) {
    weeks.push(HEATMAP_DATA.slice(i, i + 7));
  }

  return (
    <div className="profile-page page">
      <div className="container">
        {/* Profile Header */}
        <div className="profile-hero card">
          <div className="profile-hero__main">
            <div className="profile-avatar">
              {username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="profile-info">
              <div className="profile-name">{username || 'User'}</div>
              <div className="profile-handle">@{username?.toLowerCase()}</div>
              <div className="profile-tags">
                <span className="badge badge-purple">Master</span>
                <span className="badge badge-blue">Top 1%</span>
                <span>🌍 India</span>
              </div>
            </div>
          </div>
          <div className="profile-hero__stats">
            <div className="profile-stat">
              <span className="profile-stat__value">438</span>
              <span className="profile-stat__label">Problems Solved</span>
            </div>
            <div className="profile-stat-divider" />
            <div className="profile-stat">
              <span className="profile-stat__value" style={{color:'var(--orange-500)'}}>🔥 47</span>
              <span className="profile-stat__label">Day Streak</span>
            </div>
            <div className="profile-stat-divider" />
            <div className="profile-stat">
              <span className="profile-stat__value" style={{color:'var(--purple-600)'}}>2,341</span>
              <span className="profile-stat__label">Rating</span>
            </div>
            <div className="profile-stat-divider" />
            <div className="profile-stat">
              <span className="profile-stat__value" style={{color:'var(--yellow-500)'}}>Top 142</span>
              <span className="profile-stat__label">Global Rank</span>
            </div>
          </div>
        </div>

        <div className="profile-layout">
          {/* Left Column */}
          <div className="profile-left">
            {/* Progress Card */}
            <div className="card profile-card">
              <h3 className="profile-card__title">Problems Solved</h3>
              <div className="solved-donut">
                <div className="donut-ring">
                  <svg viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="var(--gray-100)" strokeWidth="10" />
                    <circle cx="50" cy="50" r="38" fill="none" stroke="var(--blue-500)" strokeWidth="10"
                      strokeDasharray={`${(totalSolved/3190)*238} 238`}
                      strokeLinecap="round"
                      transform="rotate(-90 50 50)"
                    />
                  </svg>
                  <div className="donut-center">
                    <span className="donut-total">{totalSolved}</span>
                    <span className="donut-label">/ 3190</span>
                  </div>
                </div>
              </div>
              {SOLVED_BREAKDOWN.map(s => (
                <div key={s.level} className="solved-row">
                  <div className="solved-row__info">
                    <span style={{color: s.color, fontWeight:'600', fontSize:'13px'}}>{s.level}</span>
                    <span style={{fontFamily:'var(--font-mono)', fontSize:'13px', color:'var(--gray-600)'}}>
                      {s.solved} <span style={{color:'var(--gray-300)'}}>/ {s.total}</span>
                    </span>
                  </div>
                  <div className="solved-progress">
                    <div className="solved-progress__fill" style={{width:`${(s.solved/s.total)*100}%`, background: s.color}} />
                  </div>
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="card profile-card">
              <h3 className="profile-card__title">Skills</h3>
              {SKILLS.map(s => (
                <div key={s.name} className="skill-row">
                  <div className="skill-row__header">
                    <span className="skill-name">{s.name}</span>
                    <span className="skill-count">{s.count}</span>
                  </div>
                  <div className="skill-bar">
                    <div className="skill-bar__fill" style={{width:`${s.level}%`}} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column */}
          <div className="profile-right">
            {/* Heatmap */}
            <div className="card profile-card">
              <div className="heatmap-header">
                <h3 className="profile-card__title">Activity Heatmap</h3>
                <span className="heatmap-count">{HEATMAP_DATA.filter(d => d.count > 0).length} active days</span>
              </div>
              <div className="heatmap">
                <div className="heatmap-grid">
                  {weeks.map((week, wi) => (
                    <div key={wi} className="heatmap-week">
                      {week.map((day, di) => (
                        <div
                          key={di}
                          className="heatmap-cell"
                          style={{background: getHeatColor(day.count)}}
                          title={`${day.date}: ${day.count} submissions`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="heatmap-legend">
                  <span>Less</span>
                  {[0,1,3,5,7].map(v => (
                    <div key={v} className="heatmap-cell" style={{background: getHeatColor(v)}} />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="tabs">
              {['submissions', 'solutions', 'contests'].map(t => (
                <div key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </div>
              ))}
            </div>

            {/* Recent Submissions */}
            {activeTab === 'submissions' && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Problem</th>
                      <th>Status</th>
                      <th>Language</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_SUBMISSIONS.map((s, i) => (
                      <tr key={i}>
                        <td>
                          <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                            <span className={`badge badge-${s.difficulty.toLowerCase()}`}>{s.difficulty[0]}</span>
                            <span style={{fontWeight:'500', fontSize:'14px', color:'var(--gray-800)'}}>{s.problem}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`submission-status ${s.status === 'Accepted' ? 'accepted' : 'failed'}`}>
                            {s.status === 'Accepted' ? '✅' : '❌'} {s.status}
                          </span>
                        </td>
                        <td>
                          <span style={{fontFamily:'var(--font-mono)', fontSize:'12px', color:'var(--gray-500)'}}>
                            {s.lang}
                          </span>
                        </td>
                        <td style={{fontSize:'12px', color:'var(--gray-400)'}}>{s.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab !== 'submissions' && (
              <div className="empty-state">
                <div style={{fontSize:'48px', marginBottom:'16px'}}>🚧</div>
                <h3>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h3>
                <p>Coming soon...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
