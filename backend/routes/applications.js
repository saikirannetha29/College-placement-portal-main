const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const StudentProfile = require('../models/StudentProfile');
const Notification = require('../models/Notification');

const router = express.Router();

// @route   POST /api/applications
// @desc    Apply for an opportunity
// @access  Private (Student)
router.post('/', auth, authorize('student'), async (req, res) => {
  try {
    const { opportunityId } = req.body;

    // Check if opportunity exists
    const opportunity = await Opportunity.findById(opportunityId);
    if (!opportunity || !opportunity.isActive) {
      return res.status(404).json({ message: 'Opportunity not found or inactive' });
    }

    // Check if deadline has passed
    if (new Date(opportunity.applicationDeadline) < new Date()) {
      return res.status(400).json({ message: 'Application deadline has passed' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      studentId: req.user._id,
      opportunityId
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'Already applied for this opportunity' });
    }

    // Check eligibility
    const profile = await StudentProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const criteria = opportunity.eligibilityCriteria;
    let isEligible = true;
    let eligibilityNotes = [];

    if (criteria.minCGPA && (!profile.academicDetails.cgpa || profile.academicDetails.cgpa < criteria.minCGPA)) {
      isEligible = false;
      eligibilityNotes.push(`Minimum CGPA required: ${criteria.minCGPA}`);
    }

    if (criteria.allowedBranches && criteria.allowedBranches.length > 0) {
      if (!criteria.allowedBranches.includes(profile.academicDetails.branch)) {
        isEligible = false;
        eligibilityNotes.push(`Branch not allowed. Allowed branches: ${criteria.allowedBranches.join(', ')}`);
      }
    }

    if (criteria.allowedYears && criteria.allowedYears.length > 0) {
      if (!criteria.allowedYears.includes(profile.academicDetails.year)) {
        isEligible = false;
        eligibilityNotes.push(`Year not allowed. Allowed years: ${criteria.allowedYears.join(', ')}`);
      }
    }

    if (criteria.maxBacklogs !== undefined && profile.academicDetails.backlogs > criteria.maxBacklogs) {
      isEligible = false;
      eligibilityNotes.push(`Too many backlogs. Maximum allowed: ${criteria.maxBacklogs}`);
    }

    // Create application
    const application = new Application({
      studentId: req.user._id,
      opportunityId,
      isEligible,
      eligibilityNotes: eligibilityNotes.join('; ')
    });

    await application.save();

    // Update opportunity application count
    opportunity.applicationCount += 1;
    await opportunity.save();

    // Create notification
    const notification = new Notification({
      userId: req.user._id,
      title: 'Application Submitted',
      message: `Your application for ${opportunity.company.name} - ${opportunity.role.title} has been submitted.`,
      type: 'application_status',
      relatedId: application._id,
      relatedModel: 'Application'
    });
    await notification.save();

    await application.populate('opportunityId', 'company role type');
    await application.populate('studentId', 'name email');

    res.status(201).json(application);
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/my-applications
// @desc    Get student's applications
// @access  Private (Student)
router.get('/my-applications', auth, authorize('student'), async (req, res) => {
  try {
    const applications = await Application.find({ studentId: req.user._id })
      .populate('opportunityId')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/all
// @desc    Get all applications (for coordinators/admin)
// @access  Private (Coordinator, Admin)
router.get('/all', auth, authorize('coordinator', 'admin'), async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('studentId', 'name email department year')
      .populate('opportunityId')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/opportunity/:id
// @desc    Get applications for an opportunity
// @access  Private (Coordinator, Admin)
router.get('/opportunity/:id', auth, authorize('coordinator', 'admin'), async (req, res) => {
  try {
    const applications = await Application.find({ opportunityId: req.params.id })
      .populate('studentId', 'name email department year')
      .populate('opportunityId')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status
// @access  Private (Coordinator, Admin)
router.put('/:id/status', auth, authorize('coordinator', 'admin'), async (req, res) => {
  try {
    const { status, interviewDetails, selectionDetails, rejectionReason } = req.body;

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;

    if (interviewDetails) {
      application.interviewDetails = { ...application.interviewDetails, ...interviewDetails };
    }

    if (selectionDetails) {
      application.selectionDetails = { ...application.selectionDetails, ...selectionDetails };
    }

    if (rejectionReason) {
      application.rejectionReason = rejectionReason;
    }

    await application.save();
    await application.populate('studentId', 'name email');
    await application.populate('opportunityId');

    // Create notification
    let notificationMessage = '';
    if (status === 'shortlisted') {
      notificationMessage = `You have been shortlisted for ${application.opportunityId.company.name} - ${application.opportunityId.role.title}`;
    } else if (status === 'interview_scheduled') {
      notificationMessage = `Interview scheduled for ${application.opportunityId.company.name} - ${application.opportunityId.role.title}`;
    } else if (status === 'selected') {
      notificationMessage = `Congratulations! You have been selected for ${application.opportunityId.company.name} - ${application.opportunityId.role.title}`;
    } else if (status === 'rejected') {
      notificationMessage = `Your application for ${application.opportunityId.company.name} - ${application.opportunityId.role.title} was not successful.`;
    }

    if (notificationMessage) {
      const notification = new Notification({
        userId: application.studentId._id,
        title: 'Application Status Update',
        message: notificationMessage,
        type: 'application_status',
        relatedId: application._id,
        relatedModel: 'Application'
      });
      await notification.save();
    }

    res.json(application);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/applications/:id
// @desc    Get single application
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('studentId', 'name email department year')
      .populate('opportunityId');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check access
    if (req.user.role === 'student' && application.studentId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(application);
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

