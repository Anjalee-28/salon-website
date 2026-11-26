import "dotenv/config";
import pg from "pg";

if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is missing. Create salon-backend/.env (see .env.example).");
    process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Creates the tables if they don't exist yet
export async function initDb() {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id           TEXT PRIMARY KEY,
      category     TEXT NOT NULL,
      name         TEXT NOT NULL,
      description  TEXT NOT NULL,
      duration_min INTEGER NOT NULL,
      price        INTEGER NOT NULL,
      price_from   BOOLEAN NOT NULL DEFAULT false,
      active       BOOLEAN NOT NULL DEFAULT true,
      position     INTEGER NOT NULL DEFAULT 0
    );

    -- weekday: 0 = Monday ... 6 = Sunday
    CREATE TABLE IF NOT EXISTS opening_hours (
      weekday INTEGER PRIMARY KEY CHECK (weekday BETWEEN 0 AND 6),
      open    TEXT,
      close   TEXT,
      closed  BOOLEAN NOT NULL DEFAULT false
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id            SERIAL PRIMARY KEY,
      reference     TEXT NOT NULL UNIQUE,
      service_id    TEXT NOT NULL REFERENCES services(id),
      date          DATE NOT NULL,
      start_min     INTEGER NOT NULL,
      end_min       INTEGER NOT NULL,
      customer_name TEXT NOT NULL,
      phone         TEXT NOT NULL,
      email         TEXT,
      notes         TEXT,
      status        TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','confirmed','cancelled','completed')),
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date, status);

    CREATE TABLE IF NOT EXISTS admins (
      id            SERIAL PRIMARY KEY,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

export default pool;