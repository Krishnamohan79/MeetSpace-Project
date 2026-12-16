--employees table inserting values --

INSERT INTO employees (name, email, department)
VALUES
('Rahul Sharma', 'rahul@meetspace.com', 'IT'),
('Priya Reddy', 'priya@meetspace.com', 'HR'),
('Arjun Kumar', 'arjun@meetspace.com', 'Facilities'),
('Sneha Rao', 'sneha@meetspace.com', 'Finance');




-- meeting_rooms table inserting values --

INSERT INTO meeting_rooms (name, capacity, location, status)
VALUES
('Orion', 10, 'Floor 1', 'Available'),
('Galaxy', 20, 'Floor 2', 'Available'),
('Nova', 6, 'Floor 1', 'Available'),
('Zenith', 15, 'Floor 3', 'Maintenance');



-- sample room_bookings table values  --

INSERT INTO room_bookings (
    reference,
    room_id,
    employee_id,
    title,
    start_time,
    end_time,
    participants,
    status
)
VALUES
(
    'MS-001',
    1,
    1,
    'Project Discussion',
    '2026-12-15 10:00:00+05:30',
    '2026-12-15 11:00:00+05:30',
    5,
    'Confirmed'
),
(
    'MS-002',
    2,
    2,
    'HR Interview',
    '2026-12-15 12:00:00+05:30',
    '2026-12-15 13:00:00+05:30',
    8,
    'Confirmed'
),
(
    'MS-003',
    3,
    3,
    'Team Planning',
    '2026-12-15 14:00:00+05:30',
    '2026-12-15 15:00:00+05:30',
    4,
    'Cancelled'
);


-- Inserting roles table values --

INSERT INTO roles (name)
VALUES
('Administrator'),
('Employee'),
('Facilities Manager');

-- Inserting permission table values --

INSERT INTO permissions (code, description)
VALUES
('USER_MANAGE', 'Manage users and roles'),
('ROOM_MANAGE', 'Manage meeting rooms'),
('BOOKING_CREATE', 'Create room bookings'),
('BOOKING_CANCEL_OWN', 'Cancel own bookings'),
('BOOKING_VIEW_ALL', 'View all bookings'),
('ROOM_AVAILABILITY_MANAGE', 'Manage room availability'),
('BOOKING_RESCHEDULE_OWN', 'Reschedule own bookings');

-- Inserting role_permission table values --
-- Employee

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
ON p.code IN (
    'BOOKING_CREATE',
    'BOOKING_CANCEL_OWN',
    'BOOKING_RESCHEDULE_OWN'
)
WHERE r.name = 'Employee';


-- Insering role_permission values --
-- Administrator

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'Administrator';


-- Insering role_permission values --
-- Facilities Manager

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
ON p.code IN (
    'ROOM_MANAGE',
    'BOOKING_VIEW_ALL',
    'ROOM_AVAILABILITY_MANAGE'
)
WHERE r.name = 'Facilities Manager';


INSERT INTO users (
    employee_id,
    email,
    password_hash
)
VALUES (
    1,
    'ravi@gmail.com',
    'PASTE_YOUR_GENERATED_HASH_HERE'
);