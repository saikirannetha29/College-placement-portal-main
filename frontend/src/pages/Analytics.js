import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import './Analytics.css';

const Analytics = () => {
  const { user } = useContext(AuthContext);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [placementStats, setPlacementStats] = useState(null);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [companyStats, setCompanyStats] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [dashboardRes, placementRes, deptRes, companyRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/analytics/placement-stats'),
        api.get('/analytics/department-wise'),
        api.get('/analytics/company-wise')
      ]);

      setDashboardStats(dashboardRes.data);
      setPlacementStats(placementRes.data);
      setDepartmentStats(deptRes.data);
      setCompanyStats(companyRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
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

  const applicationStatusData = dashboardStats?.applicationsByStatus?.map(item => ({
    name: item._id.replace('_', ' '),
    value: item.count
  })) || [];

  const opportunityTypeData = dashboardStats?.opportunitiesByType?.map(item => ({
    name: item._id,
    value: item.count
  })) || [];

  return (
    <>
      <Navbar />
      <div className="analytics-page">
        <div className="container">
          <h1>Analytics & Reports</h1>

          {dashboardStats && (
            <div className="stats-overview">
              <div className="stat-card">
                <h3>Total Students</h3>
                <p className="stat-number">{dashboardStats.overview.totalStudents}</p>
              </div>
              <div className="stat-card">
                <h3>Placed Students</h3>
                <p className="stat-number">{dashboardStats.overview.placedStudents}</p>
              </div>
              <div className="stat-card">
                <h3>Placement Rate</h3>
                <p className="stat-number">{dashboardStats.overview.placedPercentage}%</p>
              </div>
              <div className="stat-card">
                <h3>Total Opportunities</h3>
                <p className="stat-number">{dashboardStats.overview.totalOpportunities}</p>
              </div>
            </div>
          )}

          <div className="charts-grid">
            {applicationStatusData.length > 0 && (
              <div className="card">
                <h2>Applications by Status</h2>
                <PieChart width={400} height={300}>
                  <Pie
                    data={applicationStatusData}
                    cx={200}
                    cy={150}
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {applicationStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
            )}

            {opportunityTypeData.length > 0 && (
              <div className="card">
                <h2>Opportunities by Type</h2>
                <BarChart width={400} height={300} data={opportunityTypeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </div>
            )}

            {departmentStats.length > 0 && (
              <div className="card">
                <h2>Department-wise Placement</h2>
                <BarChart width={600} height={300} data={departmentStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="placed" fill="#82ca9d" />
                  <Bar dataKey="total" fill="#8884d8" />
                </BarChart>
              </div>
            )}

            {companyStats.length > 0 && (
              <div className="card">
                <h2>Company-wise Hiring</h2>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Total Hired</th>
                      <th>Placements</th>
                      <th>Internships</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companyStats.map((stat, index) => (
                      <tr key={index}>
                        <td>{stat.company}</td>
                        <td>{stat.totalHired}</td>
                        <td>{stat.placements}</td>
                        <td>{stat.internships}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Analytics;

