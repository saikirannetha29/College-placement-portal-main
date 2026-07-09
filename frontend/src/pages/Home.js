import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Home.css';

const Home = () => {
  return (
    <>
      <Navbar />
      <div className="home">
        <div className="hero">
          <h1>College Placement & Internship Portal</h1>
          <p>Streamline your career journey with our comprehensive placement and internship tracking system</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-large">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-secondary btn-large">
              Login
            </Link>
          </div>
        </div>

        <div className="features">
          <div className="container">
            <h2>Features</h2>
            <div className="features-grid">
              <div className="feature-card">
                <h3>Student Profiles</h3>
                <p>Maintain comprehensive profiles with academic records, skills, certifications, and projects</p>
              </div>
              <div className="feature-card">
                <h3>Opportunity Management</h3>
                <p>Browse and apply for placement and internship opportunities from top companies</p>
              </div>
              <div className="feature-card">
                <h3>Application Tracking</h3>
                <p>Track your application status in real-time from submission to final selection</p>
              </div>
              <div className="feature-card">
                <h3>Analytics & Reports</h3>
                <p>View detailed analytics on placement statistics and department-wise performance</p>
              </div>
              <div className="feature-card">
                <h3>Automated Eligibility</h3>
                <p>Automatic eligibility verification based on academic performance and criteria</p>
              </div>
              <div className="feature-card">
                <h3>Notifications</h3>
                <p>Stay updated with real-time notifications about application status and interviews</p>
              </div>
            </div>
          </div>
        </div>

        <div className="roles">
          <div className="container">
            <h2>For Different Roles</h2>
            <div className="roles-grid">
              <div className="role-card">
                <h3>Students</h3>
                <ul>
                  <li>Create and manage your profile</li>
                  <li>Browse opportunities</li>
                  <li>Apply online</li>
                  <li>Track applications</li>
                </ul>
              </div>
              <div className="role-card">
                <h3>Coordinators</h3>
                <ul>
                  <li>Post opportunities</li>
                  <li>Manage applications</li>
                  <li>Shortlist candidates</li>
                  <li>Schedule interviews</li>
                </ul>
              </div>
              <div className="role-card">
                <h3>Faculty</h3>
                <ul>
                  <li>Monitor student progress</li>
                  <li>View placement statistics</li>
                  <li>Track department performance</li>
                </ul>
              </div>
              <div className="role-card">
                <h3>Admin</h3>
                <ul>
                  <li>System-wide management</li>
                  <li>User management</li>
                  <li>Generate reports</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;

