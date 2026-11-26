import "dotenv/config";
import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);

// ---------- Passwords (scrypt, built into Node) ----------
export async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const key = await scrypt(password, salt, 64);
    return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
    const [alg, saltHex, keyHex] = String(stored).split("$");
    if (alg !== "scrypt" || !saltHex || !keyHex) return false;
    const expected = Buffer.from(keyHex, "hex");
    const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
    return key.length === expected.length && crypto.timingSafeEqual(key, expected);
}

// ---------- Login tokens (signed, expire after 12 hours) ----------
const secret = () => {
    const s = process.env.JWT_SECRET;
    if (!s || s.length < 16) throw new Error("JWT_SECRET is missing or too short in salon-backend/.env");
    return s;
};

export function assertAuthConfig() {
    secret();
}

const sign = (body) => crypto.createHmac("sha256", secret()).update(body).digest();

export function signToken(payload, ttlSeconds = 12 * 3600) {
    const body = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds })).toString("base64url");
    return `${body}.${sign(body).toString("base64url")}`;
}

export function verifyToken(token) {
    const [body, sig] = String(token).split(".");
    if (!body || !sig) return null;
    const given = Buffer.from(sig, "base64url");
    const expected = sign(body);
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
    try {
        const payload = JSON.parse(Buffer.from(body, "base64url").toString());
        return payload.exp > Date.now() / 1000 ? payload : null;
    } catch {
        return null;
    }
}