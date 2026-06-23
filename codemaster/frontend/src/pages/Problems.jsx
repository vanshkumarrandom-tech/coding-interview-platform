import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import './Problems.css';

const PROBLEMS = [
  { id: 1, title: 'Two Sum', difficulty: 'Easy', acceptance: 49.2, tags: ['Array', 'Hash Table'], companies: ['Amazon', 'Google'], solved: true },
  { id: 2, title: 'Add Two Numbers', difficulty: 'Medium', acceptance: 38.5, tags: ['Linked List', 'Math'], companies: ['Amazon', 'Microsoft'] },
  { id: 3, title: 'Longest Substring Without Repeating', difficulty: 'Medium', acceptance: 33.8, tags: ['String', 'Sliding Window'], companies: ['Google', 'Meta'] },
  { id: 4, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', acceptance: 36.1, tags: ['Array', 'Binary Search'], companies: ['Google', 'Apple'] },
  { id: 5, title: 'Longest Palindromic Substring', difficulty: 'Medium', acceptance: 32.4, tags: ['String', 'DP'], companies: ['Amazon'] },
  { id: 6, title: 'ZigZag Conversion', difficulty: 'Medium', acceptance: 44.8, tags: ['String'], companies: ['Microsoft'] },
  { id: 7, title: 'Reverse Integer', difficulty: 'Medium', acceptance: 27.0, tags: ['Math'], companies: ['Apple'] },
  { id: 8, title: 'String to Integer (atoi)', difficulty: 'Medium', acceptance: 16.6, tags: ['String', 'Math'], companies: ['Amazon', 'Google'] },
  { id: 9, title: 'Palindrome Number', difficulty: 'Easy', acceptance: 52.3, tags: ['Math'], companies: ['Amazon'] },
  { id: 10, title: 'Regular Expression Matching', difficulty: 'Hard', acceptance: 28.1, tags: ['String', 'DP'], companies: ['Google', 'Meta'], solved: true },
  { id: 11, title: 'Container With Most Water', difficulty: 'Medium', acceptance: 54.2, tags: ['Array', 'Two Pointers'], companies: ['Amazon', 'Google'] },
  { id: 12, title: 'Integer to Roman', difficulty: 'Medium', acceptance: 60.3, tags: ['Hash Table', 'Math'], companies: ['Amazon'] },
  { id: 13, title: 'Roman to Integer', difficulty: 'Easy', acceptance: 58.4, tags: ['Hash Table', 'Math'], companies: ['Amazon', 'Microsoft'], solved: true },
  { id: 14, title: 'Longest Common Prefix', difficulty: 'Easy', acceptance: 40.8, tags: ['String'], companies: ['Google'] },
  { id: 15, title: '3Sum', difficulty: 'Medium', acceptance: 32.2, tags: ['Array', 'Two Pointers', 'Sorting'], companies: ['Amazon', 'Meta', 'Google'] },
  { id: 16, title: '3Sum Closest', difficulty: 'Medium', acceptance: 45.4, tags: ['Array', 'Two Pointers'], companies: ['Amazon'] },
  { id: 17, title: 'Letter Combinations of a Phone Number', difficulty: 'Medium', acceptance: 55.2, tags: ['String', 'Backtracking'], companies: ['Amazon', 'Google'] },
  { id: 18, title: '4Sum', difficulty: 'Medium', acceptance: 36.2, tags: ['Array', 'Two Pointers'], companies: ['Amazon'] },
  { id: 19, title: 'Remove Nth Node From End of List', difficulty: 'Medium', acceptance: 38.5, tags: ['Linked List', 'Two Pointers'], companies: ['Amazon', 'Microsoft'] },
  { id: 20, title: 'Valid Parentheses', difficulty: 'Easy', acceptance: 40.5, tags: ['Stack', 'String'], companies: ['Amazon', 'Google', 'Meta'], solved: true },
  { id: 21, title: 'Merge Two Sorted Lists', difficulty: 'Easy', acceptance: 61.6, tags: ['Linked List'], companies: ['Amazon', 'Microsoft'], solved: true },
  { id: 22, title: 'Generate Parentheses', difficulty: 'Medium', acceptance: 71.8, tags: ['String', 'Backtracking'], companies: ['Google', 'Meta'] },
  { id: 23, title: 'Merge k Sorted Lists', difficulty: 'Hard', acceptance: 47.3, tags: ['Linked List', 'Heap'], companies: ['Amazon', 'Google'] },
  { id: 24, title: 'Swap Nodes in Pairs', difficulty: 'Medium', acceptance: 60.4, tags: ['Linked List'], companies: ['Microsoft'] },
  { id: 25, title: 'Reverse Nodes in k-Group', difficulty: 'Hard', acceptance: 54.5, tags: ['Linked List'], companies: ['Amazon', 'Google'] },
];

const TOPICS = ['Array', 'String', 'DP', 'Linked List', 'Math', 'Stack', 'Two Pointers', 'Binary Search', 'Backtracking', 'Hash Table', 'Sorting', 'Heap', 'Sliding Window', 'Tree'];
const COMPANIES = ['Amazon', 'Google', 'Microsoft', 'Meta', 'Apple', 'Netflix', 'Uber', 'Airbnb'];

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export default function Problems() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [sortBy, setSortBy] = useState('id');

  const filtered = useMemo(() => {
    let results = [...PROBLEMS];

    if (search) {
      const q = search.toLowerCase();
      results = results.filter(p => p.title.toLowerCase().includes(q));
    }
    if (difficulty !== 'All') results = results.filter(p => p.difficulty === difficulty);
    if (selectedTopic !== 'All') results = results.filter(p => p.tags.includes(selectedTopic));
    if (selectedCompany !== 'All') results = results.filter(p => p.companies.includes(selectedCompany));

    results.sort((a, b) => {
      if (sortBy === 'id') return a.id - b.id;
      if (sortBy === 'acceptance') return b.acceptance - a.acceptance;
      if (sortBy === 'difficulty') {
        const order = { Easy: 0, Medium: 1, Hard: 2 };
        return order[a.difficulty] - order[b.difficulty];
      }
      return 0;
    });

    return results;
  }, [search, difficulty, selectedTopic, selectedCompany, sortBy]);

  const counts = {
    easy: PROBLEMS.filter(p => p.difficulty === 'Easy').length,
    medium: PROBLEMS.filter(p => p.difficulty === 'Medium').length,
    hard: PROBLEMS.filter(p => p.difficulty === 'Hard').length,
    solved: PROBLEMS.filter(p => p.solved).length,
  };

  return (
    <div className="problems-page page">
      <div className="container">
        {/* Header */}
        <div className="problems-header">
          <div>
            <h1 className="problems-title">Problem Set</h1>
            <p className="problems-subtitle">Master 2,500+ algorithms and data structure problems</p>
          </div>
          <div className="problems-stats-mini">
            <div className="stat-mini"><span style={{color:'var(--easy)'}}>{counts.easy}</span><span>Easy</span></div>
            <div className="stat-mini"><span style={{color:'var(--medium)'}}>{counts.medium}</span><span>Medium</span></div>
            <div className="stat-mini"><span style={{color:'var(--hard)'}}>{counts.hard}</span><span>Hard</span></div>
            <div className="stat-mini"><span style={{color:'var(--blue-600)'}}>{counts.solved}</span><span>Solved</span></div>
          </div>
        </div>

        {/* Filters */}
        <div className="problems-filters card">
          <div className="filter-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="input filter-input"
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-row">
            <select className="input select" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
              <option>All</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
            <select className="input select" value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)}>
              <option value="All">All Topics</option>
              {TOPICS.map(t => <option key={t}>{t}</option>)}
            </select>
            <select className="input select" value={selectedCompany} onChange={e => setSelectedCompany(e.target.value)}>
              <option value="All">All Companies</option>
              {COMPANIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select className="input select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="id">Sort: #</option>
              <option value="acceptance">Sort: Acceptance ↓</option>
              <option value="difficulty">Sort: Difficulty</option>
            </select>
          </div>
        </div>

        {/* Difficulty filter buttons */}
        <div className="difficulty-pills">
          {['All', 'Easy', 'Medium', 'Hard'].map(d => (
            <button
              key={d}
              className={`diff-pill ${difficulty === d ? 'active' : ''} ${d.toLowerCase()}`}
              onClick={() => setDifficulty(d)}
            >
              {d}
              {d !== 'All' && (
                <span className="diff-pill__count">
                  {PROBLEMS.filter(p => p.difficulty === d).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="problems-table">
            <thead>
              <tr>
                <th style={{width:'48px'}}>Status</th>
                <th style={{width:'60px'}}>#</th>
                <th>Title</th>
                <th>Difficulty</th>
                <th>Acceptance</th>
                <th>Topics</th>
                <th>Companies</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state" style={{padding:'48px'}}>
                      <p>No problems match your filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id} className={p.solved ? 'row-solved' : ''}>
                    <td>
                      <div className={`solve-status ${p.solved ? 'solved' : ''}`}>
                        {p.solved && <CheckIcon />}
                      </div>
                    </td>
                    <td style={{fontFamily:'var(--font-mono)', fontSize:'13px', color:'var(--gray-400)'}}>{p.id}</td>
                    <td>
                      <Link to={`/problems/${p.id}`} className="problem-table-link">
                        {p.title}
                      </Link>
                    </td>
                    <td>
                      <span className={`badge badge-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                    </td>
                    <td>
                      <div className="acceptance-cell">
                        <div className="acceptance-bar">
                          <div className="acceptance-fill" style={{width:`${p.acceptance}%`, background: p.acceptance > 50 ? 'var(--green-500)' : p.acceptance > 35 ? 'var(--orange-500)' : 'var(--red-500)'}} />
                        </div>
                        <span style={{fontFamily:'var(--font-mono)', fontSize:'12px', color:'var(--gray-500)'}}>{p.acceptance}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="tags-cell">
                        {p.tags.slice(0,2).map(t => (
                          <button key={t} className={`tag-chip ${selectedTopic === t ? 'active' : ''}`} onClick={() => setSelectedTopic(t === selectedTopic ? 'All' : t)}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="tags-cell">
                        {p.companies.slice(0,2).map(c => (
                          <span key={c} className="company-tag">{c[0]}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="problems-footer">
          Showing {filtered.length} of {PROBLEMS.length} problems
        </div>
      </div>
    </div>
  );
}
