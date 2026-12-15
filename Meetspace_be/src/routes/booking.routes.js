
import express from "express";
import {searchAvailableRooms,
    createBooking,
    getMyBookings,
    getBookingDetails,
    rescheduleBooking,
    cancelBooking} from "../controllers/booking.controller.js";

const router = express.Router();

// Search rooms
router.get("/rooms/availability", searchAvailableRooms);

// Create booking
router.post("/:employeeId", createBooking);

// Employee bookings
router.get("/:employeeId",getMyBookings);

// Booking details
router.get("/:employeeId/:bookingId", getBookingDetails);

// Reschedule
router.put("/:employeeId/:bookingId", rescheduleBooking);

// Cancel
router.patch("/:employeeId/:bookingId/cancel", cancelBooking);

export default router;
