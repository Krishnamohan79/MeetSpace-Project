import express from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import {
  authorizeRoles,
  authorizePermissions
} from "../middleware/authorize.middleware.js";
import {
  listRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  assignRolePermissions
} from "../controllers/access.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("ROLE_VIEW"),
  listRoles
);

router.post(
  "/",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("ROLE_CREATE"),
  createRole
);

router.get(
  "/:roleId",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("ROLE_VIEW"),
  getRole
);

router.put(
  "/:roleId",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("ROLE_UPDATE"),
  updateRole
);

router.delete(
  "/:roleId",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("ROLE_DELETE"),
  deleteRole
);

router.patch(
  "/:roleId/permissions",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("PERMISSION_ASSIGN"),
  assignRolePermissions
);

export default router;
