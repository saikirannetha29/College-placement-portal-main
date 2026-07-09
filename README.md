# College Placement and Internship Tracking Portal

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for managing college placements and internships.

## Features

- **Role-based Access Control**: Separate dashboards for Students, Coordinators, Faculty, and Admins
- **Student Profile Management**: Comprehensive profiles with academic records, skills, certifications, and projects
- **Opportunity Management**: Post and manage placement and internship opportunities
- **Application Tracking**: Real-time application status tracking from submission to selection
- **Automated Eligibility**: Automatic eligibility verification based on criteria
- **Analytics & Reports**: Detailed analytics on placements, department-wise performance, and company-wise hiring
- **Notifications**: Real-time notifications for application updates, interviews, and announcements

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React.js
- React Router
- Axios for API calls
- Recharts for data visualization
- CSS3 for styling

## Project Structure

```
college-placement-portal/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   └── server.js        # Express server
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   ├── services/    # API services
│   │   └── App.js       # Main app component
│   └── public/          # Static files
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```

4. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

### Running Both Servers

From the root directory, you can install all dependencies and run both servers:

```bash
# Install all dependencies
npm run install-all

# Run both servers concurrently (requires concurrently package)
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Students
- `GET /api/students/profile` - Get student profile
- `PUT /api/students/profile` - Update student profile
- `GET /api/students/all` - Get all students (coordinator/faculty/admin)

### Opportunities
- `GET /api/opportunities` - Get all opportunities
- `GET /api/opportunities/:id` - Get single opportunity
- `POST /api/opportunities` - Create opportunity (coordinator/admin)
- `PUT /api/opportunities/:id` - Update opportunity (coordinator/admin)
- `DELETE /api/opportunities/:id` - Delete opportunity (coordinator/admin)

### Applications
- `POST /api/applications` - Apply for opportunity (student)
- `GET /api/applications/my-applications` - Get student's applications
- `GET /api/applications/opportunity/:id` - Get applications for opportunity
- `PUT /api/applications/:id/status` - Update application status (coordinator/admin)

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard statistics
- `GET /api/analytics/placement-stats` - Get placement statistics
- `GET /api/analytics/department-wise` - Get department-wise stats
- `GET /api/analytics/company-wise` - Get company-wise hiring stats

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read
- `GET /api/notifications/unread-count` - Get unread count

## User Roles

### Student
- Create and manage profile
- Browse opportunities
- Apply for placements/internships
- Track application status
- View notifications

### Coordinator
- Post and manage opportunities
- View all applications
- Shortlist candidates
- Schedule interviews
- Update application status
- View analytics

### Faculty
- Monitor student progress
- View placement statistics
- Track department performance
- View analytics

### Admin
- All coordinator and faculty features
- System-wide management
- User management
- Generate comprehensive reports

## Database Models

- **User**: Authentication and basic user information
- **StudentProfile**: Comprehensive student profile data
- **Opportunity**: Placement and internship opportunities
- **Application**: Student applications and status
- **Notification**: User notifications

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- Input validation

## Development

### Adding New Features

1. Backend: Add routes in `backend/routes/`, models in `backend/models/`
2. Frontend: Add pages in `frontend/src/pages/`, components in `frontend/src/components/`
3. Update API service in `frontend/src/services/api.js` if needed

### Environment Variables

Make sure to set up proper environment variables for production:
- Use strong JWT_SECRET
- Use secure MongoDB connection string
- Set NODE_ENV=production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available for educational purposes.

## Support

For issues and questions, please create an issue in the repository.

