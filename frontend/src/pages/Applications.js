import React, { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Applications.css';

const Applications = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const isCoordinator = location.pathname.includes('/coordinator');
  
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    interviewDetails: {},
    selectionDetails: {},
    rejectionReason: ''
  });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      let response;
      if (isCoordinator) {
        response = await api.get('/applications/all');
      } else {
        response = await api.get('/applications/my-applications');
      }
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      await api.put(`/applications/${selectedApp._id}/status`, statusUpdate);
      setSelectedApp(null);
      fetchApplications();
    } catch (error) {
      alert('Error updating status');
    }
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
      <div className="applications-page">
        <div className="container">
          <h1>{isCoordinator ? 'Manage Applications' : 'My Applications'}</h1>

          <table className="table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Type</th>
                <th>Status</th>
                <th>Applied Date</th>
                {isCoordinator && <th>Student</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map(app => (
                <tr key={app._id}>
                  <td>{app.opportunityId?.company?.name || 'N/A'}</td>
                  <td>{app.opportunityId?.role?.title || 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${app.opportunityId?.type === 'placement' ? 'primary' : 'info'}`}>
                      {app.opportunityId?.type || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${getStatusBadge(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                  {isCoordinator && (
                    <td>{app.studentId?.name || 'N/A'}</td>
                  )}
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setSelectedApp(app)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {applications.length === 0 && (
            <p className="no-data">No applications found.</p>
          )}
        </div>
      </div>

      {/* Application Details Modal */}
      {selectedApp && (
        <div className="modal-overlay" onClick={() => setSelectedApp(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Application Details</h2>
            <div className="app-details">
              <p><strong>Company:</strong> {selectedApp.opportunityId?.company?.name}</p>
              <p><strong>Role:</strong> {selectedApp.opportunityId?.role?.title}</p>
              <p><strong>Status:</strong> {selectedApp.status}</p>
              <p><strong>Applied:</strong> {new Date(selectedApp.appliedAt).toLocaleString()}</p>
              
              {selectedApp.interviewDetails?.scheduledDate && (
                <div>
                  <h3>Interview Details</h3>
                  <p>Date: {new Date(selectedApp.interviewDetails.scheduledDate).toLocaleDateString()}</p>
                  <p>Time: {selectedApp.interviewDetails.scheduledTime}</p>
                  <p>Venue: {selectedApp.interviewDetails.venue}</p>
                </div>
              )}

              {isCoordinator && (
                <div className="status-update">
                  <h3>Update Status</h3>
                  <div className="form-group">
                    <label>New Status</label>
                    <select
                      value={statusUpdate.status}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                    >
                      <option value="">Select Status</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="interview_scheduled">Interview Scheduled</option>
                      <option value="selected">Selected</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                  
                  {statusUpdate.status === 'interview_scheduled' && (
                    <>
                      <div className="form-group">
                        <label>Interview Date</label>
                        <input
                          type="date"
                          onChange={(e) => setStatusUpdate({
                            ...statusUpdate,
                            interviewDetails: { ...statusUpdate.interviewDetails, scheduledDate: e.target.value }
                          })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Interview Time</label>
                        <input
                          type="time"
                          onChange={(e) => setStatusUpdate({
                            ...statusUpdate,
                            interviewDetails: { ...statusUpdate.interviewDetails, scheduledTime: e.target.value }
                          })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Venue</label>
                        <input
                          type="text"
                          onChange={(e) => setStatusUpdate({
                            ...statusUpdate,
                            interviewDetails: { ...statusUpdate.interviewDetails, venue: e.target.value }
                          })}
                        />
                      </div>
                    </>
                  )}

                  {statusUpdate.status === 'rejected' && (
                    <div className="form-group">
                      <label>Rejection Reason</label>
                      <textarea
                        value={statusUpdate.rejectionReason}
                        onChange={(e) => setStatusUpdate({ ...statusUpdate, rejectionReason: e.target.value })}
                      />
                    </div>
                  )}

                  <button className="btn btn-primary" onClick={handleStatusUpdate}>
                    Update Status
                  </button>
                </div>
              )}
            </div>
            <button className="btn btn-secondary" onClick={() => setSelectedApp(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

const getStatusBadge = (status) => {
  switch (status) {
    case 'selected':
      return 'success';
    case 'rejected':
      return 'danger';
    case 'shortlisted':
    case 'interview_scheduled':
      return 'warning';
    default:
      return 'info';
  }
};

export default Applications;

