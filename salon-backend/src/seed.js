import pool, { initDb } from "./db.js";

// Same services as the website (edit prices here or later from the admin dashboard)
const services = [
    // HAIR
    ["haircut-style", "hair", "Signature Cut & Style", "Consultation, precision cut and a finish tailored to your face shape.", 60, 3500, false],
    ["hair-colour", "hair", "Colour & Highlights", "Balayage, highlights or full colour with premium, hair-safe products.", 150, 12000, true],
    ["keratin", "hair", "Keratin Smoothing", "Frizz-free, glossy hair that lasts for months.", 180, 18000, true],
    ["blow-dry", "hair", "Blow-dry & Styling", "Volume, waves or sleek straight, ready for any occasion.", 45, 2500, false],
    ["hair-spa", "hair", "Deep Treatment Spa", "Intensive repair and scalp massage for dry or damaged hair.", 60, 4500, false],
    // NAILS
    ["manicure", "nails", "Classic Manicure", "Shaping, cuticle care, hand massage and polish.", 45, 2500, false],
    ["gel-polish", "nails", "Gel Polish", "Long-lasting, chip-free colour with a mirror shine.", 60, 3500, false],
    ["nail-art", "nails", "Luxury Nail Art", "Hand-painted designs, gold foil and crystals, made just for you.", 90, 5500, true],
    ["extensions", "nails", "Gel Extensions", "Natural-looking length and strength in your favourite shape.", 120, 7500, false],
    ["pedicure", "nails", "Spa Pedicure", "Soak, scrub, massage and polish for soft, refreshed feet.", 60, 4000, false],
    // BRIDAL
    ["bridal-makeup", "bridal", "Bridal Makeup", "Flawless, camera-ready makeup with a trial session included.", 180, 35000, true],
    ["bridal-hair", "bridal", "Bridal Hair", "Elegant updos and styles that last from ceremony to last dance.", 120, 20000, true],
    ["bridal-package", "bridal", "Full Bridal Package", "Makeup, hair, nails and draping, all in one calm morning.", 360, 65000, true],
    ["party-makeup", "bridal", "Party & Engagement Makeup", "Glam looks for engagements, homecomings and special nights.", 90, 12000, false],
    // TATTOO
    ["tattoo-fine", "tattoo", "Fine-line Tattoo", "Small, delicate designs with clean, precise lines.", 60, 8000, true],
    ["tattoo-custom", "tattoo", "Custom Design Tattoo", "A one-of-a-kind piece drawn with you, from sketch to skin.", 180, 25000, true],
    ["tattoo-touchup", "tattoo", "Touch-up Session", "Refresh and sharpen an existing tattoo.", 45, 5000, false],
];

// weekday 0 = Monday ... 6 = Sunday   [open, close, closed]
const hours = [
    ["09:00", "19:00", false],
    ["09:00", "19:00", false],
    ["09:00", "19:00", false],
    ["09:00", "19:00", false],
    ["09:00", "19:00", false],
    ["09:00", "20:00", false],
    [null, null, true], // Sunday closed
];

// slot_capacity = how many appointments can run at the same time (number of staff)
const settings = {
    slot_capacity: "2",
    slot_step_min: "60",
    booking_window_days: "21",
};

await initDb();

const client = await pool.connect();
try {
    await client.query("BEGIN");

    for (const [i, s] of services.entries()) {
        await client.query(
            `INSERT INTO services (id, category, name, description, duration_min, price, price_from, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET category = EXCLUDED.category, name = EXCLUDED.name,
         description = EXCLUDED.description, duration_min = EXCLUDED.duration_min,
         price = EXCLUDED.price, price_from = EXCLUDED.price_from, position = EXCLUDED.position`,
            [...s, i]
        );
    }

    for (const [weekday, h] of hours.entries()) {
        await client.query(
            `INSERT INTO opening_hours (weekday, open, close, closed) VALUES ($1, $2, $3, $4)
       ON CONFLICT (weekday) DO UPDATE SET open = EXCLUDED.open, close = EXCLUDED.close, closed = EXCLUDED.closed`,
            [weekday, ...h]
        );
    }

    for (const [key, value] of Object.entries(settings)) {
        await client.query("INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [key, value]);
    }

    await client.query("COMMIT");
    console.log(`Seeded ${services.length} services, 7 opening hours and settings.`);
} catch (err) {
    await client.query("ROLLBACK");
    throw err;
} finally {
    client.release();
    await pool.end();
}