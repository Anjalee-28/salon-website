import express from "express";
import pool from "./db.js";
import { HttpError, colomboNow } from "./booking.js";
import { hashPassword, verifyPassword, signToken, verifyToken } from "./auth.js";

const router = express.Router();
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const STATUSES = ["pending", "confirmed", "cancelled", "completed"];
// Which status changes are allowed (cancelled and completed are final)
const NEXT = { pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"] };

// Used so a wrong email takes as long as a wrong password
const dummyHash = await hashPassword("not-a-real-password");

// ---------- Login (max 5 wrong tries per 15 minutes per device) ----------
const fails = new Map();

router.post("/login", wrap(async (req, res) => {
    const ip = req.ip;
    const now = Date.now();
    const f = fails.get(ip);
    const active = f && now < f.until;
    if (active && f.count >= 5) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");

    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const { rows } = await pool.query("SELECT * FROM admins WHERE email = $1", [email]);
    const admin = rows[0];
    const ok = await verifyPassword(password, admin ? admin.password_hash : dummyHash);

    if (!admin || !ok) {
        fails.set(ip, { count: (active ? f.count : 0) + 1, until: now + 15 * 60 * 1000 });
        throw new HttpError(401, "Wrong email or password");
    }
    fails.delete(ip);
    res.json({ token: signToken({ sub: admin.id, email: admin.email }), admin: { email: admin.email } });
}));

// ---------- Everything below needs a valid login ----------
export function requireAdmin(req, res, next) {
    const header = req.headers.authorization || "";
    const payload = verifyToken(header.startsWith("Bearer ") ? header.slice(7) : "");
    if (!payload) throw new HttpError(401, "Please log in");
    req.admin = payload;
    next();
}
router.use(requireAdmin);

router.get("/me", (req, res) => res.json({ email: req.admin.email }));

// ---------- Dashboard numbers ----------
router.get("/summary", wrap(async (req, res) => {
    const today = colomboNow().date;
    const { rows } = await pool.query(
        `SELECT
       (COUNT(*) FILTER (WHERE status = 'pending'))::int AS pending,
       (COUNT(*) FILTER (WHERE date = $1 AND status IN ('pending','confirmed')))::int AS today,
       (COUNT(*) FILTER (WHERE date >= $1 AND status IN ('pending','confirmed')))::int AS upcoming,
       COUNT(*)::int AS total
     FROM bookings`,
        [today]
    );
    res.json(rows[0]);
}));

// ---------- Bookings list: ?range=upcoming|today|past|all &status=all|pending|... &q=search ----------
router.get("/bookings", wrap(async (req, res) => {
    const range = String(req.query.range || "upcoming");
    const status = String(req.query.status || "all");
    const term = String(req.query.q || "").trim().slice(0, 60);
    const today = colomboNow().date;

    const where = [];
    const params = [];
    const add = (v) => {
        params.push(v);
        return `$${params.length}`;
    };

    if (range === "today") where.push(`b.date = ${add(today)}`);
    else if (range === "upcoming") where.push(`b.date >= ${add(today)}`);
    else if (range === "past") where.push(`b.date < ${add(today)}`);
    else if (range !== "all") throw new HttpError(400, "Invalid range");

    if (status !== "all") {
        if (!STATUSES.includes(status)) throw new HttpError(400, "Invalid status");
        where.push(`b.status = ${add(status)}`);
    }
    if (term) {
        const p = add(`%${term}%`);
        where.push(`(b.customer_name ILIKE ${p} OR b.phone ILIKE ${p} OR b.reference ILIKE ${p})`);
    }

    const order = range === "past" ? "b.date DESC, b.start_min DESC" : "b.date ASC, b.start_min ASC";
    const { rows } = await pool.query(
        `SELECT b.id, b.reference, b.service_id, s.name AS service_name,
            b.date::text AS date, b.start_min, b.end_min,
            b.customer_name, b.phone, b.email, b.notes, b.status, b.created_at
     FROM bookings b JOIN services s ON s.id = b.service_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY ${order}
     LIMIT 200`,
        params
    );
    res.json(rows);
}));

// ---------- Change a booking's status ----------
router.patch("/bookings/:id", wrap(async (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || "");
    if (!Number.isInteger(id)) throw new HttpError(400, "Invalid booking");
    if (!STATUSES.includes(status)) throw new HttpError(400, "Invalid status");

    const { rows } = await pool.query("SELECT status FROM bookings WHERE id = $1", [id]);
    if (!rows[0]) throw new HttpError(404, "Booking not found");
    const current = rows[0].status;
    if (!(NEXT[current] || []).includes(status)) throw new HttpError(409, `A ${current} booking cannot be changed to ${status}`);

    // "AND status = current" makes sure nobody changed it a moment ago
    const result = await pool.query("UPDATE bookings SET status = $1 WHERE id = $2 AND status = $3", [status, id, current]);
    if (result.rowCount === 0) throw new HttpError(409, "This booking was just changed. Please refresh.");
    res.json({ ok: true, id, status });
}));

// =====================================================================
//  SERVICES
// =====================================================================
const CATEGORIES = ["hair", "nails", "bridal", "tattoo"];

const serviceOut = (s) => ({
    id: s.id,
    category: s.category,
    name: s.name,
    description: s.description,
    duration: s.duration_min,
    price: s.price,
    from: s.price_from,
    active: s.active,
});

// Checks what the form sent and returns clean values
function parseService(b = {}) {
    const name = String(b.name || "").trim();
    const description = String(b.description || "").trim();
    const category = String(b.category || "");
    const duration = Number(b.duration);
    const price = Number(b.price);

    if (name.length < 2 || name.length > 80) throw new HttpError(400, "Service name must be 2 to 80 characters");
    if (!CATEGORIES.includes(category)) throw new HttpError(400, "Please choose a category");
    if (description.length < 5 || description.length > 300) throw new HttpError(400, "Description must be 5 to 300 characters");
    if (!Number.isInteger(duration) || duration < 15 || duration > 600) throw new HttpError(400, "Duration must be between 15 and 600 minutes");
    if (!Number.isInteger(price) || price < 0 || price > 10000000) throw new HttpError(400, "Please enter a valid price");
    return { name, description, category, duration, price, from: !!b.from, active: b.active !== false };
}

router.get("/services", wrap(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM services ORDER BY position, id");
    res.json(rows.map(serviceOut));
}));

router.post("/services", wrap(async (req, res) => {
    const s = parseService(req.body);

    // id = web-friendly version of the name, made unique if needed
    const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "service";
    let id = slug;
    for (let n = 2; (await pool.query("SELECT 1 FROM services WHERE id = $1", [id])).rows.length > 0; n++) id = `${slug}-${n}`;

    const pos = (await pool.query("SELECT COALESCE(MAX(position), 0) + 1 AS p FROM services")).rows[0].p;
    await pool.query(
        `INSERT INTO services (id, category, name, description, duration_min, price, price_from, active, position)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [id, s.category, s.name, s.description, s.duration, s.price, s.from, s.active, pos]
    );
    res.status(201).json({ ok: true, id });
}));

router.put("/services/:id", wrap(async (req, res) => {
    const s = parseService(req.body);
    const result = await pool.query(
        `UPDATE services SET category = $1, name = $2, description = $3, duration_min = $4,
            price = $5, price_from = $6, active = $7
     WHERE id = $8`,
        [s.category, s.name, s.description, s.duration, s.price, s.from, s.active, req.params.id]
    );
    if (result.rowCount === 0) throw new HttpError(404, "Service not found");
    res.json({ ok: true });
}));

// =====================================================================
//  OPENING HOURS + SETTINGS
// =====================================================================
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

router.get("/hours", wrap(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM opening_hours ORDER BY weekday");
    res.json(rows.map((h) => ({ weekday: h.weekday, closed: h.closed, open: h.open || "09:00", close: h.close || "19:00" })));
}));

router.put("/hours", wrap(async (req, res) => {
    const hours = req.body?.hours;
    if (!Array.isArray(hours) || hours.length !== 7) throw new HttpError(400, "Please send all 7 days");

    const clean = hours.map((h, i) => {
        if (h.closed) return [i, null, null, true];
        if (!TIME.test(String(h.open)) || !TIME.test(String(h.close))) throw new HttpError(400, "Please enter times like 09:00");
        if (h.open >= h.close) throw new HttpError(400, "Closing time must be after opening time");
        return [i, h.open, h.close, false];
    });

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        for (const row of clean) {
            await client.query(
                `INSERT INTO opening_hours (weekday, open, close, closed) VALUES ($1, $2, $3, $4)
         ON CONFLICT (weekday) DO UPDATE SET open = EXCLUDED.open, close = EXCLUDED.close, closed = EXCLUDED.closed`,
                row
            );
        }
        await client.query("COMMIT");
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
    res.json({ ok: true });
}));

const settingNumber = async (key) => Number((await pool.query("SELECT value FROM settings WHERE key = $1", [key])).rows[0].value);

router.get("/settings", wrap(async (req, res) => {
    res.json({
        capacity: await settingNumber("slot_capacity"),
        step: await settingNumber("slot_step_min"),
        windowDays: await settingNumber("booking_window_days"),
    });
}));

router.put("/settings", wrap(async (req, res) => {
    const capacity = Number(req.body?.capacity);
    const step = Number(req.body?.step);
    const windowDays = Number(req.body?.windowDays);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20) throw new HttpError(400, "Staff number must be between 1 and 20");
    if (![15, 30, 60].includes(step)) throw new HttpError(400, "Slot gap must be 15, 30 or 60 minutes");
    if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 90) throw new HttpError(400, "Days ahead must be between 1 and 90");

    for (const [key, value] of [["slot_capacity", capacity], ["slot_step_min", step], ["booking_window_days", windowDays]]) {
        await pool.query(
            "INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
            [key, String(value)]
        );
    }
    res.json({ ok: true });
}));

export default router;