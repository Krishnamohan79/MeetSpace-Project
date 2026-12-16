
import express from "express";
import {
    searchAvailableRooms,
    createBooking,
    getMyBookings,
    getBookingDetails,
    rescheduleBooking,
    cancelBooking
} from "../controllers/booking.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizePermissions } from "../middleware/authorize.middleware.js";

const router = express.Router();

// Search available rooms
router.get("/rooms/availability", authenticateToken, authorizePermissions("ROOM_VIEW"), searchAvailableRooms);

// Create booking
router.post("/:employeeId", authenticateToken, authorizePermissions("BOOKING_CREATE"), createBooking);

// View employee bookings
router.get("/:employeeId", authenticateToken, authorizePermissions("BOOKING_VIEW_OWN"), getMyBookings);

// View booking details
router.get("/:employeeId/:bookingId", authenticateToken, authorizePermissions("BOOKING_VIEW_OWN"), getBookingDetails);

// Reschedule booking
router.put("/:employeeId/:bookingId", authenticateToken, authorizePermissions("BOOKING_RESCHEDULE_OWN"), rescheduleBooking);

// Cancel booking
router.patch("/:employeeId/:bookingId/cancel", authenticateToken, authorizePermissions("BOOKING_CANCEL_OWN"), cancelBooking);

export default router;
