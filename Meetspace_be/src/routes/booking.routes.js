
import express from "express";
import {
    searchAvailableRooms,
    createBooking,
    getMyBookings,
    getBookingDetails,
    rescheduleBooking,
    cancelBooking,
    getAdminBookings,
    getAdminBookingDetails,
    updateAdminBookingStatus,
    rescheduleAdminBooking,
    cancelAdminBooking
} from "../controllers/booking.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";
import {
    authorizeRoles,
    authorizePermissions
} from "../middleware/authorize.middleware.js";

const router = express.Router();

// Search available rooms
router.get("/rooms/availability", authenticateToken, authorizePermissions("ROOM_VIEW"), searchAvailableRooms);

// Administrator routes must be registered before /:employeeId routes
router.get(
    "/admin",
    authenticateToken,
    authorizeRoles("Administrator", "Facilities Manager"),
    authorizePermissions("BOOKING_VIEW_ALL"),
    getAdminBookings
);

router.get(
    "/admin/:bookingId",
    authenticateToken,
    authorizeRoles("Administrator", "Facilities Manager"),
    authorizePermissions("BOOKING_VIEW_ALL"),
    getAdminBookingDetails
);

router.patch(
    "/admin/:bookingId/status",
    authenticateToken,
    authorizeRoles("Administrator", "Facilities Manager"),
    authorizePermissions("BOOKING_MANAGE_ALL"),
    updateAdminBookingStatus
);

router.patch(
    "/admin/:bookingId/reschedule",
    authenticateToken,
    authorizeRoles("Administrator", "Facilities Manager"),
    authorizePermissions("BOOKING_MANAGE_ALL"),
    rescheduleAdminBooking
);

router.patch(
    "/admin/:bookingId/cancel",
    authenticateToken,
    authorizeRoles("Administrator", "Facilities Manager"),
    authorizePermissions("BOOKING_MANAGE_ALL"),
    cancelAdminBooking
);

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
