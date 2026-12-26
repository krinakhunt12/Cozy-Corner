// Usage: npm run make-admin -- you@example.com   (sign up in the app first)
import { Pool } from "pg";

const email = process.argv[2];
if (!email) {
  console.error("Usage: npm run make-admin -- <email>");
  process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED });
const { rowCount } = await pool.query(`update neon_auth."user" set role = 'admin' where email = $1`, [email.toLowerCase()]);
console.log(rowCount ? `${email} is now an admin.` : `No account found for ${email}.`);
await pool.end();
process.exit(rowCount ? 0 : 1);
