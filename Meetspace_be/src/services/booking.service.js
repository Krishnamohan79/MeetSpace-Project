import pool from '../config/db.js';
import {randomUUID} from 'crypto'; // Import the randomUUID function from the crypto module

// Generate booking reference
// unique booking reference for every reservation.
//example: MS-1A2B3C4D
const generateReference = () => {
  return `MS-${randomUUID().slice(0, 8).toUpperCase()}`;
};


// Search available rooms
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
      AND mr.capacity >= $1
      AND NOT EXISTS (
        SELECT 1
        FROM room_bookings rb
        WHERE rb.room_id = mr.id
          AND rb.status IN ('Pending', 'Confirmed')
          AND rb.start_time < ($2::date + $4::time)
          AND rb.end_time > ($2::date + $3::time)
      )
    ORDER BY mr.capacity ASC
  `;

  const result = await pool.query(query, [
    participants,
    date,
    startTime,
    endTime
  ]);

  return result.rows;
};

// Create booking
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

    // Lock room to prevent simultaneous booking attempts
    const roomResult = await client.query(
      `SELECT id, capacity, status
       FROM meeting_rooms
       WHERE id = $1
       FOR UPDATE`,
      [roomId]
    );

    const room = roomResult.rows[0];

    if (!room) {
      throw new Error("Room not found");
    }

    if (room.status !== "Available") {
      throw new Error("Room is under maintenance");
    }

    if (participants > room.capacity) {
      throw new Error("Participants exceed room capacity");
    }

    // Verify employee exists
    const employeeResult = await client.query(
      `SELECT id FROM employees WHERE id = $1`,
      [employeeId]
    );

    if (!employeeResult.rows.length) {
      throw new Error("Employee not found");
    }

    // Check overlapping bookings
    const conflictResult = await client.query(
  `SELECT id
   FROM room_bookings
   WHERE room_id = $1
     AND status IN ('Pending', 'Confirmed')
     AND start_time < ($2::date + $3::time)
     AND end_time > ($2::date + $4::time)
   LIMIT 1`,
  [
    roomId,
    date,
    endTime,
    startTime
  ]
);

    if (conflictResult.rows.length) {
      const error = new Error("Room is already booked for this time");
      error.statusCode = 409;
      throw error;
    }

    const reference = generateReference();

    const insertResult = await client.query(
      `INSERT INTO room_bookings
        (reference, room_id, employee_id, title,
         start_time, end_time, participants)
       VALUES
        ($1, $2, $3, $4,
         ($5::date + $6::time),
         ($5::date + $7::time),
         $8)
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

    await client.query("COMMIT");

    return insertResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Get employee bookings
export const getEmployeeBookings = async (employeeId, status) => {
  const query = `
    SELECT
      rb.*,
      mr.name AS room_name,
      mr.location AS room_location
    FROM room_bookings rb
    JOIN meeting_rooms mr ON mr.id = rb.room_id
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

// Get booking details
export const getBookingById = async (employeeId, bookingId) => {
  const query = `
    SELECT
      rb.*,
      mr.name AS room_name,
      mr.location AS room_location,
      mr.capacity AS room_capacity
    FROM room_bookings rb
    JOIN meeting_rooms mr ON mr.id = rb.room_id
    WHERE rb.id = $1
      AND rb.employee_id = $2
  `;

  const result = await pool.query(query, [
    bookingId,
    employeeId
  ]);

  return result.rows[0];
};

// Reschedule booking
export const rescheduleBooking = async (
  employeeId,
  bookingId,
  { date, startTime, endTime, participants }
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT *
       FROM room_bookings
       WHERE id = $1 AND employee_id = $2
       FOR UPDATE`,
      [bookingId, employeeId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (!["Pending", "Confirmed"].includes(booking.status)) {
      throw new Error("This booking cannot be rescheduled");
    }

    const roomResult = await client.query(
      `SELECT capacity, status
       FROM meeting_rooms
       WHERE id = $1
       FOR UPDATE`,
      [booking.room_id]
    );

    const room = roomResult.rows[0];

    if (!room || room.status !== "Available") {
      throw new Error("Room is unavailable");
    }

    if (participants > room.capacity) {
      throw new Error("Participants exceed room capacity");
    }
const conflictResult = await client.query(
  `SELECT id
   FROM room_bookings
   WHERE room_id = $1
     AND id <> $2
     AND status IN ('Pending', 'Confirmed')
     AND start_time < ($3::date + $5::time)
     AND end_time > ($3::date + $4::time)
   LIMIT 1`,
  [
    booking.room_id,
    bookingId,
    date,
    startTime,
    endTime
  ]
);

    if (conflictResult.rows.length) {
      throw new Error("Room is already booked for this time");
    }

    const result = await client.query(
      `UPDATE room_bookings
       SET start_time = ($1::date + $2::time),
           end_time = ($1::date + $3::time),
           participants = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 AND employee_id = $6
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

// Cancel booking
export const cancelBooking = async (employeeId, bookingId) => {
 const query = `
  UPDATE room_bookings
  SET status = 'Cancelled',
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


// Administrator: list all bookings
export const getAllBookings = async ({
  status,
  search,
  employeeId,
  roomId,
  fromDate,
  toDate
} = {}) => {
  const query = `
    SELECT
      rb.id,
      rb.reference,
      rb.title,
      rb.start_time,
      rb.end_time,
      rb.participants,
      rb.status,
      rb.created_at,
      rb.updated_at,
      rb.cancelled_at,
      rb.employee_id,
      e.name AS employee_name,
      e.email AS employee_email,
      rb.room_id,
      mr.name AS room_name,
      mr.location AS room_location,
      mr.capacity AS room_capacity
    FROM room_bookings rb
    JOIN employees e ON e.id = rb.employee_id
    JOIN meeting_rooms mr ON mr.id = rb.room_id
    WHERE ($1::varchar IS NULL OR rb.status = $1)
      AND (
        $2::varchar IS NULL
        OR LOWER(rb.reference) LIKE LOWER('%' || $2 || '%')
        OR LOWER(rb.title) LIKE LOWER('%' || $2 || '%')
      )
      AND ($3::integer IS NULL OR rb.employee_id = $3)
      AND ($4::integer IS NULL OR rb.room_id = $4)
      AND ($5::date IS NULL OR rb.start_time::date >= $5::date)
      AND ($6::date IS NULL OR rb.start_time::date <= $6::date)
    ORDER BY rb.start_time DESC
  `;

  const result = await pool.query(query, [
    status || null,
    search || null,
    employeeId || null,
    roomId || null,
    fromDate || null,
    toDate || null
  ]);

  return result.rows;
};


// Administrator: complete booking details
export const getAllBookingById = async (bookingId) => {
  const result = await pool.query(
    `SELECT
      rb.*,
      e.name AS employee_name,
      e.email AS employee_email,
      e.department AS employee_department,
      mr.name AS room_name,
      mr.location AS room_location,
      mr.capacity AS room_capacity
     FROM room_bookings rb
     JOIN employees e ON e.id = rb.employee_id
     JOIN meeting_rooms mr ON mr.id = rb.room_id
     WHERE rb.id = $1`,
    [bookingId]
  );

  return result.rows[0];
};


// Administrator: validate and update status
export const updateAllBookingStatus = async (bookingId, nextStatus) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT *
       FROM room_bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      await client.query("ROLLBACK");
      return { notFound: true };
    }

    if (["Cancelled", "Completed"].includes(booking.status)) {
      await client.query("ROLLBACK");
      return { invalidTransition: true };
    }

    const allowedTransitions = {
      Pending: ["Confirmed", "Cancelled"],
      Confirmed: ["Cancelled", "Completed"]
    };

    if (!allowedTransitions[booking.status]?.includes(nextStatus)) {
      await client.query("ROLLBACK");
      return { invalidTransition: true };
    }

    if (nextStatus === "Completed" && booking.end_time > new Date()) {
      await client.query("ROLLBACK");
      return { invalidTransition: true };
    }

    if (["Confirmed", "Cancelled"].includes(nextStatus)) {
      const roomResult = await client.query(
        `SELECT status
         FROM meeting_rooms
         WHERE id = $1
         FOR SHARE`,
        [booking.room_id]
      );

      if (
        nextStatus === "Confirmed" &&
        roomResult.rows[0]?.status !== "Available"
      ) {
        await client.query("ROLLBACK");
        return { roomUnavailable: true };
      }
    }

    if (nextStatus === "Confirmed") {
      const conflict = await client.query(
        `SELECT id
         FROM room_bookings
         WHERE room_id = $1
           AND id <> $2
           AND status IN ('Pending', 'Confirmed')
           AND start_time < $4
           AND end_time > $3
         LIMIT 1`,
        [booking.room_id, bookingId, booking.start_time, booking.end_time]
      );

      if (conflict.rows.length) {
        await client.query("ROLLBACK");
        return { conflict: true };
      }
    }

    const result = await client.query(
      `UPDATE room_bookings
       SET status = $1::varchar,
           cancelled_at = CASE WHEN $1::varchar = 'Cancelled'
                               THEN CURRENT_TIMESTAMP
                               ELSE cancelled_at
                          END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [nextStatus, bookingId]
    );

    await client.query("COMMIT");
    return { booking: result.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Administrator: reschedule booking
export const rescheduleAllBooking = async (
  bookingId,
  { date, startTime, endTime, participants }
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT *
       FROM room_bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      await client.query("ROLLBACK");
      return { notFound: true };
    }

    if (!["Pending", "Confirmed"].includes(booking.status)) {
      await client.query("ROLLBACK");
      return { invalidTransition: true };
    }

    const roomResult = await client.query(
      `SELECT id, capacity, status
       FROM meeting_rooms
       WHERE id = $1
       FOR UPDATE`,
      [booking.room_id]
    );

    const room = roomResult.rows[0];

    if (!room || room.status !== "Available") {
      await client.query("ROLLBACK");
      return { roomUnavailable: true };
    }

    if (participants > room.capacity) {
      await client.query("ROLLBACK");
      return { capacityExceeded: true };
    }

    const conflict = await client.query(
      `SELECT id
       FROM room_bookings
       WHERE room_id = $1
         AND id <> $2
         AND status IN ('Pending', 'Confirmed')
         AND start_time < ($3::date + $5::time)
         AND end_time > ($3::date + $4::time)
       LIMIT 1`,
      [booking.room_id, bookingId, date, startTime, endTime]
    );

    if (conflict.rows.length) {
      await client.query("ROLLBACK");
      return { conflict: true };
    }

    const result = await client.query(
      `UPDATE room_bookings
       SET start_time = ($1::date + $2::time),
           end_time = ($1::date + $3::time),
           participants = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [date, startTime, endTime, participants, bookingId]
    );

    await client.query("COMMIT");
    return { booking: result.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Administrator: cancel booking
export const cancelAllBooking = async (bookingId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE room_bookings
       SET status = 'Cancelled',
           cancelled_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
         AND status IN ('Pending', 'Confirmed')
       RETURNING *`,
      [bookingId]
    );

    if (!result.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};