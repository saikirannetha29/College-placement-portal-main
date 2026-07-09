const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  company: {
    name: { type: String, required: true },
    website: { type: String },
    description: { type: String }
  },
  type: {
    type: String,
    enum: ['placement', 'internship'],
    required: true
  },
  role: {
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String },
    package: { type: String }
  },
  eligibilityCriteria: {
    minCGPA: { type: Number, min: 0, max: 10 },
    allowedBranches: [String],
    allowedYears: [Number],
    maxBacklogs: { type: Number, default: 0 },
    requiredSkills: [String]
  },
  applicationDeadline: {
    type: Date,
    required: true
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  applicationCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Opportunity', opportunitySchema);

