import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Opportunities.css';

const Opportunities = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const isCoordinator = location.pathname.includes('/coordinator');
  
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingOpp, setEditingOpp] = useState(null);
  const [formData, setFormData] = useState({
    company: { name: '', website: '', description: '' },
    type: 'placement',
    role: { title: '', description: '', location: '', package: '' },
    eligibilityCriteria: {
      minCGPA: '',
      allowedBranches: [],
      allowedYears: [],
      maxBacklogs: 0,
      requiredSkills: []
    },
    applicationDeadline: ''
  });
  const [filter, setFilter] = useState({ type: '', isActive: 'true' });

  useEffect(() => {
    fetchOpportunities();
  }, [filter]);

  const fetchOpportunities = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.type) params.append('type', filter.type);
      if (filter.isActive) params.append('isActive', filter.isActive);
      
      const response = await api.get(`/opportunities?${params.toString()}`);
      setOpportunities(response.data);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (oppId) => {
    try {
      await api.post('/applications', { opportunityId: oppId });
      alert('Application submitted successfully!');
      fetchOpportunities();
    } catch (error) {
      alert(error.response?.data?.message || 'Error applying for opportunity');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingOpp) {
        await api.put(`/opportunities/${editingOpp._id}`, formData);
      } else {
        await api.post('/opportunities', formData);
      }
      setShowModal(false);
      setEditingOpp(null);
      resetForm();
      fetchOpportunities();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving opportunity');
    }
  };

  const handleEdit = (opp) => {
    setEditingOpp(opp);
    setFormData({
      company: opp.company,
      type: opp.type,
      role: opp.role,
      eligibilityCriteria: opp.eligibilityCriteria,
      applicationDeadline: new Date(opp.applicationDeadline).toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleDelete = async (oppId) => {
    if (window.confirm('Are you sure you want to delete this opportunity?')) {
      try {
        await api.delete(`/opportunities/${oppId}`);
        fetchOpportunities();
      } catch (error) {
        alert('Error deleting opportunity');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      company: { name: '', website: '', description: '' },
      type: 'placement',
      role: { title: '', description: '', location: '', package: '' },
      eligibilityCriteria: {
        minCGPA: '',
        allowedBranches: [],
        allowedYears: [],
        maxBacklogs: 0,
        requiredSkills: []
      },
      applicationDeadline: ''
    });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="opportunities-page">
        <div className="container">
          <div className="page-header">
            <h1>{isCoordinator ? 'Manage Opportunities' : 'Available Opportunities'}</h1>
            {isCoordinator && (
              <button className="btn btn-primary" onClick={() => { resetForm(); setEditingOpp(null); setShowModal(true); }}>
                Add New Opportunity
              </button>
            )}
          </div>

          {!isCoordinator && (
            <div className="filters">
              <select value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value })}>
                <option value="">All Types</option>
                <option value="placement">Placement</option>
                <option value="internship">Internship</option>
              </select>
            </div>
          )}

          <div className="opportunities-grid">
            {opportunities.map(opp => (
              <div key={opp._id} className="opportunity-card">
                <div className="opportunity-header">
                  <h3>{opp.company.name}</h3>
                  <span className={`badge badge-${opp.type === 'placement' ? 'primary' : 'info'}`}>
                    {opp.type}
                  </span>
                </div>
                <h4>{opp.role.title}</h4>
                <p>{opp.role.description.substring(0, 150)}...</p>
                <div className="opportunity-details">
                  {opp.role.location && <span>📍 {opp.role.location}</span>}
                  {opp.role.package && <span>💰 {opp.role.package}</span>}
                  {opp.eligibilityCriteria.minCGPA && (
                    <span>📊 Min CGPA: {opp.eligibilityCriteria.minCGPA}</span>
                  )}
                </div>
                <div className="opportunity-footer">
                  <span>Deadline: {new Date(opp.applicationDeadline).toLocaleDateString()}</span>
                  {isCoordinator ? (
                    <div>
                      <button className="btn btn-primary btn-sm" onClick={() => handleEdit(opp)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(opp._id)}>
                        Delete
                      </button>
                    </div>
                  ) : (
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleApply(opp._id)}
                      disabled={new Date(opp.applicationDeadline) < new Date()}
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {opportunities.length === 0 && (
            <p className="no-data">No opportunities available.</p>
          )}
        </div>
      </div>

      {/* Modal for Add/Edit */}
      {showModal && isCoordinator && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingOpp(null); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingOpp ? 'Edit Opportunity' : 'Add New Opportunity'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  value={formData.company.name}
                  onChange={(e) => setFormData({ ...formData, company: { ...formData.company, name: e.target.value } })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  required
                >
                  <option value="placement">Placement</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div className="form-group">
                <label>Role Title</label>
                <input
                  type="text"
                  value={formData.role.title}
                  onChange={(e) => setFormData({ ...formData, role: { ...formData.role, title: e.target.value } })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role Description</label>
                <textarea
                  value={formData.role.description}
                  onChange={(e) => setFormData({ ...formData, role: { ...formData.role, description: e.target.value } })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Application Deadline</label>
                <input
                  type="date"
                  value={formData.applicationDeadline}
                  onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Minimum CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={formData.eligibilityCriteria.minCGPA}
                  onChange={(e) => setFormData({
                    ...formData,
                    eligibilityCriteria: { ...formData.eligibilityCriteria, minCGPA: e.target.value }
                  })}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Save</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setEditingOpp(null); resetForm(); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Opportunities;

