import { useEffect, useState } from "react";
import { site, services } from "../data/site";
import { contact } from "../data/contact";
import { api } from "../api";

const field =
    "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:bg-white/10";

const toMin = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
};
const fmt = (t) => {
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

// Is the salon open right now? (Sri Lanka time)
function getStatus(hours) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Colombo", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type).value;
    const todayIdx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
    const t = hours[todayIdx];
    const mins = Number(get("hour")) * 60 + Number(get("minute"));
    const isOpen = !!t && !t.closed && mins >= toMin(t.open) && mins < toMin(t.close);
    return { todayIdx, isOpen };
}

export default function Contact() {
    const d = (s) => ({ animationDelay: `${s}s` });
    const [hours, setHours] = useState(null); // null = still loading
    const [sent, setSent] = useState(false);
    const [form, setForm] = useState({ name: "", phone: "", service: "", date: "", message: "" });
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    // Live opening hours from the server. If the server is down, use the hours saved in the website.
    useEffect(() => {
        api.hours().then(setHours).catch(() => setHours(contact.hours));
    }, []);
    const { todayIdx, isOpen } = hours ? getStatus(hours) : { todayIdx: -1, isOpen: false };

    // Sends the enquiry to the salon's WhatsApp
    const submit = (e) => {
        e.preventDefault();
        const lines = [
            `Hello ${site.name}!`,
            `Name: ${form.name}`,
            `Phone: ${form.phone}`,
            form.service && `Service: ${form.service}`,
            form.date && `Preferred date: ${form.date}`,
            form.message && `Message: ${form.message}`,
        ].filter(Boolean);
        window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
        setSent(true);
    };

    const cards = [
        { icon: "✆", title: "Call us", text: contact.phone, href: `tel:${contact.phoneLink}` },
        { icon: "✉", title: "Email", text: contact.email, href: `mailto:${contact.email}` },
        {
            icon: "◎",
            title: "WhatsApp",
            text: "Message us anytime",
            href: `https://wa.me/${site.whatsapp}`,
            external: true,
        },
    ];

    return (
        <div className="relative bg-ink">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,.16),transparent_65%)]" />

            {/* ---------- Header ---------- */}
            <header className="relative mx-auto max-w-7xl px-6 pt-40 pb-14 text-center">
                <p className="fade-up inline-flex items-center gap-3 text-[11px] tracking-[.4em] uppercase text-gold/90" style={d(0.1)}>
                    <span className="h-px w-10 bg-gold" /> Contact <span className="h-px w-10 bg-gold" />
                </p>
                <h1 className="font-serif font-normal text-5xl sm:text-6xl lg:text-7xl leading-[1.05] mt-6">
                    <span className="reveal block"><span style={d(0.2)}>Let us</span></span>
                    <span className="reveal block"><span style={d(0.4)}><span className="gold-shine italic">hear from you</span></span></span>
                </h1>
                <p className="fade-up mx-auto mt-6 max-w-xl text-white/65 leading-relaxed" style={d(0.8)}>
                    Questions, bookings or special requests, we are happy to help. Send us a message and we will reply as soon as we can.
                </p>
            </header>

            {/* ---------- Form + Info ---------- */}
            <section className="relative mx-auto grid max-w-7xl gap-8 px-6 py-6 lg:grid-cols-5">
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="fade-up rounded-3xl border border-gold/25 bg-gradient-to-b from-white/[.05] to-transparent p-7 sm:p-10 lg:col-span-3"
                    style={d(0.3)}
                >
                    <h2 className="font-serif text-2xl sm:text-3xl">Send a message</h2>
                    <p className="mt-2 text-sm text-white/50">Your message opens in WhatsApp, ready to send.</p>

                    <div className="mt-8 grid gap-5 sm:grid-cols-2">
                        <label className="block">
                            <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Name *</span>
                            <input required value={form.name} onChange={set("name")} placeholder="Your name" className={field} />
                        </label>
                        <label className="block">
                            <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Phone *</span>
                            <input required type="tel" value={form.phone} onChange={set("phone")} placeholder="07X XXX XXXX" className={field} />
                        </label>
                        <label className="block">
                            <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Service</span>
                            <select value={form.service} onChange={set("service")} className={field}>
                                <option value="" className="bg-ink">General enquiry</option>
                                {services.map((s) => (
                                    <option key={s.id} value={s.name} className="bg-ink">{s.name}</option>
                                ))}
                            </select>
                        </label>
                        <label className="block">
                            <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Preferred date</span>
                            <input type="date" value={form.date} onChange={set("date")} className={`${field} [color-scheme:dark]`} />
                        </label>
                        <label className="block sm:col-span-2">
                            <span className="mb-2 block text-[10px] tracking-[.25em] uppercase text-white/50">Message</span>
                            <textarea rows={4} value={form.message} onChange={set("message")} placeholder="Tell us what you have in mind..." className={`${field} resize-none`} />
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="mt-8 w-full rounded-full bg-gradient-to-r from-gold to-gold-light py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_35px_rgba(201,169,110,.5)] sm:w-auto sm:px-12"
                    >
                        Send via WhatsApp →
                    </button>
                    {sent && <p className="panel-in mt-4 text-sm text-gold">Opening WhatsApp... just press send there. Thank you!</p>}
                </form>

                {/* Info */}
                <div className="space-y-5 lg:col-span-2">
                    {cards.map((c, i) => (
                        <a
                            key={c.title}
                            href={c.href}
                            {...(c.external ? { target: "_blank", rel: "noreferrer" } : {})}
                            className="fade-up group flex items-center gap-5 rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-5 transition-all duration-500 hover:-translate-y-1 hover:border-gold/60"
                            style={d(0.4 + i * 0.1)}
                        >
                            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/40 text-lg text-gold transition-colors group-hover:bg-gold group-hover:text-ink">
                                {c.icon}
                            </span>
                            <span>
                                <span className="block text-[10px] tracking-[.3em] uppercase text-gold">{c.title}</span>
                                <span className="mt-1 block text-white/85">{c.text}</span>
                            </span>
                        </a>
                    ))}

                    {/* Address */}
                    <div className="fade-up flex items-start gap-5 rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-5" style={d(0.7)}>
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/40 text-lg text-gold">⌖</span>
                        <span>
                            <span className="block text-[10px] tracking-[.3em] uppercase text-gold">Visit us</span>
                            <span className="mt-1 block text-white/85">
                                {contact.address.map((l, i) => <span key={i} className="block">{l}</span>)}
                            </span>
                        </span>
                    </div>

                    {/* Hours */}
                    <div className="fade-up rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-6" style={d(0.8)}>
                        <div className="flex items-center justify-between">
                            <p className="text-[10px] tracking-[.3em] uppercase text-gold">Opening hours</p>
                            {hours && (
                                <span
                                    className={`flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] tracking-[.2em] uppercase ${isOpen ? "border-emerald-400/40 text-emerald-300" : "border-white/20 text-white/50"
                                        }`}
                                >
                                    <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "animate-pulse bg-emerald-400" : "bg-white/40"}`} />
                                    {isOpen ? "Open now" : "Closed now"}
                                </span>
                            )}
                        </div>
                        {!hours ? (
                            <div className="mt-4 space-y-3">
                                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                                    <div key={i} className="h-5 animate-pulse rounded bg-white/5" />
                                ))}
                            </div>
                        ) : (
                            <ul className="mt-4 divide-y divide-white/10 text-sm">
                                {hours.map((h, i) => (
                                    <li key={h.day} className={`flex justify-between py-2.5 ${i === todayIdx ? "text-gold" : "text-white/65"}`}>
                                        <span>{h.day}</span>
                                        <span>{h.closed ? "Closed" : `${fmt(h.open)} – ${fmt(h.close)}`}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </section>

            {/* ---------- Map ---------- */}
            <section className="relative mx-auto max-w-7xl px-6 py-14">
                <div className="overflow-hidden rounded-3xl border border-gold/25 shadow-[0_30px_80px_rgba(0,0,0,.5)]">
                    <iframe
                        title="Salon location"
                        src={`https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery)}&output=embed`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-[360px] w-full sm:h-[440px] [filter:grayscale(1)_invert(.92)_contrast(.9)]"
                    />
                </div>

                {/* Socials */}
                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                    {contact.socials.filter((s) => s.url).map((s) => (
                        <a
                            key={s.label}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-white/20 px-6 py-3 text-[11px] tracking-[.25em] uppercase text-white/80 transition-colors hover:border-gold hover:text-gold"
                        >
                            {s.label}
                        </a>
                    ))}
                </div>
            </section>
        </div>
    );
}