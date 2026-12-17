-- Creating employess table --

CREATE TABLE employees (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    department VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Creating meetings_rooms table --

CREATE TABLE meeting_rooms (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    location VARCHAR(150) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Available'
        CHECK (status IN ('Available', 'Maintenance')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Creating room_bookings table --

CREATE TABLE room_bookings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    reference VARCHAR(20) NOT NULL UNIQUE,

    room_id INTEGER NOT NULL
        REFERENCES meeting_rooms(id),

    employee_id INTEGER NOT NULL
        REFERENCES employees(id),

    title VARCHAR(150) NOT NULL,

    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,

    participants INTEGER NOT NULL
        CHECK (participants > 0),

    status VARCHAR(20) NOT NULL DEFAULT 'Confirmed'
        CHECK (
            status IN (
                'Pending',
                'Confirmed',
                'Cancelled',
                'Completed'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    description TEXT,
    cancelled_at TIMESTAMPTZ,

    CHECK (end_time > start_time)
);


--- Authentication and authorization tables ---

-- Creating users table --

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    employee_id INTEGER NOT NULL UNIQUE
        REFERENCES employees(id),

    email VARCHAR(150) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- Creating roles table --

CREATE TABLE roles (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(50) NOT NULL UNIQUE
);


--- Creating permission table ---

CREATE TABLE permissions (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    code VARCHAR(100) NOT NULL UNIQUE,

    description TEXT
);


-- Creating user_roles table --

CREATE TABLE user_roles (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,

    PRIMARY KEY (user_id, role_id)
);


--- Creating role_permission table ---

CREATE TABLE role_permissions (
    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,

    permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,

    PRIMARY KEY (role_id, permission_id)
);

-- Indexes ---

CREATE INDEX idx_booking_room
ON room_bookings(room_id);

CREATE INDEX idx_booking_employee
ON room_bookings(employee_id);

CREATE INDEX idx_booking_status
ON room_bookings(status);

CREATE INDEX idx_booking_start_time
ON room_bookings(start_time);

CREATE INDEX idx_booking_room_status_time
ON room_bookings(room_id, status, start_time, end_time);