import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Opportunities from './pages/Opportunities';
import Applications from './pages/Applications';
import Analytics from './pages/Analytics';
import Notifications from './pages/Notifications';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route
              path="/student/dashboard"
              element={
                <PrivateRoute>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/opportunities"
              element={
                <PrivateRoute>
                  <Opportunities />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/applications"
              element={
                <PrivateRoute>
                  <Applications />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/coordinator/dashboard"
              element={
                <PrivateRoute allowedRoles={['coordinator', 'admin']}>
                  <CoordinatorDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/coordinator/opportunities"
              element={
                <PrivateRoute allowedRoles={['coordinator', 'admin']}>
                  <Opportunities />
                </PrivateRoute>
              }
            />
            <Route
              path="/coordinator/applications"
              element={
                <PrivateRoute allowedRoles={['coordinator', 'admin']}>
                  <Applications />
                </PrivateRoute>
              }
            />
            <Route
              path="/coordinator/analytics"
              element={
                <PrivateRoute allowedRoles={['coordinator', 'admin']}>
                  <Analytics />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/faculty/dashboard"
              element={
                <PrivateRoute allowedRoles={['faculty', 'admin']}>
                  <FacultyDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/faculty/analytics"
              element={
                <PrivateRoute allowedRoles={['faculty', 'admin']}>
                  <Analytics />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/notifications"
              element={
                <PrivateRoute>
                  <Notifications />
                </PrivateRoute>
              }
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

