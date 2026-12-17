
import express from "express";

import {
    getDashboard,
    getProfile,
    updateProfile,
    searchAvailableRooms,
    createBooking,
    getMyBookings,
    getBookingDetails,
    rescheduleBooking,
    cancelBooking,
    listEmployees,
    getEmployeeDetails,
    createEmployee,
    updateEmployee,
    deactivateEmployee
} from "../controllers/employee.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";
import {
    authorizeRoles,
    authorizePermissions
} from "../middleware/authorize.middleware.js";

const router = express.Router();

// Administrator employee-management APIs
router.get(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    authorizePermissions("EMPLOYEE_VIEW"),
    listEmployees
);

router.get(
    "/:employeeId",
    authenticateToken,
    authorizeRoles("Administrator"),
    authorizePermissions("EMPLOYEE_VIEW"),
    getEmployeeDetails
);

router.post(
    "/",
    authenticateToken,
    authorizeRoles("Administrator"),
    authorizePermissions("EMPLOYEE_CREATE"),
    createEmployee
);

router.put(
    "/:employeeId",
    authenticateToken,
    authorizeRoles("Administrator"),
    authorizePermissions("EMPLOYEE_UPDATE"),
    updateEmployee
);

router.patch(
    "/:employeeId/deactivate",
    authenticateToken,
    authorizeRoles("Administrator"),
    authorizePermissions("EMPLOYEE_DELETE"),
    deactivateEmployee
);

// All employee APIs require authentication and Employee role
router.use(authenticateToken);
router.use(authorizeRoles("Employee"));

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
router.patch("/:employeeId/bookings/:bookingId/reschedule", rescheduleBooking);

// Cancel booking
router.patch("/:employeeId/bookings/:bookingId/cancel", cancelBooking);

export default router;
