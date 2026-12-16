import pool from "../config/db.js";
import bcrypt from "bcrypt";

const result = await pool.query(
    `SELECT password_hash
     FROM users
     WHERE email = $1`,
    ["admin@meetspace.local"]
);

const user = result.rows[0];

const isMatch = await bcrypt.compare(
    "Admin@123",
    user.password_hash
);

console.log("Password matches:", isMatch);

await pool.end();