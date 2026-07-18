# Employee Management System (EMS)

A full-stack Employee Management System with JWT authentication, role-based access
control, organizational hierarchy, and a responsive React dashboard.

**Stack:** React + TypeScript + Tailwind CSS (frontend) · Node.js + Express (backend) ·
MongoDB + Mongoose (database) · JWT + bcrypt (auth)

---

## 1. Features

- **Authentication** — login/logout, JWT-protected routes, bcrypt password hashing
- **RBAC** — Super Admin, HR Manager, Employee, enforced on both API and UI
- **Employee CRUD** — full field set incl. reporting manager and profile image
- **Organizational hierarchy** — assign managers, view reporting tree, circular-reporting
  prevention, direct-report listing
- **Dashboard** — total / active / inactive employees, department count, department
  breakdown
- **Search, filter, sort, pagination** on the employee list
- **Frontend + backend validation** (express-validator + HTML5/controlled inputs)
- **Bonus:** pagination, soft delete, CSV import, dark mode, deployment guide

## 2. Role-Based Access Control

| Action                          | Super Admin | HR Manager | Employee            |
|----------------------------------|:-----------:|:----------:|:--------------------:|
| View dashboard stats             | ✅          | ✅         | ❌ (own profile only) |
| List / search all employees      | ✅          | ✅         | ❌                    |
| Create employee                  | ✅          | ✅         | ❌                    |
| Assign Super Admin role          | ✅          | ❌         | ❌                    |
| Edit any employee                | ✅          | ✅ (not Super Admins) | ❌         |
| Edit own profile (phone/password)| ✅          | ✅         | ✅                    |
| Delete (soft-delete) employee    | ✅          | ❌         | ❌                    |
| Assign reporting manager         | ✅          | ✅         | ❌                    |
| View org chart                   | ✅          | ✅         | ✅                    |
| View own direct reports          | ✅          | ✅         | ✅                    |

Enforcement happens in `backend/middleware/auth.js` (`authorize()`) and again inside
each controller for field-level rules (e.g. HR cannot promote someone to Super Admin).
The frontend mirrors this with `ProtectedRoute` + conditional UI, but the API is the
source of truth.

## 3. Project Structure

```
ems-project/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # auth, employee, organization, dashboard
│   ├── middleware/         # auth (JWT + RBAC), upload (multer), errorHandler
│   ├── models/Employee.js  # single collection: employees are also user accounts
│   ├── routes/
│   ├── seed/seed.js        # creates the first Super Admin
│   └── server.js
└── frontend/
    └── src/
        ├── api/axios.ts        # axios instance + auth interceptor
        ├── context/            # AuthContext, ThemeContext (dark mode)
        ├── components/         # Sidebar, Navbar, EmployeeTable, OrgTreeNode, ...
        ├── pages/               # Login, Dashboard, Employees, EmployeeForm, ...
        └── types/
```

## 4. Local Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET as needed
npm install
npm run seed               # creates the first Super Admin
npm run dev                 # starts on http://localhost:5000
```

Default Super Admin credentials created by the seed script:
- **email:** `admin@ems.com`
- **password:** `Admin@123`

Change this password immediately after first login in a real deployment.

### Frontend

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                 # starts on http://localhost:5173
```

Open `http://localhost:5173` and log in with the Super Admin credentials above.

## 5. API Documentation

Base URL: `http://localhost:5000/api`
All routes except `/auth/login` require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint            | Access | Description                     |
|--------|----------------------|--------|----------------------------------|
| POST   | `/auth/login`         | Public | Returns `{ token, employee }`   |
| POST   | `/auth/logout`        | Auth   | Stateless — client discards token |
| GET    | `/auth/me`             | Auth   | Returns the logged-in profile   |

**POST /auth/login**
```json
{ "email": "admin@ems.com", "password": "Admin@123" }
```

### Employees

| Method | Endpoint                        | Access                | Description                          |
|--------|-----------------------------------|------------------------|----------------------------------------|
| GET    | `/employees`                       | Super Admin, HR        | List with search/filter/sort/pagination |
| GET    | `/employees/:id`                    | Owner, Super Admin, HR | View one employee                     |
| POST   | `/employees`                        | Super Admin, HR        | Create employee                       |
| PUT    | `/employees/:id`                    | Owner (limited fields), Super Admin, HR | Update employee     |
| DELETE | `/employees/:id`                    | Super Admin            | Soft delete                           |
| PATCH  | `/employees/:id/manager`            | Super Admin, HR        | Assign / change reporting manager     |
| GET    | `/employees/:id/reportees`          | Auth                   | List an employee's direct reports     |
| POST   | `/employees/import`                 | Super Admin, HR        | Bulk create via `multipart/form-data` CSV upload (field name `csvFile`) |

**Query params for `GET /employees`:**
`search`, `department`, `role`, `status`, `sortBy` (`name`|`joiningDate`|`salary`|`createdAt`),
`order` (`asc`|`desc`), `page`, `limit`

**CSV columns for import:**
`employeeId,name,email,password,phone,department,designation,salary,joiningDate,status,role`
(see `sample-employees.csv` in this repo)

### Organization

| Method | Endpoint                | Access | Description                          |
|--------|--------------------------|--------|----------------------------------------|
| GET    | `/organization/tree`      | Auth   | Nested reporting tree from top-level managers down |

### Dashboard

| Method | Endpoint            | Access             | Description               |
|--------|-----------------------|---------------------|-----------------------------|
| GET    | `/dashboard/stats`      | Super Admin, HR      | Totals + department breakdown |

## 6. Validation

- **Backend:** `express-validator` chains in `backend/utils/validators.js` (email format,
  10-digit phone, non-negative salary, required fields, valid ISO dates, enum role/status),
  plus Mongoose schema-level validation as a second layer.
- **Frontend:** controlled inputs with `required`, `type="email"`, numeric constraints, and
  digit-only phone input, plus inline display of field-level errors returned by the API.

## 7. Organizational Hierarchy Details

- `reportingManager` is a self-reference on the `Employee` model.
- Before any manager assignment (on create, update, or `PATCH /manager`), the backend walks
  up the candidate manager's chain (`createsCircularReporting` in `employeeController.js`)
  to reject any assignment that would create a cycle.
- Soft-deleting a manager reassigns their direct reports to the deleted employee's own
  manager, so the tree never breaks.
- `GET /organization/tree` returns a nested JSON tree rendered recursively by
  `OrgTreeNode.tsx` on the frontend, with collapsible branches.

## 8. Bonus Features Implemented

- **Pagination** — server-side, `page`/`limit` params, rendered as Previous/Next controls
- **Soft delete** — `isDeleted` flag instead of removing records; deleted employees are
  excluded from every query
- **CSV import** — bulk employee creation via upload, with a per-row success/error report
- **Dark mode** — class-based Tailwind dark mode, toggle persisted in `localStorage`
- **Deployment** — see below

## 9. Deployment Guide

### Backend → Render (or Railway/Fly.io)
1. Push this repo to GitHub.
2. Create a new **Web Service** on Render, point it at `backend/`.
3. Build command: `npm install` — Start command: `npm start`
4. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`
   (your deployed frontend URL), `PORT` (Render sets this automatically).
5. After the first deploy, run `npm run seed` once via Render's shell to create the Super
   Admin (or run it locally against the same `MONGO_URI`).

### Database → MongoDB Atlas
1. Create a free cluster, add a database user, and allow network access from your
   backend host (or `0.0.0.0/0` for simplicity in a demo).
2. Copy the connection string into `MONGO_URI`.

### Frontend → Vercel (or Netlify)
1. Import the repo, set the project root to `frontend/`.
2. Build command: `npm run build` — Output directory: `dist`
3. Environment variable: `VITE_API_URL=https://<your-backend-url>/api`

### CORS
Update `CLIENT_URL` in the backend `.env` to your deployed frontend origin so the
`cors()` middleware allows requests from production.

## 10. Design Notes

- Employees, HR staff, and Super Admins all live in a single `Employee` collection —
  every employee is also a login-capable user, which matches the assignment's roles
  (Super Admin / HR / Employee are just role values on the same record) and keeps the
  reporting-manager reference simple (it always points at another employee, never a
  separate "user" record).
- JWT is stateless; logout is handled client-side by discarding the token. The
  `/auth/logout` endpoint exists for a consistent API contract and to leave room for a
  server-side token blacklist later.
- Passwords are always stripped from API responses (`select: false` on the schema plus
  an explicit `delete` in controllers that use `.toObject()`).
