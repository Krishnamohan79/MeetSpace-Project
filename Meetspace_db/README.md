# MeetSpace Database

The PostgreSQL database contains eight application tables:

1. `employees`
2. `meeting_rooms`
3. `room_bookings`
4. `users`
5. `roles`
6. `permissions`
7. `user_roles`
8. `role_permissions`

SQL files:

- `schema.sql` - base table and constraint definitions
- `seed.sql` - initial rooms, employees, roles, permissions, and one sample user placeholder

## Table Summary

### employees

Purpose: stores employee identity and profile data.

Important columns:

- `id`: primary key, identity
- `name`: required
- `email`: required and unique
- `department`: optional
- `is_active`: active/inactive state
- `created_at`: creation timestamp
- live schema also uses `updated_at`

### meeting_rooms

Purpose: stores meeting rooms and their availability state.

Important columns:

- `id`: primary key
- `name`: required and unique
- `capacity`: positive integer
- `location`: required
- `status`: `Available` or `Maintenance`
- `created_at`
- live schema also uses `updated_at`

### room_bookings

Purpose: stores booking history and meeting details.

Important columns:

- `id`: primary key
- `reference`: unique booking reference
- `room_id`: foreign key to `meeting_rooms.id`
- `employee_id`: foreign key to `employees.id`
- `title`
- `start_time`
- `end_time`
- `participants`: positive integer
- `status`: `Pending`, `Confirmed`, `Cancelled`, or `Completed`
- `created_at`
- `updated_at`
- `cancelled_at`: set for new cancellations

Constraints:

- End time must be later than start time.
- Status must be one of the four allowed values.
- Room and employee foreign keys preserve relationships.
- Unique booking reference.
- Booking overlap prevention is performed by application queries and transaction checks.

The submitted `schema.sql` creates `cancelled_at` and the timestamp is populated by current cancellation services.

### users

Purpose: stores login accounts associated one-to-one with employees.

Important columns:

- `id`: primary key
- `employee_id`: unique foreign key to `employees.id`
- `email`: unique login email
- `password_hash`: bcrypt hash only
- `is_active`: login account state
- `created_at`
- live schema also uses `updated_at`

Plain-text passwords must never be stored.

### roles

Purpose: stores exact application roles.

- `id`: primary key
- `name`: unique
- Expected names:
  - `Administrator`
  - `Employee`
  - `Facilities Manager`

### permissions

Purpose: stores permission codes used by authorization middleware.

- `id`: primary key
- `code`: unique permission code
- `description`: optional

Employee/room/booking permission codes include:

- `EMPLOYEE_VIEW`
- `EMPLOYEE_CREATE`
- `EMPLOYEE_UPDATE`
- `EMPLOYEE_DELETE`
- `ROOM_VIEW`
- `ROOM_CREATE`
- `ROOM_UPDATE`
- `ROOM_DELETE`
- `ROOM_MAINTENANCE_MANAGE`
- `BOOKING_VIEW_ALL`
- `BOOKING_MANAGE_ALL`
- `BOOKING_CREATE`
- `BOOKING_VIEW_OWN`
- `BOOKING_RESCHEDULE_OWN`
- `BOOKING_CANCEL_OWN`
- `DASHBOARD_VIEW`

The live database also contains additional legacy and newer codes; authorization middleware currently checks permission codes required by each route.

### user_roles

Purpose: assigns roles to login accounts.

- Composite primary key: `user_id`, `role_id`
- Both foreign keys cascade on delete.

### role_permissions

Purpose: maps permissions to roles.

- Composite primary key: `role_id`, `permission_id`
- Both foreign keys cascade on delete.

## Relationships

```mermaid
erDiagram
    EMPLOYEES ||--o| USERS : has
    EMPLOYEES ||--o{ ROOM_BOOKINGS : creates
    MEETING_ROOMS ||--o{ ROOM_BOOKINGS : receives
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : assigned_to

    EMPLOYEES {
        int id PK
        varchar name
        varchar email UK
        varchar department
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    USERS {
        int id PK
        int employee_id FK UK
        varchar email UK
        text password_hash
        boolean is_active
    }
    MEETING_ROOMS {
        int id PK
        varchar name UK
        int capacity
        varchar location
        varchar status
    }
    ROOM_BOOKINGS {
        int id PK
        varchar reference UK
        int room_id FK
        int employee_id FK
        varchar title
        timestamptz start_time
        timestamptz end_time
        int participants
        varchar status
        timestamptz cancelled_at
    }
```

## Booking Integrity

- Employees and rooms use foreign keys from `room_bookings`.
- Deactivating an employee updates employee and login account status; booking rows are preserved.
- Room deletion is blocked if booking history exists.
- Booking conflicts are prevented by overlap queries and row locks/transactions.
- Cancellation preserves the booking row and sets `cancelled_at`.
- Terminal statuses `Cancelled` and `Completed` cannot be reversed or rescheduled.

## Existing Indexes

The base schema defines indexes for:

- Booking room ID
- Booking employee ID
- Booking status
- Booking start time
- Room/status/start/end overlap searches

## Fresh Installation and Repeatable Seed

Create a separate PostgreSQL database for a clean installation, for example `MeetSpace_FreshInstall_Test`.

Run:

```sql
\i schema.sql
\i seed.sql
\i seed.sql
```

The seed script is rerunnable:

- Roles and permissions use conflict-safe inserts.
- Role-permission mappings use conflict-safe inserts.
- Users are not duplicated by employee ID.
- The sample room and employee records are conflict-safe.
- The sample booking uses a unique reference and is not duplicated.

Seed accounts use bcrypt password hashes and fictional `@meetspace.local` addresses. Trainers should replace test passwords according to local evaluation procedures.
