
import pool from "../config/db.js";
import crypto from "node:crypto";
import bcrypt from "bcrypt";

// Convert date and time into PostgreSQL TIMESTAMPTZ
const bookingTimestamp = (dateParam, timeParam) =>
    `((${dateParam}::date + ${timeParam}::time)
      AT TIME ZONE current_setting('TIMEZONE'))`;


// 1. Employee dashboard
export const getDashboardData = async (employeeId) => {
    const query = `
        SELECT
            e.id,
            e.name,
            e.email,
            e.department,
            e.is_active,
            e.created_at,

            COUNT(rb.id) AS total_bookings,

            COUNT(rb.id) FILTER (
                WHERE rb.status = 'Confirmed'
                AND rb.start_time > CURRENT_TIMESTAMP
            ) AS upcoming_meetings,

            COUNT(rb.id) FILTER (
                WHERE rb.status = 'Completed'
            ) AS completed_meetings,

            COUNT(rb.id) FILTER (
                WHERE rb.status = 'Cancelled'
            ) AS cancelled_meetings

        FROM employees e

        LEFT JOIN room_bookings rb
            ON e.id = rb.employee_id

        WHERE e.id = $1

        GROUP BY
            e.id,
            e.name,
            e.email,
            e.department,
            e.is_active,
            e.created_at
    `;

    const result = await pool.query(query, [employeeId]);

    return result.rows[0];
};


// 2. Update employee profile
export const updateEmployeeProfile = async (employeeId, profileData) => {
    const { name, email, department } = profileData;

    const query = `
        UPDATE employees
        SET
            name = $1,
            email = $2,
            department = COALESCE($3, department)
        WHERE id = $4
        RETURNING id, name, email, department, is_active, created_at
    `;

    const result = await pool.query(query, [
        name,
        email,
        department ?? null,
        employeeId
    ]);

    return result.rows[0];
};


// 3. Get employee profile
export const getProfile = async (employeeId) => {
    const query = `
        SELECT
            id,
            name,
            email,
            department,
            is_active,
            created_at
        FROM employees
        WHERE id = $1
    `;

    const result = await pool.query(query, [employeeId]);

    return result.rows[0];
};


// 4. Search available rooms
export const searchAvailableRooms = async ({
    date,
    startTime,
    endTime,
    participants
}) => {
    const query = `
        SELECT
            mr.id,
            mr.name,
            mr.capacity,
            mr.location,
            mr.status
        FROM meeting_rooms mr

        WHERE mr.status = 'Available'
          AND mr.capacity >= $4

          AND NOT EXISTS (
              SELECT 1
              FROM room_bookings rb

              WHERE rb.room_id = mr.id
                AND rb.status IN ('Pending', 'Confirmed')

                AND rb.start_time < ${bookingTimestamp("$1", "$3")}
                AND rb.end_time > ${bookingTimestamp("$1", "$2")}
          )

        ORDER BY mr.capacity, mr.name
    `;

    const result = await pool.query(query, [
        date,
        startTime,
        endTime,
        participants
    ]);

    return result.rows;
};


// 5. Create a room booking

// 5. Create a room booking
export const createBooking = async ({
    employeeId,
    roomId,
    title,
    date,
    startTime,
    endTime,
    participants
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Step 1: Debug received IDs
        console.log("RECEIVED ROOM ID:", roomId);
        console.log("RECEIVED EMPLOYEE ID:", employeeId);

        // Step 2: Check and lock the selected room
        const roomResult = await client.query(
            `SELECT id, capacity, status
             FROM meeting_rooms
             WHERE id = $1
             FOR UPDATE`,
            [roomId]
        );

        console.log("ROOM QUERY RESULT:", roomResult.rows);
        console.log("ROOM ROW COUNT:", roomResult.rowCount);

        const room = roomResult.rows[0];

        console.log("ROOM RESULT:", room);
        console.log("ROOM STATUS:", room?.status);

        // Step 3: Validate room
        if (!room || room.status !== "Available") {
            throw new Error("Room not found or unavailable");
        }

        // Step 4: Check room capacity
        if (participants > room.capacity) {
            throw new Error("Participants exceed room capacity");
        }

        // Step 5: Check employee
        const employeeResult = await client.query(
            `SELECT id
             FROM employees
             WHERE id = $1
               AND is_active = TRUE`,
            [employeeId]
        );

        if (employeeResult.rowCount === 0) {
            throw new Error("Active employee not found");
        }

        // Step 6: Check overlapping bookings
        const overlap = await client.query(
            `SELECT id
             FROM room_bookings
             WHERE room_id = $1
               AND LOWER(status) IN ('pending', 'confirmed')
               AND start_time < ${bookingTimestamp("$2", "$4")}
               AND end_time > ${bookingTimestamp("$2", "$3")}
             LIMIT 1`,
            [roomId, date, startTime, endTime]
        );

        if (overlap.rowCount > 0) {
            const error =
                new Error("Room is already booked for this time");
            error.statusCode = 409;
            throw error;
        }

        // Step 7: Generate unique booking reference
        const reference = `MS-${crypto.randomBytes(8).toString("hex")}`;

        // Step 8: Insert booking
        const result = await client.query(
            `INSERT INTO room_bookings (
                reference,
                room_id,
                employee_id,
                title,
                start_time,
                end_time,
                participants
            )
            VALUES (
                $1, $2, $3, $4,
                ${bookingTimestamp("$5", "$6")},
                ${bookingTimestamp("$5", "$7")},
                $8
            )
            RETURNING *`,
            [
                reference,
                roomId,
                employeeId,
                title,
                date,
                startTime,
                endTime,
                participants
            ]
        );

        // Step 9: Commit transaction
        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        // Rollback if anything fails
        await client.query("ROLLBACK");

        console.error("CREATE BOOKING ERROR:", error);

        throw error;

    } finally {
        client.release();
    }
};


// 6. Get all bookings belonging to an employee
export const getMyBookings = async (employeeId, status) => {
    const query = `
        SELECT
            rb.id,
            rb.reference,
            rb.title,
            rb.start_time,
            rb.end_time,
            rb.participants,
            rb.status,
            mr.name AS room_name,
            mr.location

        FROM room_bookings rb

        INNER JOIN meeting_rooms mr
            ON rb.room_id = mr.id

        WHERE rb.employee_id = $1
          AND ($2::varchar IS NULL OR rb.status = $2)

        ORDER BY rb.start_time DESC
    `;

    const result = await pool.query(query, [
        employeeId,
        status || null
    ]);

    return result.rows;
};


// 7. Get individual booking details
// Matches controller: getBookingById(employeeId, bookingId)
export const getBookingById = async (employeeId, bookingId) => {
    const query = `
        SELECT
            rb.*,
            mr.name AS room_name,
            mr.location,
            mr.capacity

        FROM room_bookings rb

        INNER JOIN meeting_rooms mr
            ON rb.room_id = mr.id

        WHERE rb.employee_id = $1
          AND rb.id = $2
    `;

    const result = await pool.query(query, [
        employeeId,
        bookingId
    ]);

    return result.rows[0];
};


// 8. Reschedule booking
// Matches controller: rescheduleBooking(employeeId, bookingId, data)
export const rescheduleBooking = async (
    employeeId,
    bookingId,
    {
        date,
        startTime,
        endTime,
        participants
    }
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Find and lock employee's booking
        const bookingResult = await client.query(
            `SELECT *
             FROM room_bookings
             WHERE id = $1
               AND employee_id = $2
             FOR UPDATE`,
            [bookingId, employeeId]
        );

        const booking = bookingResult.rows[0];

        if (!booking) {
            throw new Error("Booking not found");
        }

        if (!["Pending", "Confirmed"].includes(booking.status)) {
            const error = new Error(
                "Only pending or confirmed bookings can be rescheduled"
            );
            error.statusCode = 409;
            throw error;
        }

        // Lock room and check its capacity
        const roomResult = await client.query(
            `SELECT id, capacity, status
             FROM meeting_rooms
             WHERE id = $1
             FOR UPDATE`,
            [booking.room_id]
        );

        const room = roomResult.rows[0];

        if (!room || room.status !== "Available") {
            throw new Error("Room is not available");
        }

        if (participants > room.capacity) {
            throw new Error("Participants exceed room capacity");
        }

        // Check overlapping bookings, excluding current booking
        const overlap = await client.query(
            `SELECT id
             FROM room_bookings
             WHERE room_id = $1
               AND id <> $2
               AND status IN ('Pending', 'Confirmed')
               AND start_time < ${bookingTimestamp("$3", "$5")}
               AND end_time > ${bookingTimestamp("$3", "$4")}
             LIMIT 1`,
            [booking.room_id, bookingId, date, startTime, endTime]
        );

        if (overlap.rows.length > 0) {
            throw new Error("Room is already booked for this time");
        }

        // Update booking
        const result = await client.query(
            `UPDATE room_bookings
             SET
                start_time = ${bookingTimestamp("$1", "$2")},
                end_time = ${bookingTimestamp("$1", "$3")},
                participants = $4,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $5
               AND employee_id = $6
             RETURNING *`,
            [
                date,
                startTime,
                endTime,
                participants,
                bookingId,
                employeeId
            ]
        );

        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};


// 9. Cancel booking
// Matches controller: cancelBooking(employeeId, bookingId)
export const cancelBooking = async (employeeId, bookingId) => {
    const query = `
        UPDATE room_bookings

        SET
            status = 'Cancelled',
            cancelled_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP

        WHERE id = $1
          AND employee_id = $2
          AND status IN ('Pending', 'Confirmed')

        RETURNING *
    `;

    const result = await pool.query(query, [
        bookingId,
        employeeId
    ]);

    return result.rows[0];
};


// 10. Administrator: list employees
export const getAllEmployees = async ({ search, status } = {}) => {
    const normalizedSearch =
        typeof search === "string" && search.trim()
            ? search.trim()
            : null;

    const query = `
        SELECT
            e.id,
            e.name,
            e.email,
            e.department,
            e.is_active,
            e.created_at,
            e.updated_at,
            u.id AS user_id,
            u.is_active AS account_is_active
        FROM employees e
        LEFT JOIN users u
            ON u.employee_id = e.id
        WHERE
            ($1::varchar IS NULL
                OR LOWER(e.name) LIKE LOWER('%' || $1 || '%')
                OR LOWER(e.email) LIKE LOWER('%' || $1 || '%'))
          AND (
            $2::varchar IS NULL
            OR ($2 = 'active' AND e.is_active = TRUE)
            OR ($2 = 'inactive' AND e.is_active = FALSE)
          )
        ORDER BY e.name, e.id
    `;

    const result = await pool.query(query, [
        normalizedSearch,
        status || null
    ]);

    return result.rows;
};


// 11. Administrator: get employee details
export const getEmployeeDetails = async (employeeId) => {
    const result = await pool.query(
        `SELECT
            e.id,
            e.name,
            e.email,
            e.department,
            e.is_active,
            e.created_at,
            e.updated_at,
            u.id AS user_id,
            u.is_active AS account_is_active
         FROM employees e
         LEFT JOIN users u
            ON u.employee_id = e.id
         WHERE e.id = $1`,
        [employeeId]
    );

    return result.rows[0];
};


// 12. Administrator: create employee and login account
export const createEmployeeAccount = async ({
    name,
    email,
    password,
    department
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const passwordHash = await bcrypt.hash(password, 10);

        const employeeResult = await client.query(
            `INSERT INTO employees (name, email, department, is_active)
             VALUES ($1, $2, $3, TRUE)
             RETURNING id, name, email, department, is_active, created_at, updated_at`,
            [name, email, department]
        );

        const employee = employeeResult.rows[0];

        const userResult = await client.query(
            `INSERT INTO users (
                employee_id,
                email,
                password_hash,
                is_active
             )
             VALUES ($1, $2, $3, TRUE)
             RETURNING id, employee_id, email, is_active, created_at, updated_at`,
            [employee.id, email, passwordHash]
        );

        const user = userResult.rows[0];

        const roleResult = await client.query(
            `SELECT id
             FROM roles
             WHERE name = 'Employee'
             LIMIT 1`
        );

        const employeeRole = roleResult.rows[0];

        if (!employeeRole) {
            throw new Error("Employee role is not configured");
        }

        await client.query(
            `INSERT INTO user_roles (user_id, role_id)
             VALUES ($1, $2)`,
            [user.id, employeeRole.id]
        );

        await client.query("COMMIT");

        return {
            ...employee,
            user_id: user.id,
            account_is_active: user.is_active
        };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// 13. Administrator: update employee and login email
export const updateEmployeeAccount = async (
    employeeId,
    { name, email, department }
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const employeeResult = await client.query(
            `UPDATE employees
             SET name = $1,
                 email = $2,
                 department = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4
             RETURNING id, name, email, department, is_active,
                       created_at, updated_at`,
            [name, email, department, employeeId]
        );

        const employee = employeeResult.rows[0];

        if (!employee) {
            await client.query("ROLLBACK");
            return null;
        }

        await client.query(
            `UPDATE users
             SET email = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE employee_id = $2`,
            [email, employeeId]
        );

        await client.query("COMMIT");
        return employee;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


// 14. Administrator: deactivate employee and login account
export const deactivateEmployeeAccount = async (employeeId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const employeeResult = await client.query(
            `UPDATE employees
             SET is_active = FALSE,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING id, name, email, department, is_active,
                       created_at, updated_at`,
            [employeeId]
        );

        const employee = employeeResult.rows[0];

        if (!employee) {
            await client.query("ROLLBACK");
            return null;
        }

        const userResult = await client.query(
            `UPDATE users
             SET is_active = FALSE,
                 updated_at = CURRENT_TIMESTAMP
             WHERE employee_id = $1
             RETURNING id, employee_id, email, is_active,
                       created_at, updated_at`,
            [employeeId]
        );

        await client.query("COMMIT");

        return {
            ...employee,
            user_id: userResult.rows[0]?.id ?? null,
            account_is_active:
                userResult.rows[0]?.is_active ?? false
        };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};
