const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Submission = require('../models/Submission');
const { protect, optionalAuth } = require('../middleware/auth');

// GET /api/users/:username — public profile
router.get('/:username', optionalAuth, async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -resetPasswordToken -resetPasswordExpire -submissions')
      .populate('solvedProblems', 'title difficulty slug');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Recent submissions (last 20)
    const recentSubmissions = await Submission.find({ user: user._id })
      .populate('problem', 'title difficulty slug')
      .sort({ createdAt: -1 })
      .limit(20)
      .select('status language createdAt problem');

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        recentSubmissions,
      },
    });
  } catch (err) { next(err); }
});

// PUT /api/users/profile — update own profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowed = ['bio', 'country', 'website', 'github', 'avatar'];
    const updates = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true,
    }).select('-password');

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

// GET /api/users/:username/heatmap
router.get('/:username/heatmap', async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('activityMap');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Convert Map to plain object
    const heatmap = Object.fromEntries(user.activityMap || new Map());
    res.json({ success: true, data: heatmap });
  } catch (err) { next(err); }
});

// GET /api/users/:username/submissions
router.get('/:username/submissions', protect, async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Only own submissions or admin
    if (user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const { page = 1, limit = 20, status, language } = req.query;
    const query = { user: user._id };
    if (status)   query.status = status;
    if (language) query.language = language;

    const submissions = await Submission.find(query)
      .populate('problem', 'title difficulty slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: submissions });
  } catch (err) { next(err); }
});

module.exports = router;
