import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const CoordinatorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalOpportunities: 0,
    activeOpportunities: 0,
    totalApplications: 0,
    pendingApplications: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [opportunitiesRes, applicationsRes] = await Promise.all([
        api.get('/opportunities'),
        api.get('/applications/all')
      ]);

      const opportunities = opportunitiesRes.data;
      const applications = applicationsRes.data;

      setStats({
        totalOpportunities: opportunities.length,
        activeOpportunities: opportunities.filter(o => o.isActive).length,
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'applied').length
      });

      setRecentApplications(applications.slice(0, 10));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
      <div className="dashboard">
        <div className="container">
          <h1>Coordinator Dashboard</h1>
          <p>Welcome, {user?.name}!</p>

          {/* Statistics */}
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Opportunities</h3>
              <p className="stat-number">{stats.totalOpportunities}</p>
            </div>
            <div className="stat-card">
              <h3>Active Opportunities</h3>
              <p className="stat-number">{stats.activeOpportunities}</p>
            </div>
            <div className="stat-card">
              <h3>Total Applications</h3>
              <p className="stat-number">{stats.totalApplications}</p>
            </div>
            <div className="stat-card">
              <h3>Pending Applications</h3>
              <p className="stat-number">{stats.pendingApplications}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2>Quick Actions</h2>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <Link to="/coordinator/opportunities" className="btn btn-primary">
                Manage Opportunities
              </Link>
              <Link to="/coordinator/applications" className="btn btn-success">
                View Applications
              </Link>
              <Link to="/coordinator/analytics" className="btn btn-secondary">
                View Analytics
              </Link>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="card">
            <div className="card-header">
              <h2>Recent Applications</h2>
              <Link to="/coordinator/applications" className="btn btn-secondary">
                View All
              </Link>
            </div>
            {recentApplications.length === 0 ? (
              <p>No applications yet.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Applied Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApplications.map(app => (
                    <tr key={app._id}>
                      <td>{app.studentId?.name || 'N/A'}</td>
                      <td>{app.opportunityId?.company?.name}</td>
                      <td>{app.opportunityId?.role?.title}</td>
                      <td>
                        <span className={`badge badge-${getStatusBadge(app.status)}`}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                      <td>
                        <Link 
                          to={`/coordinator/applications?appId=${app._id}`}
                          className="btn btn-primary btn-sm"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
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

export default CoordinatorDashboard;

