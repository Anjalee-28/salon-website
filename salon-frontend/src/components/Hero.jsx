import { useRef } from "react";
import { Link } from "react-router-dom";
import { site, services } from "../data/site";
import { about } from "../data/about";

const sparkles = [
    { x: 50, y: 9, s: 14, d: 0 },
    { x: 33, y: 36, s: 10, d: 0.9 },
    { x: 66, y: 44, s: 12, d: 1.6 },
    { x: 46, y: 62, s: 10, d: 0.5 },
    { x: 58, y: 24, s: 9, d: 1.2 },
];

const fallback = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/images/hero.jpeg";
};

export default function Hero() {
    const sec = useRef(null);
    const bridal = services.find((s) => s.id === "bridal-makeup");

    const onMove = (e) => {
        const r = sec.current.getBoundingClientRect();
        sec.current.style.setProperty("--mx", (e.clientX - r.left) / r.width - 0.5);
        sec.current.style.setProperty("--my", (e.clientY - r.top) / r.height - 0.5);
    };

    const d = (s) => ({ animationDelay: `${s}s` });

    return (
        <section ref={sec} onMouseMove={onMove} className="relative min-h-screen overflow-hidden bg-ink">
            {/* ---------- Backdrop ---------- */}
            <div className="absolute inset-0">
                <img
                    src="/images/bride.jpeg"
                    alt=""
                    aria-hidden="true"
                    onError={fallback}
                    className="absolute inset-0 h-full w-full scale-125 object-cover blur-[22px] brightness-[.32]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
                <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent" />
                <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/80 to-transparent" />
            </div>

            {/* Golden mouse spotlight */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(520px circle at calc((var(--mx,0) + .5) * 100%) calc((var(--my,0) + .5) * 100%), rgba(201,169,110,.14), transparent 60%)",
                }}
            />

            {/* ---------- Content ---------- */}
            <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-14 px-6 pb-32 pt-36 lg:grid-cols-2 lg:gap-8">
                {/* Text */}
                <div className="max-w-xl">
                    <p className="fade-up inline-flex items-center gap-3 text-[11px] tracking-[.4em] uppercase text-gold/90" style={d(0.2)}>
                        <span className="h-px w-10 bg-gold" /> Discover the art of beauty
                    </p>

                    <h1 className="mt-6 font-serif text-5xl font-normal leading-[1.02] sm:text-6xl lg:text-[5.2rem]">
                        <span className="reveal block"><span style={d(0.4)}>Where Beauty</span></span>
                        <span className="reveal block">
                            <span style={d(0.6)}>Becomes <span className="gold-shine italic">Art</span></span>
                        </span>
                    </h1>

                    <p className="fade-up mt-8 max-w-md leading-relaxed text-white/70" style={d(1.0)}>
                        Tailored hair, nails and bridal beauty in a world of timeless luxury.
                    </p>

                    <div className="fade-up mt-10 flex flex-wrap gap-4" style={d(1.2)}>
                        <Link
                            to="/booking"
                            className="rounded-full bg-gradient-to-r from-gold to-gold-light px-8 py-4 text-[11px] font-medium tracking-[.25em] uppercase text-ink transition-all hover:-translate-y-0.5 hover:shadow-[0_0_35px_rgba(201,169,110,.5)]"
                        >
                            Book Appointment →
                        </Link>
                        <Link
                            to="/services"
                            className="rounded-full border border-white/25 px-8 py-4 text-[11px] tracking-[.25em] uppercase text-white backdrop-blur transition-colors hover:border-gold hover:text-gold"
                        >
                            Explore Services
                        </Link>
                    </div>

                    <div className="fade-up mt-14 hidden gap-10 sm:flex" style={d(1.5)}>
                        {site.stats.map((s) => (
                            <div key={s.label}>
                                <p className="font-serif text-3xl text-gold-light">{s.value}</p>
                                <p className="mt-1 text-[10px] tracking-[.25em] uppercase text-white/50">{s.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bride photo */}
                <div
                    className="relative mx-auto w-[78%] max-w-[380px] transition-transform duration-300 ease-out lg:ml-auto lg:mr-6 lg:w-[400px] lg:max-w-none xl:w-[440px]"
                    style={{ transform: "translate3d(calc(var(--mx,0) * -14px), calc(var(--my,0) * -10px), 0)" }}
                >
                    <div className="float relative">
                        {/* glow + offset outline */}
                        <div className="absolute -inset-10 rounded-full bg-gold/20 blur-3xl" />
                        <div className="absolute inset-0 translate-x-5 translate-y-5 rounded-b-3xl rounded-t-full border border-gold/50" />

                        <figure className="img-reveal relative aspect-[3/4] overflow-hidden rounded-b-3xl rounded-t-full border border-gold/40 shadow-[0_40px_90px_rgba(0,0,0,.65)]">
                            <img src="/images/bride.jpeg" alt="Bride beauty" onError={fallback} className="kenburns h-full w-full object-cover" />
                            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />

                            {sparkles.map((s, i) => (
                                <span
                                    key={i}
                                    className="twinkle pointer-events-none absolute text-gold-light"
                                    style={{ left: `${s.x}%`, top: `${s.y}%`, fontSize: s.s, animationDelay: `${s.d}s` }}
                                >
                                    ✦
                                </span>
                            ))}

                            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                                <div className="sweep absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                            </div>
                        </figure>

                        {/* Chip: service + price */}
                        <Link
                            to="/services"
                            className="fade-up absolute -left-4 bottom-14 w-48 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-[0_20px_50px_rgba(0,0,0,.5)] backdrop-blur-xl transition-colors hover:border-gold/60 sm:-left-12 sm:w-56"
                            style={d(1.6)}
                        >
                            <p className="text-[9px] tracking-[.3em] uppercase text-gold">Most loved</p>
                            <p className="mt-1 font-serif text-xl text-white">Bridal Makeup</p>
                            <p className="mt-1 text-xs text-white/60">From LKR {bridal.price.toLocaleString("en-US")}</p>
                        </Link>

                        {/* Chip: rating */}
                        <div
                            className="fade-up absolute -right-3 top-24 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-xl sm:-right-8"
                            style={d(1.9)}
                        >
                            <p className="text-sm tracking-widest text-gold">★★★★★</p>
                            <p className="mt-1 font-serif text-lg text-white">{site.stats[2]?.value} rating</p>
                        </div>

                        {/* Rotating badge */}
                        <div className="absolute -top-6 -left-3 h-28 w-28 sm:-left-10" aria-hidden="true">
                            <svg viewBox="0 0 120 120" className="h-full w-full animate-[spin_20s_linear_infinite]">
                                <defs>
                                    <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                                </defs>
                                <text fontSize="9.5" fill="#c9a96e" letterSpacing="2.5" textLength="270" lengthAdjust="spacing">
                                    <textPath href="#badge-circle">BRIDAL ARTISTRY • SINCE {about.since} • </textPath>
                                </text>
                            </svg>
                            <span className="absolute inset-0 grid place-items-center text-xl text-gold">✦</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Services marquee */}
            <div className="absolute inset-x-0 bottom-0 z-10 overflow-hidden border-t border-gold/20 bg-ink/60 backdrop-blur">
                <div className="marquee flex w-max">
                    {[...site.marquee, ...site.marquee, ...site.marquee, ...site.marquee].map((m, i) => (
                        <span key={i} className="flex items-center gap-8 whitespace-nowrap px-8 py-4 font-serif text-xl text-gold/80">
                            {m} <span className="text-xs text-gold">✦</span>
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}