const express = require('express');
const router = express.Router();
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/auth');

// Strict rate limit for code execution
const execLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  message: { success: false, message: 'Too many code execution requests. Wait a minute.' },
});

const JUDGE0_URL  = process.env.JUDGE0_API_URL  || 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY  = process.env.JUDGE0_API_KEY  || '';
const JUDGE0_HOST = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';

const LANG_MAP = {
  python:     71,
  javascript: 63,
  java:       62,
  cpp:        54,
};

// POST /api/execute — run arbitrary code snippet
router.post('/', protect, execLimiter, async (req, res, next) => {
  try {
    const { code, language, stdin = '' } = req.body;

    if (!code)     return res.status(400).json({ success: false, message: 'Code is required.' });
    if (!language) return res.status(400).json({ success: false, message: 'Language is required.' });

    const languageId = LANG_MAP[language];
    if (!languageId) {
      return res.status(400).json({ success: false, message: `Unsupported language: ${language}. Use: python, javascript, java, cpp` });
    }

    const headers = {
      'content-type':  'application/json',
      'X-RapidAPI-Key':  JUDGE0_KEY,
      'X-RapidAPI-Host': JUDGE0_HOST,
    };

    // Submit
    const { data: created } = await axios.post(
      `${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`,
      { source_code: code, language_id: languageId, stdin },
      { headers, timeout: 10000 }
    );

    // Poll until done (max 12s)
    let result = null;
    for (let attempt = 0; attempt < 12; attempt++) {
      await new Promise(r => setTimeout(r, 1000));
      const { data } = await axios.get(
        `${JUDGE0_URL}/submissions/${created.token}?base64_encoded=false&fields=status,stdout,stderr,compile_output,time,memory,exit_code`,
        { headers, timeout: 5000 }
      );
      // Status > 2 means done (3=Accepted, 4=Wrong, 5=TLE, 6=CE, etc.)
      if (data.status?.id > 2) {
        result = data;
        break;
      }
    }

    if (!result) {
      return res.status(408).json({ success: false, message: 'Code execution timed out. Please try again.' });
    }

    res.json({
      success: true,
      data: {
        status:         result.status?.description || 'Unknown',
        statusId:       result.status?.id,
        stdout:         result.stdout  || '',
        stderr:         result.stderr  || '',
        compileOutput:  result.compile_output || '',
        runtime:        result.time   ? `${result.time}s`   : null,
        memory:         result.memory ? `${(result.memory / 1024).toFixed(1)} MB` : null,
        exitCode:       result.exit_code,
      },
    });
  } catch (err) {
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return res.status(503).json({ success: false, message: 'Judge0 service unavailable. Try again.' });
    }
    next(err);
  }
});

// GET /api/execute/languages — return supported languages
router.get('/languages', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'python',     name: 'Python 3',    judge0Id: 71, version: '3.11.0' },
      { id: 'javascript', name: 'JavaScript',  judge0Id: 63, version: 'Node 18.x' },
      { id: 'java',       name: 'Java',        judge0Id: 62, version: 'JDK 17' },
      { id: 'cpp',        name: 'C++ (GCC)',   judge0Id: 54, version: 'GCC 12.2' },
    ],
  });
});

module.exports = router;
