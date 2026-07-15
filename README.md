# Online Appointment Scheduler (AppointEase)

A full-stack MERN appointment scheduling platform with role-based dashboards for Users, Service Providers, and Administrators.

## Features

- Landing page with hero, features, how-it-works, testimonials, FAQ
- JWT authentication with refresh tokens and forgot password (OTP)
- User dashboard with charts and appointment management
- Provider listing with search, filters, and sorting
- Appointment booking with slot availability and double-booking prevention
- Provider dashboard with schedule management and appointment approval
- Admin dashboard with user/provider/appointment management
- Notifications center, reviews, holidays, reports (CSV export)
- Dark mode, responsive design, Socket.IO real-time updates
- Security: bcrypt, Helmet, CORS, rate limiting, mongo-sanitize

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Tailwind CSS, React Router, Axios, React Hook Form, Chart.js |
| Backend | Node.js, Express.js, MongoDB, Mongoose |
| Auth | JWT access + refresh tokens, bcrypt |
| Optional | Nodemailer, Socket.IO, QR codes, PDFKit |

## Prerequisites

- **Node.js** v18+ ([download](https://nodejs.org))
- **MongoDB** v6+ ([download](https://www.mongodb.com/try/download/community))
- **npm** (comes with Node.js)

## Quick Start

### 1. Extract the project

```bash
# Extract the zip file to your preferred location
```

### 2. Start MongoDB

Make sure MongoDB is running on your machine:

```bash
# Windows (if installed as service, it starts automatically)
# Or run manually:
mongod

# macOS (with Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 3. Setup Backend

```bash
cd online-appointment-scheduler/backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux

# Edit .env if needed (defaults work for local dev)

# Seed the database with demo data
npm run seed

# Start the backend server
npm run dev
```

Backend runs at: **http://localhost:5000**

### 4. Setup Frontend (new terminal)

```bash
cd online-appointment-scheduler/frontend

# Install dependencies
npm install

# Create environment file
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux

# Start the frontend dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 5. Open the app

Visit **http://localhost:5173** in your browser.

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@scheduler.com | Admin@123 |
| User | john@example.com | User@123 |
| Provider | sarah@example.com | Provider@123 |

## Project Structure

```
online-appointment-scheduler/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, audit
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── seeds/          # Demo data seeder
│   │   ├── utils/          # Helpers, email, tokens
│   │   └── server.js       # Entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth & theme context
│   │   ├── layouts/        # Dashboard layout
│   │   ├── pages/          # All page components
│   │   ├── services/       # API client
│   │   └── utils/          # Helpers
│   ├── .env.example
│   └── package.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user/provider |
| POST | /api/auth/login | Login |
| GET | /api/providers | List providers |
| GET | /api/providers/:id/availability | Get time slots |
| POST | /api/appointments | Book appointment |
| GET | /api/appointments/my | User appointments |
| GET | /api/admin/dashboard | Admin stats |
| GET | /api/admin/reports/export | Export CSV |

## Production Build

```bash
# Frontend
cd frontend
npm run build
# Serve the dist/ folder with any static server

# Backend
cd backend
NODE_ENV=production npm start
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB connection error | Ensure MongoDB is running on port 27017 |
| CORS errors | Check CLIENT_URL in backend .env matches frontend URL |
| Port already in use | Change PORT in backend .env or Vite port in vite.config.js |
| Seed fails | Delete existing data: `mongosh` → `use appointment_scheduler` → `db.dropDatabase()` |

## License

MIT
