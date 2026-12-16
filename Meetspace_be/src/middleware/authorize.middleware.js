
import pool from "../config/db.js";

// 1. Check user roles
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Authentication middleware must run first
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const hasRole = req.user.roles.some(role =>
        allowedRoles.includes(role)
      );

      if (!hasRole) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource"
        });
      }

      next();

    } catch (error) {
      next(error);
    }
  };
};

// 2. Check user permissions
export const authorizePermissions = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      // Get permissions from database
      const result = await pool.query(
        `SELECT DISTINCT p.code
         FROM user_roles ur
         INNER JOIN role_permissions rp
           ON rp.role_id = ur.role_id
         INNER JOIN permissions p
           ON p.id = rp.permission_id
         WHERE ur.user_id = $1`,
        [req.user.userId]
      );

      const userPermissions = result.rows.map(
        row => row.code
      );

      const hasPermission = requiredPermissions.every(
        permission => userPermissions.includes(permission)
      );

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "You do not have the required permission"
        });
      }

      next();

    } catch (error) {
      next(error);
    }
  };
};
