const mongoose = require('mongoose');

const contestProblemSchema = new mongoose.Schema({
  problem:    { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  order:      { type: String, enum: ['A','B','C','D','E','F'], required: true },
  points:     { type: Number, default: 0 },
  solvedCount:{ type: Number, default: 0 },
}, { _id: false });

const participantSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rank:         { type: Number, default: 0 },
  totalScore:   { type: Number, default: 0 },
  penalty:      { type: Number, default: 0 },  // minutes
  solvedCount:  { type: Number, default: 0 },
  problemScores: [{
    problemId:    { type: mongoose.Schema.Types.ObjectId },
    solved:       Boolean,
    attempts:     Number,
    solvedAt:     Date,
    score:        Number,
    penaltyMins:  Number,
  }],
  ratingChange:   { type: Number, default: 0 },
  previousRating: { type: Number, default: 1500 },
  newRating:      { type: Number, default: 1500 },
}, { _id: false });

const contestSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String },
  type:        { type: String, enum: ['Weekly','Biweekly','Special','Educational'], required: true },
  status:      { type: String, enum: ['Draft','Upcoming','Live','Ended'], default: 'Upcoming' },

  startTime: { type: Date, required: true },
  endTime:   { type: Date, required: true },
  duration:  { type: Number, required: true },  // minutes

  problems:     [contestProblemSchema],
  participants: [participantSchema],

  totalParticipants: { type: Number, default: 0 },
  isRated:           { type: Boolean, default: true },
  ratingFloor:       { type: Number, default: 0 },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

// Auto-update status based on time
contestSchema.virtual('currentStatus').get(function () {
  const now = new Date();
  if (now < this.startTime) return 'Upcoming';
  if (now >= this.startTime && now <= this.endTime) return 'Live';
  return 'Ended';
});

contestSchema.index({ startTime: 1 });
contestSchema.index({ status: 1 });

module.exports = mongoose.model('Contest', contestSchema);
