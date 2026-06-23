const express = require('express');
const router = express.Router();
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');

// GET /api/problems — list with filter, search, pagination
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      page = 1, limit = 50,
      difficulty, tags, company,
      search, sort = 'order',
      status,
    } = req.query;

    const query = { isActive: true };

    if (difficulty && difficulty !== 'All') query.difficulty = difficulty;
    if (tags)    query.tags = { $in: tags.split(',') };
    if (company) query.companies = company;
    if (search)  query.$text = { $search: search };

    const sortOptions = {
      order: { order: 1 },
      acceptance: { acceptanceRate: -1 },
      difficulty: { difficulty: 1 },
      newest: { createdAt: -1 },
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [problems, total] = await Promise.all([
      Problem.find(query)
        .select('-testCases -solutionCode -createdBy')
        .sort(sortOptions[sort] || { order: 1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Problem.countDocuments(query),
    ]);

    // If logged in, attach solved status
    let solvedSet = new Set();
    if (req.user) {
      solvedSet = new Set(req.user.solvedProblems.map(id => id.toString()));
    }

    const enriched = problems.map(p => ({
      ...p.toObject(),
      solved: solvedSet.has(p._id.toString()),
    }));

    res.json({
      success: true,
      data: enriched,
      pagination: {
        total, page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) { next(err); }
});

// GET /api/problems/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const problem = await Problem.findById(req.params.id)
      .select('-testCases -solutionCode');
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found.' });

    let solved = false;
    if (req.user) {
      solved = req.user.solvedProblems.some(id => id.toString() === problem._id.toString());
    }

    res.json({ success: true, data: { ...problem.toObject(), solved } });
  } catch (err) { next(err); }
});

// POST /api/problems — admin only
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const problem = await Problem.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: problem });
  } catch (err) { next(err); }
});

// PUT /api/problems/:id — admin only
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const problem = await Problem.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found.' });
    res.json({ success: true, data: problem });
  } catch (err) { next(err); }
});

// DELETE /api/problems/:id — admin only
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const problem = await Problem.findByIdAndUpdate(req.params.id, { isActive: false });
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found.' });
    res.json({ success: true, message: 'Problem deactivated.' });
  } catch (err) { next(err); }
});

// GET /api/problems/:id/submissions — user's submissions for a problem
router.get('/:id/submissions', protect, async (req, res, next) => {
  try {
    const submissions = await Submission.find({
      user: req.user._id,
      problem: req.params.id,
    }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, data: submissions });
  } catch (err) { next(err); }
});

// GET /api/problems/tags/all — get all unique tags
router.get('/meta/tags', async (req, res, next) => {
  try {
    const tags = await Problem.distinct('tags', { isActive: true });
    const companies = await Problem.distinct('companies', { isActive: true });
    res.json({ success: true, data: { tags: tags.sort(), companies: companies.sort() } });
  } catch (err) { next(err); }
});

module.exports = router;
