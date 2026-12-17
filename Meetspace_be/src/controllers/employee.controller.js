
import * as EmployeeService from "../services/employee.service.js";

// Validate positive integer IDs
const isValidId = (id) => {
  return Number.isInteger(Number(id)) && Number(id) > 0;
};

const isValidEmail = (email) =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

// Verify employee ownership using the JWT
const verifyEmployeeAccess = (req, res, employeeId) => {
  if (!req.user || req.user.employeeId !== employeeId) {
    res.status(403).json({
      success: false,
      message: "You cannot access another employee's information"
    });

    return false;
  }

  return true;
};

// Administrator: list employees
export const listEmployees = async (req, res, next) => {
  try {
    const { search, status } = req.query;

    if (
      status &&
      !["active", "inactive"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive"
      });
    }

    const employees = await EmployeeService.getAllEmployees({
      search,
      status
    });

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    next(error);
  }
};

// Administrator: view employee details
export const getEmployeeDetails = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);

    if (!isValidId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    const employee =
      await EmployeeService.getEmployeeDetails(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// Administrator: create employee and login account
export const createEmployee = async (req, res, next) => {
  try {
    const { name, email, password, department } = req.body || {};
    const normalizedName =
      typeof name === "string" ? name.trim() : "";
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedDepartment =
      typeof department === "string" ? department.trim() : "";

    if (
      !normalizedName ||
      !isValidEmail(normalizedEmail) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, valid email and a password of at least 8 characters are required"
      });
    }

    const employee = await EmployeeService.createEmployeeAccount({
      name: normalizedName,
      email: normalizedEmail,
      password,
      department: normalizedDepartment || null
    });

    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: employee
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This email is already in use"
      });
    }

    next(error);
  }
};

// Administrator: update employee and login email
export const updateEmployee = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const { name, email, department } = req.body || {};
    const normalizedName =
      typeof name === "string" ? name.trim() : "";
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedDepartment =
      typeof department === "string" ? department.trim() : "";

    if (!isValidId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    if (!normalizedName || !isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Name and a valid email are required"
      });
    }

    const employee = await EmployeeService.updateEmployeeAccount(
      employeeId,
      {
        name: normalizedName,
        email: normalizedEmail,
        department: normalizedDepartment || null
      }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This email is already in use"
      });
    }

    next(error);
  }
};

// Administrator: deactivate employee and login account
export const deactivateEmployee = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);

    if (!isValidId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    if (req.user.employeeId === employeeId) {
      return res.status(403).json({
        success: false,
        message: "You cannot deactivate your own account"
      });
    }

    const employee =
      await EmployeeService.deactivateEmployeeAccount(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee and login account deactivated successfully",
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// Validate date format and time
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

  const start = startTime.slice(0, 5);
  const end = endTime.slice(0, 5);

  return end > start && date >= new Date().toISOString().slice(0, 10);
};

// Get employee profile
export const getProfile = async (req, res, next) => {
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

    const profile = await EmployeeService.getProfile(employeeId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// Update employee profile
export const updateProfile = async (req, res, next) => {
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

    const { name, email } = req.body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required"
      });
    }

    const updatedProfile =
      await EmployeeService.updateEmployeeProfile(employeeId, {
        name: name.trim(),
        email: email.trim()
      });

    if (!updatedProfile) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedProfile
    });
  } catch (error) {
    next(error);
  }
};

// Employee dashboard
export const getDashboard = async (req, res, next) => {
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

    const dashboard = await EmployeeService.getDashboardData(employeeId);

    if (!dashboard) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    next(error);
  }
};

// Search available rooms
export const searchAvailableRooms = async (req, res, next) => {
  try {
    const { date, startTime, endTime, participants } = req.query;
    const participantCount = Number(participants);

    if (
      !isValidBookingTime(date, startTime, endTime) ||
      !Number.isInteger(participantCount) ||
      participantCount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date, time or participant count"
      });
    }

    const rooms = await EmployeeService.searchAvailableRooms({
      date,
      startTime,
      endTime,
      participants: participantCount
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

// Create room booking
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

    const participantCount = Number(participants);

    if (
      !isValidId(roomId) ||
      typeof title !== "string" ||
      !title.trim() ||
      !isValidBookingTime(date, startTime, endTime) ||
      !Number.isInteger(participantCount) ||
      participantCount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid booking details"
      });
    }

    const booking = await EmployeeService.createBooking({
      employeeId,
      roomId: Number(roomId),
      title: title.trim(),
      date,
      startTime,
      endTime,
      participants: participantCount
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking
    });
  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);
    next(error);
  }
};

// Get employee bookings
export const getMyBookings = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const { status } = req.query;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Cancelled",
      "Completed"
    ];

    if (!isValidId(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    const bookings = await EmployeeService.getMyBookings(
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

// Get booking details
export const getBookingDetails = async (req, res, next) => {
  try {
    const employeeId = Number(req.params.employeeId);
    const { bookingId } = req.params;

    if (!isValidId(employeeId) || !isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID or booking ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const booking = await EmployeeService.getBookingById(
      employeeId,
      Number(bookingId)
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
    const { bookingId } = req.params;

    if (!isValidId(employeeId) || !isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID or booking ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const { date, startTime, endTime, participants } = req.body || {};
    const participantCount = Number(participants);

    if (
      !isValidBookingTime(date, startTime, endTime) ||
      !Number.isInteger(participantCount) ||
      participantCount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid rescheduling details"
      });
    }

    const booking = await EmployeeService.rescheduleBooking(
      employeeId,
      Number(bookingId),
      {
        date,
        startTime,
        endTime,
        participants: participantCount
      }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or cannot be rescheduled"
      });
    }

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
    const { bookingId } = req.params;

    if (!isValidId(employeeId) || !isValidId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID or booking ID"
      });
    }

    if (!verifyEmployeeAccess(req, res, employeeId)) {
      return;
    }

    const booking = await EmployeeService.cancelBooking(
      employeeId,
      Number(bookingId)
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
