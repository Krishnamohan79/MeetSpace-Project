import express from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import {
  authorizeRoles,
  authorizePermissions
} from "../middleware/authorize.middleware.js";
import {
  listPermissions,
  getPermission
} from "../controllers/access.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("PERMISSION_VIEW"),
  listPermissions
);

router.get(
  "/:permissionId",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("PERMISSION_VIEW"),
  getPermission
);

export default router;
