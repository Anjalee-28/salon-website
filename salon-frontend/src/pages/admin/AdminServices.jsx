import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { adminApi } from "../../adminApi";

const CATEGORIES = [
    { id: "hair", label: "Hair" },
    { id: "nails", label: "Nails" },
    { id: "bridal", label: "Bridal" },
    { id: "tattoo", label: "Tattoo" },
];

const money = (n) => `LKR ${Number(n).toLocaleString("en-US")}`;
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m} min`);

const field =
    "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:bg-white/10";
const label = "mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50";

const BLANK = { name: "", category: "hair", description: "", duration: "60", price: "", from: false, active: true };

// ---------- Add / edit form ----------
function ServiceForm({ initial, onClose, onSaved, onUnauthorized }) {
    const editing = !!initial.id;
    const [f, setF] = useState(
        editing
            ? { name: initial.name, category: initial.category, description: initial.description, duration: String(initial.duration), price: String(initial.price), from: initial.from, active: initial.active }
            : BLANK
    );
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        const data = { ...f, duration: Number(f.duration), price: Number(f.price) };
        try {
            if (editing) await adminApi.updateService(initial.id, data);
            else await adminApi.createService(data);
            onSaved();
        } catch (err) {
            if (err.status === 401) return onUnauthorized();
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
            <form
                onSubmit={submit}
                onClick={(e) => e.stopPropagation()}
                className="panel-in w-full max-w-xl rounded-3xl border border-gold/30 bg-ink p-7 sm:p-9"
            >
                <h2 className="font-serif text-2xl sm:text-3xl">{editing ? "Edit service" : "Add a service"}</h2>

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                        <span className={label}>Name</span>
                        <input required value={f.name} onChange={set("name")} placeholder="e.g. Eyebrow Threading" className={field} />
                    </label>
                    <label className="block">
                        <span className={label}>Category</span>
                        <select value={f.category} onChange={set("category")} className={field}>
                            {CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id} className="bg-ink">{c.label}</option>
                            ))}
                        </select>
                    </label>
                    <label className="block">
                        <span className={label}>Duration (minutes)</span>
                        <input required type="number" min="15" max="600" step="5" value={f.duration} onChange={set("duration")} className={field} />
                    </label>
                    <label className="block sm:col-span-2">
                        <span className={label}>Description (shown on the website)</span>
                        <textarea required rows={3} value={f.description} onChange={set("description")} className={`${field} resize-none`} />
                    </label>
                    <label className="block">
                        <span className={label}>Price (LKR)</span>
                        <input required type="number" min="0" step="100" value={f.price} onChange={set("price")} placeholder="3500" className={field} />
                    </label>
                    <div className="flex flex-col justify-end gap-3 pb-1 text-sm text-white/75">
                        <label className="flex cursor-pointer items-center gap-3">
                            <input type="checkbox" checked={f.from} onChange={set("from")} className="h-4 w-4 accent-[#c9a96e]" />
                            Show “From” before the price
                        </label>
                        <label className="flex cursor-pointer items-center gap-3">
                            <input type="checkbox" checked={f.active} onChange={set("active")} className="h-4 w-4 accent-[#c9a96e]" />
                            Visible on the website
                        </label>
                    </div>
                </div>

                {error && <p className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

                <div className="mt-8 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-white/25 px-7 py-3 text-[11px] tracking-[.25em] uppercase text-white transition-colors hover:border-gold hover:text-gold"
                    >
                        Cancel
                    </button>
                    <button
                        disabled={saving}
                        className="rounded-full bg-gradient-to-r from-gold to-gold-light px-9 py-3 text-[11px] font-medium tracking-[.25em] uppercase text-ink disabled:cursor-wait disabled:opacity-60"
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            </form>
        </div>
    );
}

// ---------- Page ----------
export default function AdminServices() {
    const { logout } = useOutletContext();
    const [list, setList] = useState(null);
    const [error, setError] = useState("");
    const [form, setForm] = useState(null); // null = closed, {} = new, service = editing
    const [busyId, setBusyId] = useState(null);

    const load = useCallback(async () => {
        try {
            setList(await adminApi.services());
            setError("");
        } catch (e) {
            if (e.status === 401) return logout();
            setError(e.message);
        }
    }, [logout]);

    useEffect(() => {
        load();
    }, [load]);

    const toggle = async (s) => {
        setBusyId(s.id);
        try {
            await adminApi.updateService(s.id, { ...s, active: !s.active });
            await load();
        } catch (e) {
            if (e.status === 401) return logout();
            setError(e.message);
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl">Services & prices</h1>
                    <p className="mt-2 text-sm text-white/50">Changes appear on the website straight away.</p>
                </div>
                <button
                    onClick={() => setForm({})}
                    className="rounded-full bg-gradient-to-r from-gold to-gold-light px-8 py-3 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_30px_rgba(201,169,110,.5)]"
                >
                    + Add service
                </button>
            </div>

            {error && <p className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

            {!list ? (
                <p className="mt-10 animate-pulse text-center text-sm text-white/50">Loading services...</p>
            ) : (
                CATEGORIES.map((c) => {
                    const items = list.filter((s) => s.category === c.id);
                    if (items.length === 0) return null;
                    return (
                        <section key={c.id} className="mt-10">
                            <p className="text-[11px] tracking-[.35em] uppercase text-gold">{c.label}</p>
                            <div className="mt-4 divide-y divide-white/5 overflow-hidden rounded-2xl border border-gold/20">
                                {items.map((s) => (
                                    <div key={s.id} className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 ${s.active ? "" : "opacity-50"}`}>
                                        <div className="min-w-[200px] flex-1">
                                            <p className="font-serif text-lg text-white">
                                                {s.name}
                                                {!s.active && <span className="ml-3 align-middle text-[9px] tracking-[.25em] uppercase text-white/50">Hidden</span>}
                                            </p>
                                            <p className="mt-1 text-xs text-white/50">
                                                <span className="text-gold">◷</span> {dur(s.duration)} · {s.from ? "From " : ""}
                                                {money(s.price)}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setForm(s)}
                                                className="rounded-full border border-gold/50 px-5 py-1.5 text-[10px] tracking-[.2em] uppercase text-gold transition-colors hover:bg-gold hover:text-ink"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                disabled={busyId === s.id}
                                                onClick={() => toggle(s)}
                                                className="rounded-full border border-white/20 px-5 py-1.5 text-[10px] tracking-[.2em] uppercase text-white/70 transition-colors hover:border-gold hover:text-gold disabled:opacity-40"
                                            >
                                                {s.active ? "Hide" : "Show"}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    );
                })
            )}

            <p className="mt-10 text-center text-xs text-white/30">
                Hidden services disappear from the website and cannot be booked. Bookings that already exist are not affected.
            </p>

            {form && (
                <ServiceForm
                    initial={form}
                    onClose={() => setForm(null)}
                    onSaved={() => {
                        setForm(null);
                        load();
                    }}
                    onUnauthorized={logout}
                />
            )}
        </div>
    );
}