import * as AccessService from "../services/access.service.js";

const isPositiveId = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const isValidEmail = (email) =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const normalizeIdArray = (ids) =>
  Array.isArray(ids)
    ? ids
        .map(Number)
        .filter((id) => Number.isInteger(id) && id > 0)
    : [];

export const listUsers = async (req, res, next) => {
  try {
    const users = await AccessService.getUsers();
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    if (!isPositiveId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await AccessService.getUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { employeeId, email, password, roleIds } = req.body || {};
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      !isPositiveId(employeeId) ||
      !isValidEmail(normalizedEmail) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Employee ID, a valid email, and a password of at least 8 characters are required"
      });
    }

    const result = await AccessService.createUserAccount({
      employeeId: Number(employeeId),
      email: normalizedEmail,
      password,
      roleIds: normalizeIdArray(roleIds)
    });

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(201).json({
      success: true,
      message: "User account created successfully",
      data: result.user
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This email or employee already has a user account"
      });
    }

    next(error);
  }
};

export const createUserWithPermissions = async (req, res, next) => {
  try {
    const body = req.body || {};
    const name =
      typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const { password, roleId, permissionIds } = body;

    if (
      !name ||
      name.length > 100 ||
      !isValidEmail(email) ||
      email.length > 150 ||
      typeof password !== "string" ||
      password.length < 8 ||
      !Number.isSafeInteger(roleId) ||
      roleId < 1 ||
      !Array.isArray(permissionIds) ||
      !permissionIds.every(
        (id) => Number.isSafeInteger(id) && id > 0
      ) ||
      new Set(permissionIds).size !== permissionIds.length
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, a valid email, a password of at least 8 characters, a valid role ID, and unique permission IDs are required"
      });
    }

    const result = await AccessService.createUserWithRole({
      name,
      email,
      password,
      roleId,
      permissionIds
    });

    if (result.invalidRole) {
      return res.status(400).json({
        success: false,
        message:
          "Only Employee and Facilities Manager accounts can be created here"
      });
    }

    if (result.invalidPermissions) {
      return res.status(400).json({
        success: false,
        message:
          "Selected permissions must belong to the selected role"
      });
    }

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: result.user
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

export const updateUser = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    const { email, isActive } = req.body || {};
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!isPositiveId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    if (email !== undefined && !isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "A valid email is required"
      });
    }

    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean"
      });
    }

    const user = await AccessService.updateUserAccount(userId, {
      email: normalizedEmail || null,
      isActive:
        typeof isActive === "boolean" ? isActive : null
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "User account updated successfully",
      data: user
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

export const deactivateUser = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);

    if (!isPositiveId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    if (req.user.userId === userId) {
      return res.status(403).json({
        success: false,
        message: "You cannot deactivate your own account"
      });
    }

    const user = await AccessService.deactivateUserAccount(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "User account deactivated successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const assignUserRoles = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    const roleIds = normalizeIdArray(req.body?.roleIds);

    if (!isPositiveId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const result =
      await AccessService.assignRolesToUser(userId, roleIds);

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "User roles updated successfully"
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "One or more role IDs are invalid"
      });
    }

    next(error);
  }
};

export const listRoles = async (req, res, next) => {
  try {
    const roles = await AccessService.getRoles();
    res.status(200).json({
      success: true,
      count: roles.length,
      data: roles
    });
  } catch (error) {
    next(error);
  }
};

export const getRole = async (req, res, next) => {
  try {
    const roleId = Number(req.params.roleId);
    if (!isPositiveId(roleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID"
      });
    }

    const role = await AccessService.getRoleById(roleId);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    res.status(200).json({ success: true, data: role });
  } catch (error) {
    next(error);
  }
};

export const createRole = async (req, res, next) => {
  try {
    const name =
      typeof req.body?.name === "string"
        ? req.body.name.trim()
        : "";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Role name is required"
      });
    }

    const role = await AccessService.createRoleRecord(name);
    res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: role
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Role name already exists"
      });
    }

    next(error);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const roleId = Number(req.params.roleId);
    const name =
      typeof req.body?.name === "string"
        ? req.body.name.trim()
        : "";

    if (!isPositiveId(roleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID"
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Role name is required"
      });
    }

    const role = await AccessService.updateRoleRecord(roleId, name);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Role updated successfully",
      data: role
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Role name already exists"
      });
    }

    next(error);
  }
};

export const deleteRole = async (req, res, next) => {
  try {
    const roleId = Number(req.params.roleId);
    if (!isPositiveId(roleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID"
      });
    }

    const role = await AccessService.getRoleById(roleId);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    if (
      ["Administrator", "Employee", "Facilities Manager"].includes(
        role.name
      )
    ) {
      return res.status(409).json({
        success: false,
        message: "The three system roles cannot be deleted"
      });
    }

    const deleted = await AccessService.deleteRoleRecord(roleId);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Role deleted successfully"
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "Role is assigned and cannot be deleted"
      });
    }

    next(error);
  }
};

export const assignRolePermissions = async (req, res, next) => {
  try {
    const roleId = Number(req.params.roleId);
    const permissionIds =
      normalizeIdArray(req.body?.permissionIds);

    if (!isPositiveId(roleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role ID"
      });
    }

    const result =
      await AccessService.assignPermissionsToRole(
        roleId,
        permissionIds
      );

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Role permissions updated successfully"
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        success: false,
        message: "One or more permission IDs are invalid"
      });
    }

    next(error);
  }
};

export const listPermissions = async (req, res, next) => {
  try {
    const permissions =
      await AccessService.getPermissions();
    res.status(200).json({
      success: true,
      count: permissions.length,
      data: permissions
    });
  } catch (error) {
    next(error);
  }
};

export const getPermission = async (req, res, next) => {
  try {
    const permissionId = Number(req.params.permissionId);
    if (!isPositiveId(permissionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid permission ID"
      });
    }

    const permission =
      await AccessService.getPermissionById(permissionId);
    if (!permission) {
      return res.status(404).json({
        success: false,
        message: "Permission not found"
      });
    }

    res.status(200).json({
      success: true,
      data: permission
    });
  } catch (error) {
    next(error);
  }
};
