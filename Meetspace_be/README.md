# MeetSpace Backend

## Project Overview

MeetSpace is a meeting room booking and management system with role-based access for:

- Administrator
- Employee
- Facilities Manager

The backend is an Express.js REST API backed by PostgreSQL. It provides authentication, employee and profile operations, room operations, bookings, dashboards, and database-backed permission checks.

## Technology Stack

- Node.js
- Express.js
- PostgreSQL with `pg`
- JSON Web Tokens (`jsonwebtoken`)
- bcrypt password hashing
- CORS
- dotenv
- Angular 22 frontend

## Backend Structure

```text
Meetspace_be/
├── src/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── .env
├── .env.example
├── package.json
└── README.md
```

Database SQL is maintained in `E:\MeetSpace\Meetspace_db`:

- `schema.sql`
- `seed.sql`

Postman collection: `E:\MeetSpace\Postman\MeetSpace.postman_collection.json`

## Environment Variables

The backend reads these variables:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=MeetSpace
DB_USER=your_database_username
DB_PASSWORD=your_database_password
JWT_SECRET=replace_with_a_secure_random_secret
```

Copy `.env.example` to `.env` and replace placeholders. Never commit `.env`.

## Installation

```powershell
cd E:\MeetSpace\Meetspace_be
npm install
```

Create or update PostgreSQL:

```sql
CREATE DATABASE "MeetSpace";
```

Run the SQL files:

```powershell
psql -h localhost -p 5432 -U your_database_username -d MeetSpace -f E:\MeetSpace\Meetspace_db\schema.sql
psql -h localhost -p 5432 -U your_database_username -d MeetSpace -f E:\MeetSpace\Meetspace_db\seed.sql
```

Seed and migration data preserve `updated_at` and `cancelled_at` columns through the submitted `schema.sql`.

## Running the Backend

Production-style start:

```powershell
npm start
```

Development server with nodemon:

```powershell
npm run dev
```

Default API base: `http://localhost:3000/api`

Health check:

```text
GET /api/health
```

## Authentication

Login is `POST /api/auth/login` with email and password.

The login service:

1. Verifies the employee and user are active.
2. Compares the password using bcrypt.
3. Loads roles and permission codes.
4. Creates a one-hour JWT.
5. Returns the token and user details.

Protected routes use the Bearer token:

```text
Authorization: Bearer <jwt>
```

The auth middleware:

- Requires Bearer authentication.
- Verifies the JWT.
- Adds `req.user` containing `userId`, `employeeId`, `roles`, and `permissions`.
- Rejects expired and invalid tokens.

## Authorization

The middleware supports:

- Role authorization with `authorizeRoles(...)`.
- Permission authorization with `authorizePermissions(...)`.
- Permission checks against `user_roles`, `role_permissions`, and `permissions`.

Employee profile and booking routes retain JWT ownership checks so a user cannot supply another employee ID to access or modify another employee's data.

## API Groups

Detailed endpoint documentation is in [API.md](./API.md).

- Authentication
- Employee
- Room
- Booking
- Dashboard

## Database Documentation

See [DATABASE.md](E:/MeetSpace/Meetspace_db/README.md).

## Testing

No backend test runner or committed backend test suite is currently configured.

Available validation:

```powershell
Get-ChildItem -Path src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
curl http://localhost:3000/api/health
```
