import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/analytics/dashboard');
      setStats(response.data);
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
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.name}!</p>

          {stats && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Students</h3>
                  <p className="stat-number">{stats.overview.totalStudents}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Opportunities</h3>
                  <p className="stat-number">{stats.overview.totalOpportunities}</p>
                </div>
                <div className="stat-card">
                  <h3>Active Opportunities</h3>
                  <p className="stat-number">{stats.overview.activeOpportunities}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Applications</h3>
                  <p className="stat-number">{stats.overview.totalApplications}</p>
                </div>
                <div className="stat-card">
                  <h3>Placed Students</h3>
                  <p className="stat-number">{stats.overview.placedStudents}</p>
                </div>
                <div className="stat-card">
                  <h3>Placement Rate</h3>
                  <p className="stat-number">{stats.overview.placedPercentage}%</p>
                </div>
              </div>

              <div className="card">
                <h2>System Management</h2>
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                  <Link to="/coordinator/opportunities" className="btn btn-primary">
                    Manage Opportunities
                  </Link>
                  <Link to="/coordinator/applications" className="btn btn-success">
                    Manage Applications
                  </Link>
                  <Link to="/coordinator/analytics" className="btn btn-secondary">
                    View Analytics
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;

