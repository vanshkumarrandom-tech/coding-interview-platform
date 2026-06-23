const express = require('express');
const router = express.Router();
const axios = require('axios');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/auth');

// Rate limit AI requests
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'AI request limit reached. Wait a minute.' },
});

const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_KEY}`;

const callGemini = async (prompt) => {
  const { data } = await axios.post(GEMINI_URL, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1024,
    },
  }, { timeout: 15000 });

  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
};

// POST /api/ai/hint
router.post('/hint', protect, aiLimiter, async (req, res, next) => {
  try {
    const { problemTitle, problemDescription, difficulty, userCode, language } = req.body;

    const prompt = `You are a helpful coding mentor. Give a concise, progressive hint for this coding problem.

Problem: ${problemTitle} (${difficulty})
Description: ${problemDescription}
${userCode ? `User's current code (${language}):\n${userCode}` : ''}

Provide ONE helpful hint that guides them toward the solution WITHOUT giving it away. Format in Markdown. Keep it under 150 words.`;

    const hint = await callGemini(prompt);
    res.json({ success: true, data: { hint, type: 'hint' } });
  } catch (err) {
    if (err.response?.status === 400) {
      return res.status(400).json({ success: false, message: 'Invalid request to AI service.' });
    }
    next(err);
  }
});

// POST /api/ai/explain
router.post('/explain', protect, aiLimiter, async (req, res, next) => {
  try {
    const { problemTitle, difficulty, solutionCode, language } = req.body;

    const prompt = `You are a coding expert. Explain this solution clearly.

Problem: ${problemTitle} (${difficulty})
Solution (${language}):
\`\`\`${language}
${solutionCode}
\`\`\`

Provide:
1. A brief intuition/approach (2-3 sentences)
2. Step-by-step walkthrough of the key parts
3. Time and Space complexity with explanation

Format in clean Markdown.`;

    const explanation = await callGemini(prompt);
    res.json({ success: true, data: { explanation, type: 'explain' } });
  } catch (err) { next(err); }
});

// POST /api/ai/complexity
router.post('/complexity', protect, aiLimiter, async (req, res, next) => {
  try {
    const { code, language, problemTitle } = req.body;

    const prompt = `Analyze the time and space complexity of this code for the problem "${problemTitle}".

Code (${language}):
\`\`\`${language}
${code}
\`\`\`

Provide:
1. **Time Complexity**: Big-O with explanation
2. **Space Complexity**: Big-O with explanation  
3. **Potential improvements**: Suggest a more optimal approach if one exists
4. **Comparison**: How does this compare to the optimal solution?

Be precise and educational. Format in Markdown.`;

    const analysis = await callGemini(prompt);
    res.json({ success: true, data: { analysis, type: 'complexity' } });
  } catch (err) { next(err); }
});

// POST /api/ai/approach
router.post('/approach', protect, aiLimiter, async (req, res, next) => {
  try {
    const { problemTitle, problemDescription, difficulty } = req.body;

    const prompt = `For the coding problem "${problemTitle}" (${difficulty}):
${problemDescription}

Suggest 2-3 different algorithmic approaches from brute force to optimal:
1. Approach name + time/space complexity + brief explanation
2. ...
3. ...

Recommend which approach to implement in an interview. Format in Markdown. Be concise.`;

    const approaches = await callGemini(prompt);
    res.json({ success: true, data: { approaches, type: 'approach' } });
  } catch (err) { next(err); }
});

module.exports = router;
