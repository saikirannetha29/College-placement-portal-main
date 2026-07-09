import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Profile.css';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/students/profile');
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setProfile({
      ...profile,
      [section]: {
        ...profile[section],
        [field]: value
      }
    });
  };

  const handleArrayChange = (section, index, field, value) => {
    const updated = [...profile[section]];
    updated[index] = { ...updated[index], [field]: value };
    setProfile({ ...profile, [section]: updated });
  };

  const addArrayItem = (section, template) => {
    setProfile({
      ...profile,
      [section]: [...(profile[section] || []), template]
    });
  };

  const removeArrayItem = (section, index) => {
    const updated = [...profile[section]];
    updated.splice(index, 1);
    setProfile({ ...profile, [section]: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await api.put('/students/profile', profile);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating profile. Please try again.');
    } finally {
      setSaving(false);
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

  if (!profile) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p>Profile not found</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="profile-page">
        <div className="container">
          <h1>My Profile</h1>
          {message && (
            <div className={`alert ${message.includes('Error') ? 'alert-error' : 'alert-success'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Personal Details */}
            <div className="card">
              <h2>Personal Details</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={profile.personalDetails?.firstName || ''}
                    onChange={(e) => handleChange('personalDetails', 'firstName', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={profile.personalDetails?.lastName || ''}
                    onChange={(e) => handleChange('personalDetails', 'lastName', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={profile.personalDetails?.phone || ''}
                    onChange={(e) => handleChange('personalDetails', 'phone', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={profile.personalDetails?.dateOfBirth ? new Date(profile.personalDetails.dateOfBirth).toISOString().split('T')[0] : ''}
                    onChange={(e) => handleChange('personalDetails', 'dateOfBirth', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={profile.personalDetails?.address || ''}
                  onChange={(e) => handleChange('personalDetails', 'address', e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>LinkedIn</label>
                  <input
                    type="url"
                    value={profile.personalDetails?.linkedin || ''}
                    onChange={(e) => handleChange('personalDetails', 'linkedin', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>GitHub</label>
                  <input
                    type="url"
                    value={profile.personalDetails?.github || ''}
                    onChange={(e) => handleChange('personalDetails', 'github', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Academic Details */}
            <div className="card">
              <h2>Academic Details</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>Student ID</label>
                  <input
                    type="text"
                    value={profile.academicDetails?.studentId || ''}
                    onChange={(e) => handleChange('academicDetails', 'studentId', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Branch</label>
                  <input
                    type="text"
                    value={profile.academicDetails?.branch || ''}
                    onChange={(e) => handleChange('academicDetails', 'branch', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Year</label>
                  <select
                    value={profile.academicDetails?.year || ''}
                    onChange={(e) => handleChange('academicDetails', 'year', parseInt(e.target.value))}
                  >
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={profile.academicDetails?.cgpa || ''}
                    onChange={(e) => handleChange('academicDetails', 'cgpa', parseFloat(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Backlogs</label>
                  <input
                    type="number"
                    min="0"
                    value={profile.academicDetails?.backlogs || 0}
                    onChange={(e) => handleChange('academicDetails', 'backlogs', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="card">
              <h2>Skills</h2>
              {(profile.skills || []).map((skill, index) => (
                <div key={index} className="form-row">
                  <div className="form-group">
                    <label>Skill Name</label>
                    <input
                      type="text"
                      value={skill.name || ''}
                      onChange={(e) => handleArrayChange('skills', index, 'name', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Proficiency</label>
                    <select
                      value={skill.proficiency || ''}
                      onChange={(e) => handleArrayChange('skills', index, 'proficiency', e.target.value)}
                    >
                      <option value="">Select</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Expert">Expert</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => removeArrayItem('skills', index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => addArrayItem('skills', { name: '', proficiency: '' })}
              >
                Add Skill
              </button>
            </div>

            {/* Projects */}
            <div className="card">
              <h2>Projects</h2>
              {(profile.projects || []).map((project, index) => (
                <div key={index} className="project-item">
                  <div className="form-group">
                    <label>Project Title</label>
                    <input
                      type="text"
                      value={project.title || ''}
                      onChange={(e) => handleArrayChange('projects', index, 'title', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={project.description || ''}
                      onChange={(e) => handleArrayChange('projects', index, 'description', e.target.value)}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>GitHub Link</label>
                      <input
                        type="url"
                        value={project.githubLink || ''}
                        onChange={(e) => handleArrayChange('projects', index, 'githubLink', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Live Link</label>
                      <input
                        type="url"
                        value={project.liveLink || ''}
                        onChange={(e) => handleArrayChange('projects', index, 'liveLink', e.target.value)}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => removeArrayItem('projects', index)}
                  >
                    Remove Project
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => addArrayItem('projects', { title: '', description: '', technologies: [], githubLink: '', liveLink: '' })}
              >
                Add Project
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-large" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Profile;

