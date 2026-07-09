const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/students/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', auth, authorize('student'), async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id })
      .populate('userId', 'name email');

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/students/profile
// @desc    Update student profile
// @access  Private (Student)
router.put('/profile', auth, authorize('student'), async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user._id });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    // Update profile fields
    if (req.body.personalDetails) {
      profile.personalDetails = { ...profile.personalDetails, ...req.body.personalDetails };
    }
    if (req.body.academicDetails) {
      profile.academicDetails = { ...profile.academicDetails, ...req.body.academicDetails };
    }
    if (req.body.skills) {
      profile.skills = req.body.skills;
    }
    if (req.body.certifications) {
      profile.certifications = req.body.certifications;
    }
    if (req.body.projects) {
      profile.projects = req.body.projects;
    }
    if (req.body.internshipHistory) {
      profile.internshipHistory = req.body.internshipHistory;
    }
    if (req.body.placementStatus) {
      profile.placementStatus = { ...profile.placementStatus, ...req.body.placementStatus };
    }

    // Calculate profile completion
    let completion = 0;
    if (profile.personalDetails.firstName) completion += 10;
    if (profile.personalDetails.phone) completion += 5;
    if (profile.academicDetails.cgpa) completion += 15;
    if (profile.skills && profile.skills.length > 0) completion += 15;
    if (profile.certifications && profile.certifications.length > 0) completion += 10;
    if (profile.projects && profile.projects.length > 0) completion += 15;
    if (profile.personalDetails.linkedin) completion += 10;
    if (profile.personalDetails.github) completion += 10;
    if (profile.academicDetails.branch) completion += 10;

    profile.profileCompletion = Math.min(completion, 100);

    await profile.save();

    res.json(profile);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/all
// @desc    Get all students (for coordinators/faculty/admin)
// @access  Private (Coordinator, Faculty, Admin)
router.get('/all', auth, authorize('coordinator', 'faculty', 'admin'), async (req, res) => {
  try {
    const { department, year, branch } = req.query;
    const query = { role: 'student' };

    if (department) query.department = department;
    if (year) query.year = parseInt(year);

    const users = await User.find(query).select('-password');
    const userIds = users.map(u => u._id);

    let profiles = await StudentProfile.find({ userId: { $in: userIds } })
      .populate('userId', 'name email department year');

    if (branch) {
      profiles = profiles.filter(p => p.academicDetails.branch === branch);
    }

    res.json(profiles);
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/:id
// @desc    Get student by ID
// @access  Private (Coordinator, Faculty, Admin)
router.get('/:id', auth, authorize('coordinator', 'faculty', 'admin'), async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.params.id })
      .populate('userId', 'name email department year');

    if (!profile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

