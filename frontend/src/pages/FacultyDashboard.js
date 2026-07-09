import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const FacultyDashboard = () => {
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
          <h1>Faculty Dashboard</h1>
          <p>Welcome, {user?.name}!</p>

          {stats && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Students</h3>
                  <p className="stat-number">{stats.overview.totalStudents}</p>
                </div>
                <div className="stat-card">
                  <h3>Placed Students</h3>
                  <p className="stat-number">{stats.overview.placedStudents}</p>
                </div>
                <div className="stat-card">
                  <h3>Placement Rate</h3>
                  <p className="stat-number">{stats.overview.placedPercentage}%</p>
                </div>
                <div className="stat-card">
                  <h3>Total Opportunities</h3>
                  <p className="stat-number">{stats.overview.totalOpportunities}</p>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h2>Analytics & Reports</h2>
                  <Link to="/faculty/analytics" className="btn btn-primary">
                    View Detailed Analytics
                  </Link>
                </div>
                <p>Monitor student progress, placement statistics, and department-wise performance.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default FacultyDashboard;

