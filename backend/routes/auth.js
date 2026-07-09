const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const { auth } = require('../middleware/auth');

const router = express.Router();
const JWT_SECRET =
  process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .isIn(['student', 'coordinator', 'faculty', 'admin'])
      .withMessage('Invalid role'),
  ],
  async (req, res) => {
    let user = null;

    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password, role, studentId, department, year } =
        req.body;

      // Student-specific validation
      if (role === 'student') {
        if (!studentId) {
          return res
            .status(400)
            .json({ message: 'Student ID is required' });
        }
        if (!department) {
          return res
            .status(400)
            .json({ message: 'Department is required' });
        }
        if (!year) {
          return res.status(400).json({ message: 'Year is required' });
        }
      }

      // Check existing email
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res
          .status(400)
          .json({ message: 'User already exists with this email' });
      }

      // Check existing studentId
      if (role === 'student') {
        const existingStudent = await User.findOne({ studentId });
        if (existingStudent) {
          return res
            .status(400)
            .json({ message: 'Student ID already registered' });
        }
      }

      // Create User
      user = await User.create({
        name,
        email,
        password,
        role,
        studentId: role === 'student' ? studentId : undefined,
        department: role === 'student' ? department : undefined,
        year: role === 'student' ? year : undefined,
      });

      // Create Student Profile
      if (role === 'student') {
        const nameParts = name.trim().split(' ');

        await StudentProfile.create({
          userId: user._id,
          personalDetails: {
            firstName: nameParts[0],
            lastName:
              nameParts.length > 1
                ? nameParts.slice(1).join(' ')
                : 'NA',
          },
          academicDetails: {
            studentId,
            branch: department,
            year,
          },
        });
      }

      const token = generateToken(user._id);

      res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      // 🔥 rollback if student profile fails
      if (user) {
        await User.findByIdAndDelete(user._id);
      }

      console.error('Registration error:', error);

      // Duplicate key error handling
      if (error.code === 11000) {
        return res.status(400).json({
          message:
            'Duplicate value detected. Email or Student ID already exists.',
        });
      }

      res.status(500).json({ message: 'Server error during registration' });
    }
  }
);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: 'Account is deactivated' });
      }

      const token = generateToken(user._id);

      res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          year: user.year,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error during login' });
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      department: req.user.department,
      year: req.user.year,
    },
  });
});

module.exports = router;
