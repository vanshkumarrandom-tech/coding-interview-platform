const express = require('express');
const router = express.Router();
const axios = require('axios');
const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const JUDGE0_URL  = process.env.JUDGE0_API_URL  || 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY  = process.env.JUDGE0_API_KEY  || '';
const JUDGE0_HOST = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';

const LANG_MAP = { python: 71, javascript: 63, java: 62, cpp: 54 };

// Submit code to Judge0
const submitToJudge0 = async (code, languageId, stdin = '') => {
  const headers = {
    'content-type': 'application/json',
    'X-RapidAPI-Key': JUDGE0_KEY,
    'X-RapidAPI-Host': JUDGE0_HOST,
  };

  // Create submission
  const { data: created } = await axios.post(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`, {
    source_code: code,
    language_id: languageId,
    stdin,
  }, { headers });

  // Poll for result (max 10s)
  let result = null;
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 1000));
    const { data } = await axios.get(
      `${JUDGE0_URL}/submissions/${created.token}?base64_encoded=false&fields=status,stdout,stderr,compile_output,time,memory`,
      { headers }
    );
    if (data.status?.id > 2) { result = data; break; }
  }

  return result;
};

// POST /api/submissions/run — run code (custom input, no save)
router.post('/run', protect, async (req, res, next) => {
  try {
    const { code, language, stdin = '' } = req.body;
    const langId = LANG_MAP[language];
    if (!langId) return res.status(400).json({ success: false, message: 'Unsupported language.' });

    const result = await submitToJudge0(code, langId, stdin);
    if (!result) return res.status(408).json({ success: false, message: 'Execution timed out.' });

    res.json({
      success: true,
      data: {
        status:  result.status?.description || 'Unknown',
        stdout:  result.stdout || '',
        stderr:  result.stderr || '',
        compile: result.compile_output || '',
        runtime: result.time ? `${result.time}s` : null,
        memory:  result.memory ? `${(result.memory / 1024).toFixed(1)} MB` : null,
      },
    });
  } catch (err) { next(err); }
});

// POST /api/submissions — submit solution
router.post('/', protect, async (req, res, next) => {
  try {
    const { problemId, code, language, contestId } = req.body;

    const problem = await Problem.findById(problemId);
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found.' });

    const langId = LANG_MAP[language];
    if (!langId) return res.status(400).json({ success: false, message: 'Unsupported language.' });

    // Create pending submission
    const submission = await Submission.create({
      user: req.user._id,
      problem: problemId,
      contest: contestId,
      language,
      code,
      status: 'Pending',
    });

    // Run against all test cases
    const results = [];
    let allPassed = true;

    for (const [i, tc] of problem.testCases.entries()) {
      const result = await submitToJudge0(code, langId, tc.input);
      const passed = result?.stdout?.trim() === tc.expectedOutput?.trim()
                     && result?.status?.id === 3;

      results.push({
        testCase:       i + 1,
        passed,
        input:          tc.isHidden ? '[Hidden]' : tc.input,
        expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput:   tc.isHidden ? '[Hidden]' : (result?.stdout || ''),
        runtime:        result?.time ? `${result.time}s` : null,
      });

      if (!passed) { allPassed = false; break; } // stop on first failure
    }

    const status = allPassed ? 'Accepted'
      : results.find(r => !r.passed)?.actualOutput?.includes('Error') ? 'Runtime Error'
      : 'Wrong Answer';

    // Update submission
    submission.status      = status;
    submission.testResults = results;
    submission.totalTests  = problem.testCases.length;
    submission.passedTests = results.filter(r => r.passed).length;
    await submission.save();

    // Update problem stats
    problem.totalSubmissions += 1;
    if (status === 'Accepted') problem.acceptedSubmissions += 1;
    problem.recalcAcceptance();
    await problem.save();

    // Update user stats
    if (status === 'Accepted') {
      const user = await User.findById(req.user._id);
      const alreadySolved = user.solvedProblems.some(id => id.toString() === problemId);
      if (!alreadySolved) {
        user.solvedProblems.push(problemId);
        if (problem.difficulty === 'Easy')   user.easySolved++;
        if (problem.difficulty === 'Medium') user.mediumSolved++;
        if (problem.difficulty === 'Hard')   user.hardSolved++;
        user.updateStreak();
        await user.save({ validateBeforeSave: false });
      }
    }

    res.status(201).json({
      success: true,
      data: {
        id:          submission._id,
        status,
        passedTests: submission.passedTests,
        totalTests:  submission.totalTests,
        testResults: results,
      },
    });
  } catch (err) { next(err); }
});

// GET /api/submissions/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const sub = await Submission.findById(req.params.id).populate('problem', 'title difficulty');
    if (!sub) return res.status(404).json({ success: false, message: 'Submission not found.' });
    if (sub.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    res.json({ success: true, data: sub });
  } catch (err) { next(err); }
});

module.exports = router;
