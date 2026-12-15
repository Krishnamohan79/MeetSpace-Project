
import express from "express";

import {getDashboard,
    getProfile,
    updateProfile,
    searchAvailableRooms,
    createBooking,
    getMyBookings,
    getBookingDetails,
    rescheduleBooking,
    cancelBooking
} from "../controllers/employee.controller.js";

// import { authenticateToken } from "../middleware/auth.middleware.js";
// import { authorizeRole } from "../middleware/authorize.middleware.js";

const router = express.Router();

// All employee APIs require authentication and Employee role
// router.use(authenticateToken);
// router.use(authorizeRole("Employee"));

// Employee dashboard
router.get("/dashboard/:employeeId", getDashboard);

// Employee profile
router.get("/profile/:employeeId", getProfile);
router.put("/profile/:employeeId", updateProfile);

// Search available rooms
router.get("/rooms/available", searchAvailableRooms);

// Create booking
router.post("/:employeeId/bookings", createBooking);

// View employee bookings
router.get("/:employeeId/bookings", getMyBookings);

// View individual booking
router.get("/:employeeId/bookings/:bookingId", getBookingDetails);

// Reschedule booking
router.patch(
  "/:employeeId/bookings/:bookingId/reschedule",
  rescheduleBooking
);

// Cancel booking
router.patch(
  "/:employeeId/bookings/:bookingId/cancel",
  cancelBooking
);
export default router;
