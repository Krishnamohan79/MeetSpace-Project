# MeetSpace Frontend

MeetSpace is a responsive Angular meeting room management application for:

- Administrator
- Employee
- Facilities Manager

## Technology

- Angular 22 standalone components
- Angular Router
- Angular HttpClient
- RxJS
- JWT authentication
- Vitest unit tests

## Prerequisites

- Node.js
- npm
- Backend running at `http://localhost:3000`

## Installation

```powershell
cd E:\MeetSpace\Meetspace_fe
npm install
```

## Run

```powershell
npm start
```

Frontend URL: `http://localhost:4200`

Backend API base: `http://localhost:3000/api`

## Build

```powershell
npm run build
```

## Unit Tests

```powershell
npm test -- --watch=false
```

## Project Structure

```text
src/app/
├── core/
│   ├── guards/
│   ├── interceptors/
│   └── services/
├── shared/components/
│   ├── app-layout/
│   ├── navbar/
│   └── sidebar/
├── features/
│   ├── auth/login/
│   ├── employee/
│   ├── admin/
│   └── facilities/
├── app.routes.ts
├── app.config.ts
└── app.ts
```

## Authentication

`AuthService` stores the JWT and user response in local storage. `authInterceptor` adds `Authorization: Bearer <token>` to HTTP requests. `authGuard` checks login state and JWT expiry. `roleGuard` checks exact role names.

Role redirects:

- Administrator → `/admin/dashboard`
- Employee → `/employee/dashboard`
- Facilities Manager → `/facilities/dashboard`

Logout removes authentication data and redirects to login.

## Role Features

### Administrator

- Dashboard statistics
- Employee list, details, create, update and deactivation
- Room list, details, create, update and status management
- All-booking view, search, filtering, details, status, reschedule and cancellation

### Employee

- Personal dashboard
- Profile view and update
- Room search and booking
- Personal upcoming, completed, cancelled and all bookings
- Reschedule and cancel owned bookings

### Facilities Manager

- Facilities dashboard
- Room list and maintenance management
- All-booking view and management using existing booking permissions

## API Integration

The existing `ApiService` sends requests to `http://localhost:3000/api`. Exact endpoints are documented in the backend [API.md](../Meetspace_be/API.md).
