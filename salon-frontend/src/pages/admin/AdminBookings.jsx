import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { adminApi } from "../../adminApi";
import { site } from "../../data/site";

const RANGES = [
    { id: "upcoming", label: "Upcoming" },
    { id: "today", label: "Today" },
    { id: "past", label: "Past" },
    { id: "all", label: "All" },
];
const STATUSES = ["all", "pending", "confirmed", "completed", "cancelled"];

const BADGE = {
    pending: "border-amber-300/40 bg-amber-300/10 text-amber-200",
    confirmed: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
    completed: "border-gold/50 bg-gold/10 text-gold-light",
    cancelled: "border-white/15 bg-white/5 text-white/40",
};
// Which buttons to show for each status [new status, label]
const ACTIONS = {
    pending: [["confirmed", "Confirm"], ["cancelled", "Cancel"]],
    confirmed: [["completed", "Complete"], ["cancelled", "Cancel"]],
};

const fmt12 = (min) => {
    const h = Math.floor(min / 60);
    return `${h % 12 || 12}:${String(min % 60).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
const dayLabel = (s) =>
    new Date(`${s}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const todayColombo = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());
const waNumber = (p) => {
    const d = p.replace(/\D/g, "");
    return d.startsWith("94") ? d : d.startsWith("0") ? `94${d.slice(1)}` : d;
};

export default function AdminBookings() {
    const { logout } = useOutletContext();
    const [range, setRange] = useState("upcoming");
    const [status, setStatus] = useState("all");
    const [search, setSearch] = useState("");
    const [q, setQ] = useState(""); // search text after a short pause
    const [rows, setRows] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState(null);
    const today = todayColombo();

    useEffect(() => {
        const t = setTimeout(() => setQ(search.trim()), 350);
        return () => clearTimeout(t);
    }, [search]);

    const load = useCallback(async () => {
        try {
            const [list, sum] = await Promise.all([adminApi.bookings({ range, status, q }), adminApi.summary()]);
            setRows(list);
            setSummary(sum);
            setError("");
        } catch (e) {
            if (e.status === 401) return logout();
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [range, status, q, logout]);

    // Load now, and refresh every 30 seconds
    useEffect(() => {
        setLoading(true);
        load();
        const t = setInterval(load, 30000);
        return () => clearInterval(t);
    }, [load]);

    const change = async (b, next) => {
        if (next === "cancelled" && !window.confirm(`Cancel the booking for ${b.customer_name}? The time slot will become free again.`)) return;
        setBusyId(b.id);
        try {
            await adminApi.setStatus(b.id, next);
            await load();
        } catch (e) {
            if (e.status === 401) return logout();
            setError(e.message);
            await load();
        } finally {
            setBusyId(null);
        }
    };

    const message = (b) => {
        const when = `${dayLabel(b.date)} at ${fmt12(b.start_min)}`;
        const text =
            b.status === "confirmed"
                ? `Hello ${b.customer_name}, your ${b.service_name} appointment on ${when} is confirmed. Reference: ${b.reference}. See you soon!`
                : `Hello ${b.customer_name}, this is ${site.name} about your ${b.service_name} booking on ${when} (ref ${b.reference}).`;
        return `https://wa.me/${waNumber(b.phone)}?text=${encodeURIComponent(text)}`;
    };

    const cards = [
        { label: "Waiting for confirmation", value: summary?.pending, accent: "text-amber-200" },
        { label: "Today", value: summary?.today, accent: "text-gold-light" },
        { label: "Upcoming", value: summary?.upcoming, accent: "text-gold-light" },
        { label: "All bookings", value: summary?.total, accent: "text-white/80" },
    ];

    return (
        <div>
            <h1 className="font-serif text-3xl">Bookings</h1>
            {/* Summary */}
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {cards.map((c) => (
                    <div key={c.label} className="rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.05] to-transparent p-5">
                        <p className="text-[10px] tracking-[.25em] uppercase text-white/45">{c.label}</p>
                        <p className={`mt-2 font-serif text-4xl ${c.accent}`}>{c.value ?? "–"}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex gap-1 overflow-x-auto rounded-full border border-white/10 p-1.5 self-start">
                    {RANGES.map((r) => (
                        <button
                            key={r.id}
                            onClick={() => setRange(r.id)}
                            className={`whitespace-nowrap rounded-full px-5 py-2 text-[11px] tracking-[.2em] uppercase transition-all ${range === r.id ? "bg-gold text-ink font-medium" : "text-white/60 hover:text-gold"
                                }`}
                        >
                            {r.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-[11px] tracking-[.2em] uppercase text-white outline-none focus:border-gold"
                    >
                        {STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-ink">{s === "all" ? "All statuses" : s}</option>
                        ))}
                    </select>
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, phone or reference"
                        className="w-full rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-gold sm:w-72"
                    />
                </div>
            </div>

            {error && <p className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

            {/* Bookings */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-gold/20">
                {loading ? (
                    <p className="animate-pulse p-10 text-center text-sm text-white/50">Loading bookings...</p>
                ) : rows.length === 0 ? (
                    <p className="p-10 text-center text-sm text-white/50">No bookings found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[920px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-white/10 bg-white/[.03] text-[10px] tracking-[.25em] uppercase text-white/45">
                                    <th className="px-5 py-4 font-normal">When</th>
                                    <th className="px-5 py-4 font-normal">Customer</th>
                                    <th className="px-5 py-4 font-normal">Service</th>
                                    <th className="px-5 py-4 font-normal">Status</th>
                                    <th className="px-5 py-4 text-right font-normal">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {rows.map((b) => (
                                    <tr key={b.id} className="align-top transition-colors hover:bg-white/[.02]">
                                        <td className="px-5 py-4">
                                            <p className={`font-serif text-lg ${b.date === today ? "text-gold-light" : "text-white"}`}>
                                                {b.date === today ? "Today" : dayLabel(b.date)}
                                            </p>
                                            <p className="text-xs text-white/50">{fmt12(b.start_min)} – {fmt12(b.end_min)}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-white">{b.customer_name}</p>
                                            <a href={`tel:${b.phone}`} className="text-xs text-white/55 hover:text-gold">{b.phone}</a>
                                            {b.email && <p className="text-xs text-white/40">{b.email}</p>}
                                            {b.notes && <p className="mt-1 max-w-[220px] text-xs italic text-white/40">“{b.notes}”</p>}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="text-white/85">{b.service_name}</p>
                                            <p className="text-xs tracking-[.15em] text-white/35">{b.reference}</p>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-block rounded-full border px-3 py-1 text-[10px] tracking-[.2em] uppercase ${BADGE[b.status]}`}>
                                                {b.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap justify-end gap-2">
                                                {(ACTIONS[b.status] || []).map(([next, label]) => (
                                                    <button
                                                        key={next}
                                                        disabled={busyId === b.id}
                                                        onClick={() => change(b, next)}
                                                        className={`rounded-full border px-4 py-1.5 text-[10px] tracking-[.2em] uppercase transition-colors disabled:opacity-40 ${next === "cancelled"
                                                                ? "border-red-400/40 text-red-300 hover:bg-red-400/10"
                                                                : "border-gold/50 text-gold hover:bg-gold hover:text-ink"
                                                            }`}
                                                    >
                                                        {label}
                                                    </button>
                                                ))}
                                                <a
                                                    href={message(b)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-full border border-white/20 px-4 py-1.5 text-[10px] tracking-[.2em] uppercase text-white/70 transition-colors hover:border-gold hover:text-gold"
                                                >
                                                    WhatsApp
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <p className="mt-4 text-center text-xs text-white/30">Refreshes automatically every 30 seconds.</p>
        </div>
    );
}