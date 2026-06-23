const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Submission = require('../models/Submission');

// GET /api/leaderboard/global
router.get('/global', async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find({ role: 'user' })
      .select('username rating rank streak country avatar easySolved mediumSolved hardSolved contestRating')
      .sort({ rating: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments({ role: 'user' });

    const ranked = users.map((u, i) => ({
      rank: skip + i + 1,
      ...u.toObject(),
      totalSolved: u.easySolved + u.mediumSolved + u.hardSolved,
    }));

    res.json({ success: true, data: ranked, total, page: parseInt(page) });
  } catch (err) { next(err); }
});

// GET /api/leaderboard/weekly
router.get('/weekly', async (req, res, next) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Aggregate accepted submissions this week
    const weeklyStats = await Submission.aggregate([
      { $match: { status: 'Accepted', createdAt: { $gte: weekAgo } } },
      { $group: { _id: '$user', weekSolved: { $sum: 1 } } },
      { $sort: { weekSolved: -1 } },
      { $limit: 50 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'userInfo' } },
      { $unwind: '$userInfo' },
      {
        $project: {
          username:    '$userInfo.username',
          rating:      '$userInfo.rating',
          rank:        '$userInfo.rank',
          avatar:      '$userInfo.avatar',
          country:     '$userInfo.country',
          weekSolved:  1,
        },
      },
    ]);

    const ranked = weeklyStats.map((u, i) => ({ rank: i + 1, ...u }));
    res.json({ success: true, data: ranked });
  } catch (err) { next(err); }
});

// GET /api/leaderboard/contest/:contestId
router.get('/contest/:contestId', async (req, res, next) => {
  try {
    const Contest = require('../models/Contest');
    const contest = await Contest.findById(req.params.contestId)
      .populate('participants.user', 'username avatar country rating');

    if (!contest) return res.status(404).json({ success: false, message: 'Contest not found.' });

    const sorted = [...contest.participants]
      .sort((a, b) => b.totalScore - a.totalScore || a.penalty - b.penalty)
      .map((p, i) => ({ rank: i + 1, ...p.toObject() }));

    res.json({ success: true, data: sorted });
  } catch (err) { next(err); }
});

module.exports = router;
