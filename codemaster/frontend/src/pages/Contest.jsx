import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Contest.css';

const CONTESTS = [
  {
    id: 1,
    title: 'Weekly Contest 374',
    type: 'Weekly',
    status: 'Live',
    startTime: new Date(Date.now() + 1000 * 60 * 45), // 45 min from now
    duration: 90,
    participants: 24832,
    problems: [
      { id: 1, title: 'Find the Largest Area of Square Inside Two Rectangles', difficulty: 'Easy', points: 3 },
      { id: 2, title: 'Minimum Number of Operations to Make Array Continuous', difficulty: 'Medium', points: 5 },
      { id: 3, title: 'Count the Number of Powerful Integers', difficulty: 'Medium', points: 6 },
      { id: 4, title: 'Minimum Number of Operations to Make Array XOR Equal to K', difficulty: 'Hard', points: 8 },
    ],
  },
  {
    id: 2,
    title: 'Biweekly Contest 116',
    type: 'Biweekly',
    status: 'Upcoming',
    startTime: new Date(Date.now() + 1000 * 60 * 60 * 48),
    duration: 90,
    participants: 0,
    problems: [],
  },
  {
    id: 3,
    title: 'Weekly Contest 373',
    type: 'Weekly',
    status: 'Ended',
    startTime: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    duration: 90,
    participants: 28450,
    problems: [
      { id: 5, title: 'Maximum Score After Applying Operations on a Tree', difficulty: 'Easy', points: 3 },
      { id: 6, title: 'Minimum Reverse Operations', difficulty: 'Medium', points: 5 },
      { id: 7, title: 'Count the Number of Good Partitions', difficulty: 'Medium', points: 6 },
      { id: 8, title: 'Maximum Number of Moves in a Grid', difficulty: 'Hard', points: 8 },
    ],
  },
];

const SCOREBOARD = Array.from({length: 10}, (_, i) => ({
  rank: i + 1,
  username: ['xreed', 'tourist', 'Radewoosh', 'Um_nik', 'Petr', 'scott_wu', 'jiangly', 'neal_wu', 'ecnerwala', 'Benq'][i],
  score: Math.floor(22 - i * 1.5) + (Math.random() > 0.5 ? 0.5 : 0),
  penalty: Math.floor(50 + i * 15),
  solved: [4,4,4,3,4,3,3,3,3,2][i],
}));

const useCountdown = (targetTime) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = targetTime - Date.now();
      if (diff <= 0) { setTimeLeft('00:00:00'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetTime]);

  return timeLeft;
};

function ContestCard({ contest }) {
  const timeLeft = useCountdown(contest.startTime);

  return (
    <div className={`contest-card card ${contest.status === 'Live' ? 'contest-card--live' : ''}`}>
      <div className="contest-card__header">
        <div>
          <div className="contest-card__type">
            <span className={`contest-status-badge ${contest.status.toLowerCase()}`}>{contest.status}</span>
            <span className="contest-type-badge">{contest.type}</span>
          </div>
          <h3 className="contest-card__title">{contest.title}</h3>
        </div>
        {contest.status === 'Live' && (
          <div className="contest-timer">
            <div className="timer-label">Ends in</div>
            <div className="timer-value">{timeLeft}</div>
          </div>
        )}
        {contest.status === 'Upcoming' && (
          <div className="contest-timer">
            <div className="timer-label">Starts in</div>
            <div className="timer-value">{timeLeft}</div>
          </div>
        )}
      </div>

      <div className="contest-card__meta">
        <span>⏱ {contest.duration} min</span>
        {contest.participants > 0 && <span>👥 {contest.participants.toLocaleString()} participants</span>}
        {contest.problems.length > 0 && <span>📝 {contest.problems.length} problems</span>}
      </div>

      {contest.problems.length > 0 && (
        <div className="contest-problems">
          {contest.problems.map((p, i) => (
            <div key={p.id} className="contest-problem">
              <span className="contest-problem__letter">{String.fromCharCode(65 + i)}</span>
              <span className="contest-problem__title">{p.title}</span>
              <span className={`badge badge-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
              <span className="contest-problem__pts">{p.points}pts</span>
            </div>
          ))}
        </div>
      )}

      <div className="contest-card__footer">
        {contest.status === 'Live' && (
          <button className="btn btn-primary">Join Contest →</button>
        )}
        {contest.status === 'Upcoming' && (
          <button className="btn btn-secondary">Register</button>
        )}
        {contest.status === 'Ended' && (
          <button className="btn btn-secondary">View Results</button>
        )}
      </div>
    </div>
  );
}

export default function Contest() {
  const [tab, setTab] = useState('upcoming');
  const liveContest = CONTESTS.find(c => c.status === 'Live');

  return (
    <div className="contest-page page">
      <div className="container">
        <div className="contest-header">
          <div>
            <h1 className="contest-title">Contests</h1>
            <p className="contest-subtitle">Compete globally, improve your rating, and climb the ranks</p>
          </div>
          {liveContest && (
            <div className="live-banner">
              <span className="live-dot" />
              <span>Contest is LIVE!</span>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="tabs">
          {['upcoming', 'past', 'scoreboard'].map(t => (
            <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'upcoming' ? '📅 Upcoming' : t === 'past' ? '📋 Past' : '🏆 Scoreboard'}
            </div>
          ))}
        </div>

        {(tab === 'upcoming' || tab === 'past') && (
          <div className="contests-list">
            {CONTESTS
              .filter(c => tab === 'upcoming' ? c.status !== 'Ended' : c.status === 'Ended')
              .map(c => <ContestCard key={c.id} contest={c} />)
            }
          </div>
        )}

        {tab === 'scoreboard' && (
          <div>
            <div className="scoreboard-header">
              <h3>Weekly Contest 374 — Scoreboard</h3>
              <div className="live-badge">🔴 Live</div>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>User</th>
                    <th>Score</th>
                    <th>Penalty</th>
                    <th>Solved</th>
                    <th>Problems</th>
                  </tr>
                </thead>
                <tbody>
                  {SCOREBOARD.map(u => (
                    <tr key={u.rank} className={u.rank <= 3 ? 'lb-top-row' : ''}>
                      <td>
                        <span style={{fontFamily:'var(--font-mono)', fontWeight:'700', color: u.rank <= 3 ? 'var(--yellow-500)' : 'var(--gray-400)'}}>
                          {u.rank <= 3 ? ['🥇','🥈','🥉'][u.rank-1] : u.rank}
                        </span>
                      </td>
                      <td>
                        <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                          <div style={{
                            width:'32px',height:'32px',borderRadius:'50%',
                            background:'linear-gradient(135deg,var(--blue-500),var(--purple-500))',
                            display:'flex',alignItems:'center',justifyContent:'center',
                            fontSize:'13px',fontWeight:'700',color:'white'
                          }}>
                            {u.username[0].toUpperCase()}
                          </div>
                          <span style={{fontWeight:'600', fontSize:'14px', color:'var(--gray-800)'}}>{u.username}</span>
                        </div>
                      </td>
                      <td><span style={{fontFamily:'var(--font-mono)', fontWeight:'700', color:'var(--blue-600)'}}>{u.score}</span></td>
                      <td><span style={{fontFamily:'var(--font-mono)', fontSize:'13px', color:'var(--gray-500)'}}>{u.penalty}</span></td>
                      <td>
                        <div style={{display:'flex', gap:'4px'}}>
                          {Array.from({length:4},(_, i) => (
                            <div key={i} style={{
                              width:'20px',height:'20px',borderRadius:'4px',
                              background: i < u.solved ? 'var(--green-500)' : 'var(--gray-100)',
                              display:'flex',alignItems:'center',justifyContent:'center',
                              fontSize:'10px',fontWeight:'700',color:'white'
                            }}>
                              {String.fromCharCode(65+i)}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td style={{fontFamily:'var(--font-mono)', fontSize:'12px', color:'var(--gray-500)'}}>{u.solved}/4</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
