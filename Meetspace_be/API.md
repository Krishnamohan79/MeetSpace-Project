# MeetSpace Backend API

Base URL: `http://localhost:3000/api`

Protected requests require:

```text
Authorization: Bearer <jwt>
```

## Authentication

### Login

- `POST /api/auth/login`
- Authentication: No
- Body:
  ```json
  {
    "email": "user@example.com",
    "password": "placeholder_password"
  }
  ```
- Success: `200`
- Errors: `400`, `401`, `403`, `500`

## Dashboards

### Employee Dashboard

- `GET /api/dashboard/employee`
- Role: `Employee`
- Success: `200`

### Administrator Dashboard

- `GET /api/dashboard/admin`
- Role: `Administrator`
- Success: `200`

### Facilities Dashboard

- `GET /api/dashboard/facilities`
- Role: `Facilities Manager`
- Success: `200`

## Employee APIs

Administrator management routes are protected separately by role and permission middleware.

- `GET /api/employees`
  - Role: Administrator
  - Permission: `EMPLOYEE_VIEW`
  - Query: `search`, `status=active|inactive`
- `GET /api/employees/:employeeId`
  - Role: Administrator
  - Permission: `EMPLOYEE_VIEW`
- `POST /api/employees`
  - Role: Administrator
  - Permission: `EMPLOYEE_CREATE`
  - Body: `name`, `email`, `password`, `department`
- `PUT /api/employees/:employeeId`
  - Role: Administrator
  - Permission: `EMPLOYEE_UPDATE`
  - Body: `name`, `email`, `department`
- `PATCH /api/employees/:employeeId/deactivate`
  - Role: Administrator
  - Permission: `EMPLOYEE_DELETE`
  - Prevents Administrator self-deactivation.

Employee ownership routes:

- `GET /api/employees/dashboard/:employeeId`
- `GET /api/employees/profile/:employeeId`
- `PUT /api/employees/profile/:employeeId`
- `GET /api/employees/rooms/available`
- `POST /api/employees/:employeeId/bookings`
- `GET /api/employees/:employeeId/bookings`
- `GET /api/employees/:employeeId/bookings/:bookingId`
- `PATCH /api/employees/:employeeId/bookings/:bookingId/reschedule`
- `PATCH /api/employees/:employeeId/bookings/:bookingId/cancel`

All employee routes require the `Employee` role and ownership checks where an employee ID is supplied.

## User, Role, and Permission APIs

These access-management routes require an authenticated `Administrator` and the listed database permission.

- `GET /api/users`
  - Permission: `USER_VIEW`
  - Lists user accounts with linked employee and role information.
- `POST /api/users`
  - Permission: `USER_CREATE`
  - Creates a login account for an existing employee.
  - Body: `employeeId`, `email`, `password`, optional `roleIds`.
- `POST /api/users/with-permissions`
  - Permissions: `USER_CREATE`, `PERMISSION_ASSIGN`
  - Creates an employee and login account, assigns the selected role, and replaces that role's permission mappings in one transaction.
  - Only the existing `Employee` and `Facilities Manager` roles are accepted; the `Administrator` role cannot be assigned by this operation.
  - Body:
    ```json
    {
      "name": "Example User",
      "email": "new.user@example.com",
      "password": "replace_with_test_password",
      "roleId": 2,
      "permissionIds": [1, 2]
    }
    ```
  - Obtain the actual role and permission IDs from `GET /api/roles`; the permission IDs must currently belong to the selected role.
  - Role permission mappings are shared. This endpoint changes access for every user assigned that role. Send all current permission IDs to retain the role's existing permissions, or only the intended subset to remove others.
  - Passwords are bcrypt-hashed. Success: `201`; validation/role/permission errors: `400`; duplicate email: `409`.
- `GET /api/roles`
  - Permission: `ROLE_VIEW`
  - Lists roles and their current permission IDs, codes, and descriptions.
- `PATCH /api/roles/:roleId/permissions`
  - Permission: `PERMISSION_ASSIGN`
  - Replaces a role's permission mappings. Body: `permissionIds`.
- `GET /api/permissions`
  - Permission: `PERMISSION_VIEW`
  - Lists available permission records.

Unauthenticated requests return `401`; requests without the required role or permission return `403`.

Employee profile update body:

```json
{
  "name": "Employee Name",
  "email": "employee@example.com"
}
```

Room search query:

- `date`
- `startTime`
- `endTime`
- `participants`

Create booking body:

```json
{
  "roomId": 1,
  "title": "Meeting Title",
  "date": "2026-12-20",
  "startTime": "10:00",
  "endTime": "11:00",
  "participants": 5
}
```

Reschedule body:

```json
{
  "date": "2026-12-20",
  "startTime": "11:00",
  "endTime": "12:00",
  "participants": 5
}
```

## Room APIs

- `GET /api/rooms`
  - Permission: `ROOM_VIEW`
  - Query: `status=Available|Maintenance`, `minCapacity`
- `GET /api/rooms/availability`
  - Permission: `ROOM_VIEW`
  - Query: `roomId`, `date`, `startTime`, `endTime`, `participants`
- `GET /api/rooms/:roomId`
  - Permission: `ROOM_VIEW`
- `POST /api/rooms`
  - Permission: `ROOM_CREATE`
  - Body: `name`, `capacity`, `location`, `status`
- `PUT /api/rooms/:roomId`
  - Permission: `ROOM_UPDATE`
  - Body: `name`, `capacity`, `location`, `status`
- `DELETE /api/rooms/:roomId`
  - Permission: `ROOM_DELETE`
  - Rooms with booking history are rejected with `409`.

## Booking APIs

Employee-owned routes:

- `GET /api/bookings/rooms/availability`
- `POST /api/bookings/:employeeId`
- `GET /api/bookings/:employeeId`
- `GET /api/bookings/:employeeId/:bookingId`
- `PUT /api/bookings/:employeeId/:bookingId`
- `PATCH /api/bookings/:employeeId/:bookingId/cancel`

Administrator and Facilities Manager all-booking routes:

- `GET /api/bookings/admin`
  - Roles: `Administrator`, `Facilities Manager`
  - Permission: `BOOKING_VIEW_ALL`
  - Query: `status`, `search`, `employeeId`, `roomId`, `fromDate`, `toDate`
- `GET /api/bookings/admin/:bookingId`
  - Roles: `Administrator`, `Facilities Manager`
  - Permission: `BOOKING_VIEW_ALL`
- `PATCH /api/bookings/admin/:bookingId/status`
  - Roles: `Administrator`, `Facilities Manager`
  - Permission: `BOOKING_MANAGE_ALL`
- `PATCH /api/bookings/admin/:bookingId/reschedule`
  - Roles: `Administrator`, `Facilities Manager`
  - Permission: `BOOKING_MANAGE_ALL`
- `PATCH /api/bookings/admin/:bookingId/cancel`
  - Roles: `Administrator`, `Facilities Manager`
  - Permission: `BOOKING_MANAGE_ALL`

Status endpoint body:

```json
{
  "status": "Cancelled"
}
```

Terminal statuses cannot be changed. Valid active-to-cancelled transitions set `cancelled_at`.
