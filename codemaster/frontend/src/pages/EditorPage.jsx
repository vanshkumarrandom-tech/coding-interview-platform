import React, { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useTheme } from '../App';
import toast from 'react-hot-toast';
import './EditorPage.css';

const PROBLEMS_DATA = {
  1: {
    id: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    acceptance: 49.2,
    tags: ['Array', 'Hash Table'],
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    examples: [
      { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' },
      { input: 'nums = [3,2,4], target = 6', output: '[1,2]' },
    ],
    constraints: [
      '2 <= nums.length <= 10⁴',
      '-10⁹ <= nums[i] <= 10⁹',
      '-10⁹ <= target <= 10⁹',
      'Only one valid answer exists.',
    ],
    starterCode: {
      python: `def twoSum(nums, target):
    # Write your solution here
    pass`,
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    // Write your solution here
};`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        return new int[]{};
    }
}`,
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your solution here
        return {};
    }
};`,
    },
  },
};

const LANGUAGES = [
  { id: 'python', label: 'Python', judge0Id: 71 },
  { id: 'javascript', label: 'JavaScript', judge0Id: 63 },
  { id: 'java', label: 'Java', judge0Id: 62 },
  { id: 'cpp', label: 'C++', judge0Id: 54 },
];

const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com';

export default function EditorPage() {
  const { id } = useParams();
  const { theme } = useTheme();
  const problem = PROBLEMS_DATA[id] || PROBLEMS_DATA[1];

  const [activeTab, setActiveTab] = useState('description');
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(problem.starterCode.python);
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiContent, setAiContent] = useState('');
  const [aiTab, setAiTab] = useState('hint');
  const [leftWidth, setLeftWidth] = useState(40);
  const [customInput, setCustomInput] = useState('');
  const editorRef = useRef(null);

  useEffect(() => {
    setCode(problem.starterCode[language]);
  }, [language]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
  };

  const runCode = async () => {
    setRunning(true);
    setOutput(null);
    setActiveTab('output');

    // Simulate Judge0 API call
    await new Promise(r => setTimeout(r, 1500));

    setOutput({
      status: 'Accepted',
      runtime: '56ms',
      memory: '14.2 MB',
      stdout: '[0, 1]',
      stderr: null,
      testCase: customInput || 'nums = [2,7,11,15], target = 9',
      expected: '[0, 1]',
    });
    setRunning(false);
  };

  const submitCode = async () => {
    setSubmitting(true);
    setOutput(null);
    setActiveTab('output');

    await new Promise(r => setTimeout(r, 2000));

    const passed = Math.random() > 0.3;
    setOutput({
      status: passed ? 'Accepted' : 'Wrong Answer',
      runtime: '56ms',
      memory: '14.2 MB',
      testsPassed: passed ? 75 : Math.floor(Math.random() * 50),
      totalTests: 75,
      stdout: passed ? '' : 'Expected: [0,1]\nGot: [1,0]',
    });
    setSubmitting(false);

    if (passed) toast.success('🎉 Accepted! Great job!');
    else toast.error('Wrong Answer. Keep trying!');
  };

  const getAIHelp = async (type) => {
    setAiTab(type);
    setAiLoading(true);
    setAiContent('');
    setActiveTab('ai');

    // Simulate Gemini API
    await new Promise(r => setTimeout(r, 1500));

    const responses = {
      hint: `## 💡 Hint for Two Sum\n\nThink about this: as you iterate through the array, for each number \`x\`, you need to find if \`target - x\` exists somewhere in the array.\n\n**Key insight:** Instead of checking all pairs (O(n²)), can you store the numbers you've already seen in a data structure that allows O(1) lookup?\n\n**Approach:** Use a hash map to store each number and its index as you iterate. For each element, check if its complement exists in the map.`,
      solution: `## ✅ Optimal Solution\n\n**Approach:** Hash Map (One-pass)\n\n\`\`\`python\ndef twoSum(nums, target):\n    seen = {}  # val -> index\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []\n\`\`\`\n\n**Time Complexity:** O(n) — single pass\n**Space Complexity:** O(n) — hash map storage`,
      complexity: `## 📊 Complexity Analysis\n\n### Your Approach (assumed brute force):\n- **Time:** O(n²) — nested loops checking all pairs\n- **Space:** O(1) — no extra storage\n\n### Optimal Approach (Hash Map):\n- **Time:** O(n) — single iteration\n- **Space:** O(n) — hash map stores up to n elements\n\n### Trade-off:\nBy using O(n) extra space, we reduce time from O(n²) to O(n). Almost always worth it for interviews.`,
    };

    setAiContent(responses[type] || responses.hint);
    setAiLoading(false);
  };

  return (
    <div className="editor-page" data-theme={theme}>
      {/* Top Bar */}
      <div className="editor-topbar">
        <div className="editor-topbar__left">
          <Link to="/problems" className="editor-back">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Problems
          </Link>
          <div className="editor-topbar__divider" />
          <span className="editor-problem-title">{problem.id}. {problem.title}</span>
          <span className={`badge badge-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
        </div>
        <div className="editor-topbar__center">
          <button className={`btn btn-secondary btn-sm ${running ? 'loading' : ''}`} onClick={runCode} disabled={running || submitting}>
            {running ? <><div className="spinner" style={{width:'14px',height:'14px',borderWidth:'2px'}} /> Running...</> : '▶ Run'}
          </button>
          <button className={`btn btn-success btn-sm ${submitting ? 'loading' : ''}`} onClick={submitCode} disabled={running || submitting}>
            {submitting ? <><div className="spinner" style={{width:'14px',height:'14px',borderWidth:'2px',borderTopColor:'white'}} /> Submitting...</> : '↑ Submit'}
          </button>
        </div>
        <div className="editor-topbar__right">
          <div className="lang-selector">
            {LANGUAGES.map(l => (
              <button
                key={l.id}
                className={`lang-btn ${language === l.id ? 'active' : ''}`}
                onClick={() => handleLanguageChange(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="editor-split">
        {/* Left Panel */}
        <div className="editor-left" style={{width:`${leftWidth}%`}}>
          {/* Left Tabs */}
          <div className="panel-tabs">
            {['description', 'output', 'ai'].map(t => (
              <button key={t} className={`panel-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                {t === 'description' ? '📄 Problem' : t === 'output' ? '🖥 Output' : '🤖 AI Help'}
                {t === 'output' && output && (
                  <span className={`panel-tab__dot ${output.status === 'Accepted' ? 'green' : 'red'}`} />
                )}
              </button>
            ))}
          </div>

          <div className="panel-body">
            {/* Description */}
            {activeTab === 'description' && (
              <div className="description-panel">
                <div className="description-meta">
                  {problem.tags.map(t => <span key={t} className="badge badge-blue">{t}</span>)}
                  <span className="desc-acceptance">Acceptance: {problem.acceptance}%</span>
                </div>
                <div className="description-text" dangerouslySetInnerHTML={{
                  __html: problem.description.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br/>')
                }} />

                <h4>Examples</h4>
                {problem.examples.map((ex, i) => (
                  <div key={i} className="example-block">
                    <div className="example-line"><strong>Input:</strong> <code>{ex.input}</code></div>
                    <div className="example-line"><strong>Output:</strong> <code>{ex.output}</code></div>
                    {ex.explanation && <div className="example-line"><strong>Explanation:</strong> {ex.explanation}</div>}
                  </div>
                ))}

                <h4>Constraints</h4>
                <ul className="constraints-list">
                  {problem.constraints.map((c, i) => <li key={i}><code>{c}</code></li>)}
                </ul>

                {/* AI Helper buttons */}
                <div className="ai-helper-buttons">
                  <div className="ai-helper-label">🤖 AI Assistant (Gemini)</div>
                  <div className="ai-btns">
                    <button className="btn btn-secondary btn-sm" onClick={() => getAIHelp('hint')}>💡 Get Hint</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => getAIHelp('solution')}>✅ Explain Solution</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => getAIHelp('complexity')}>📊 Complexity</button>
                  </div>
                </div>
              </div>
            )}

            {/* Output */}
            {activeTab === 'output' && (
              <div className="output-panel">
                {!output && !running && (
                  <div className="empty-state">
                    <div style={{fontSize:'48px', marginBottom:'16px'}}>🖥</div>
                    <h3>No Output Yet</h3>
                    <p>Run your code to see results</p>
                  </div>
                )}
                {running && (
                  <div className="output-loading">
                    <div className="spinner" />
                    <span>Executing code...</span>
                  </div>
                )}
                {output && !running && (
                  <div className={`output-result ${output.status === 'Accepted' ? 'accepted' : 'rejected'}`}>
                    <div className="output-status">
                      <span className={`status-icon ${output.status === 'Accepted' ? 'green' : 'red'}`}>
                        {output.status === 'Accepted' ? '✅' : '❌'}
                      </span>
                      <span className="status-text">{output.status}</span>
                    </div>
                    {output.runtime && (
                      <div className="output-metrics">
                        <div className="metric"><span>Runtime</span><strong>{output.runtime}</strong></div>
                        <div className="metric"><span>Memory</span><strong>{output.memory}</strong></div>
                        {output.totalTests && (
                          <div className="metric">
                            <span>Tests</span>
                            <strong>{output.testsPassed}/{output.totalTests}</strong>
                          </div>
                        )}
                      </div>
                    )}
                    {output.stdout && (
                      <div className="output-stdout">
                        <div className="output-label">Output:</div>
                        <pre>{output.stdout}</pre>
                      </div>
                    )}
                    {output.testCase && (
                      <div className="output-stdout">
                        <div className="output-label">Test Case:</div>
                        <pre>{output.testCase}</pre>
                      </div>
                    )}
                  </div>
                )}
                <div className="custom-input">
                  <label>Custom Input</label>
                  <textarea
                    className="input"
                    rows={4}
                    placeholder="Enter custom test case..."
                    value={customInput}
                    onChange={e => setCustomInput(e.target.value)}
                    style={{resize:'vertical', fontFamily:'var(--font-mono)', fontSize:'13px'}}
                  />
                </div>
              </div>
            )}

            {/* AI */}
            {activeTab === 'ai' && (
              <div className="ai-panel">
                <div className="ai-panel-tabs">
                  {[['hint','💡 Hint'],['solution','✅ Solution'],['complexity','📊 Complexity']].map(([t,l]) => (
                    <button key={t} className={`ai-panel-tab ${aiTab === t ? 'active' : ''}`} onClick={() => getAIHelp(t)}>{l}</button>
                  ))}
                </div>
                {aiLoading ? (
                  <div className="ai-loading">
                    <div className="spinner" />
                    <span>Gemini AI thinking...</span>
                  </div>
                ) : aiContent ? (
                  <div className="ai-content" dangerouslySetInnerHTML={{
                    __html: aiContent
                      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="ai-code">$2</pre>')
                      .replace(/## (.*)/g, '<h3>$1</h3>')
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/`([^`]+)`/g, '<code>$1</code>')
                      .replace(/\n/g, '<br/>')
                  }} />
                ) : (
                  <div className="empty-state">
                    <div style={{fontSize:'48px', marginBottom:'16px'}}>🤖</div>
                    <h3>AI Assistant</h3>
                    <p>Click a button to get AI-powered help</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Resize Handle */}
        <div
          className="editor-divider"
          onMouseDown={(e) => {
            const startX = e.clientX;
            const startW = leftWidth;
            const onMove = (ev) => {
              const dx = ev.clientX - startX;
              const newW = Math.max(25, Math.min(65, startW + (dx / window.innerWidth * 100)));
              setLeftWidth(newW);
            };
            const onUp = () => {
              document.removeEventListener('mousemove', onMove);
              document.removeEventListener('mouseup', onUp);
            };
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
          }}
        />

        {/* Right Panel - Monaco Editor */}
        <div className="editor-right" style={{width:`${100-leftWidth}%`}}>
          <Editor
            height="100%"
            language={language === 'cpp' ? 'cpp' : language}
            value={code}
            onChange={val => setCode(val || '')}
            theme={theme === 'dark' ? 'vs-dark' : 'vs'}
            options={{
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              lineNumbers: 'on',
              roundedSelection: false,
              automaticLayout: true,
              tabSize: 4,
              wordWrap: 'on',
              padding: { top: 16 },
              smoothScrolling: true,
              cursorSmoothCaretAnimation: 'on',
            }}
          />
        </div>
      </div>
    </div>
  );
}
