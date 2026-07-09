# College Placement Portal - Project Summary

## Project Overview

This is a complete full-stack MERN application for managing college placements and internships. The system provides role-based access for students, coordinators, faculty, and administrators.

## Project Structure

```
college-placement-portal/
├── backend/                    # Node.js + Express Backend
│   ├── models/                # MongoDB Models
│   │   ├── User.js            # User authentication model
│   │   ├── StudentProfile.js  # Student profile data
│   │   ├── Opportunity.js     # Placement/internship opportunities
│   │   ├── Application.js    # Student applications
│   │   └── Notification.js   # User notifications
│   ├── routes/                # API Routes
│   │   ├── auth.js           # Authentication routes
│   │   ├── students.js       # Student profile routes
│   │   ├── opportunities.js  # Opportunity management
│   │   ├── applications.js   # Application handling
│   │   ├── analytics.js      # Analytics and reports
│   │   └── notifications.js  # Notification system
│   ├── middleware/           # Custom middleware
│   │   └── auth.js           # JWT authentication
│   ├── server.js             # Express server setup
│   └── package.json          # Backend dependencies
│
├── frontend/                  # React Frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   │   ├── Navbar.js     # Navigation bar
│   │   │   └── PrivateRoute.js # Route protection
│   │   ├── pages/            # Page components
│   │   │   ├── Home.js       # Landing page
│   │   │   ├── Login.js      # Login page
│   │   │   ├── Register.js  # Registration page
│   │   │   ├── StudentDashboard.js
│   │   │   ├── CoordinatorDashboard.js
│   │   │   ├── FacultyDashboard.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── Profile.js    # Student profile management
│   │   │   ├── Opportunities.js
│   │   │   ├── Applications.js
│   │   │   ├── Analytics.js
│   │   │   └── Notifications.js
│   │   ├── context/          # React Context
│   │   │   └── AuthContext.js # Authentication context
│   │   ├── services/         # API services
│   │   │   └── api.js        # Axios configuration
│   │   ├── App.js            # Main app component
│   │   └── index.js          # React entry point
│   └── package.json          # Frontend dependencies
│
├── README.md                  # Main documentation
├── SETUP.md                   # Setup instructions
└── package.json               # Root package.json

```

## Features Implemented

### ✅ Authentication & Authorization
- User registration with role selection
- JWT-based authentication
- Role-based access control (Student, Coordinator, Faculty, Admin)
- Protected routes

### ✅ Student Features
- Profile creation and management
- Academic details (CGPA, branch, year, backlogs)
- Skills and certifications
- Projects portfolio
- Browse opportunities
- Apply for placements/internships
- Track application status
- View notifications

### ✅ Coordinator Features
- Post placement/internship opportunities
- Manage opportunities (create, edit, delete)
- View all applications
- Shortlist candidates
- Schedule interviews
- Update application status
- View eligible students for opportunities
- Analytics dashboard

### ✅ Faculty Features
- Monitor student progress
- View placement statistics
- Department-wise analytics
- Student participation tracking

### ✅ Admin Features
- All coordinator and faculty features
- System-wide management
- Comprehensive analytics

### ✅ System Features
- Automated eligibility checking
- Real-time notifications
- Application status tracking
- Analytics and reporting
- Responsive design

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Students
- `GET /api/students/profile` - Get student profile
- `PUT /api/students/profile` - Update profile
- `GET /api/students/all` - Get all students (coordinator/faculty/admin)

### Opportunities
- `GET /api/opportunities` - List opportunities
- `GET /api/opportunities/:id` - Get single opportunity
- `POST /api/opportunities` - Create opportunity (coordinator/admin)
- `PUT /api/opportunities/:id` - Update opportunity
- `DELETE /api/opportunities/:id` - Delete opportunity
- `GET /api/opportunities/:id/eligible-students` - Get eligible students

### Applications
- `POST /api/applications` - Apply for opportunity (student)
- `GET /api/applications/my-applications` - Get student's applications
- `GET /api/applications/all` - Get all applications (coordinator/admin)
- `GET /api/applications/opportunity/:id` - Get applications for opportunity
- `PUT /api/applications/:id/status` - Update status (coordinator/admin)

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/analytics/placement-stats` - Placement statistics
- `GET /api/analytics/department-wise` - Department-wise stats
- `GET /api/analytics/company-wise` - Company hiring stats

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `GET /api/notifications/unread-count` - Unread count

## Database Schema

### User Collection
- name, email, password (hashed)
- role (student/coordinator/faculty/admin)
- studentId, department, year (for students)
- isActive

### StudentProfile Collection
- userId (reference to User)
- personalDetails (name, phone, address, linkedin, github)
- academicDetails (studentId, branch, year, cgpa, backlogs)
- skills, certifications, projects
- internshipHistory
- placementStatus
- profileCompletion (percentage)

### Opportunity Collection
- company (name, website, description)
- type (placement/internship)
- role (title, description, location, package)
- eligibilityCriteria (minCGPA, allowedBranches, allowedYears, maxBacklogs, requiredSkills)
- applicationDeadline
- postedBy (coordinator reference)
- isActive

### Application Collection
- studentId, opportunityId
- status (applied/shortlisted/interview_scheduled/selected/rejected)
- appliedAt
- interviewDetails
- selectionDetails
- isEligible, eligibilityNotes

### Notification Collection
- userId
- title, message, type
- relatedId, relatedModel
- isRead, readAt

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React.js** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **CSS3** - Styling

## Getting Started

1. **Install Dependencies**
   ```bash
   # Root
   npm install
   
   # Backend
   cd backend && npm install
   
   # Frontend
   cd frontend && npm install
   ```

2. **Setup MongoDB**
   - Install MongoDB locally or use MongoDB Atlas
   - Get connection string

3. **Configure Environment**
   - Backend: Create `.env` file with MongoDB URI and JWT secret
   - Frontend: Optional `.env` for API URL

4. **Run Application**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm start

   # Frontend (Terminal 2)
   cd frontend
   npm start
   ```

5. **Access Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Next Steps

1. **Database Connection**: Provide your MongoDB connection string in `backend/.env`
2. **Test the Application**: Register users and test all features
3. **Customize**: Modify styles, add features as needed
4. **Deploy**: Follow deployment instructions in SETUP.md

## Notes

- All passwords are hashed using bcrypt
- JWT tokens expire after 30 days
- Profile completion is automatically calculated
- Eligibility is checked automatically when applying
- Notifications are created automatically for status updates

## Support

Refer to README.md and SETUP.md for detailed documentation.

