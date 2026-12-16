
import * as DashboardService from "../services/dashboard.service.js";

// Get Employee Dashboard
export const getEmployeeDashboard = async (req, res, next) => {
  try {
    const employeeId = req.user.employeeId;

    // Validate employee ID
    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    // Get dashboard statistics
    const dashboard =
      await DashboardService.getEmployeeDashboard(employeeId);

    // Convert PostgreSQL count strings into numbers
    const data = {
      totalBookings: Number(dashboard.totalBookings),
      upcomingMeetings: Number(dashboard.upcomingMeetings),
      completedMeetings: Number(dashboard.completedMeetings),
      cancelledMeetings: Number(dashboard.cancelledMeetings)
    };

    res.status(200).json({
      success: true,
      data
    });

  } catch (error) {
    next(error);
  }
};


// 2. Admin Dashboard
export const getAdminDashboard = async (req, res, next) => {
  try {
    const dashboard =
      await DashboardService.getAdminDashboard();

    const data = {
      totalEmployees: Number(dashboard.totalEmployees),
      activeEmployees: Number(dashboard.activeEmployees),
      totalRooms: Number(dashboard.totalRooms),
      totalBookings: Number(dashboard.totalBookings),
      upcomingMeetings: Number(dashboard.upcomingMeetings),
      completedMeetings: Number(dashboard.completedMeetings),
      cancelledMeetings: Number(dashboard.cancelledMeetings)
    };

    res.status(200).json({
      success: true,
      data
    });

  } catch (error) {
    next(error);
  }
};


// 3. Facilities Dashboard
export const getFacilitiesDashboard = async (req, res, next) => {
  try {
    const dashboard =
      await DashboardService.getFacilitiesDashboard();

    const data = {
      totalRooms: Number(dashboard.totalRooms),
      availableRooms: Number(dashboard.availableRooms),
      maintenanceRooms: Number(dashboard.maintenanceRooms),
      upcomingMeetings: Number(dashboard.upcomingMeetings),
      todayBookings: Number(dashboard.todayBookings),
      pendingBookings: Number(dashboard.pendingBookings)
    };

    res.status(200).json({
      success: true,
      data
    });

  } catch (error) {
    next(error);
  }
};
