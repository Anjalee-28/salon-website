import express from "express";
import cors from "cors";
import pool, { initDb } from "./db.js";
import { getSlots, createBooking, HttpError } from "./booking.js";
import { assertAuthConfig } from "./auth.js";
import adminRouter from "./admin.js";

const app = express();
const PORT = process.env.PORT || 4000;

// Behind Render's proxy: lets us see the visitor's real IP (needed for the login attempt limit)
app.set("trust proxy", 1);

// FRONTEND_URL = your website address, e.g. https://salon-name.vercel.app (several allowed, separated by commas).
// If it is not set (on your laptop), any address is allowed.
const allowed = (process.env.FRONTEND_URL || "").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);
app.use(cors(allowed.length ? { origin: allowed } : undefined));
app.use(express.json({ limit: "20kb" }));

// Lets us use async/await in routes (Express 4 needs this to catch errors)
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// ---------- Health ----------
app.get("/api/health", wrap(async (req, res) => {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
}));

// ---------- Services (same shape the website already uses) ----------
app.get("/api/services", wrap(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM services WHERE active = true ORDER BY position");
    res.json(
        rows.map((s) => ({
            id: s.id,
            cat: s.category,
            name: s.name,
            desc: s.description,
            duration: s.duration_min,
            price: s.price,
            from: s.price_from,
        }))
    );
}));

// ---------- Opening hours (Monday first) ----------
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
app.get("/api/hours", wrap(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM opening_hours ORDER BY weekday");
    res.json(
        rows.map((h) => (h.closed ? { day: DAYS[h.weekday], closed: true } : { day: DAYS[h.weekday], open: h.open, close: h.close }))
    );
}));

// ---------- Free time slots: /api/availability?date=2026-12-01&serviceId=bridal-makeup ----------
app.get("/api/availability", wrap(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM services WHERE id = $1 AND active = true", [String(req.query.serviceId || "")]);
    if (!rows[0]) throw new HttpError(400, "Unknown service");

    const result = await getSlots(String(req.query.date || ""), rows[0].duration_min);
    if (result.error) throw new HttpError(400, result.error);
    res.json({ date: req.query.date, ...result });
}));

// ---------- Create a booking ----------
app.post("/api/bookings", wrap(async (req, res) => {
    const b = req.body || {};
    const name = String(b.name || "").trim();
    const phone = String(b.phone || "").trim();
    const email = String(b.email || "").trim();
    const notes = String(b.notes || "").trim();

    if (name.length < 2 || name.length > 80) throw new HttpError(400, "Please enter your name");
    if (!/^[+\d\s-]{9,20}$/.test(phone) || phone.replace(/\D/g, "").length < 9) throw new HttpError(400, "Please enter a valid phone number");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Please enter a valid email");
    if (notes.length > 500) throw new HttpError(400, "Notes are too long");
    if (!Number.isInteger(b.start)) throw new HttpError(400, "Please choose a time");

    const booking = await createBooking({ serviceId: String(b.serviceId || ""), date: String(b.date || ""), start: b.start, name, phone, email, notes });
    res.status(201).json(booking);
}));

// ---------- Admin (needs login) ----------
app.use("/api/admin", adminRouter);

// ---------- Errors ----------
app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
});

assertAuthConfig(); // stops with a clear message if JWT_SECRET is missing
await initDb();
app.listen(PORT, () => console.log(`Salon API running on port ${PORT}`));