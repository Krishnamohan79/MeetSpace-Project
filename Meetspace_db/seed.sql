-- Fictional sample employees
INSERT INTO employees (name, email, department)
VALUES
    ('Admin User', 'admin@meetspace.local', 'Administration'),
    ('Asha Employee', 'asha@meetspace.local', 'Engineering'),
    ('Facilities Lead', 'facilities@meetspace.local', 'Facilities')
ON CONFLICT (email) DO NOTHING;

-- Fictional meeting rooms
INSERT INTO meeting_rooms (name, capacity, location, status)
VALUES
    ('Orion', 10, 'Floor 1', 'Available'),
    ('Galaxy', 20, 'Floor 2', 'Available'),
    ('Nova', 6, 'Floor 1', 'Available'),
    ('Zenith', 15, 'Floor 3', 'Maintenance')
ON CONFLICT (name) DO NOTHING;

-- Roles
INSERT INTO roles (name)
VALUES
    ('Administrator'),
    ('Employee'),
    ('Facilities Manager')
ON CONFLICT (name) DO NOTHING;

-- Required permissions and live descriptions
INSERT INTO permissions (code, description)
VALUES
    ('DASHBOARD_VIEW', 'View application dashboard'),
    ('EMPLOYEE_VIEW', 'View employees'),
    ('EMPLOYEE_CREATE', 'Create employees'),
    ('EMPLOYEE_UPDATE', 'Update employee details'),
    ('EMPLOYEE_DELETE', 'Deactivate or delete employees'),
    ('ROOM_VIEW', 'View meeting rooms'),
    ('ROOM_CREATE', 'Create meeting rooms'),
    ('ROOM_UPDATE', 'Update meeting room details'),
    ('ROOM_DELETE', 'Delete eligible meeting rooms'),
    ('ROOM_MAINTENANCE_MANAGE', 'Manage room maintenance'),
    ('BOOKING_VIEW_OWN', 'View own bookings'),
    ('BOOKING_VIEW_ALL', 'View all bookings'),
    ('BOOKING_CREATE', 'Create bookings'),
    ('BOOKING_UPDATE_OWN', 'Update own bookings'),
    ('BOOKING_CANCEL_OWN', 'Cancel own bookings'),
    ('BOOKING_RESCHEDULE_OWN', 'Reschedule own bookings'),
    ('BOOKING_MANAGE_ALL', 'Manage all bookings'),
    ('USER_VIEW', 'View user accounts'),
    ('USER_CREATE', 'Create user accounts'),
    ('USER_UPDATE', 'Update user accounts'),
    ('USER_DEACTIVATE', 'Deactivate user accounts'),
    ('ROLE_VIEW', 'View roles'),
    ('ROLE_CREATE', 'Create roles'),
    ('ROLE_UPDATE', 'Update roles'),
    ('ROLE_DELETE', 'Delete roles'),
    ('ROLE_ASSIGN', 'Assign roles to users'),
    ('PERMISSION_VIEW', 'View permissions'),
    ('PERMISSION_ASSIGN', 'Assign permissions to roles'),
    ('REPORT_VIEW', 'View reports'),
    ('REPORT_EXPORT', 'Export reports')
ON CONFLICT (code) DO UPDATE
SET description = EXCLUDED.description;

-- Employee permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'DASHBOARD_VIEW',
    'ROOM_VIEW',
    'BOOKING_CREATE',
    'BOOKING_VIEW_OWN',
    'BOOKING_UPDATE_OWN',
    'BOOKING_CANCEL_OWN',
    'BOOKING_RESCHEDULE_OWN'
)
WHERE r.name = 'Employee'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Administrator permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'Administrator'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Facilities Manager permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN (
    'DASHBOARD_VIEW',
    'ROOM_VIEW',
    'ROOM_UPDATE',
    'ROOM_MAINTENANCE_MANAGE',
    'BOOKING_VIEW_ALL',
    'BOOKING_MANAGE_ALL',
    'REPORT_VIEW',
    'REPORT_EXPORT'
)
WHERE r.name = 'Facilities Manager'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Fictional bcrypt-hashed test login accounts
INSERT INTO users (employee_id, email, password_hash)
SELECT id, 'admin@meetspace.local',
       '$2b$10$W4VknzpqMTmAplSqs77j.OsLSvgymmpWPLHQFsT23hc5ul1UWZwPa'
FROM employees
WHERE email = 'admin@meetspace.local'
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO users (employee_id, email, password_hash)
SELECT id, 'asha@meetspace.local',
       '$2b$10$2TvggOY7VkjUm7a1.rVKOuNeMho5ZQFK9niDNg1QovY7MiyjsKfi6'
FROM employees
WHERE email = 'asha@meetspace.local'
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO users (employee_id, email, password_hash)
SELECT id, 'facilities@meetspace.local',
       '$2b$10$kukzATNNsFYdQM8G.Z60H.tDv45n0jkg6wVwaK4sm3NU11f250DVm'
FROM employees
WHERE email = 'facilities@meetspace.local'
ON CONFLICT (employee_id) DO NOTHING;

-- Assign one role to each fictional login account
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN employees e ON e.id = u.employee_id
JOIN roles r ON r.name =
    CASE
        WHEN e.email = 'admin@meetspace.local' THEN 'Administrator'
        WHEN e.email = 'asha@meetspace.local' THEN 'Employee'
        WHEN e.email = 'facilities@meetspace.local' THEN 'Facilities Manager'
    END
ON CONFLICT (user_id, role_id) DO NOTHING;

-- Fictional sample booking data
INSERT INTO room_bookings (
    reference, room_id, employee_id, title,
    start_time, end_time, participants, status
)
SELECT
    'MS-SEED-001',
    mr.id,
    e.id,
    'Project Discussion',
    (CURRENT_DATE + TIME '10:00'),
    (CURRENT_DATE + TIME '11:00'),
    5,
    'Confirmed'
FROM meeting_rooms mr
JOIN employees e ON e.email = 'asha@meetspace.local'
WHERE mr.name = 'Orion'
ON CONFLICT (reference) DO NOTHING;
