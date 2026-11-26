import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categories, services as staticServices, site } from "../data/site";
import { api } from "../api";

const money = (n) => `LKR ${n.toLocaleString("en-US")}`;
const hours = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m} min`);

export default function Services() {
    const [cat, setCat] = useState("all");
    const [services, setServices] = useState(null); // null = still loading
    const d = (s) => ({ animationDelay: `${s}s` });

    // Live list from the server. If the server is down, use the list saved in the website.
    useEffect(() => {
        api.services().then(setServices).catch(() => setServices(staticServices));
    }, []);

    const list = !services ? [] : cat === "all" ? services : services.filter((s) => s.cat === cat);
    // Only show filter buttons for categories that have at least one service
    const tabs = categories.filter((c) => c.id === "all" || (services || []).some((s) => s.cat === c.id));

    return (
        <div className="relative bg-ink">
            {/* soft gold glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,.16),transparent_65%)]" />

            {/* ---------- Header ---------- */}
            <header className="relative mx-auto max-w-7xl px-6 pt-40 pb-14 text-center">
                <p className="fade-up inline-flex items-center gap-3 text-[11px] tracking-[.4em] uppercase text-gold/90" style={d(0.1)}>
                    <span className="h-px w-10 bg-gold" /> Our Services <span className="h-px w-10 bg-gold" />
                </p>
                <h1 className="font-serif font-normal text-5xl sm:text-6xl lg:text-7xl leading-[1.05] mt-6">
                    <span className="reveal block"><span style={d(0.2)}>Crafted for</span></span>
                    <span className="reveal block"><span style={d(0.4)}><span className="gold-shine italic">You</span></span></span>
                </h1>
                <p className="fade-up mx-auto mt-6 max-w-xl text-white/65 leading-relaxed" style={d(0.8)}>
                    From everyday elegance to your most important day. Every treatment is tailored by artists who care about the details.
                </p>
            </header>

            {/* ---------- Filter ---------- */}
            <div className="sticky top-24 z-30 flex justify-center px-4">
                <div className="flex gap-1 overflow-x-auto rounded-full border border-white/10 bg-ink/70 backdrop-blur-xl p-1.5 max-w-full">
                    {tabs.map((c) => (
                        <button
                            key={c.id}
                            onClick={() => setCat(c.id)}
                            className={`whitespace-nowrap rounded-full px-5 py-2 text-[11px] tracking-[.25em] uppercase transition-all duration-300 ${cat === c.id ? "bg-gold text-ink font-medium" : "text-white/60 hover:text-gold"
                                }`}
                        >
                            {c.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ---------- Grid ---------- */}
            <section className="relative mx-auto max-w-7xl px-6 py-14">
                {!services ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="h-72 animate-pulse rounded-2xl border border-gold/10 bg-white/[.03]" />
                        ))}
                    </div>
                ) : (
                    <div key={cat} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {list.map((s, i) => (
                            <article
                                key={s.id}
                                className="fade-up group relative flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_20px_60px_rgba(201,169,110,.12)]"
                                style={d(i * 0.07)}
                            >
                                <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/10 blur-2xl transition-opacity duration-500 opacity-0 group-hover:opacity-100" />

                                <div className="flex items-center justify-between text-[10px] tracking-[.3em] uppercase">
                                    <span className="text-gold">{categories.find((c) => c.id === s.cat)?.label}</span>
                                    <span className="text-white/30">{String(i + 1).padStart(2, "0")}</span>
                                </div>

                                <h2 className="mt-5 font-serif text-2xl text-white">{s.name}</h2>
                                <p className="mt-3 flex-1 text-sm leading-relaxed text-white/60">{s.desc}</p>

                                <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-5">
                                    <div>
                                        <p className="text-[10px] tracking-[.25em] uppercase text-white/40">{s.from ? "From" : "Price"}</p>
                                        <p className="font-serif text-xl text-gold-light">{money(s.price)}</p>
                                    </div>
                                    <p className="text-xs text-white/50">
                                        <span className="mr-1.5 text-gold">◷</span>{hours(s.duration)}
                                    </p>
                                </div>

                                <Link
                                    to={`/booking?service=${s.id}`}
                                    className="mt-5 block rounded-full border border-gold/40 py-3 text-center text-[11px] tracking-[.25em] uppercase text-gold transition-all hover:bg-gold hover:text-ink"
                                >
                                    Book this →
                                </Link>
                            </article>
                        ))}
                    </div>
                )}

                <p className="mt-10 text-center text-xs text-white/35">
                    Prices are a guide and may vary by hair length, design and artist. We will confirm before your appointment.
                </p>
            </section>

            {/* ---------- CTA ---------- */}
            <section className="relative mx-auto max-w-5xl px-6 pb-24">
                <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 via-transparent to-transparent p-10 sm:p-14 text-center">
                    <h2 className="font-serif text-3xl sm:text-4xl">
                        Not sure what to <span className="gold-shine italic">choose?</span>
                    </h2>
                    <p className="mx-auto mt-4 max-w-md text-sm text-white/60">
                        Message us and our team will suggest the perfect treatment for you.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <a
                            href={`https://wa.me/${site.whatsapp}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-gradient-to-r from-gold to-gold-light px-8 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_35px_rgba(201,169,110,.5)]"
                        >
                            Chat on WhatsApp
                        </a>
                        <Link
                            to="/booking"
                            className="rounded-full border border-white/25 px-8 py-4 text-[11px] tracking-[.25em] uppercase text-white transition-colors hover:border-gold hover:text-gold"
                        >
                            Book appointment
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}