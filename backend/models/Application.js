const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  opportunityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true
  },
  status: {
    type: String,
    enum: ['applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'],
    default: 'applied'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  interviewDetails: {
    scheduledDate: { type: Date },
    scheduledTime: { type: String },
    venue: { type: String },
    interviewer: { type: String },
    notes: { type: String }
  },
  selectionDetails: {
    selectedDate: { type: Date },
    offerLetter: { type: String },
    package: { type: String },
    joiningDate: { type: Date }
  },
  rejectionReason: {
    type: String
  },
  isEligible: {
    type: Boolean,
    default: true
  },
  eligibilityNotes: {
    type: String
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate applications
applicationSchema.index({ studentId: 1, opportunityId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);

