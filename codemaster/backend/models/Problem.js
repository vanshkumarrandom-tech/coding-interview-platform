const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input:          { type: String, required: true },
  expectedOutput: { type: String, required: true },
  isHidden:       { type: Boolean, default: false },
}, { _id: false });

const starterCodeSchema = new mongoose.Schema({
  python:     String,
  javascript: String,
  java:       String,
  cpp:        String,
}, { _id: false });

const problemSchema = new mongoose.Schema({
  title:      { type: String, required: true, unique: true, trim: true },
  slug:       { type: String, unique: true, lowercase: true },
  difficulty: { type: String, enum: ['Easy','Medium','Hard'], required: true },

  description: { type: String, required: true },
  examples: [{
    input:       String,
    output:      String,
    explanation: String,
  }],
  constraints: [String],
  hints:       [String],

  // Code
  starterCode:  starterCodeSchema,
  solutionCode: starterCodeSchema,

  // Test Cases (hidden from users)
  testCases: [testCaseSchema],

  // Metadata
  tags:      [{ type: String }],
  companies: [{ type: String }],

  // Stats
  totalSubmissions: { type: Number, default: 0 },
  acceptedSubmissions: { type: Number, default: 0 },
  acceptanceRate: { type: Number, default: 0 },

  // Limits
  timeLimit:   { type: Number, default: 2000 },   // ms
  memoryLimit: { type: Number, default: 256 },    // MB

  isPremium: { type: Boolean, default: false },
  isActive:  { type: Boolean, default: true },
  order:     { type: Number, default: 0 },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// Auto-generate slug from title
problemSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

// Recalculate acceptance rate
problemSchema.methods.recalcAcceptance = function () {
  if (this.totalSubmissions > 0) {
    this.acceptanceRate = parseFloat(
      ((this.acceptedSubmissions / this.totalSubmissions) * 100).toFixed(1)
    );
  }
};

problemSchema.index({ difficulty: 1, tags: 1 });
problemSchema.index({ companies: 1 });
problemSchema.index({ title: 'text', description: 'text' });
problemSchema.index({ acceptanceRate: -1 });
problemSchema.index({ order: 1 });

module.exports = mongoose.model('Problem', problemSchema);
