# Gram Seva - Panchayat Office Web Application

Full-stack rural governance system with role-based dashboards, complaint workflows, schemes, infrastructure tracking, funds transparency, audit logs, multilingual UI and a public display screen.

## Tech Stack
- Frontend: React + TypeScript + Tailwind + React Router + Zustand + Recharts + react-i18next + Lucide
- Backend: Node + Express + TypeScript + JWT + bcrypt + node-cron
- Database: In-memory schema-compatible store with PostgreSQL-ready dependency fallback behavior

## Roles & Demo Logins
- ADMIN: `admin / admin123`
- STAFF: `staff1 / staff123` or `staff2 / staff123`
- OFFICER: `officer / officer123`

Dev quick login buttons are enabled on login page.

## Features
- Complaint registration, assignment, status workflow and SLA visibility
- Scheme listing with full details and manual application flow
- Scheme application review statuses
- Infrastructure project progress + budget/spend/remaining
- Village/area/project fund transparency
- Role-specific dashboards and API protection
- Immutable audit logs (admin-only)
- Public display mode (`/display`) with auto-refresh
- English / Tamil / Hindi toggle
- Seeded live data at startup (users, complaints, schemes, projects, funds, announcements)

## Run
```bash
npm install
npm run dev
```
- Backend: `http://localhost:4000`
- Frontend: `http://localhost:5173`
- Public display: `http://localhost:5173/display`

## Build
```bash
npm run build
```
