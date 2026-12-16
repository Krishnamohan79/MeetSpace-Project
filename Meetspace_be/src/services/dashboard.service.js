
import pool from "../config/db.js";

// Get employee dashboard statistics
export const getEmployeeDashboard = async (employeeId) => {
  const query = `
    SELECT
      COUNT(*) AS "totalBookings",

      COUNT(*) FILTER (
        WHERE status IN ('Pending', 'Confirmed')
          AND start_time > CURRENT_TIMESTAMP
      ) AS "upcomingMeetings",

      COUNT(*) FILTER (
        WHERE status = 'Completed'
      ) AS "completedMeetings",

      COUNT(*) FILTER (
        WHERE status = 'Cancelled'
      ) AS "cancelledMeetings"

    FROM room_bookings
    WHERE employee_id = $1
  `;

  const result = await pool.query(query, [employeeId]);

  return result.rows[0];
};

// 2. Admin Dashboard
export const getAdminDashboard = async () => {
  const query = `
    SELECT
      (SELECT COUNT(*)
       FROM employees) AS "totalEmployees",

      (SELECT COUNT(*)
       FROM employees
       WHERE is_active = TRUE) AS "activeEmployees",

      (SELECT COUNT(*)
       FROM meeting_rooms) AS "totalRooms",

      (SELECT COUNT(*)
       FROM room_bookings) AS "totalBookings",

      (SELECT COUNT(*)
       FROM room_bookings
       WHERE status IN ('Pending', 'Confirmed')
         AND start_time > CURRENT_TIMESTAMP)
         AS "upcomingMeetings",

      (SELECT COUNT(*)
       FROM room_bookings
       WHERE status = 'Completed')
       AS "completedMeetings",

      (SELECT COUNT(*)
       FROM room_bookings
       WHERE status = 'Cancelled')
       AS "cancelledMeetings"
  `;

  const result = await pool.query(query);

  return result.rows[0];
};


// 3. Facilities Dashboard
export const getFacilitiesDashboard = async () => {
  const query = `
    SELECT
      (SELECT COUNT(*)
       FROM meeting_rooms)
       AS "totalRooms",

      (SELECT COUNT(*)
       FROM meeting_rooms
       WHERE status = 'Available')
       AS "availableRooms",

      (SELECT COUNT(*)
       FROM meeting_rooms
       WHERE status = 'Maintenance')
       AS "maintenanceRooms",

      (SELECT COUNT(*)
       FROM room_bookings
       WHERE status IN ('Pending', 'Confirmed')
         AND start_time > CURRENT_TIMESTAMP)
       AS "upcomingMeetings",

      (SELECT COUNT(*)
       FROM room_bookings
       WHERE start_time::date = CURRENT_DATE)
       AS "todayBookings",

      (SELECT COUNT(*)
       FROM room_bookings
       WHERE status = 'Pending')
       AS "pendingBookings"
  `;

  const result = await pool.query(query);

  return result.rows[0];
};