import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { categories, services as staticServices, site } from "../data/site";
import { contact } from "../data/contact";
import { api } from "../api";

const field =
    "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:bg-white/10";

const money = (n) => `LKR ${n.toLocaleString("en-US")}`;
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m} min`);
const fmt12 = (min) => {
    const h = Math.floor(min / 60);
    return `${h % 12 || 12}:${String(min % 60).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
const fmtDay = (dt, opts) => dt.toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
const colomboToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date()); // YYYY-MM-DD

const steps = ["Service", "Date & time", "Your details", "Confirm"];
const EMPTY = { name: "", phone: "", email: "", notes: "" };
const NO_SLOTS = { loading: false, error: "", closed: false, list: [] };

export default function Booking() {
    const [params] = useSearchParams();
    const d = (s) => ({ animationDelay: `${s}s` });

    // Start with the website's own list, then replace it with the live list from the server
    const [services, setServices] = useState(staticServices);
    const [hours, setHours] = useState(contact.hours);
    useEffect(() => {
        api.services().then(setServices).catch(() => { });
        api.hours().then(setHours).catch(() => { });
    }, []);

    // Coming from "Book this" on the Services page? Skip step 1.
    const preset = staticServices.find((s) => s.id === params.get("service"));
    const [step, setStep] = useState(preset ? 2 : 1);
    const [cat, setCat] = useState(preset ? preset.cat : "all");
    const [serviceId, setServiceId] = useState(preset ? preset.id : null);
    const [dayKey, setDayKey] = useState(null);
    const [time, setTime] = useState(null); // minutes from midnight
    const [form, setForm] = useState(EMPTY);
    const [slots, setSlots] = useState(NO_SLOTS);
    const [refresh, setRefresh] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(null); // booking returned by the server

    // Service added later in the dashboard? Pre-select it once the live list arrives
    useEffect(() => {
        const wanted = services.find((s) => s.id === params.get("service"));
        if (wanted && !serviceId) {
            setServiceId(wanted.id);
            setCat(wanted.cat);
            setStep(2);
        }
    }, [services]); // eslint-disable-line react-hooks/exhaustive-deps

    const service = services.find((s) => s.id === serviceId);
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    // Next 21 days (Sri Lanka dates)
    const days = useMemo(() => {
        const [y, m, dd] = colomboToday().split("-").map(Number);
        return Array.from({ length: 21 }, (_, i) => {
            const dt = new Date(Date.UTC(y, m - 1, dd + i));
            return { dt, key: dt.toISOString().slice(0, 10), idx: (dt.getUTCDay() + 6) % 7 };
        });
    }, []);
    const day = days.find((x) => x.key === dayKey);

    // Ask the server which times are free
    useEffect(() => {
        if (!dayKey || !serviceId) return;
        let stale = false;
        setSlots({ ...NO_SLOTS, loading: true });
        api
            .availability(dayKey, serviceId)
            .then((r) => !stale && setSlots({ ...NO_SLOTS, closed: !!r.closed, list: r.slots }))
            .catch((e) => !stale && setSlots({ ...NO_SLOTS, error: e.message }));
        return () => {
            stale = true;
        };
    }, [dayKey, serviceId, refresh]);

    const visibleServices = cat === "all" ? services : services.filter((s) => s.cat === cat);
    const dateLabel = day ? fmtDay(day.dt, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";

    const canNext =
        (step === 1 && serviceId) ||
        (step === 2 && dayKey && time !== null) ||
        (step === 3 && form.name.trim().length >= 2 && form.phone.replace(/\D/g, "").length >= 9) ||
        step === 4;

    const go = (n) => {
        setError("");
        setStep(n);
    };

    const confirm = async () => {
        setSubmitting(true);
        setError("");
        try {
            const booking = await api.book({
                serviceId,
                date: dayKey,
                start: time,
                name: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                notes: form.notes.trim(),
            });
            setDone(booking);
        } catch (e) {
            setError(e.message);
            if (e.status === 409) {
                // someone else took the slot a moment ago
                setTime(null);
                setRefresh((n) => n + 1);
                setStep(2);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const reset = () => {
        setStep(1);
        setCat("all");
        setServiceId(null);
        setDayKey(null);
        setTime(null);
        setForm(EMPTY);
        setSlots(NO_SLOTS);
        setError("");
        setDone(null);
    };

    const whatsappText = done
        ? encodeURIComponent(
            [
                `Hello ${site.name}! I just booked online.`,
                `Reference: ${done.reference}`,
                `Service: ${done.service}`,
                `Date: ${dateLabel}`,
                `Time: ${fmt12(done.start)}`,
                `Name: ${form.name}`,
            ].join("\n")
        )
        : "";

    return (
        <div className="relative bg-ink">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,.16),transparent_65%)]" />

            {/* ---------- Header ---------- */}
            <header className="relative mx-auto max-w-7xl px-6 pt-40 pb-10 text-center">
                <p className="fade-up inline-flex items-center gap-3 text-[11px] tracking-[.4em] uppercase text-gold/90" style={d(0.1)}>
                    <span className="h-px w-10 bg-gold" /> Book now <span className="h-px w-10 bg-gold" />
                </p>
                <h1 className="font-serif font-normal text-5xl sm:text-6xl lg:text-7xl leading-[1.05] mt-6">
                    <span className="reveal block"><span style={d(0.2)}>Reserve your</span></span>
                    <span className="reveal block"><span style={d(0.4)}><span className="gold-shine italic">moment</span></span></span>
                </h1>
            </header>

            {done ? (
                /* ---------- Success ---------- */
                <section className="relative mx-auto max-w-2xl px-6 pb-24">
                    <div className="panel-in rounded-3xl border border-gold/30 bg-gradient-to-b from-white/[.05] to-transparent p-10 text-center">
                        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold text-2xl text-gold">✓</span>
                        <h2 className="mt-6 font-serif text-3xl">You are booked in, {form.name.trim().split(" ")[0]}!</h2>
                        <p className="mt-3 text-sm leading-relaxed text-white/60">
                            Your appointment is saved. Our team will confirm it by phone or WhatsApp shortly.
                        </p>

                        <div className="mt-8 rounded-2xl border border-gold/30 bg-gold/5 p-5">
                            <p className="text-[10px] tracking-[.3em] uppercase text-gold">Booking reference</p>
                            <p className="mt-1 font-serif text-3xl tracking-[.15em] text-white">{done.reference}</p>
                        </div>

                        <div className="mt-4 rounded-2xl border border-white/10 p-5 text-left text-sm text-white/70">
                            <p className="font-serif text-lg text-white">{done.service}</p>
                            <p className="mt-1">{dateLabel} · {fmt12(done.start)}</p>
                            <p className="mt-1 text-xs text-white/40">Status: waiting for confirmation</p>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                            <a
                                href={`https://wa.me/${site.whatsapp}?text=${whatsappText}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full border border-gold/50 px-7 py-3 text-[11px] tracking-[.25em] uppercase text-gold transition-colors hover:bg-gold hover:text-ink"
                            >
                                Send details on WhatsApp
                            </a>
                            <button
                                onClick={reset}
                                className="rounded-full border border-white/25 px-7 py-3 text-[11px] tracking-[.25em] uppercase text-white transition-colors hover:border-gold hover:text-gold"
                            >
                                Book another
                            </button>
                            <Link to="/" className="rounded-full px-7 py-3 text-[11px] tracking-[.25em] uppercase text-white/50 hover:text-gold">
                                Back home
                            </Link>
                        </div>
                    </div>
                </section>
            ) : (
                <>
                    {/* ---------- Stepper ---------- */}
                    <div className="relative mx-auto max-w-3xl px-6 pb-10">
                        <ol className="flex items-center">
                            {steps.map((label, i) => {
                                const n = i + 1;
                                const state = step > n ? "done" : step === n ? "active" : "todo";
                                return (
                                    <li key={label} className="flex flex-1 items-center last:flex-none">
                                        <div className="flex flex-col items-center gap-2">
                                            <span
                                                className={`grid h-9 w-9 place-items-center rounded-full border text-xs transition-all duration-500 ${state === "done"
                                                        ? "border-gold bg-gold text-ink"
                                                        : state === "active"
                                                            ? "border-gold text-gold shadow-[0_0_20px_rgba(201,169,110,.4)]"
                                                            : "border-white/20 text-white/40"
                                                    }`}
                                            >
                                                {state === "done" ? "✓" : n}
                                            </span>
                                            <span className={`hidden text-[9px] tracking-[.25em] uppercase sm:block ${state === "todo" ? "text-white/35" : "text-gold"}`}>
                                                {label}
                                            </span>
                                        </div>
                                        {n < steps.length && (
                                            <span className={`mx-2 mb-0 h-px flex-1 transition-colors duration-500 sm:mb-6 ${step > n ? "bg-gold" : "bg-white/15"}`} />
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </div>

                    {/* ---------- Wizard ---------- */}
                    <section className="relative mx-auto grid max-w-7xl gap-8 px-6 pb-24 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <div key={step} className="panel-in rounded-3xl border border-gold/25 bg-gradient-to-b from-white/[.05] to-transparent p-6 sm:p-10">
                                {/* STEP 1 */}
                                {step === 1 && (
                                    <>
                                        <h2 className="font-serif text-2xl sm:text-3xl">Choose your service</h2>
                                        <div className="mt-6 flex gap-1 overflow-x-auto rounded-full border border-white/10 p-1.5">
                                            {categories.map((c) => (
                                                <button
                                                    key={c.id}
                                                    onClick={() => setCat(c.id)}
                                                    className={`whitespace-nowrap rounded-full px-5 py-2 text-[11px] tracking-[.25em] uppercase transition-all ${cat === c.id ? "bg-gold text-ink font-medium" : "text-white/60 hover:text-gold"
                                                        }`}
                                                >
                                                    {c.label}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="mt-6 grid max-h-[460px] gap-3 overflow-y-auto pr-1">
                                            {visibleServices.map((s) => (
                                                <button
                                                    key={s.id}
                                                    onClick={() => {
                                                        setServiceId(s.id);
                                                        setTime(null); // a different service has a different length
                                                    }}
                                                    className={`flex items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${serviceId === s.id ? "border-gold bg-gold/10" : "border-white/10 hover:border-gold/50"
                                                        }`}
                                                >
                                                    <span>
                                                        <span className="block font-serif text-lg text-white">{s.name}</span>
                                                        <span className="mt-1 block text-xs text-white/50">
                                                            <span className="text-gold">◷</span> {dur(s.duration)}
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 text-right">
                                                        <span className="block text-[9px] tracking-[.25em] uppercase text-white/40">{s.from ? "From" : "Price"}</span>
                                                        <span className="font-serif text-lg text-gold-light">{money(s.price)}</span>
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {/* STEP 2 */}
                                {step === 2 && (
                                    <>
                                        <h2 className="font-serif text-2xl sm:text-3xl">Pick a date & time</h2>
                                        <p className="mt-6 text-[10px] tracking-[.3em] uppercase text-gold">Date</p>
                                        <div className="mt-3 flex gap-3 overflow-x-auto pb-3">
                                            {days.map((x) => {
                                                const closed = !!hours[x.idx]?.closed;
                                                const active = dayKey === x.key;
                                                return (
                                                    <button
                                                        key={x.key}
                                                        disabled={closed}
                                                        onClick={() => {
                                                            setDayKey(x.key);
                                                            setTime(null);
                                                        }}
                                                        className={`flex w-[68px] shrink-0 flex-col items-center rounded-2xl border py-3 transition-all ${closed
                                                                ? "cursor-not-allowed border-white/5 opacity-30"
                                                                : active
                                                                    ? "border-gold bg-gold text-ink"
                                                                    : "border-white/15 hover:border-gold/60"
                                                            }`}
                                                    >
                                                        <span className="text-[9px] tracking-[.2em] uppercase opacity-70">{fmtDay(x.dt, { weekday: "short" })}</span>
                                                        <span className="font-serif text-2xl leading-tight">{x.dt.getUTCDate()}</span>
                                                        <span className="text-[9px] tracking-[.2em] uppercase opacity-70">
                                                            {closed ? "Closed" : fmtDay(x.dt, { month: "short" })}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <p className="mt-6 text-[10px] tracking-[.3em] uppercase text-gold">Time</p>
                                        {!day ? (
                                            <p className="mt-3 text-sm text-white/40">Select a date first.</p>
                                        ) : slots.loading ? (
                                            <p className="mt-3 animate-pulse text-sm text-white/50">Checking availability...</p>
                                        ) : slots.error ? (
                                            <p className="mt-3 text-sm text-red-300">
                                                {slots.error}{" "}
                                                <a className="text-gold underline" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a>
                                            </p>
                                        ) : slots.closed ? (
                                            <p className="mt-3 text-sm text-white/50">We are closed on this day. Please pick another date.</p>
                                        ) : slots.list.length === 0 || slots.list.every((s) => !s.available) ? (
                                            <p className="mt-3 text-sm text-white/50">Fully booked on this day. Please pick another date.</p>
                                        ) : (
                                            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                                                {slots.list.map((s) => (
                                                    <button
                                                        key={s.start}
                                                        disabled={!s.available}
                                                        onClick={() => setTime(s.start)}
                                                        className={`rounded-xl border py-3 text-sm transition-all ${!s.available
                                                                ? "cursor-not-allowed border-white/5 text-white/25 line-through"
                                                                : time === s.start
                                                                    ? "border-gold bg-gold text-ink font-medium"
                                                                    : "border-white/15 text-white/75 hover:border-gold/60"
                                                            }`}
                                                    >
                                                        {fmt12(s.start)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* STEP 3 */}
                                {step === 3 && (
                                    <>
                                        <h2 className="font-serif text-2xl sm:text-3xl">Your details</h2>
                                        <div className="mt-8 grid gap-5 sm:grid-cols-2">
                                            <label className="block">
                                                <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Name *</span>
                                                <input value={form.name} onChange={set("name")} placeholder="Your name" className={field} />
                                            </label>
                                            <label className="block">
                                                <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Phone *</span>
                                                <input type="tel" value={form.phone} onChange={set("phone")} placeholder="07X XXX XXXX" className={field} />
                                            </label>
                                            <label className="block sm:col-span-2">
                                                <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Email (optional)</span>
                                                <input type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" className={field} />
                                            </label>
                                            <label className="block sm:col-span-2">
                                                <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Notes (optional)</span>
                                                <textarea rows={4} value={form.notes} onChange={set("notes")} placeholder="Reference photos, allergies, anything we should know..." className={`${field} resize-none`} />
                                            </label>
                                        </div>
                                    </>
                                )}

                                {/* STEP 4 */}
                                {step === 4 && service && (
                                    <>
                                        <h2 className="font-serif text-2xl sm:text-3xl">Review & confirm</h2>
                                        <dl className="mt-8 divide-y divide-white/10 text-sm">
                                            {[
                                                ["Service", service.name],
                                                ["Date", dateLabel],
                                                ["Time", fmt12(time)],
                                                ["Name", form.name],
                                                ["Phone", form.phone],
                                                form.email && ["Email", form.email],
                                                form.notes && ["Notes", form.notes],
                                            ]
                                                .filter(Boolean)
                                                .map(([k, v]) => (
                                                    <div key={k} className="flex justify-between gap-6 py-3">
                                                        <dt className="text-[10px] tracking-[.25em] uppercase text-white/45">{k}</dt>
                                                        <dd className="text-right text-white/85">{v}</dd>
                                                    </div>
                                                ))}
                                        </dl>
                                        <p className="mt-6 text-xs leading-relaxed text-white/45">
                                            Your appointment is saved straight away. Our team will confirm it by phone or WhatsApp.
                                        </p>
                                    </>
                                )}

                                {error && (
                                    <p className="panel-in mt-6 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>
                                )}

                                {/* Buttons */}
                                <div className="mt-8 flex items-center justify-between gap-4">
                                    {step > 1 ? (
                                        <button
                                            onClick={() => go(step - 1)}
                                            className="rounded-full border border-white/25 px-7 py-3 text-[11px] tracking-[.25em] uppercase text-white transition-colors hover:border-gold hover:text-gold"
                                        >
                                            ← Back
                                        </button>
                                    ) : (
                                        <span />
                                    )}
                                    {step < 4 ? (
                                        <button
                                            disabled={!canNext}
                                            onClick={() => go(step + 1)}
                                            className="rounded-full bg-gradient-to-r from-gold to-gold-light px-9 py-3.5 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-all hover:shadow-[0_0_30px_rgba(201,169,110,.5)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:shadow-none"
                                        >
                                            Continue →
                                        </button>
                                    ) : (
                                        <button
                                            onClick={confirm}
                                            disabled={submitting}
                                            className="rounded-full bg-gradient-to-r from-gold to-gold-light px-9 py-3.5 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-all hover:shadow-[0_0_30px_rgba(201,169,110,.5)] disabled:cursor-wait disabled:opacity-60"
                                        >
                                            {submitting ? "Booking..." : "Confirm booking →"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* ---------- Summary ---------- */}
                        <aside className="lg:sticky lg:top-28 lg:self-start">
                            <div className="rounded-3xl border border-gold/25 bg-gradient-to-b from-white/[.05] to-transparent p-7">
                                <p className="text-[10px] tracking-[.3em] uppercase text-gold">Your booking</p>
                                {service ? (
                                    <>
                                        <p className="mt-4 font-serif text-2xl text-white">{service.name}</p>
                                        <p className="mt-1 text-xs text-white/50">
                                            <span className="text-gold">◷</span> {dur(service.duration)}
                                        </p>
                                    </>
                                ) : (
                                    <p className="mt-4 text-sm text-white/40">No service selected yet.</p>
                                )}
                                <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm text-white/70">
                                    <p><span className="text-white/40">Date: </span>{day ? dateLabel : "—"}</p>
                                    <p><span className="text-white/40">Time: </span>{time !== null ? fmt12(time) : "—"}</p>
                                </div>
                                {service && (
                                    <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-5">
                                        <span className="text-[10px] tracking-[.25em] uppercase text-white/40">{service.from ? "From" : "Total"}</span>
                                        <span className="font-serif text-2xl text-gold-light">{money(service.price)}</span>
                                    </div>
                                )}
                            </div>
                            <p className="mt-4 text-center text-xs text-white/35">
                                Need help? <a className="text-gold" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">Chat with us</a>
                            </p>
                        </aside>
                    </section>
                </>
            )}
        </div>
    );
}