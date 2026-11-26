import crypto from "node:crypto";
import pool from "./db.js";

export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const getSetting = async (db, key) =>
    Number((await db.query("SELECT value FROM settings WHERE key = $1", [key])).rows[0].value);

const toMin = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
};

// "Now" in Sri Lanka, whatever timezone the server runs in
export function colomboNow() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Colombo",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    return {
        date: `${get("year")}-${get("month")}-${get("day")}`,
        min: Number(get("hour")) * 60 + Number(get("minute")),
    };
}

const dayNumber = (date) => {
    const [y, m, d] = date.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
};

// Returns an error message if the date is not bookable, otherwise null
async function checkDate(db, date) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "Invalid date";
    const [y, m, d] = date.split("-").map(Number);
    const real = new Date(Date.UTC(y, m - 1, d));
    if (real.getUTCFullYear() !== y || real.getUTCMonth() !== m - 1 || real.getUTCDate() !== d) return "Invalid date";
    const ahead = dayNumber(date) - dayNumber(colomboNow().date);
    if (ahead < 0) return "That date has already passed";
    if (ahead >= (await getSetting(db, "booking_window_days"))) return "That date is too far ahead";
    return null;
}

// Every possible start time for a service on a date, and whether it is still free
export async function getSlots(date, duration, db = pool) {
    const error = await checkDate(db, date);
    if (error) return { error };

    const [y, m, d] = date.split("-").map(Number);
    const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // Monday = 0
    const { rows } = await db.query("SELECT * FROM opening_hours WHERE weekday = $1", [weekday]);
    const hours = rows[0];
    if (!hours || hours.closed) return { closed: true, slots: [] };

    const step = await getSetting(db, "slot_step_min");
    const capacity = await getSetting(db, "slot_capacity");
    const open = toMin(hours.open);
    const close = toMin(hours.close);
    const now = colomboNow();

    const booked = (
        await db.query("SELECT start_min, end_min FROM bookings WHERE date = $1 AND status IN ('pending','confirmed')", [date])
    ).rows;

    const slots = [];
    for (let t = open; t + duration <= close; t += step) {
        const tooSoon = date === now.date && t <= now.min + 30;
        const used = booked.filter((b) => b.start_min < t + duration && b.end_min > t).length;
        slots.push({ start: t, available: !tooSoon && used < capacity });
    }
    return { closed: false, slots };
}

const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const makeRef = () =>
    "SL-" + Array.from({ length: 6 }, () => REF_CHARS[crypto.randomInt(REF_CHARS.length)]).join("");

// One transaction + a lock per date, so two people can't grab the last slot at the same time
export async function createBooking(b) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [b.date]);

        const { rows } = await client.query("SELECT * FROM services WHERE id = $1 AND active = true", [b.serviceId]);
        const service = rows[0];
        if (!service) throw new HttpError(400, "Unknown service");

        const result = await getSlots(b.date, service.duration_min, client);
        if (result.error) throw new HttpError(400, result.error);

        const slot = result.slots.find((s) => s.start === b.start);
        if (!slot) throw new HttpError(400, "That time is not available for this service");
        if (!slot.available) throw new HttpError(409, "Sorry, that time was just taken. Please pick another.");

        const reference = makeRef();
        await client.query(
            `INSERT INTO bookings (reference, service_id, date, start_min, end_min, customer_name, phone, email, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [reference, service.id, b.date, b.start, b.start + service.duration_min, b.name, b.phone, b.email || null, b.notes || null]
        );

        await client.query("COMMIT");
        return { reference, service: service.name, date: b.date, start: b.start, end: b.start + service.duration_min, status: "pending" };
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}