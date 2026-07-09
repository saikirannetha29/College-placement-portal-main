import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'student':
        return '/student/dashboard';
      case 'coordinator':
        return '/coordinator/dashboard';
      case 'faculty':
        return '/faculty/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/';
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          Placement Portal
        </Link>
        
        <div className="navbar-menu">
          {user ? (
            <>
              <Link to={getDashboardPath()} className="navbar-link">
                Dashboard
              </Link>
              
              {user.role === 'student' && (
                <>
                  <Link to="/student/profile" className="navbar-link">
                    Profile
                  </Link>
                  <Link to="/student/opportunities" className="navbar-link">
                    Opportunities
                  </Link>
                  <Link to="/student/applications" className="navbar-link">
                    Applications
                  </Link>
                </>
              )}
              
              {(user.role === 'coordinator' || user.role === 'admin') && (
                <>
                  <Link to="/coordinator/opportunities" className="navbar-link">
                    Manage Opportunities
                  </Link>
                  <Link to="/coordinator/applications" className="navbar-link">
                    Applications
                  </Link>
                  <Link to="/coordinator/analytics" className="navbar-link">
                    Analytics
                  </Link>
                </>
              )}
              
              {user.role === 'faculty' && (
                <Link to="/faculty/analytics" className="navbar-link">
                  Analytics
                </Link>
              )}
              
              <Link to="/notifications" className="navbar-link">
                Notifications
              </Link>
              
              <span className="navbar-user">Welcome, {user.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">
                Login
              </Link>
              <Link to="/register" className="btn btn-secondary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

