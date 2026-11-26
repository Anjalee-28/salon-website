// Where the backend lives.
// On your laptop: http://localhost:4000 (also works from your phone on the same WiFi).
// After deploying, set VITE_API_URL in salon-frontend/.env
const BASE = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:4000`;

async function request(path, body) {
    let res;
    try {
        res = await fetch(`${BASE}${path}`, {
            method: body ? "POST" : "GET",
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Cannot reach the booking server right now. Please try again, or message us on WhatsApp.");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const err = new Error(data.error || "Something went wrong. Please try again.");
        err.status = res.status;
        throw err;
    }
    return data;
}

export const api = {
    services: () => request("/api/services"),
    hours: () => request("/api/hours"),
    availability: (date, serviceId) => request(`/api/availability?date=${date}&serviceId=${encodeURIComponent(serviceId)}`),
    book: (booking) => request("/api/bookings", booking),
};