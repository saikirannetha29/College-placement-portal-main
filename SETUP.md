# Setup Guide - College Placement Portal

## Quick Start

### 1. Prerequisites
- Node.js (v14 or higher) - [Download](https://nodejs.org/)
- MongoDB (local installation or MongoDB Atlas account) - [Download](https://www.mongodb.com/try/download/community) or [Atlas](https://www.mongodb.com/cloud/atlas)

### 2. MongoDB Setup

#### Option A: Local MongoDB
1. Install MongoDB Community Edition
2. Start MongoDB service
3. MongoDB will run on `mongodb://localhost:27017`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string (it will look like: `mongodb+srv://username:password@cluster.mongodb.net/dbname`)

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
# Copy the example and fill in your MongoDB connection string
cp .env.example .env

# Edit .env file with your MongoDB URI
# MONGO_URI=your_mongodb_connection_string_here
# JWT_SECRET=your_secret_key_here

# Start the server
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will run on `http://localhost:3000`

### 5. First Time Setup

1. Open the application in your browser: `http://localhost:3000`
2. Click "Register" to create your first account
3. Choose your role:
   - **Student**: For students to apply for opportunities
   - **Coordinator**: For placement coordinators to manage opportunities
   - **Faculty**: For faculty to monitor student progress
   - **Admin**: Full system access

4. After registration, you'll be automatically logged in and redirected to your dashboard

### 6. Creating Test Data

#### Create a Coordinator Account
1. Register with role "Coordinator"
2. Login and go to "Manage Opportunities"
3. Click "Add New Opportunity" to post placement/internship opportunities

#### Create Student Accounts
1. Register with role "Student"
2. Complete your profile with:
   - Personal details
   - Academic information (CGPA, branch, year)
   - Skills
   - Projects
3. Browse opportunities and apply

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

### Frontend (.env - optional)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Common Issues

### MongoDB Connection Error
- Check if MongoDB is running (for local installation)
- Verify your connection string in `.env` file
- For Atlas: Make sure your IP is whitelisted and credentials are correct

### Port Already in Use
- Backend: Change `PORT` in `.env` file
- Frontend: React will automatically suggest an alternative port

### CORS Errors
- Make sure backend is running on port 5000
- Check `REACT_APP_API_URL` in frontend `.env` matches backend URL

### Module Not Found
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Use a secure MongoDB connection string
4. Deploy to services like:
   - Heroku
   - AWS
   - DigitalOcean
   - Railway

### Frontend
1. Build the production version: `npm run build`
2. Deploy the `build` folder to:
   - Netlify
   - Vercel
   - AWS S3 + CloudFront
   - GitHub Pages

## Support

For issues or questions, please refer to the main README.md file.

