# MeetSpace – Meeting Room Booking System

MeetSpace is a full-stack web application designed to simplify meeting room management and booking within an organization. Employees can search for available meeting rooms, book rooms, manage their bookings, and view their profiles. The system also provides role-based access control to protect application features and APIs.

---

## 1. Project Overview

The main objective of MeetSpace is to provide a centralized platform for managing meeting rooms and meeting schedules.

### Key Objectives

- Simplify meeting room reservations.
- Prevent double booking of meeting rooms.
- Provide secure user authentication.
- Implement role-based authorization.
- Manage employees, meeting rooms, and bookings.
- Maintain booking history.
- Provide RESTful APIs for frontend and backend communication.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 22 |
| Programming Language | TypeScript, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT |
| Password Security | bcrypt |
| API Testing | Postman |
| Version Control | Git and GitHub |

---

## 3. Project Structure

```text
MeetSpace/
│
├── Meetspace_fe/
│   └── src/
│       └── app/
│           ├── core/
│           │   ├── guards/
│           │   ├── interceptors/
│           │   └── services/
│           │
│           └── features/
│               ├── auth/
│               │   └── login/
│               │
│               └── employee/
│                   ├── bookings/
│                   ├── dashboard/
│                   ├── profile/
│                   └── rooms/
│
├── Meetspace_be/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── app.js
│       └── server.js
│
├── Meetspace_db/
│   ├── schema.sql
│   └── seed.sql
│
└── README.md
```

---

## 4. Main Features

### 4.1 Authentication and Authorization

- User login using email and password.
- Password hashing and verification using bcrypt.
- JWT generation after successful authentication.
- JWT verification using authentication middleware.
- Role-based access control.
- Protected API endpoints.
- Angular route guards.
- HTTP interceptor for attaching authentication tokens.

### 4.2 Employee Dashboard

The employee dashboard provides an overview of meeting activities.

Dashboard information includes:

- My Total Bookings
- Upcoming Meetings
- Completed Meetings
- Cancelled Meetings

### 4.3 Room Management

- View available meeting rooms.
- Search rooms based on availability.
- Check room capacity.
- View room location and status.
- Identify rooms available for selected time slots.

### 4.4 Booking Management

- Create meeting room bookings.
- View personal bookings.
- View booking details.
- Reschedule eligible bookings.
- Cancel bookings.
- Track booking status.
- Maintain booking history.

### 4.5 Employee Profile

- View employee information.
- Update employee profile details.
- Access personal employee information.

### 4.6 Administrator Booking Management

The administrator booking functionality includes:

- View all bookings.
- Search and filter bookings.
- View individual booking details.
- Update booking status.
- Reschedule bookings.
- Cancel bookings.

---

## 5. User Roles

MeetSpace follows role-based access control.

| Role | Responsibility |
|---|---|
| Admin | Administrative management and authorized booking operations |
| Employee | Personal dashboard, room search, bookings, and profile |
| Facilities | Meeting room and facilities operations |

Access to protected operations is determined by the user's assigned role and permissions.

---

## 6. Application Workflow

The application follows this workflow:

1. The user opens the MeetSpace frontend.
2. The user enters their email and password.
3. Angular sends the login request to the backend.
4. The backend retrieves the user information from PostgreSQL.
5. bcrypt verifies the submitted password against the stored password hash.
6. After successful authentication, the backend generates a JWT.
7. Angular receives the authentication response.
8. The HTTP interceptor attaches the JWT to protected API requests.
9. Backend authentication middleware verifies the JWT.
10. Authorization middleware checks the user's role and permissions.
11. The controller receives the authorized request.
12. The service executes the required business logic.
13. PostgreSQL retrieves or updates the requested information.
14. The backend returns a response to Angular.
15. Angular displays the updated information.

---

## 7. Database Design

MeetSpace uses PostgreSQL as its relational database.

The database contains eight main tables covering user authentication, employee information, role management, permissions, meeting rooms, and bookings.

The database design uses:

- Primary Keys
- Foreign Keys
- NOT NULL constraints
- UNIQUE constraints
- CHECK constraints
- DEFAULT values
- Appropriate data types
- Foreign key indexes
- Relationships between tables

### Main Database Concepts

**Employee Management**

Stores employee information such as name, email, department, and account status.

**Role and Permission Management**

Maintains user roles and their associated permissions.

**Meeting Room Management**

Stores meeting room information, including:

- Room name
- Capacity
- Location
- Availability status

**Room Booking Management**

Stores:

- Booking reference
- Room ID
- Employee ID
- Meeting title
- Start time
- End time
- Number of participants
- Booking status
- Created and updated timestamps
- Cancellation timestamp

### Booking Status

- Pending
- Confirmed
- Cancelled
- Completed

### Booking Validation

The backend validates booking information before saving it.

- End time must be later than start time.
- Participant count must be valid.
- Room capacity must be sufficient.
- The room must be available for the selected time.
- Overlapping bookings must be prevented.

Booking operations use database transactions to maintain data consistency.

Cancelled bookings remain in the database to preserve booking history.

---

## 8. Backend Architecture

The backend follows a layered architecture.

| Layer | Responsibility |
|---|---|
| Routes | Defines API endpoints |
| Controllers | Handles HTTP requests and responses |
| Services | Contains business logic |
| Middleware | Handles authentication, authorization, and errors |
| Config | Manages database connections |

### Main Backend Modules

- Authentication
- Employee
- Rooms
- Bookings
- Dashboard

The backend also provides a health-check endpoint to verify server availability.

---

## 9. API Documentation

The backend exposes RESTful APIs for authentication, employee operations, rooms, bookings, and dashboards.

### Administrator Booking APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/bookings/admin` | Retrieve all bookings |
| GET | `/api/bookings/admin/:bookingId` | Retrieve booking details |
| PATCH | `/api/bookings/admin/:bookingId/status` | Update booking status |
| PATCH | `/api/bookings/admin/:bookingId/reschedule` | Reschedule booking |
| PATCH | `/api/bookings/admin/:bookingId/cancel` | Cancel booking |

The complete API request and response documentation is available through the Postman collection included in the backend project.

---

## 10. Installation and Setup

### Prerequisites

Install the following software:

- Node.js
- npm
- Angular CLI 22
- PostgreSQL
- Git
- Postman

### Step 1: Clone the Repository

```bash
git clone https://github.com/Krishnamohan79/MeetSpace-Project.git
```

Navigate to the project:

```bash
cd MeetSpace-Project
```

### Step 2: Database Setup

Create a PostgreSQL database named:

```text
MeetSpace
```

Execute the SQL files in the following order:

```bash
psql -U postgres -d MeetSpace -f Meetspace_db/schema.sql
```

```bash
psql -U postgres -d MeetSpace -f Meetspace_db/seed.sql
```

Alternatively, execute both files using pgAdmin.

### Step 3: Backend Setup

Navigate to the backend folder:

```bash
cd Meetspace_be
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure your environment variables:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=MeetSpace
DB_USER=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=your_secret_key
```

Use the exact variable names required by the backend configuration.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:3000
```

Health check:

```text
http://localhost:3000/api/health
```

### Step 4: Frontend Setup

Open another terminal and navigate to:

```bash
cd Meetspace_fe
```

Install dependencies:

```bash
npm install
```

Start the Angular application:

```bash
ng serve
```

Open the application:

```text
http://localhost:4200
```

---

## 11. Postman API Testing

The project includes a Postman collection containing:

- 6 folders
- 28 API requests

Import the Postman collection into Postman.

### Testing Steps

1. Start the backend server.
2. Verify the database connection.
3. Send the login request.
4. Obtain the JWT from the authentication response.
5. Configure Bearer Token authorization for protected requests.
6. Test the available API endpoints.
7. Verify successful responses and error handling.

Use the sample data from the database seed file.

---

## 12. Testing and Validation

The following development verification activities were completed:

- Backend JavaScript syntax checks.
- Angular production build verification.
- Angular unit tests.
- Postman collection JSON validation.
- API testing through Postman.
- Frontend and backend integration verification.


## 13. Security Considerations

- Passwords are stored as bcrypt hashes.
- JWT is used for authenticated requests.
- Backend middleware protects restricted endpoints.
- Role and permission checks control access.
- Database constraints protect data integrity.
- Environment variables store sensitive configuration.
- User-specific operations must validate ownership on the backend.

Never commit `.env` files, database passwords, JWT secrets, or private credentials to GitHub.

---

## 14. Future Enhancements

Possible improvements include:

- Additional automated backend tests.
- More comprehensive reporting and analytics.
- Enhanced room availability search.
- Additional administrator and facilities management screens.
- Improved notification functionality.
- Further integration and security testing.

---

## 15. Project Conclusion

MeetSpace is a full-stack meeting room booking system developed using Angular 22, Node.js, Express.js, and PostgreSQL.

The project demonstrates practical implementation of frontend development, backend API development, relational database design, secure authentication, role-based authorization, and booking management.

It provides a centralized approach to meeting room reservations, helps prevent booking conflicts, and maintains booking records for better organizational management.

Through this project, practical knowledge of full-stack application development, REST API integration, database relationships, JWT authentication, bcrypt password security, and Git-based version control has been applied.

---



---

**Thank you for visiting the MeetSpace project!**
