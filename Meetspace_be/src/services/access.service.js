import pool from "../config/db.js";
import bcrypt from "bcrypt";

export const getUsers = async () => {
  const result = await pool.query(
    `SELECT u.id, u.employee_id, u.email, u.is_active,
            u.created_at, u.updated_at,
            e.name AS employee_name, e.department,
            COALESCE(
              json_agg(DISTINCT r.name)
                FILTER (WHERE r.id IS NOT NULL),
              '[]'
            ) AS roles
     FROM users u
     JOIN employees e ON e.id = u.employee_id
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     GROUP BY u.id, u.employee_id, u.email, u.is_active,
              u.created_at, u.updated_at, e.name, e.department
     ORDER BY u.id`
  );

  return result.rows;
};

export const getUserById = async (userId) => {
  const result = await pool.query(
    `SELECT u.id, u.employee_id, u.email, u.is_active,
            u.created_at, u.updated_at,
            e.name AS employee_name, e.department,
            COALESCE(
              json_agg(DISTINCT r.name)
                FILTER (WHERE r.id IS NOT NULL),
              '[]'
            ) AS roles
     FROM users u
     JOIN employees e ON e.id = u.employee_id
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE u.id = $1
     GROUP BY u.id, u.employee_id, u.email, u.is_active,
              u.created_at, u.updated_at, e.name, e.department`,
    [userId]
  );

  return result.rows[0];
};

export const createUserAccount = async ({
  employeeId,
  email,
  password,
  roleIds
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const passwordHash = await bcrypt.hash(password, 10);

    const employeeResult = await client.query(
      `SELECT id FROM employees WHERE id = $1`,
      [employeeId]
    );

    if (!employeeResult.rows[0]) {
      await client.query("ROLLBACK");
      return { notFound: true };
    }

    const userResult = await client.query(
      `INSERT INTO users (employee_id, email, password_hash, is_active)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id, employee_id, email, is_active, created_at, updated_at`,
      [employeeId, email, passwordHash]
    );

    const user = userResult.rows[0];

    if (Array.isArray(roleIds) && roleIds.length) {
      await client.query(
        `INSERT INTO user_roles (user_id, role_id)
         SELECT $1, unnest($2::integer[])
         ON CONFLICT (user_id, role_id) DO NOTHING`,
        [user.id, roleIds]
      );
    }

    await client.query("COMMIT");
    return { user };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const createUserWithRole = async ({
  name,
  email,
  password,
  roleId,
  permissionIds
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const roleResult = await client.query(
      `SELECT id, name
       FROM roles
       WHERE id = $1
       FOR UPDATE`,
      [roleId]
    );
    const role = roleResult.rows[0];

    if (!role || !["Employee", "Facilities Manager"].includes(role.name)) {
      await client.query("ROLLBACK");
      return { invalidRole: true };
    }

    const currentPermissionsResult = await client.query(
      `SELECT permission_id
       FROM role_permissions
       WHERE role_id = $1`,
      [roleId]
    );
    const currentPermissionIds = new Set(
      currentPermissionsResult.rows.map((row) => row.permission_id)
    );

    if (permissionIds.some((permissionId) => !currentPermissionIds.has(permissionId))) {
      await client.query("ROLLBACK");
      return { invalidPermissions: true };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const employeeResult = await client.query(
      `INSERT INTO employees (name, email, is_active)
       VALUES ($1, $2, TRUE)
       RETURNING id, name, email, department, is_active, created_at, updated_at`,
      [name, email]
    );
    const employee = employeeResult.rows[0];

    const userResult = await client.query(
      `INSERT INTO users (employee_id, email, password_hash, is_active)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id, employee_id, email, is_active, created_at, updated_at`,
      [employee.id, email, passwordHash]
    );
    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)`,
      [user.id, roleId]
    );

    await client.query(
      `DELETE FROM role_permissions
       WHERE role_id = $1`,
      [roleId]
    );

    if (permissionIds.length) {
      await client.query(
        `INSERT INTO role_permissions (role_id, permission_id)
         SELECT $1, unnest($2::integer[])
         ON CONFLICT (role_id, permission_id) DO NOTHING`,
        [roleId, permissionIds]
      );
    }

    await client.query("COMMIT");
    return {
      user: {
        ...employee,
        user_id: user.id,
        account_is_active: user.is_active,
        role: role.name
      }
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateUserAccount = async (
  userId,
  { email, isActive }
) => {
  const result = await pool.query(
    `UPDATE users
     SET email = COALESCE($1, email),
         is_active = COALESCE($2, is_active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING id, employee_id, email, is_active, created_at, updated_at`,
    [email || null, isActive, userId]
  );

  return result.rows[0];
};

export const deactivateUserAccount = async (userId) => {
  const result = await pool.query(
    `UPDATE users
     SET is_active = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING id, employee_id, email, is_active, created_at, updated_at`,
    [userId]
  );

  return result.rows[0];
};

export const assignRolesToUser = async (userId, roleIds) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `SELECT id FROM users WHERE id = $1`,
      [userId]
    );

    if (!userResult.rows[0]) {
      await client.query("ROLLBACK");
      return { notFound: true };
    }

    await client.query(
      `DELETE FROM user_roles WHERE user_id = $1`,
      [userId]
    );

    if (roleIds.length) {
      await client.query(
        `INSERT INTO user_roles (user_id, role_id)
         SELECT $1, unnest($2::integer[])
         ON CONFLICT (user_id, role_id) DO NOTHING`,
        [userId, roleIds]
      );
    }

    await client.query("COMMIT");
    return { updated: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getRoles = async () => {
  const result = await pool.query(
    `SELECT r.id, r.name,
            COALESCE(
              json_agg(
                json_build_object(
                  'id', p.id,
                  'code', p.code,
                  'description', p.description
                )
              ) FILTER (WHERE p.id IS NOT NULL),
              '[]'
            ) AS permissions
     FROM roles r
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     GROUP BY r.id, r.name
     ORDER BY r.name`
  );

  return result.rows;
};

export const getRoleById = async (roleId) => {
  const result = await pool.query(
    `SELECT r.id, r.name,
            COALESCE(
              json_agg(
                json_build_object(
                  'id', p.id,
                  'code', p.code,
                  'description', p.description
                )
              ) FILTER (WHERE p.id IS NOT NULL),
              '[]'
            ) AS permissions
     FROM roles r
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     WHERE r.id = $1
     GROUP BY r.id, r.name`,
    [roleId]
  );

  return result.rows[0];
};

export const createRoleRecord = async (name) => {
  const result = await pool.query(
    `INSERT INTO roles (name)
     VALUES ($1)
     RETURNING id, name`,
    [name]
  );

  return result.rows[0];
};

export const updateRoleRecord = async (roleId, name) => {
  const result = await pool.query(
    `UPDATE roles
     SET name = $1
     WHERE id = $2
     RETURNING id, name`,
    [name, roleId]
  );

  return result.rows[0];
};

export const deleteRoleRecord = async (roleId) => {
  const result = await pool.query(
    `DELETE FROM roles
     WHERE id = $1
     RETURNING id`,
    [roleId]
  );

  return result.rows[0];
};

export const assignPermissionsToRole = async (
  roleId,
  permissionIds
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const roleResult = await client.query(
      `SELECT id FROM roles WHERE id = $1`,
      [roleId]
    );

    if (!roleResult.rows[0]) {
      await client.query("ROLLBACK");
      return { notFound: true };
    }

    await client.query(
      `DELETE FROM role_permissions WHERE role_id = $1`,
      [roleId]
    );

    if (permissionIds.length) {
      await client.query(
        `INSERT INTO role_permissions (role_id, permission_id)
         SELECT $1, unnest($2::integer[])
         ON CONFLICT (role_id, permission_id) DO NOTHING`,
        [roleId, permissionIds]
      );
    }

    await client.query("COMMIT");
    return { updated: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getPermissions = async () => {
  const result = await pool.query(
    `SELECT id, code, description
     FROM permissions
     ORDER BY code`
  );

  return result.rows;
};

export const getPermissionById = async (permissionId) => {
  const result = await pool.query(
    `SELECT id, code, description
     FROM permissions
     WHERE id = $1`,
    [permissionId]
  );

  return result.rows[0];
};
