# Tata Steel Colors Canteen Meal Booking System

Role-based MERN-style application for employees, visitors, canteen staff, and HR.

## Features

- Employee verification using employee ID, department, and phone number
- Visitor verification using visitor ID and phone number
- Meal booking for breakfast, lunch, and evening snacks
- 30-minute meal cutoff validation
- Monthly recurring booking for employees and HR
- Bulk guest hospitality booking for HR with 4-hour advance rule
- Digital token generation and staff-side token verification
- Employee expense tracking and order history
- Visitor order history without expense ledger
- HR payable summary with CSV export
- Review and feedback submission
- JWT-authenticated backend with MongoDB persistence

## Tech stack

- Frontend: React, Vite, React Router
- Backend: Node.js, Express, MySQL, Sequelize
- Auth: JWT
- Styling: Custom responsive CSS
- Analytics: Recharts

## Local setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment file:

```bash
copy .env.example .env
```

3. Ensure **MySQL Community Server** is running and update credentials in `.env`.

4. Initialize the database (Tables & Demo Data):

```bash
npm run seed --prefix backend
```

5. Start services:

```bash
npm run dev:backend
npm run dev:frontend
```

## Application URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Health check: `http://localhost:4000/api/health`

## Demo credentials

- Employee: `TSC1001` / `Operations` / `9876543210`
- Visitor: `VIS2001` / `9000011111`
- Staff: `canteen.staff` / `staff123`
- HR: `hr.manager` / `hr123`

## Project documents

- Roadmap: [docs/ROADMAP.md](docs/ROADMAP.md)
- Demo guide: [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md)
- Project summary: [docs/PROJECT_SUMMARY.md](docs/PROJECT_SUMMARY.md)
- Deployment Guide: [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md)
