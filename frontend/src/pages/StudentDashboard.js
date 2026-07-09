import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    shortlisted: 0,
    interviews: 0,
    selected: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [profileRes, applicationsRes, opportunitiesRes] = await Promise.all([
        api.get('/students/profile'),
        api.get('/applications/my-applications'),
        api.get('/opportunities?isActive=true&type=placement')
      ]);

      setProfile(profileRes.data);
      setApplications(applicationsRes.data);
      setOpportunities(opportunitiesRes.data.slice(0, 5));

      const apps = applicationsRes.data;
      setStats({
        totalApplications: apps.length,
        shortlisted: apps.filter(a => a.status === 'shortlisted').length,
        interviews: apps.filter(a => a.status === 'interview_scheduled').length,
        selected: apps.filter(a => a.status === 'selected').length
      });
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
          <h1>Student Dashboard</h1>
          <p>Welcome, {user?.name}!</p>

          {/* Profile Completion */}
          {profile && (
            <div className="card">
              <h2>Profile Completion</h2>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${profile.profileCompletion || 0}%` }}
                >
                  {profile.profileCompletion || 0}%
                </div>
              </div>
              {profile.profileCompletion < 100 && (
                <Link to="/student/profile" className="btn btn-primary">
                  Complete Profile
                </Link>
              )}
            </div>
          )}

          {/* Statistics */}
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Applications</h3>
              <p className="stat-number">{stats.totalApplications}</p>
            </div>
            <div className="stat-card">
              <h3>Shortlisted</h3>
              <p className="stat-number">{stats.shortlisted}</p>
            </div>
            <div className="stat-card">
              <h3>Interviews</h3>
              <p className="stat-number">{stats.interviews}</p>
            </div>
            <div className="stat-card">
              <h3>Selected</h3>
              <p className="stat-number">{stats.selected}</p>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="card">
            <div className="card-header">
              <h2>Recent Applications</h2>
              <Link to="/student/applications" className="btn btn-secondary">
                View All
              </Link>
            </div>
            {applications.length === 0 ? (
              <p>No applications yet. <Link to="/student/opportunities">Browse opportunities</Link></p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Applied Date</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.slice(0, 5).map(app => (
                    <tr key={app._id}>
                      <td>{app.opportunityId?.company?.name}</td>
                      <td>{app.opportunityId?.role?.title}</td>
                      <td>
                        <span className={`badge badge-${app.opportunityId?.type === 'placement' ? 'primary' : 'info'}`}>
                          {app.opportunityId?.type}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${getStatusBadge(app.status)}`}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Available Opportunities */}
          <div className="card">
            <div className="card-header">
              <h2>Available Opportunities</h2>
              <Link to="/student/opportunities" className="btn btn-secondary">
                View All
              </Link>
            </div>
            {opportunities.length === 0 ? (
              <p>No opportunities available at the moment.</p>
            ) : (
              <div className="opportunities-list">
                {opportunities.map(opp => (
                  <div key={opp._id} className="opportunity-item">
                    <h3>{opp.company.name} - {opp.role.title}</h3>
                    <p>{opp.role.description.substring(0, 100)}...</p>
                    <div className="opportunity-meta">
                      <span>Deadline: {new Date(opp.applicationDeadline).toLocaleDateString()}</span>
                      <Link to={`/student/opportunities`} className="btn btn-primary btn-sm">
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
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

export default StudentDashboard;

