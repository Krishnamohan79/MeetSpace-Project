
import pool from "../config/db.js";

// Get all rooms
export const getAllRooms = async ({ status, minCapacity } = {}) => {
  const query = `
    SELECT id, name, capacity, location, status, created_at
    FROM meeting_rooms
    WHERE ($1::varchar IS NULL OR status = $1)
      AND ($2::integer IS NULL OR capacity >= $2)
    ORDER BY id
  `;

  const result = await pool.query(query, [
    status || null,
    minCapacity || null
  ]);

  return result.rows;
};

// Get room by ID
export const getRoomById = async (roomId) => {
  const result = await pool.query(
    `SELECT id, name, capacity, location, status, created_at
     FROM meeting_rooms
     WHERE id = $1`,
    [roomId]
  );

  return result.rows[0];
};

// Create room
export const createRoom = async ({
  name,
  capacity,
  location,
  status
}) => {
  const result = await pool.query(
    `INSERT INTO meeting_rooms
      (name, capacity, location, status)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, capacity, location, status]
  );

  return result.rows[0];
};

// Update room
export const updateRoom = async (
  roomId,
  { name, capacity, location, status }
) => {
  const result = await pool.query(
    `UPDATE meeting_rooms
     SET name = $1,
         capacity = $2,
         location = $3,
         status = $4
     WHERE id = $5
     RETURNING *`,
    [name, capacity, location, status, roomId]
  );

  return result.rows[0];
};


 // Delete room
export const deleteRoom = async (roomId) => {
  // Check existing bookings
  const bookingCheck = await pool.query(
    `SELECT id
     FROM room_bookings
     WHERE room_id = $1
     LIMIT 1`,
    [roomId]
  );

  // Prevent deletion if bookings exist
  if (bookingCheck.rows.length > 0) {
    const error = new Error(
      "Cannot delete this room because bookings are associated with it"
    );
    error.statusCode = 409;
    throw error;
  }

  // Delete room if no bookings exist
  const result = await pool.query(
    `DELETE FROM meeting_rooms
     WHERE id = $1
     RETURNING id`,
    [roomId]
  );

  return result.rows[0];
};


// Check room availability
export const checkRoomAvailability = async ({
  roomId,
  date,
  startTime,
  endTime,
  participants
}) => {
  const result = await pool.query(
    `SELECT
       mr.id,
       mr.name,
       mr.capacity,
       mr.location,
       mr.status,
       NOT EXISTS (
         SELECT 1
         FROM room_bookings rb
         WHERE rb.room_id = mr.id
           AND rb.status IN ('Pending', 'Confirmed')
           AND rb.start_time < ($3::date + $5::time)
           AND rb.end_time > ($3::date + $4::time)
       ) AS available
     FROM meeting_rooms mr
     WHERE mr.id = $1
       AND mr.status = 'Available'
       AND mr.capacity >= $2`,
    [roomId, participants, date, startTime, endTime]
  );

  return result.rows[0];
};
