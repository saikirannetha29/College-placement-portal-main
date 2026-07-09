const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');

const router = express.Router();

// @route   GET /api/opportunities
// @desc    Get all opportunities
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { type, isActive } = req.query;
    const query = {};

    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const opportunities = await Opportunity.find(query)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(opportunities);
  } catch (error) {
    console.error('Get opportunities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/opportunities/:id
// @desc    Get single opportunity
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('postedBy', 'name email');

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    res.json(opportunity);
  } catch (error) {
    console.error('Get opportunity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/opportunities
// @desc    Create new opportunity
// @access  Private (Coordinator, Admin)
router.post('/', auth, authorize('coordinator', 'admin'), [
  body('company.name').notEmpty().withMessage('Company name is required'),
  body('type').isIn(['placement', 'internship']).withMessage('Type must be placement or internship'),
  body('role.title').notEmpty().withMessage('Role title is required'),
  body('role.description').notEmpty().withMessage('Role description is required'),
  body('applicationDeadline').isISO8601().withMessage('Valid deadline date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const opportunity = new Opportunity({
      ...req.body,
      postedBy: req.user._id
    });

    await opportunity.save();
    await opportunity.populate('postedBy', 'name email');

    res.status(201).json(opportunity);
  } catch (error) {
    console.error('Create opportunity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/opportunities/:id
// @desc    Update opportunity
// @access  Private (Coordinator, Admin)
router.put('/:id', auth, authorize('coordinator', 'admin'), async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    Object.assign(opportunity, req.body);
    await opportunity.save();
    await opportunity.populate('postedBy', 'name email');

    res.json(opportunity);
  } catch (error) {
    console.error('Update opportunity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/opportunities/:id
// @desc    Delete opportunity
// @access  Private (Coordinator, Admin)
router.delete('/:id', auth, authorize('coordinator', 'admin'), async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    await opportunity.deleteOne();
    res.json({ message: 'Opportunity deleted successfully' });
  } catch (error) {
    console.error('Delete opportunity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/opportunities/:id/eligible-students
// @desc    Get eligible students for an opportunity
// @access  Private (Coordinator, Admin)
router.get('/:id/eligible-students', auth, authorize('coordinator', 'admin'), async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    const criteria = opportunity.eligibilityCriteria;
    const query = {};

    // Build query based on eligibility criteria
    if (criteria.minCGPA) {
      query['academicDetails.cgpa'] = { $gte: criteria.minCGPA };
    }
    if (criteria.allowedBranches && criteria.allowedBranches.length > 0) {
      query['academicDetails.branch'] = { $in: criteria.allowedBranches };
    }
    if (criteria.maxBacklogs !== undefined) {
      query['academicDetails.backlogs'] = { $lte: criteria.maxBacklogs };
    }

    const eligibleProfiles = await StudentProfile.find(query)
      .populate('userId', 'name email department year');

    // Filter by year if specified
    let filtered = eligibleProfiles;
    if (criteria.allowedYears && criteria.allowedYears.length > 0) {
      filtered = eligibleProfiles.filter(p => 
        criteria.allowedYears.includes(p.academicDetails.year)
      );
    }

    // Filter by skills if specified
    if (criteria.requiredSkills && criteria.requiredSkills.length > 0) {
      filtered = filtered.filter(profile => {
        const profileSkills = profile.skills.map(s => s.name.toLowerCase());
        return criteria.requiredSkills.some(skill => 
          profileSkills.includes(skill.toLowerCase())
        );
      });
    }

    res.json(filtered);
  } catch (error) {
    console.error('Get eligible students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

