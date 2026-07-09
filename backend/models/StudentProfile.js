const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  personalDetails: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dateOfBirth: { type: Date },
    phone: { type: String },
    address: { type: String },
    linkedin: { type: String },
    github: { type: String }
  },
  academicDetails: {
    studentId: { type: String, required: true, unique: true },
    branch: { type: String, required: true },
    year: { type: Number, required: true, min: 1, max: 4 },
    cgpa: { type: Number, min: 0, max: 10 },
    semester: { type: Number, min: 1, max: 8 },
    backlogs: { type: Number, default: 0 }
  },
  skills: [{
    name: { type: String },
    proficiency: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] }
  }],
  certifications: [{
    name: { type: String },
    issuer: { type: String },
    date: { type: Date },
    credentialId: { type: String }
  }],
  projects: [{
    title: { type: String },
    description: { type: String },
    technologies: [String],
    githubLink: { type: String },
    liveLink: { type: String }
  }],
  internshipHistory: [{
    company: { type: String },
    role: { type: String },
    startDate: { type: Date },
    endDate: { type: Date },
    description: { type: String }
  }],
  placementStatus: {
    isPlaced: { type: Boolean, default: false },
    company: { type: String },
    package: { type: String },
    offerDate: { type: Date }
  },
  profileCompletion: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StudentProfile', studentProfileSchema);

