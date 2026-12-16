import express from "express";
import {
  getEmployeeDashboard,
  getAdminDashboard,
  getFacilitiesDashboard
} from "../controllers/dashboard.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/authorize.middleware.js";

const router = express.Router();

// Employee Dashboard
router.get("/employee", authenticateToken, authorizeRoles("Employee"), getEmployeeDashboard);

// Admin Dashboard
router.get("/admin", authenticateToken, authorizeRoles("Administrator"), getAdminDashboard);

// Facilities Dashboard
router.get("/facilities", authenticateToken, authorizeRoles("Facilities Manager"), getFacilitiesDashboard);

export default router;