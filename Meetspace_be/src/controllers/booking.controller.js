
import * as BookingService from "../services/booking.service.js";

// Validate positive integer ID
const isValidId = (id) => {
  return Number.isInteger(Number(id)) && Number(id) > 0;
};

// Verify logged-in employee access
const verifyEmployeeAccess = (req, res, employeeId) => {
  if (!req.user || req.user.employeeId !== employeeId) {
    res.status(403).json({
      success: false,
      message: "You cannot access another employee's bookings"
    });
    return false;
  }

  return true;
};

// Validate date and time
const isValidBookingTime = (date, startTime, endTime) => {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

  if (
    typeof date !== "string" ||
    !datePattern.test(date) ||
    typeof startTime !== "string" ||
    !timePattern.test(startTime) ||
    typeof endTime !== "string" ||
    !timePattern.test(endTime)
  ) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return false;
  }

  return (
    endTime.slice(0, 5) > startTime.slice(0, 5) &&
    date >= new Date().toISOString().slice(0, 10)
  );
};

// Search available rooms
export const searchAvailableRooms = async (req, res, next) => {
  try {
    const { date, startTime, endTime, participants } = req.query;
    const count = Number(participants);

    if (
      !isValidBookingTime(date, startTime, endTime) ||
      !Number.isInteger(count) ||
      count < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid search date, time or participants"
      });
    }

    const rooms = await BookingService.searchAvailableRooms({
      date,
      startTime,
      endTime,
      participants: count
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

// Create booking
export const createBooking = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);

    if (!isValidId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const {
  roomId,
  title,
  date,
  startTime,
  endTime,
  participants
} = req.body || {};

    const count = Number(participants);

    if (
      !isValidId(roomId) ||
      typeof title !== "string" ||
      !title.trim() ||
      !isValidBookingTime(date, startTime, endTime) ||
      !Number.isInteger(count) ||
      count < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking details"
      });
    }

    const booking = await BookingService.createBooking({
      employeeId,
      roomId: Number(roomId),
      title: title.trim(),
      date,
      startTime,
      endTime,
      participants: count
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// Get employee bookings
export const getMyBookings = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const { status } = req.query;

    if (!isValidId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Cancelled",
      "Completed"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    const bookings = await BookingService.getEmployeeBookings(
      employeeId,
      status
    );

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// Booking details
export const getBookingDetails = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const bookingId = Number(req.params.bookingId);

    if (!isValidId(employeeId) || !isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee or booking ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const booking = await BookingService.getBookingById(
      employeeId,
      bookingId
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// Reschedule booking
export const rescheduleBooking = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const bookingId = Number(req.params.bookingId);

    if (!isValidId(employeeId) || !isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee or booking ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const { date, startTime, endTime, participants } = req.body;
    const count = Number(participants);

    if (
      !isValidBookingTime(date, startTime, endTime) ||
      !Number.isInteger(count) ||
      count < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid rescheduling details"
      });
    }

    const booking = await BookingService.rescheduleBooking(
      employeeId,
      bookingId,
      {
        date,
        startTime,
        endTime,
        participants: count
      }
    );

    res.status(200).json({
      success: true,
      message: "Booking rescheduled successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// Cancel booking
export const cancelBooking = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const bookingId = Number(req.params.bookingId);

    if (!isValidId(employeeId) || !isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee or booking ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const booking = await BookingService.cancelBooking(
      employeeId,
      bookingId
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or cannot be cancelled"
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
