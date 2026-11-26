import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import pool, { initDb } from "./db.js";
import { hashPassword } from "./auth.js";

const rl = readline.createInterface({ input, output });
const email = (await rl.question("Admin email: ")).trim().toLowerCase();
const password = await rl.question("Password (at least 8 characters): ");
rl.close();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("That email does not look right.");
    process.exit(1);
}
if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
}

await initDb();
await pool.query(
    `INSERT INTO admins (email, password_hash) VALUES ($1, $2)
   ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [email, await hashPassword(password)]
);
console.log(`Admin saved: ${email}`);
await pool.end();