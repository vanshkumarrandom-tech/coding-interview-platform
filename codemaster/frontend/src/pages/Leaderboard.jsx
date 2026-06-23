import React, { useState } from 'react';
import './Leaderboard.css';

const generateUsers = (n) => {
  const names = ['alex_coder', 'sarah_dev', 'mike_algo', 'priya_cs', 'john_doe', 'lisa_tech', 'raj_kumar', 'emma_wang', 'carlos_m', 'nina_k', 'david_lee', 'annie_c', 'zack_v', 'maya_s', 'oliver_p'];
  const countries = ['🇺🇸', '🇮🇳', '🇨🇳', '🇬🇧', '🇩🇪', '🇧🇷', '🇯🇵', '🇰🇷', '🇨🇦', '🇦🇺'];
  return Array.from({length: n}, (_, i) => ({
    rank: i + 1,
    username: names[i % names.length] + (i >= names.length ? Math.floor(i/names.length) : ''),
    country: countries[i % countries.length],
    rating: Math.floor(3500 - i * 35 + Math.random() * 20),
    solved: Math.floor(1200 - i * 12 + Math.random() * 30),
    streak: Math.floor(Math.max(0, 200 - i * 4 + Math.random() * 10)),
    contestRating: Math.floor(2800 - i * 25 + Math.random() * 20),
    badge: i === 0 ? 'Guardian' : i < 3 ? 'Legend' : i < 10 ? 'Master' : i < 25 ? 'Expert' : 'Specialist',
  }));
};

const USERS = generateUsers(50);

const BADGE_COLORS = {
  Guardian: 'var(--yellow-500)',
  Legend: 'var(--red-500)',
  Master: 'var(--purple-500)',
  Expert: 'var(--blue-500)',
  Specialist: 'var(--green-500)',
};

const getRankStyle = (rank) => {
  if (rank === 1) return { color: '#F59E0B', icon: '🥇' };
  if (rank === 2) return { color: '#94A3B8', icon: '🥈' };
  if (rank === 3) return { color: '#B45309', icon: '🥉' };
  return { color: 'var(--gray-400)', icon: null };
};

export default function Leaderboard() {
  const [tab, setTab] = useState('global');
  const [search, setSearch] = useState('');

  const filtered = USERS.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const top3 = USERS.slice(0, 3);

  return (
    <div className="leaderboard-page page">
      <div className="container">
        <div className="lb-header">
          <div>
            <h1 className="lb-title">Global Leaderboard</h1>
            <p className="lb-subtitle">Top competitive programmers worldwide</p>
          </div>
          <div className="lb-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="input"
              placeholder="Search user..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{paddingLeft:'36px'}}
            />
          </div>
        </div>

        {/* Top 3 Podium */}
        {!search && (
          <div className="podium">
            {[top3[1], top3[0], top3[2]].map((u, i) => {
              const isFirst = u.rank === 1;
              return (
                <div key={u.rank} className={`podium-card ${isFirst ? 'podium-first' : ''}`}>
                  <div className="podium-rank">{u.rank === 1 ? '🥇' : u.rank === 2 ? '🥈' : '🥉'}</div>
                  <div className="podium-avatar" style={{background: u.rank === 1 ? 'linear-gradient(135deg,#F59E0B,#D97706)' : 'linear-gradient(135deg,var(--blue-500),var(--purple-500))'}}>
                    {u.username[0].toUpperCase()}
                  </div>
                  <div className="podium-name">{u.username}</div>
                  <div className="podium-country">{u.country}</div>
                  <div className="podium-rating">{u.rating.toLocaleString()}</div>
                  <div className="podium-badge" style={{color: BADGE_COLORS[u.badge]}}>{u.badge}</div>
                  <div className="podium-base" style={{height: u.rank === 1 ? '80px' : u.rank === 2 ? '60px' : '40px', background: u.rank === 1 ? 'linear-gradient(135deg,#F59E0B22,#F59E0B44)' : 'var(--gray-100)'}}>
                    #{u.rank}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {['global', 'weekly', 'contest'].map(t => (
            <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'global' ? '🌍 Global' : t === 'weekly' ? '📅 Weekly' : '🏆 Contest'}
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>User</th>
                <th>Rating</th>
                <th>Problems Solved</th>
                <th>Streak</th>
                <th>Contest Rating</th>
                <th>Badge</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => {
                const rankStyle = getRankStyle(u.rank);
                return (
                  <tr key={u.rank} className={u.rank <= 3 ? 'lb-top-row' : ''}>
                    <td>
                      <div className="rank-cell">
                        {rankStyle.icon ? (
                          <span style={{fontSize:'20px'}}>{rankStyle.icon}</span>
                        ) : (
                          <span style={{fontFamily:'var(--font-mono)', fontWeight:'600', color:'var(--gray-400)'}}>{u.rank}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="user-cell">
                        <div className="user-cell__avatar" style={{background:'linear-gradient(135deg,var(--blue-500),var(--purple-500))'}}>
                          {u.username[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="user-cell__name">{u.username}</div>
                          <div className="user-cell__country">{u.country}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="rating-value" style={{color: rankStyle.color !== 'var(--gray-400)' ? rankStyle.color : 'var(--blue-600)'}}>
                        {u.rating.toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <div className="solved-cell">
                        <span className="solved-num">{u.solved}</span>
                        <div className="solved-bar" style={{width:`${(u.solved/1200)*100}%`}} />
                      </div>
                    </td>
                    <td>
                      <div className="streak-cell">
                        <span>🔥</span>
                        <span className="streak-num">{u.streak}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{fontFamily:'var(--font-mono)', fontSize:'13px', color:'var(--purple-600)', fontWeight:'600'}}>
                        {u.contestRating.toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <span className="lb-badge" style={{color: BADGE_COLORS[u.badge], background: BADGE_COLORS[u.badge] + '15'}}>
                        {u.badge}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
