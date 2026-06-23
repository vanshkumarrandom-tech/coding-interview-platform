const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  contest: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest' },

  language: { type: String, enum: ['python','javascript','java','cpp'], required: true },
  code:     { type: String, required: true, maxlength: 65536 },

  status: {
    type: String,
    enum: ['Pending','Accepted','Wrong Answer','Time Limit Exceeded','Memory Limit Exceeded','Runtime Error','Compilation Error'],
    default: 'Pending',
  },

  // Judge0 results
  runtime:    String,
  memory:     String,
  stdout:     String,
  stderr:     String,
  compileOutput: String,

  // Test case results
  testResults: [{
    testCase:       Number,
    passed:         Boolean,
    input:          String,
    expectedOutput: String,
    actualOutput:   String,
    runtime:        String,
    memory:         String,
  }],

  totalTests:  { type: Number, default: 0 },
  passedTests: { type: Number, default: 0 },

  // Contest scoring
  points:  { type: Number, default: 0 },
  penalty: { type: Number, default: 0 },
}, {
  timestamps: true,
});

submissionSchema.index({ user: 1, problem: 1, createdAt: -1 });
submissionSchema.index({ problem: 1, status: 1 });
submissionSchema.index({ contest: 1, user: 1 });
submissionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
