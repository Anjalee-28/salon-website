import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { adminApi } from "../../adminApi";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const field =
    "rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition focus:border-gold [color-scheme:dark] disabled:opacity-30";
const label = "mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50";

export default function AdminHours() {
    const { logout } = useOutletContext();
    const [hours, setHours] = useState(null);
    const [settings, setSettings] = useState(null);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        Promise.all([adminApi.hours(), adminApi.settings()])
            .then(([h, s]) => {
                setHours(h);
                setSettings(s);
            })
            .catch((e) => (e.status === 401 ? logout() : setError(e.message)));
    }, [logout]);

    const setDay = (i, patch) => {
        setSaved(false);
        setHours(hours.map((h, n) => (n === i ? { ...h, ...patch } : h)));
    };
    const setSetting = (k) => (e) => {
        setSaved(false);
        setSettings({ ...settings, [k]: Number(e.target.value) });
    };

    const save = async () => {
        setSaving(true);
        setError("");
        setSaved(false);
        try {
            await adminApi.saveHours(hours);
            await adminApi.saveSettings(settings);
            setSaved(true);
        } catch (e) {
            if (e.status === 401) return logout();
            setError(e.message);
        } finally {
            setSaving(false);
        }
    };

    if (!hours || !settings) {
        return error ? (
            <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>
        ) : (
            <p className="animate-pulse text-center text-sm text-white/50">Loading...</p>
        );
    }

    return (
        <div>
            <h1 className="font-serif text-3xl">Hours & settings</h1>
            <p className="mt-2 text-sm text-white/50">Customers can only book inside these times.</p>

            <div className="mt-8 grid gap-8 lg:grid-cols-5">
                {/* Opening hours */}
                <section className="rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-6 lg:col-span-3">
                    <p className="text-[11px] tracking-[.35em] uppercase text-gold">Opening hours</p>
                    <div className="mt-5 divide-y divide-white/5">
                        {hours.map((h, i) => (
                            <div key={h.weekday} className="flex flex-wrap items-center gap-4 py-3">
                                <p className="w-28 font-serif text-lg text-white">{DAYS[i]}</p>

                                <button
                                    onClick={() => setDay(i, { closed: !h.closed })}
                                    className={`w-24 rounded-full border px-4 py-1.5 text-[10px] tracking-[.2em] uppercase transition-colors ${h.closed ? "border-white/20 text-white/45" : "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                                        }`}
                                >
                                    {h.closed ? "Closed" : "Open"}
                                </button>

                                <div className="flex items-center gap-3">
                                    <input type="time" disabled={h.closed} value={h.open} onChange={(e) => setDay(i, { open: e.target.value })} className={field} />
                                    <span className="text-white/30">to</span>
                                    <input type="time" disabled={h.closed} value={h.close} onChange={(e) => setDay(i, { close: e.target.value })} className={field} />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Booking settings */}
                <section className="h-fit rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-6 lg:col-span-2">
                    <p className="text-[11px] tracking-[.35em] uppercase text-gold">Booking settings</p>

                    <label className="mt-6 block">
                        <span className={label}>Appointments at the same time</span>
                        <input type="number" min="1" max="20" value={settings.capacity} onChange={setSetting("capacity")} className={`${field} w-full`} />
                        <span className="mt-2 block text-xs text-white/40">Usually the number of staff working. If it is 2, a third customer cannot book the same time.</span>
                    </label>

                    <label className="mt-6 block">
                        <span className={label}>Time between booking slots</span>
                        <select value={settings.step} onChange={setSetting("step")} className={`${field} w-full`}>
                            {[15, 30, 60].map((m) => (
                                <option key={m} value={m} className="bg-ink">{m} minutes</option>
                            ))}
                        </select>
                    </label>

                    <label className="mt-6 block">
                        <span className={label}>Customers can book up to (days ahead)</span>
                        <input type="number" min="1" max="90" value={settings.windowDays} onChange={setSetting("windowDays")} className={`${field} w-full`} />
                    </label>
                </section>
            </div>

            {error && <p className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
            {saved && <p className="panel-in mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">Saved. The website now uses these hours and settings.</p>}

            <button
                onClick={save}
                disabled={saving}
                className="mt-8 rounded-full bg-gradient-to-r from-gold to-gold-light px-10 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_30px_rgba(201,169,110,.5)] disabled:cursor-wait disabled:opacity-60"
            >
                {saving ? "Saving..." : "Save changes"}
            </button>
        </div>
    );
}