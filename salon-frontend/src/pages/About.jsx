import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../data/site";
import { about } from "../data/about";

const fallback = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/images/about.jpeg";
};

// Numbers count up when scrolled into view ("10+" -> 0..10 then "+")
function CountUp({ value }) {
    const m = String(value).match(/^([\d.]+)(.*)$/);
    const end = m ? parseFloat(m[1]) : 0;
    const suffix = m ? m[2] : "";
    const decimals = m && m[1].includes(".") ? 1 : 0;
    const [n, setN] = useState(0);
    const ref = useRef(null);

    useEffect(() => {
        if (!m || !ref.current) return;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                io.disconnect();
                const t0 = performance.now();
                const tick = (t) => {
                    const p = Math.min((t - t0) / 1600, 1);
                    setN(end * (1 - Math.pow(1 - p, 3)));
                    if (p < 1) requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
            },
            { threshold: 0.4 }
        );
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);

    if (!m) return <span>{value}</span>;
    return <span ref={ref}>{n.toFixed(decimals)}{suffix}</span>;
}

export default function About() {
    const d = (s) => ({ animationDelay: `${s}s` });

    return (
        <div className="relative bg-ink">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,.16),transparent_65%)]" />

            {/* ---------- Header ---------- */}
            <header className="relative mx-auto max-w-7xl px-6 pt-40 pb-16 text-center">
                <p className="fade-up inline-flex items-center gap-3 text-[11px] tracking-[.4em] uppercase text-gold/90" style={d(0.1)}>
                    <span className="h-px w-10 bg-gold" /> About us <span className="h-px w-10 bg-gold" />
                </p>
                <h1 className="font-serif font-normal text-5xl sm:text-6xl lg:text-7xl leading-[1.05] mt-6">
                    <span className="reveal block"><span style={d(0.2)}>The story behind</span></span>
                    <span className="reveal block">
                        <span style={d(0.4)}>{/* 👉 CHANGE: salon name comes from site.js */}<span className="gold-shine italic">{site.name}</span></span>
                    </span>
                </h1>
            </header>

            {/* ---------- Story ---------- */}
            <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-10 lg:grid-cols-2 lg:gap-20">
                <div className="fade-up relative mx-auto w-full max-w-md lg:max-w-none" style={d(0.3)}>
                    {/* offset gold frame */}
                    <div className="absolute -bottom-4 -right-4 h-full w-full rounded-3xl border border-gold/50" />
                    <img
                        src={about.storyImage}
                        alt="Inside our salon"
                        onError={fallback}
                        className="relative aspect-[4/5] w-full rounded-3xl object-cover shadow-[0_30px_80px_rgba(0,0,0,.6)]"
                    />
                    {/* Since badge */}
                    <div className="float absolute -left-4 bottom-10 rounded-2xl border border-gold/40 bg-ink/80 px-6 py-4 backdrop-blur-xl sm:-left-8">
                        <p className="text-[9px] tracking-[.35em] uppercase text-gold">Since</p>
                        <p className="font-serif text-3xl text-white">{about.since}</p>
                    </div>
                </div>

                <div className="fade-up" style={d(0.5)}>
                    <h2 className="font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">{about.storyHeading}</h2>
                    <span className="mt-6 block h-px w-20 bg-gold" />
                    <div className="mt-8 space-y-5 leading-relaxed text-white/65">
                        {about.story.map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                    <div className="mt-10 flex flex-wrap gap-4">
                        <Link
                            to="/booking"
                            className="rounded-full bg-gradient-to-r from-gold to-gold-light px-8 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_35px_rgba(201,169,110,.5)]"
                        >
                            Book Appointment →
                        </Link>
                        <Link
                            to="/services"
                            className="rounded-full border border-white/25 px-8 py-4 text-[11px] tracking-[.25em] uppercase text-white transition-colors hover:border-gold hover:text-gold"
                        >
                            Our Services
                        </Link>
                    </div>
                </div>
            </section>

            {/* ---------- Stats ---------- */}
            <section className="relative mx-auto max-w-5xl px-6 py-20">
                <div className="grid grid-cols-3 divide-x divide-gold/20 rounded-3xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent py-10">
                    {site.stats.map((s) => (
                        <div key={s.label} className="px-2 text-center">
                            <p className="font-serif text-4xl text-gold-light sm:text-5xl">
                                <CountUp value={s.value} />
                            </p>
                            <p className="mt-2 text-[10px] tracking-[.25em] uppercase text-white/50">{s.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ---------- Values ---------- */}
            <section className="relative mx-auto max-w-7xl px-6 py-10">
                <div className="text-center">
                    <p className="text-[11px] tracking-[.4em] uppercase text-gold/90">What we stand for</p>
                    <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
                        Our <span className="gold-shine italic">values</span>
                    </h2>
                </div>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {about.values.map((v, i) => (
                        <div
                            key={v.title}
                            className="fade-up group rounded-2xl border border-gold/20 bg-gradient-to-b from-white/[.04] to-transparent p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_20px_60px_rgba(201,169,110,.12)]"
                            style={d(i * 0.1)}
                        >
                            <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/40 text-lg text-gold transition-colors group-hover:bg-gold group-hover:text-ink">
                                {v.icon}
                            </span>
                            <h3 className="mt-6 font-serif text-xl text-white">{v.title}</h3>
                            <p className="mt-3 text-sm leading-relaxed text-white/60">{v.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ---------- Team ---------- */}
            <section className="relative mx-auto max-w-7xl px-6 py-20">
                <div className="text-center">
                    <p className="text-[11px] tracking-[.4em] uppercase text-gold/90">The team</p>
                    <h2 className="mt-4 font-serif text-3xl sm:text-4xl">{about.teamHeading}</h2>
                </div>

                <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
                    {about.team.map((m, i) => (
                        <figure
                            key={m.name}
                            className="fade-up group relative overflow-hidden rounded-2xl border border-gold/20 transition-colors duration-500 hover:border-gold/70"
                            style={d(i * 0.1)}
                        >
                            <img
                                src={m.photo}
                                alt={m.name}
                                loading="lazy"
                                onError={fallback}
                                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                            <figcaption className="absolute inset-x-0 bottom-0 p-4">
                                <span className="block font-serif text-lg text-white">{m.name}</span>
                                <span className="block text-[10px] tracking-[.2em] uppercase text-gold">{m.role}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            {/* ---------- CTA ---------- */}
            <section className="relative mx-auto max-w-5xl px-6 pb-24">
                <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 via-transparent to-transparent p-10 text-center sm:p-14">
                    <h2 className="font-serif text-3xl sm:text-4xl">
                        Come and <span className="gold-shine italic">experience</span> it yourself
                    </h2>
                    <p className="mx-auto mt-4 max-w-md text-sm text-white/60">
                        We would love to welcome you. Book a time that suits you, or message us with any questions.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <Link
                            to="/booking"
                            className="rounded-full bg-gradient-to-r from-gold to-gold-light px-8 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-shadow hover:shadow-[0_0_35px_rgba(201,169,110,.5)]"
                        >
                            Book Appointment
                        </Link>
                        <a
                            href={`https://wa.me/${site.whatsapp}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-white/25 px-8 py-4 text-[11px] tracking-[.25em] uppercase text-white transition-colors hover:border-gold hover:text-gold"
                        >
                            Chat on WhatsApp
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}