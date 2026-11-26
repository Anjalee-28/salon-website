const BASE = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:4000`;
const KEY = "salon_admin_token";

// The login token is kept in this browser until you log out (or it expires after 12 hours)
export const token = {
    get: () => localStorage.getItem(KEY),
    set: (t) => localStorage.setItem(KEY, t),
    clear: () => localStorage.removeItem(KEY),
};

async function request(path, { method = "GET", body } = {}) {
    const t = token.get();
    let res;
    try {
        res = await fetch(`${BASE}/api/admin${path}`, {
            method,
            headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(t ? { Authorization: `Bearer ${t}` } : {}) },
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Cannot reach the server. Is the backend running?");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const err = new Error(data.error || "Something went wrong");
        err.status = res.status;
        throw err;
    }
    return data;
}

export const adminApi = {
    login: (email, password) => request("/login", { method: "POST", body: { email, password } }),

    // bookings
    summary: () => request("/summary"),
    bookings: (params) => request(`/bookings?${new URLSearchParams(params)}`),
    setStatus: (id, status) => request(`/bookings/${id}`, { method: "PATCH", body: { status } }),

    // services
    services: () => request("/services"),
    createService: (data) => request("/services", { method: "POST", body: data }),
    updateService: (id, data) => request(`/services/${id}`, { method: "PUT", body: data }),

    // opening hours + settings
    hours: () => request("/hours"),
    saveHours: (hours) => request("/hours", { method: "PUT", body: { hours } }),
    settings: () => request("/settings"),
    saveSettings: (settings) => request("/settings", { method: "PUT", body: settings }),
};