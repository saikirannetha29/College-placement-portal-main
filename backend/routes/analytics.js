const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private (Coordinator, Faculty, Admin)
router.get('/dashboard', auth, authorize('coordinator', 'faculty', 'admin'), async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalOpportunities = await Opportunity.countDocuments();
    const activeOpportunities = await Opportunity.countDocuments({ isActive: true });
    const totalApplications = await Application.countDocuments();

    const placedStudents = await StudentProfile.countDocuments({ 'placementStatus.isPlaced': true });
    const placedPercentage = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0;

    const applicationsByStatus = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const opportunitiesByType = await Opportunity.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      overview: {
        totalStudents,
        totalOpportunities,
        activeOpportunities,
        totalApplications,
        placedStudents,
        placedPercentage
      },
      applicationsByStatus,
      opportunitiesByType
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/placement-stats
// @desc    Get placement statistics
// @access  Private (Coordinator, Faculty, Admin)
router.get('/placement-stats', auth, authorize('coordinator', 'faculty', 'admin'), async (req, res) => {
  try {
    const { department, branch } = req.query;

    let query = {};
    if (department) {
      const users = await User.find({ role: 'student', department }).select('_id');
      query.userId = { $in: users.map(u => u._id) };
    }

    const profiles = await StudentProfile.find(query);
    
    if (branch) {
      profiles = profiles.filter(p => p.academicDetails.branch === branch);
    }

    const stats = {
      total: profiles.length,
      placed: profiles.filter(p => p.placementStatus.isPlaced).length,
      notPlaced: profiles.filter(p => !p.placementStatus.isPlaced).length,
      placementRate: profiles.length > 0 
        ? ((profiles.filter(p => p.placementStatus.isPlaced).length / profiles.length) * 100).toFixed(2)
        : 0
    };

    // Company-wise stats
    const companyStats = {};
    profiles.forEach(profile => {
      if (profile.placementStatus.isPlaced && profile.placementStatus.company) {
        const company = profile.placementStatus.company;
        if (!companyStats[company]) {
          companyStats[company] = 0;
        }
        companyStats[company]++;
      }
    });

    res.json({
      ...stats,
      companyWise: companyStats
    });
  } catch (error) {
    console.error('Placement stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/department-wise
// @desc    Get department-wise statistics
// @access  Private (Coordinator, Faculty, Admin)
router.get('/department-wise', auth, authorize('coordinator', 'faculty', 'admin'), async (req, res) => {
  try {
    const departments = await User.distinct('department', { role: 'student' });
    
    const stats = await Promise.all(departments.map(async (dept) => {
      const users = await User.find({ role: 'student', department: dept }).select('_id');
      const profiles = await StudentProfile.find({ userId: { $in: users.map(u => u._id) } });
      
      return {
        department: dept,
        total: profiles.length,
        placed: profiles.filter(p => p.placementStatus.isPlaced).length,
        placementRate: profiles.length > 0 
          ? ((profiles.filter(p => p.placementStatus.isPlaced).length / profiles.length) * 100).toFixed(2)
          : 0
      };
    }));

    res.json(stats);
  } catch (error) {
    console.error('Department stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/company-wise
// @desc    Get company-wise hiring statistics
// @access  Private (Coordinator, Faculty, Admin)
router.get('/company-wise', auth, authorize('coordinator', 'faculty', 'admin'), async (req, res) => {
  try {
    const opportunities = await Opportunity.find();
    const applications = await Application.find({ status: 'selected' })
      .populate('opportunityId');

    const companyStats = {};

    applications.forEach(app => {
      if (app.opportunityId) {
        const companyName = app.opportunityId.company.name;
        if (!companyStats[companyName]) {
          companyStats[companyName] = {
            company: companyName,
            totalHired: 0,
            placements: 0,
            internships: 0
          };
        }
        companyStats[companyName].totalHired++;
        if (app.opportunityId.type === 'placement') {
          companyStats[companyName].placements++;
        } else {
          companyStats[companyName].internships++;
        }
      }
    });

    res.json(Object.values(companyStats));
  } catch (error) {
    console.error('Company stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

