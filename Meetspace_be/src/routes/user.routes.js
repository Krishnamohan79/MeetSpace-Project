import express from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import {
  authorizeRoles,
  authorizePermissions
} from "../middleware/authorize.middleware.js";
import {
  listUsers,
  getUser,
  createUser,
  createUserWithPermissions,
  updateUser,
  deactivateUser,
  assignUserRoles
} from "../controllers/access.controller.js";

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("USER_VIEW"),
  listUsers
);

router.post(
  "/",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("USER_CREATE"),
  createUser
);

router.post(
  "/with-permissions",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("USER_CREATE", "PERMISSION_ASSIGN"),
  createUserWithPermissions
);

router.get(
  "/:userId",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("USER_VIEW"),
  getUser
);

router.put(
  "/:userId",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("USER_UPDATE"),
  updateUser
);

router.patch(
  "/:userId/deactivate",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("USER_DEACTIVATE"),
  deactivateUser
);

router.patch(
  "/:userId/roles",
  authenticateToken,
  authorizeRoles("Administrator"),
  authorizePermissions("ROLE_ASSIGN"),
  assignUserRoles
);

export default router;
