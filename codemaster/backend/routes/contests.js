const express = require('express');
const router = express.Router();
const Contest = require('../models/Contest');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/contests
router.get('/', async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type)   query.type   = type;

    const contests = await Contest.find(query)
      .populate('problems.problem', 'title difficulty')
      .sort({ startTime: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: contests });
  } catch (err) { next(err); }
});

// GET /api/contests/:id
router.get('/:id', async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id)
      .populate('problems.problem', 'title difficulty tags acceptanceRate');

    if (!contest) return res.status(404).json({ success: false, message: 'Contest not found.' });
    res.json({ success: true, data: contest });
  } catch (err) { next(err); }
});

// POST /api/contests/:id/register — register for contest
router.post('/:id/register', protect, async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) return res.status(404).json({ success: false, message: 'Contest not found.' });
    if (contest.status === 'Ended') return res.status(400).json({ success: false, message: 'Contest has ended.' });

    const alreadyIn = contest.participants.some(p => p.user.toString() === req.user._id.toString());
    if (alreadyIn) return res.status(400).json({ success: false, message: 'Already registered.' });

    contest.participants.push({
      user: req.user._id,
      previousRating: req.user.rating,
    });
    contest.totalParticipants += 1;
    await contest.save();

    res.json({ success: true, message: 'Registered for contest successfully.' });
  } catch (err) { next(err); }
});

// GET /api/contests/:id/scoreboard
router.get('/:id/scoreboard', async (req, res, next) => {
  try {
    const contest = await Contest.findById(req.params.id)
      .populate('participants.user', 'username avatar country rating');

    if (!contest) return res.status(404).json({ success: false, message: 'Contest not found.' });

    const scoreboard = contest.participants
      .sort((a, b) => b.totalScore - a.totalScore || a.penalty - b.penalty)
      .map((p, i) => ({
        rank:          i + 1,
        user:          p.user,
        totalScore:    p.totalScore,
        penalty:       p.penalty,
        solvedCount:   p.solvedCount,
        problemScores: p.problemScores,
        ratingChange:  p.ratingChange,
      }));

    res.json({ success: true, data: scoreboard });
  } catch (err) { next(err); }
});

// POST /api/contests — admin create
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const contest = await Contest.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: contest });
  } catch (err) { next(err); }
});

// PUT /api/contests/:id — admin update
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const contest = await Contest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!contest) return res.status(404).json({ success: false, message: 'Contest not found.' });
    res.json({ success: true, data: contest });
  } catch (err) { next(err); }
});

module.exports = router;
