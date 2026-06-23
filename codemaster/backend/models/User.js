const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const submissionSchema = new mongoose.Schema({
  problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
  status:    { type: String, enum: ['Accepted','Wrong Answer','Time Limit Exceeded','Runtime Error','Compilation Error'] },
  language:  String,
  code:      String,
  runtime:   String,
  memory:    String,
  submittedAt: { type: Date, default: Date.now },
}, { _id: false });

const userSchema = new mongoose.Schema({
  username: {
    type: String, required: true, unique: true, trim: true,
    minlength: 3, maxlength: 30,
    match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscores'],
  },
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
  },
  password: { type: String, required: true, minlength: 8, select: false },

  // Profile
  avatar:    { type: String, default: '' },
  bio:       { type: String, maxlength: 300 },
  country:   { type: String, default: '' },
  website:   { type: String, default: '' },
  github:    { type: String, default: '' },

  // Stats
  rating:         { type: Number, default: 1500 },
  contestRating:  { type: Number, default: 1500 },
  globalRank:     { type: Number, default: 0 },
  streak:         { type: Number, default: 0 },
  maxStreak:      { type: Number, default: 0 },
  lastActiveDate: { type: Date },

  // Solved problems
  solvedProblems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }],
  easySolved:     { type: Number, default: 0 },
  mediumSolved:   { type: Number, default: 0 },
  hardSolved:     { type: Number, default: 0 },

  // Submissions history
  submissions: [submissionSchema],

  // Activity heatmap (date -> count)
  activityMap: { type: Map, of: Number, default: {} },

  // Badges & Rank
  rank:   { type: String, enum: ['Newbie','Specialist','Expert','Master','Legend','Guardian'], default: 'Newbie' },
  badges: [{ type: String }],

  // Auth
  isVerified: { type: Boolean, default: false },
  role:       { type: String, enum: ['user','admin'], default: 'user' },
  resetPasswordToken:   String,
  resetPasswordExpire:  Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual: total solved
userSchema.virtual('totalSolved').get(function () {
  return this.easySolved + this.mediumSolved + this.hardSolved;
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update rank based on rating
userSchema.methods.updateRank = function () {
  const r = this.rating;
  if (r >= 3000)      this.rank = 'Guardian';
  else if (r >= 2500) this.rank = 'Legend';
  else if (r >= 2000) this.rank = 'Master';
  else if (r >= 1700) this.rank = 'Expert';
  else if (r >= 1400) this.rank = 'Specialist';
  else                this.rank = 'Newbie';
};

// Update activity streak
userSchema.methods.updateStreak = function () {
  const today = new Date().toDateString();
  const last  = this.lastActiveDate ? new Date(this.lastActiveDate).toDateString() : null;
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (last === today) return; // already counted today
  if (last === yesterday) {
    this.streak += 1;
  } else {
    this.streak = 1; // reset streak
  }
  this.maxStreak = Math.max(this.maxStreak, this.streak);
  this.lastActiveDate = new Date();

  // Update heatmap
  const dateKey = new Date().toISOString().split('T')[0];
  const current = this.activityMap.get(dateKey) || 0;
  this.activityMap.set(dateKey, current + 1);
};

// Indexes
userSchema.index({ rating: -1 });
userSchema.index({ contestRating: -1 });
userSchema.index({ username: 1 });

module.exports = mongoose.model('User', userSchema);
