# Human Resource Management System (HRMS)

A full-stack HRMS application built with React frontend, Node.js/Express backend, and PostgreSQL database. Features include organisation-based authentication, employee and team management, many-to-many relationships, and comprehensive audit logging.

## Technology Stack

### Backend
- Node.js (v18+)
- Express.js
- PostgreSQL
- Sequelize ORM
- JWT Authentication
- bcrypt for password hashing

### Frontend
- React (Vite)
- React Router
- Axios for API calls
- Modern CSS styling

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd hrms
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE hrms_db;
```

2. Create a `.env` file in the `backend` directory:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=your_password
DB_NAME=hrms_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

3. Update the database credentials in `.env` to match your PostgreSQL setup.

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory (optional, defaults to localhost:5000):
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Running the Application

### Start the Backend

```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:5000`

### Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000` (or another port if 3000 is occupied)

### Seed the Database (Optional)

To populate the database with sample data:

```bash
cd backend
npm run seed
```

This will create:
- A test organisation: "Test Company Inc."
- An admin user: `admin@test.com` / `admin123`
- 3 sample employees
- 3 sample teams
- Some team assignments

## Database Schema

### Tables

- **organisations**: Organisation records
- **users**: User accounts (belong to organisations)
- **employees**: Employee records (belong to organisations)
- **teams**: Team records (belong to organisations)
- **employee_teams**: Join table for many-to-many relationship
- **logs**: Audit trail of all actions

### Relationships

- Organisation hasMany Users, Employees, Teams
- User belongsTo Organisation
- Employee belongsTo Organisation, belongsToMany Teams
- Team belongsTo Organisation, belongsToMany Employees
- Log belongsTo Organisation and User

## Project Structure

```
hrms/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── middlewares/     # Auth and error middleware
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # Express routes
│   │   ├── utils/           # Utility functions (logger)
│   │   ├── seeders/         # Database seeders
│   │   ├── db.js            # Database connection
│   │   └── index.js         # Express app entry point
│   ├── .env                 # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   └── package.json
└── README.md
```

## Development

### Backend Development

- Uses nodemon for hot reload: `npm run dev`
- Database models are auto-synced on startup (development only)
- For production, use migrations instead of sync

### Frontend Development

- Vite provides fast HMR (Hot Module Replacement)
- API calls are automatically authenticated via axios interceptors
