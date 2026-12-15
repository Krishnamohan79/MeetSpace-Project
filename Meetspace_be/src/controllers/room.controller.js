
import * as RoomService from "../services/room.service.js";

const isValidId = (id) =>
  Number.isInteger(Number(id)) && Number(id) > 0;

const validStatuses = ["Available", "Maintenance"];

const validateRoom = ({ name, capacity, location, status }) => {
  return (
    typeof name === "string" &&
    name.trim() &&
    Number.isInteger(Number(capacity)) &&
    Number(capacity) > 0 &&
    typeof location === "string" &&
    location.trim() &&
    validStatuses.includes(status)
  );
};

// Get all rooms
export const getAllRooms = async (req, res, next) => {
  try {
    const { status, minCapacity } = req.query;

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room status"
      });
    }

    if (
      minCapacity !== undefined &&
      (!Number.isInteger(Number(minCapacity)) ||
        Number(minCapacity) < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid minimum capacity"
      });
    }

    const rooms = await RoomService.getAllRooms({
      status,
      minCapacity:
        minCapacity !== undefined ? Number(minCapacity) : null
    });

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};

// Get room by ID
export const getRoomById = async (req, res, next) => {
  try {
    const roomId = Number(req.params.roomId);

    if (!isValidId(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID"
      });
    }

    const room = await RoomService.getRoomById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    next(error);
  }
};

// Create room
export const createRoom = async (req, res, next) => {
  try {
    const { name, capacity, location, status } = req.body;

    if (!validateRoom({ name, capacity, location, status })) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid room details"
      });
    }

    const room = await RoomService.createRoom({
      name: name.trim(),
      capacity: Number(capacity),
      location: location.trim(),
      status
    });

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room
    });
  } catch (error) {
    next(error);
  }
};

// Update room
export const updateRoom = async (req, res, next) => {
  try {
    const roomId = Number(req.params.roomId);

    if (!isValidId(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID"
      });
    }

    const { name, capacity, location, status } = req.body;

    if (!validateRoom({ name, capacity, location, status })) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid room details"
      });
    }

    const room = await RoomService.updateRoom(roomId, {
      name: name.trim(),
      capacity: Number(capacity),
      location: location.trim(),
      status
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: room
    });
  } catch (error) {
    next(error);
  }
};

// Delete room
export const deleteRoom = async (req, res, next) => {
  try {
    const roomId = Number(req.params.roomId);

    if (!isValidId(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID"
      });
    }

    const room = await RoomService.deleteRoom(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Room deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// Check availability
export const checkAvailability = async (req, res, next) => {
  try {
    const {
      roomId,
      date,
      startTime,
      endTime,
      participants
    } = req.query;

    const count = Number(participants);

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !isValidId(roomId) ||
      !datePattern.test(date || "") ||
      !timePattern.test(startTime || "") ||
      !timePattern.test(endTime || "") ||
      endTime.slice(0, 5) <= startTime.slice(0, 5) ||
      !Number.isInteger(count) ||
      count < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability search details"
      });
    }

    const availability =
      await RoomService.checkRoomAvailability({
        roomId: Number(roomId),
        date,
        startTime,
        endTime,
        participants: count
      });

    if (!availability) {
      return res.status(404).json({
        success: true,
        message: "Room not found, unavailable or capacity insufficient"
      });
    }

    res.status(200).json({
      success: true,
      data: availability
    });
  } catch (error) {
    next(error);
  }
};
