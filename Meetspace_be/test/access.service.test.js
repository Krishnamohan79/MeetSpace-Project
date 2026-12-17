import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import bcrypt from "bcrypt";
import pool from "../src/config/db.js";
import { createUserWithRole } from "../src/services/access.service.js";

const originalConnect = pool.connect;
let queryLog = [];
let storedPasswordHash = "";

const mockDatabase = ({ roleName = "Employee" } = {}) => {
  queryLog = [];
  storedPasswordHash = "";

  pool.connect = async () => ({
    async query(sql, values = []) {
      const normalizedSql = sql.replace(/\s+/g, " ").trim();
      queryLog.push({ sql: normalizedSql, values });

      if (normalizedSql.startsWith("SELECT id, name FROM roles")) {
        return { rows: [{ id: values[0], name: roleName }] };
      }

      if (normalizedSql.startsWith("SELECT permission_id FROM role_permissions")) {
        return {
          rows: [{ permission_id: 11 }, { permission_id: 12 }]
        };
      }

      if (normalizedSql.startsWith("INSERT INTO employees")) {
        return {
          rows: [{
            id: 21,
            name: values[0],
            email: values[1],
            department: null,
            is_active: true
          }]
        };
      }

      if (normalizedSql.startsWith("INSERT INTO users")) {
        storedPasswordHash = values[2];
        return {
          rows: [{
            id: 31,
            employee_id: values[0],
            email: values[1],
            is_active: true
          }]
        };
      }

      return { rows: [], rowCount: 1 };
    },
    release() {}
  });
};

afterEach(() => {
  pool.connect = originalConnect;
});

test("creates a non-admin account, hashes its password, and commits selected permissions", async () => {
  mockDatabase();
  const password = "test-only-password";

  const result = await createUserWithRole({
    name: "Test Employee",
    email: "test.employee@example.com",
    password,
    roleId: 2,
    permissionIds: [11]
  });

  assert.equal(result.user.role, "Employee");
  assert.equal(result.user.user_id, 31);
  assert.equal(storedPasswordHash.startsWith("$2b$10$"), true);
  assert.equal(await bcrypt.compare(password, storedPasswordHash), true);
  assert.equal(JSON.stringify(result).includes(password), false);
  assert.ok(
    queryLog.some(
      ({ sql, values }) =>
        sql.startsWith("INSERT INTO role_permissions") &&
        values[0] === 2 &&
        values[1].length === 1 &&
        values[1][0] === 11
    )
  );
  assert.equal(queryLog.at(-1)?.sql, "COMMIT");
});

test("allows Facilities Manager accounts with that role's selected permissions", async () => {
  mockDatabase({ roleName: "Facilities Manager" });

  const result = await createUserWithRole({
    name: "Test Facilities Manager",
    email: "test.facilities@example.com",
    password: "test-only-password",
    roleId: 3,
    permissionIds: [12]
  });

  assert.equal(result.user.role, "Facilities Manager");
  assert.ok(
    queryLog.some(
      ({ sql, values }) =>
        sql.startsWith("INSERT INTO role_permissions") &&
        values[0] === 3 &&
        values[1].length === 1 &&
        values[1][0] === 12
    )
  );
  assert.equal(queryLog.at(-1)?.sql, "COMMIT");
});

test("rejects permissions not currently assigned to the selected role and rolls back", async () => {
  mockDatabase();

  const result = await createUserWithRole({
    name: "Test Employee",
    email: "test.employee@example.com",
    password: "test-only-password",
    roleId: 2,
    permissionIds: [999]
  });

  assert.deepEqual(result, { invalidPermissions: true });
  assert.equal(queryLog.at(-1)?.sql, "ROLLBACK");
  assert.equal(
    queryLog.some(({ sql }) => sql.startsWith("INSERT INTO employees")),
    false
  );
});

test("rejects Administrator role assignment and rolls back", async () => {
  mockDatabase({ roleName: "Administrator" });

  const result = await createUserWithRole({
    name: "Test Admin",
    email: "test.admin@example.com",
    password: "test-only-password",
    roleId: 1,
    permissionIds: [11]
  });

  assert.deepEqual(result, { invalidRole: true });
  assert.equal(queryLog.at(-1)?.sql, "ROLLBACK");
  assert.equal(
    queryLog.some(({ sql }) => sql.startsWith("INSERT INTO employees")),
    false
  );
});
