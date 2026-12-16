
import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Login user
export const loginUser = async ({ email, password }) => {

  // 1. Find user and employee details
  const userResult = await pool.query(
    `SELECT
       u.id,
       u.employee_id,
       u.email,
       u.password_hash,
       u.is_active,
       e.name,
       e.is_active AS employee_is_active
     FROM users u
     INNER JOIN employees e
       ON e.id = u.employee_id
     WHERE LOWER(u.email) = LOWER($1)
     LIMIT 1`,
    [email]
  );

  const user = userResult.rows[0];

  // 2. Check whether user exists
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 3. Check whether account is active
  if (!user.is_active || !user.employee_is_active) {
    const error = new Error("Your account is inactive");
    error.statusCode = 403;
    throw error;
  }

  // 4. Compare entered password with stored bcrypt hash
  const passwordMatch = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatch) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 5. Get user's roles and permissions
  const accessResult = await pool.query(
    `SELECT
       r.name AS role,
       p.code AS permission
     FROM user_roles ur
     INNER JOIN roles r
       ON r.id = ur.role_id
     LEFT JOIN role_permissions rp
       ON rp.role_id = r.id
     LEFT JOIN permissions p
       ON p.id = rp.permission_id
     WHERE ur.user_id = $1`,
    [user.id]
  );

  // 6. Collect unique roles and permissions
  const roles = [
    ...new Set(
      accessResult.rows.map(row => row.role)
    )
  ];

  const permissions = [
    ...new Set(
      accessResult.rows
        .map(row => row.permission)
        .filter(Boolean)
    )
  ];

  // 7. Check whether user has a role
  if (roles.length === 0) {
    const error = new Error("No role assigned to this user");
    error.statusCode = 403;
    throw error;
  }

  // 8. Create JWT token
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    {
      employeeId: user.employee_id,
      roles,
      permissions
    },
    process.env.JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: "1h"
    }
  );

  // 9. Return login details
  return {
    token,
    user: {
      id: user.id,
      employeeId: user.employee_id,
      name: user.name,
      email: user.email,
      roles,
      permissions
    }
  };
};
